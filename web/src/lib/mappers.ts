import { CharacterEntry, RomaniationEntry } from '../types';
import { DictionaryEntry } from '../dictionary';

type SupabaseRomanization = {
  peng_im: string;
  sound_link: string | null;
};

type SupabaseCharacterRomanization = {
  id: number;
  symbol: string;
  accepted: boolean | null;
  romanizations: SupabaseRomanization;
};

type SupabaseDefinition = {
  definition: string;
};

type SupabaseCharacterDefinition = {
  definitions: SupabaseDefinition;
};

export type SupabaseCharacterFull = {
  simple: string;
  traditional: string | null;
  word_group: string | null;
  created_at: string;
  character_romanizations: SupabaseCharacterRomanization[];
  character_definitions: SupabaseCharacterDefinition[];
};

export function toCharacterEntry(row: SupabaseCharacterFull): CharacterEntry {
  const romanizations: RomaniationEntry[] = row.character_romanizations.map((cr) => ({
    pengIm: cr.romanizations.peng_im,
    verified: cr.accepted,
    symbol: cr.symbol,
    soundLink: cr.romanizations.sound_link ?? undefined,
    crId: cr.id,
  }));

  const definition =
    row.character_definitions.length > 0
      ? row.character_definitions[0].definitions.definition
      : null;

  return {
    simplifiedChar: row.simple,
    traditionalChar: row.traditional ?? '',
    romanizations,
    definition,
  };
}

export function toDictionaryEntry(row: SupabaseCharacterFull): DictionaryEntry | null {
  const pengIm =
    row.character_romanizations.length > 0
      ? row.character_romanizations[0].romanizations.peng_im
      : null;

  const definition =
    row.character_definitions.length > 0
      ? row.character_definitions[0].definitions.definition
      : null;

  if (!pengIm || !definition) return null;

  return {
    word: pengIm,
    pengIm,
    definition,
    simplified: row.simple,
    traditional: row.traditional ?? null,
    wordGroup: row.word_group ?? '',
    dateAdded: row.created_at ? row.created_at.split('T')[0] : 'None',
    soundLink: row.character_romanizations[0]?.romanizations.sound_link ?? undefined,
  };
}
