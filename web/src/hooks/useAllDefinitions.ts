import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SearchEntry, CharacterEntry } from '../types';
import { toCharacterEntry } from '../lib/mappers';

export type DefinitionIndex = {
  entries: SearchEntry[];
  // definition text → CharacterEntry[]
  lookup: Record<string, CharacterEntry[]>;
};

let _cache: DefinitionIndex | null = null;

export function useAllDefinitions() {
  const [data, setData] = useState<DefinitionIndex>(_cache ?? { entries: [], lookup: {} });
  const [loading, setLoading] = useState(_cache === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (_cache !== null) return;
    let cancelled = false;

    async function fetch() {
      setLoading(true);

      const { data: rows, error: err } = await supabase
        .from('definitions')
        .select(`
          definition,
          character_definitions (
            characters (
              simple, traditional,
              character_romanizations!inner ( symbol, accepted, romanizations ( peng_im, sound_link ) ),
              character_definitions ( definitions ( definition ) )
            )
          )
        `);

      if (cancelled) return;

      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }

      const entries: SearchEntry[] = [];
      const lookup: Record<string, CharacterEntry[]> = {};

      for (const row of rows ?? []) {
        const chars = (row.character_definitions ?? [])
          .map((cd: any) => cd.characters)
          .filter(Boolean);

        if (chars.length === 0) continue;

        const firstChar = chars[0];
        const firstRom = firstChar?.character_romanizations?.[0]?.romanizations?.peng_im ?? '';
        const title = firstRom;

        entries.push({
          queryTerm: row.definition + ' ' + title,
          title,
          subTitle: row.definition,
        });

        const charEntries = chars
          .map((c: any) => toCharacterEntry({
            simple: c.simple,
            traditional: c.traditional,
            word_group: c.word_group ?? null,
            created_at: c.created_at ?? '',
            character_romanizations: c.character_romanizations ?? [],
            character_definitions: c.character_definitions ?? [],
          }))
          .filter((e: CharacterEntry) => e.simplifiedChar !== e.traditionalChar);

        lookup[row.definition] = charEntries;
      }

      const result = { entries, lookup };
      _cache = result;
      setData(result);
      setLoading(false);
    }

    fetch();
    return () => { cancelled = true; };
  }, []);

  return { data, loading, error };
}
