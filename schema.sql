-- =====================================================================
-- ZAKAA | ذَكاء — PostgreSQL / Supabase schema (Phase 6)
-- Multi-tenant isolation via organization_id + Row Level Security,
-- role-based access, identity versioning, audit logs, pgvector-ready.
-- =====================================================================

create extension if not exists "pgcrypto";
create extension if not exists "vector";           -- pgvector, for RAG phase

-- ---------- enums ----------
create type member_role     as enum ('owner','admin','editor','viewer');
create type review_status   as enum ('draft','pending','pending_review','approved','rejected','archived');
create type risk_level      as enum ('high','medium','low');
create type ai_provider     as enum ('mock','live','manual');

-- ---------- core tenancy ----------
create table organizations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  name_en       text,
  sector        text,
  entity_type   text,
  founded       int,
  city          text,
  website       text,
  description   text,
  is_demo       boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table users (                       -- profile mirror of auth.users
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null,
  email         text not null unique,
  title         text,
  created_at    timestamptz not null default now()
);

create table memberships (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  role            member_role not null default 'viewer',
  created_at      timestamptz not null default now(),
  unique (user_id, organization_id)
);

-- ---------- helper functions used by RLS ----------
create or replace function is_member(org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships m where m.organization_id = org and m.user_id = auth.uid());
$$;

create or replace function has_role(org uuid, roles member_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships m
                 where m.organization_id = org and m.user_id = auth.uid() and m.role = any(roles));
$$;
-- write   = owner, admin, editor
-- approve = owner, admin

