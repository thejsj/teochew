import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CharacterEntry } from '../types';
import { DictionaryEntry } from '../dictionary';
import { toCharacterEntry } from '../lib/mappers';

export function useHomophones(entry: DictionaryEntry): [string, CharacterEntry][] {
  const [data, setData] = useState<[string, CharacterEntry][]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      const syllables = entry.pengIm.split(/\d/g).filter((x) => x.length > 0);
      let pengIms: string[];

      if (syllables.length === 1) {
        const syl = syllables[0];
        pengIms = [1, 2, 3, 4, 5, 6, 7, 8].map((t) => `${syl}${t}`);
      } else {
        pengIms = [entry.pengIm];
      }

      const { data: rows, error } = await supabase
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
        `)
        .in('peng_im', pengIms);

      if (cancelled || error) return;

      const result: [string, CharacterEntry][] = [];
      for (const row of rows ?? []) {
        for (const cr of row.character_romanizations ?? []) {
          if (cr.accepted !== true) continue;
          const c = cr.characters as any;
          if (!c || c.simple === entry.simplified) continue;
          result.push([
            row.peng_im,
            toCharacterEntry({
              simple: c.simple,
              traditional: c.traditional,
              word_group: null,
              created_at: '',
              character_romanizations: c.character_romanizations ?? [],
              character_definitions: c.character_definitions ?? [],
            }),
          ]);
        }
      }

      if (!cancelled) setData(result);
    }

    fetch();
    return () => { cancelled = true; };
  }, [entry.pengIm, entry.simplified]);

  return data;
}
