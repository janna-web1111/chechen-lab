-- Initial post-MVP Supabase schema for Chechen Lab content.
-- This migration prepares data tables only. It does not add accounts,
-- auth flows, user progress sync, or frontend integration.

create extension if not exists pgcrypto;

create type content_status as enum (
  'needs_native_review',
  'reviewed',
  'published'
);

create table levels (
  id text primary key,
  title text not null,
  description text,
  sort_order integer not null unique,
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table topics (
  id text primary key,
  level_id text not null references levels(id) on delete restrict,
  title text not null,
  description text not null,
  learning_note text,
  sort_order integer not null,
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, sort_order)
);

create table lessons (
  id text primary key,
  topic_id text not null references topics(id) on delete cascade,
  title text not null,
  body text,
  sort_order integer not null,
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (topic_id, sort_order)
);

create table cards (
  id text primary key,
  topic_id text not null references topics(id) on delete cascade,
  lesson_id text references lessons(id) on delete set null,
  sort_order integer not null,
  chechen_text text not null,
  russian_text text not null,
  reading_hint text,
  difficulty text not null check (difficulty in ('A0', 'A1')),
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (topic_id, sort_order)
);

create table quizzes (
  id text primary key,
  topic_id text not null references topics(id) on delete cascade,
  title text not null,
  pass_percent integer not null default 70 check (pass_percent between 0 and 100),
  sort_order integer not null default 1,
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (topic_id, sort_order)
);

create table quiz_questions (
  id text primary key,
  quiz_id text not null references quizzes(id) on delete cascade,
  card_id text references cards(id) on delete set null,
  prompt text not null,
  correct_card_id text references cards(id) on delete restrict,
  explanation text,
  sort_order integer not null,
  status content_status not null default 'needs_native_review',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (quiz_id, sort_order)
);

create table quiz_options (
  id text primary key,
  question_id text not null references quiz_questions(id) on delete cascade,
  card_id text references cards(id) on delete set null,
  option_text text not null,
  sort_order integer not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (question_id, sort_order)
);

create table content_reviews (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('level', 'topic', 'lesson', 'card', 'quiz', 'quiz_question')),
  entity_id text not null,
  status content_status not null,
  reviewer_name text,
  notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('level', 'topic', 'lesson', 'card', 'quiz', 'quiz_question', 'quiz_option')),
  entity_id text not null,
  change_summary text not null,
  data_snapshot jsonb not null,
  created_by text,
  created_at timestamptz not null default now()
);

create table project_updates (
  id uuid primary key default gen_random_uuid(),
  update_type text not null,
  title text not null,
  description text,
  related_entity_type text,
  related_entity_id text,
  source text not null default 'manual',
  created_at timestamptz not null default now()
);

create index topics_level_id_idx on topics(level_id);
create index lessons_topic_id_idx on lessons(topic_id);
create index cards_topic_id_idx on cards(topic_id);
create index cards_status_idx on cards(status);
create index quizzes_topic_id_idx on quizzes(topic_id);
create index quiz_questions_quiz_id_idx on quiz_questions(quiz_id);
create index quiz_options_question_id_idx on quiz_options(question_id);
create index content_reviews_entity_idx on content_reviews(entity_type, entity_id);
create index content_versions_entity_idx on content_versions(entity_type, entity_id);
create index project_updates_created_at_idx on project_updates(created_at desc);
