-- Dictionary schema for Teochew Victoria

create table if not exists characters (
  id           bigserial primary key,
  created_at   timestamptz,
  updated_at   timestamptz,
  simple       text not null unique,
  traditional  text,
  word_group   text,
  created_by   uuid references auth.users(id)
);

create table if not exists romanizations (
  id           bigserial primary key,
  created_at   timestamptz,
  updated_at   timestamptz,
  peng_im      text not null unique,
  sound_link   text,
  created_by   uuid references auth.users(id)
);

create table if not exists definitions (
  id           bigserial primary key,
  created_at   timestamptz,
  updated_at   timestamptz,
  definition   text not null,
  created_by   uuid references auth.users(id)
);

create table if not exists character_romanizations (
  id               bigserial primary key,
  created_at       timestamptz,
  updated_at       timestamptz,
  char_id          bigint not null references characters(id),
  romanization_id  bigint not null references romanizations(id),
  symbol           text,
  accepted         boolean,
  accepted_at      timestamptz,
  created_by       uuid references auth.users(id),
  notes            text,
  unique (char_id, romanization_id)
);

create table if not exists character_definitions (
  id             bigserial primary key,
  created_at     timestamptz,
  updated_at     timestamptz,
  char_id        bigint not null references characters(id),
  definition_id  bigint not null references definitions(id),
  accepted       boolean,
  accepted_at    timestamptz,
  created_by     uuid references auth.users(id),
  notes          text,
  unique (char_id, definition_id)
);

-- Indexes for common lookups
create index if not exists idx_char_roms_char_id    on character_romanizations(char_id);
create index if not exists idx_char_roms_rom_id     on character_romanizations(romanization_id);
create index if not exists idx_char_defs_char_id    on character_definitions(char_id);
create index if not exists idx_char_defs_def_id     on character_definitions(definition_id);
create index if not exists idx_characters_simple    on characters(simple);
create index if not exists idx_romanizations_pengim on romanizations(peng_im);
