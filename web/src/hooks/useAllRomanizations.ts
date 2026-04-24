import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SearchEntry, CharacterEntry } from '../types';
import { toCharacterEntry } from '../lib/mappers';

export type RomanizationIndex = {
  entries: SearchEntry[];
  // peng_im → CharacterEntry[] (all chars that have this pronunciation)
  lookup: Record<string, CharacterEntry[]>;
};

let _cache: RomanizationIndex | null = null;

export function useAllRomanizations() {
  const [data, setData] = useState<RomanizationIndex>(_cache ?? { entries: [], lookup: {} });
  const [loading, setLoading] = useState(_cache === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (_cache !== null) return;
    let cancelled = false;

    async function fetch() {
      setLoading(true);

      // For each romanization, get all characters linked to it,
      // and for each character, get ALL of its romanizations + definitions.
      const { data: rows, error: err } = await supabase
        .from('romanizations')
        .select(`
          peng_im,
          character_romanizations (
            accepted,
            characters (
              simple, traditional,
              character_romanizations ( symbol, accepted, romanizations ( peng_im, sound_link ) ),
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
        if (row.peng_im.includes(' ')) continue; // skip multi-syllable keys

        const chars = (row.character_romanizations ?? [])
          .map((cr: any) => cr.characters)
          .filter(Boolean);

        const simples = chars.map((c: any) => c.simple).join(' / ');
        entries.push({ queryTerm: row.peng_im, title: row.peng_im, subTitle: simples });

        lookup[row.peng_im] = chars.map((c: any) => toCharacterEntry({
          simple: c.simple,
          traditional: c.traditional,
          word_group: c.word_group ?? null,
          created_at: c.created_at ?? '',
          character_romanizations: c.character_romanizations ?? [],
          character_definitions: c.character_definitions ?? [],
        }));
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