-- ---------- knowledge ----------
create table documents (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  title           text not null,
  category        text,
  file_ext        text check (file_ext in ('pdf','docx','pptx','xlsx','txt')),
  size_bytes      bigint,
  storage_path    text,                         -- Supabase Storage: org/<organization_id>/<id>.<ext>
  source          text,
  doc_date        date,
  version         text default '1.0',
  status          review_status not null default 'pending',   -- never trusted until approved
  extraction      text,                         -- real | failed | demo
  extracted_text  text,
  linked_identity boolean default false,
  uploaded_by     uuid references users(id),
  approved_by     uuid references users(id),
  approved_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table knowledge_items (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  kind            text not null check (kind in ('fact','sample_post','sample_press')),
  title           text not null,
  body            text not null,
  source_doc_id   uuid references documents(id) on delete set null,
  status          review_status not null default 'pending',
  embedding       vector(1536),                  -- filled in RAG phase
  created_by      uuid references users(id),
  created_at      timestamptz not null default now()
);

create table document_chunks (                   -- RAG phase: contextual retrieval
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  document_id     uuid not null references documents(id) on delete cascade,
  chunk_index     int not null,
  content         text not null,
  context_prefix  text,                          -- contextual retrieval summary
  embedding       vector(1536),
  created_at      timestamptz not null default now()
);
create index on document_chunks using hnsw (embedding vector_cosine_ops);

create table historical_events (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  year            int not null,
  event_date      date,
  title           text not null,
  description     text,
  category        text,
  source_doc_id   uuid references documents(id) on delete set null,
  knowledge_id    uuid references knowledge_items(id) on delete set null,
  status          review_status not null default 'pending',
  origin          text,                          -- manual | demo_analysis | live_ai
  created_by      uuid references users(id),
  approved_by     uuid references users(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------- identity & communication DNA (versioned) ----------
create table identity_profiles (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  version         int not null,
  status          review_status not null default 'draft',
  vision          text,
  mission         text,
  values          jsonb not null default '[]',   -- [{name, desc}]
  personality     text[] not null default '{}',
  goals           text[] not null default '{}',
  differentiators text[] not null default '{}',
  note            text,
  origin          text,
  created_by      uuid references users(id),
  approved_by     uuid references users(id),
  approved_at     timestamptz,
  created_at      timestamptz not null default now(),
  unique (organization_id, version)
);
-- only one approved identity per organization
create unique index one_approved_identity on identity_profiles(organization_id) where status = 'approved';

create table communication_profiles (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  version         int not null,
  status          review_status not null default 'draft',
  formality       int check (formality between 0 and 100),
  warmth          int check (warmth between 0 and 100),
  sentence_target int,
  addressing      text,
  message_nature  text,
  preferred_terms text[] not null default '{}',
  avoid_terms     jsonb not null default '[]',   -- [{term, alt}]
  glossary        jsonb not null default '[]',   -- [{term, def}]
  registers       jsonb not null default '{}',   -- {media|admin|awareness: {formality, guidance}}
  audiences       jsonb not null default '[]',   -- [{name, approach}]
  origin          text,
  approved_by     uuid references users(id),
  approved_at     timestamptz,
  created_at      timestamptz not null default now(),
  unique (organization_id, version)
);
create unique index one_approved_dna on communication_profiles(organization_id) where status = 'approved';

-- ---------- content ----------
create table content_requests (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  content_type    text not null,
  goal            text not null,
  audience        text,
  channel         text,
  formality       int,
  length          text check (length in ('short','medium','long')),
  language        text default 'ar',
  instructions    text,
  created_by      uuid references users(id),
  created_at      timestamptz not null default now()
);

create table generated_contents (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references organizations(id) on delete cascade,
  request_id       uuid references content_requests(id) on delete set null,
  title            text not null,
  body             text,
  provider         ai_provider not null,
  identity_version int,                          -- which identity it was generated against
  sources          jsonb not null default '[]',  -- [{ref, kind, id, title, excerpt}]
  authenticity     jsonb,                         -- {overall, components[], unsupported[]}
  compliance_level text,
  status           review_status not null default 'draft',
  versions         jsonb not null default '[]',  -- [{body, at, by, note}]
  created_by       uuid references users(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table compliance_rules (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references organizations(id) on delete cascade,
  code                  text not null,
  title                 text not null,
  description           text,
  category              text,
  risk                  risk_level not null default 'medium',
  patterns              text[] not null default '{}',   -- plain terms or 're:' regex
  source_name           text,
  source_url            text check (source_url is null or source_url ~ '^https://'),
  last_updated          date,
  requires_human_review boolean not null default true,
  active                boolean not null default true,
  created_at            timestamptz not null default now(),
  unique (organization_id, code)
);

create table audit_logs (
  id              bigint generated always as identity primary key,
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id         uuid references users(id),
  action          text not null,     -- create|update|delete|approve|reject|generate|login|role|grant|revoke
  entity          text not null,
  entity_id       text,
  detail          text,
  at              timestamptz not null default now()
);
create index on audit_logs (organization_id, at desc);

-- =====================================================================
-- Row Level Security: every tenant table is isolated by organization_id
-- =====================================================================
alter table organizations          enable row level security;
alter table memberships            enable row level security;
alter table users                  enable row level security;

create policy org_read   on organizations for select using (is_member(id));
create policy org_update on organizations for update using (has_role(id, array['owner','admin']::member_role[]));
create policy org_insert on organizations for insert with check (auth.uid() is not null);
-- creator becomes owner through a security-definer RPC (create_organization), not a direct insert into memberships

create policy mem_read   on memberships for select using (is_member(organization_id));
create policy mem_manage on memberships for all
  using (has_role(organization_id, array['owner','admin']::member_role[]))
  with check (has_role(organization_id, array['owner','admin']::member_role[]));

create policy users_self on users for select using (
  id = auth.uid() or exists (select 1 from memberships a join memberships b on a.organization_id = b.organization_id
                             where a.user_id = auth.uid() and b.user_id = users.id));

do $$
declare t text;
begin
  foreach t in array array['documents','knowledge_items','document_chunks','historical_events',
                           'identity_profiles','communication_profiles','content_requests',
                           'generated_contents','compliance_rules'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy %I on %I for select using (is_member(organization_id))', t||'_read', t);
    execute format('create policy %I on %I for insert with check (has_role(organization_id, array[''owner'',''admin'',''editor'']::member_role[]))', t||'_insert', t);
    execute format('create policy %I on %I for update using (has_role(organization_id, array[''owner'',''admin'',''editor'']::member_role[])) with check (has_role(organization_id, array[''owner'',''admin'',''editor'']::member_role[]))', t||'_update', t);
    execute format('create policy %I on %I for delete using (has_role(organization_id, array[''owner'',''admin'',''editor'']::member_role[]))', t||'_delete', t);
  end loop;
end $$;

-- Approval is restricted to owner/admin: editors cannot set status = 'approved'
create or replace function guard_approval() returns trigger language plpgsql as $$
begin
  if new.status = 'approved' and (old is null or old.status <> 'approved')
     and not has_role(new.organization_id, array['owner','admin']::member_role[]) then
    raise exception 'only owner/admin can approve';
  end if;
  return new;
end $$;
create trigger t_guard_docs     before insert or update on documents              for each row execute function guard_approval();
create trigger t_guard_events   before insert or update on historical_events      for each row execute function guard_approval();
create trigger t_guard_identity before insert or update on identity_profiles      for each row execute function guard_approval();
create trigger t_guard_dna      before insert or update on communication_profiles for each row execute function guard_approval();
create trigger t_guard_ki       before insert or update on knowledge_items        for each row execute function guard_approval();

-- Compliance rules: only owner/admin may change
drop policy if exists compliance_rules_insert on compliance_rules;
drop policy if exists compliance_rules_update on compliance_rules;
drop policy if exists compliance_rules_delete on compliance_rules;
create policy compliance_rules_write on compliance_rules for all
  using (has_role(organization_id, array['owner','admin']::member_role[]))
  with check (has_role(organization_id, array['owner','admin']::member_role[]));

-- Audit logs: append-only, readable by members
alter table audit_logs enable row level security;
create policy audit_read   on audit_logs for select using (is_member(organization_id));
create policy audit_insert on audit_logs for insert with check (is_member(organization_id) and user_id = auth.uid());
-- no update/delete policies => immutable for clients

-- Retrieval only over APPROVED sources of the caller's organization
create or replace function match_chunks(org uuid, query_embedding vector(1536), k int default 6)
returns table (id uuid, document_id uuid, content text, similarity float)
language sql stable as $$
  select c.id, c.document_id, c.content, 1 - (c.embedding <=> query_embedding)
  from document_chunks c join documents d on d.id = c.document_id
  where c.organization_id = org and d.status = 'approved' and is_member(org)
  order by c.embedding <=> query_embedding
  limit k;
$$;

-- Storage: bucket "org-files", object path must start with the organization id
-- create policy "org files read"  on storage.objects for select using (bucket_id = 'org-files' and is_member((storage.foldername(name))[1]::uuid));
-- create policy "org files write" on storage.objects for insert with check (bucket_id = 'org-files' and has_role((storage.foldername(name))[1]::uuid, array['owner','admin','editor']::member_role[]));
