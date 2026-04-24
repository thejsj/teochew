import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DictionaryEntry } from '../dictionary';
import { toDictionaryEntry } from '../lib/mappers';

export function useVocabularyList() {
  const [data, setData] = useState<DictionaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetch() {
      setLoading(true);
      const { data: rows, error: err } = await supabase
        .from('characters')
        .select(`
          simple, traditional, word_group, created_at,
          character_romanizations ( symbol, accepted, romanizations ( peng_im, sound_link ) ),
          character_definitions ( definitions ( definition ) )
        `)
        .not('word_group', 'is', null);

      if (cancelled) return;

      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }

      const entries = (rows ?? [])
        .map((row: any) => toDictionaryEntry(row))
        .filter((x): x is DictionaryEntry => x !== null);

      setData(entries);
      setLoading(false);
    }

    fetch();
    return () => { cancelled = true; };
  }, []);

  return { data, loading, error };
}
