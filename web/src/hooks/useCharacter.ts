import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CharacterEntry } from '../types';
import { toCharacterEntry } from '../lib/mappers';

export function useCharacter(simple: string | null) {
  const [data, setData] = useState<CharacterEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!simple) return;
    let cancelled = false;

    async function fetch() {
      setLoading(true);
      setData(null);

      const { data: row, error: err } = await supabase
        .from('characters')
        .select(`
          simple, traditional, word_group, created_at,
          character_romanizations ( id, symbol, accepted, romanizations ( peng_im, sound_link ) ),
          character_definitions ( definitions ( definition ) )
        `)
        .eq('simple', simple)
        .single();

      if (cancelled) return;

      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }

      setData(toCharacterEntry(row as any));
      setLoading(false);
    }

    fetch();
    return () => { cancelled = true; };
  }, [simple]);

  return { data, loading, error };
}
