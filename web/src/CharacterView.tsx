import React, { useRef, useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import CheckIcon from '@heroicons/react/20/solid/CheckIcon';
import XMarkIcon from '@heroicons/react/20/solid/XMarkIcon';
import PlayIcon from '@heroicons/react/20/solid/PlayIcon';
import MicrophoneIcon from '@heroicons/react/20/solid/MicrophoneIcon';
import { useCharacter } from './hooks/useCharacter';
import { supabase } from './lib/supabase';
import { RomaniationEntry } from './types';

interface RomanizationDetailProps {
  entry: RomaniationEntry;
  onDelete: () => void;
  onSetAccepted: (value: boolean | null) => void;
}

const RomanizationDetail = ({ entry, onDelete, onSetAccepted }: RomanizationDetailProps) => {
  const ref = useRef<HTMLAudioElement>(null);

  const isAccepted = entry.verified === true;
  const isRejected = entry.verified === false;

  const cardClass = isAccepted
    ? 'bg-green-100 border-green-300'
    : isRejected
    ? 'bg-red-50 border-red-300'
    : 'border-zinc-200';

  const circleClass = isAccepted ? 'bg-green-300' : isRejected ? 'bg-red-200' : 'bg-zinc-200';
  const iconClass = isAccepted ? 'text-green-600' : isRejected ? 'text-red-500' : 'text-zinc-600';

  const handleDelete = () => {
    if (window.confirm(`Delete romanization "${entry.pengIm}"?`)) {
      onDelete();
    }
  };

  return (
    <div className={`${cardClass} mt-4 border-2 p-4 rounded-lg`}>
      <div className="flex flex-row items-center">
        {entry.soundLink ? (
          <span
            className={`${circleClass} cursor-pointer rounded-full h-10 w-10 flex justify-center items-center mr-4 shrink-0`}
            onClick={() => ref?.current?.play()}
          >
            <PlayIcon className={`${iconClass} h-6 w-6`} />
          </span>
        ) : (
          <span className={`${circleClass} rounded-full h-10 w-10 flex justify-center items-center mr-4 shrink-0`}>
            <MicrophoneIcon className={`${iconClass} h-5 w-5`} />
          </span>
        )}

        <span className="text-lg font-mono grow">{entry.pengIm}</span>

        <div className="flex items-center gap-1 ml-2">
          <button
            className={`rounded-full h-8 w-8 flex justify-center items-center ${isAccepted ? 'bg-green-300' : 'bg-zinc-100 hover:bg-green-100'}`}
            onClick={() => onSetAccepted(isAccepted ? null : true)}
          >
            <CheckIcon className={`h-5 w-5 ${isAccepted ? 'text-green-700' : 'text-zinc-400'}`} />
          </button>
          <button
            className={`rounded-full h-8 w-8 flex justify-center items-center ${isRejected ? 'bg-red-200' : 'bg-zinc-100 hover:bg-red-100'}`}
            onClick={() => onSetAccepted(isRejected ? null : false)}
          >
            <XMarkIcon className={`h-5 w-5 ${isRejected ? 'text-red-600' : 'text-zinc-400'}`} />
          </button>
        </div>

        {entry.soundLink && (
          <audio controls ref={ref} className="hidden">
            <source src={`https://www.mogher.com/${entry.soundLink}`} type="audio/mpeg" />
          </audio>
        )}
      </div>

      <div className="flex gap-4 mt-3 pl-14">
        {entry.soundLink && (
          <button className="text-sm text-slate-400 hover:text-slate-600">
            Replace Recording
          </button>
        )}
        <button className="text-sm text-red-400 hover:text-red-600" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );
};

export const CharacterView = () => {
  const [location] = useLocation();
  const char = decodeURIComponent(location.split('/')[2] ?? '');
  const { data, loading, error } = useCharacter(char || null);

  const [definition, setDefinition] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [romanizations, setRomanizations] = useState<RomaniationEntry[]>([]);

  useEffect(() => {
    if (data?.definition) setDefinition(data.definition);
    if (data?.romanizations) setRomanizations(data.romanizations);
  }, [data]);

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaved(false);

    const { data: row, error: fetchErr } = await supabase
      .from('characters')
      .select('character_definitions(definitions(id))')
      .eq('simple', char)
      .single();

    if (fetchErr || !row) {
      setSaveError('Failed to save');
      setSaving(false);
      return;
    }

    const defId = (row as any)?.character_definitions?.[0]?.definitions?.id;

    if (!defId) {
      setSaveError('No definition found to update');
      setSaving(false);
      return;
    }

    const { error: updateErr } = await supabase
      .from('definitions')
      .update({ definition })
      .eq('id', defId);

    if (updateErr) {
      setSaveError('Failed to save');
    } else {
      setSaved(true);
    }

    setSaving(false);
  };

  const handleDeleteRomanization = (_pengIm: string) => {
    // TODO: implement deletion
  };

  const handleSetAccepted = async (crId: number | undefined, value: boolean | null) => {
    if (!crId) return;
    setRomanizations((prev) =>
      prev.map((r) => (r.crId === crId ? { ...r, verified: value } : r))
    );
    await supabase
      .from('character_romanizations')
      .update({ accepted: value })
      .eq('id', crId);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <p className="text-zinc-400">Loading...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <p className="text-zinc-400">Character not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <div className="bg-slate-50 border-2 border-slate-300 rounded-md p-8">
        <div className="flex flex-row items-start gap-6 mb-6">
          <div>
            <p className="text-7xl">{data.simplifiedChar}</p>
            {data.traditionalChar && data.traditionalChar !== data.simplifiedChar && (
              <p className="text-2xl mt-2 text-slate-400">{data.traditionalChar}</p>
            )}
          </div>
          <div className="grow mt-2">
            <textarea
              className="w-full italic text-xl text-slate-600 bg-white border-2 border-slate-200 rounded-md p-2 resize-none focus:outline-none focus:border-slate-400"
              rows={3}
              value={definition}
              onChange={(e) => { setDefinition(e.target.value); setSaved(false); }}
            />
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white text-sm font-medium px-3 py-1.5 rounded-md"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              {saveError && <span className="text-red-500 text-sm">{saveError}</span>}
              {saved && !saving && <span className="text-green-600 text-sm">Saved</span>}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-2">Romanizations</h2>
          {romanizations.length === 0 ? (
            <p className="text-zinc-400 mt-4">No romanizations available.</p>
          ) : (
            romanizations.map((r: RomaniationEntry) => (
              <RomanizationDetail
                key={r.pengIm}
                entry={r}
                onDelete={() => handleDeleteRomanization(r.pengIm)}
                onSetAccepted={(value) => handleSetAccepted(r.crId, value)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
