import React, { useRef, useState, useMemo, useEffect } from 'react';
import { AutomcompletionInputField } from './AutomcompletionInputField';
import { SearchEntry, CharacterEntry } from './types';
import { useLocation } from 'wouter';
import { MatchEntryView } from './MatchView';
import { useAllDefinitions } from './hooks/useAllDefinitions';

function getDefinitionFilter(inputValue: string | undefined) {
  return function filter(entry: SearchEntry) {
    if (!inputValue) return true;
    const terms = inputValue.split(' ');
    return terms.every((term: string) =>
      entry.queryTerm?.toLowerCase().replace('ê', 'e').includes(term)
    );
  };
}

export const MainDictionary = () => {
  const [location, setLocation] = useLocation();
  const uriEncoded = location.split('/')[3] || null;
  const word = uriEncoded && decodeURI(uriEncoded);

  const [text, setText] = useState<string>(word || '');
  const inputEl = useRef(null);

  const { data: definitionIndex, loading } = useAllDefinitions();

  const matches = useMemo<CharacterEntry[]>(() => {
    return definitionIndex.lookup[text] ?? [];
  }, [text, definitionIndex]);

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (event.keyCode === 70 && (event.ctrlKey || event.shiftKey)) {
        (inputEl?.current as unknown as any)?.focus();
      }
    };
    document.body.addEventListener('keydown', keyHandler);
    return () => document.body.removeEventListener('keydown', keyHandler);
  }, [inputEl]);

  useEffect(() => {
    if (text !== '' && text !== word) {
      setLocation(`/dictionary/definition/${text}`);
    }
    if (text.length === 0 && word !== null) {
      setLocation(`/dictionary/`);
    }
  }, [text, setLocation, word]);

  if (loading) {
    return (
      <div className={'flex justify-center mt-12'}>
        <p className={'text-zinc-400'}>Loading dictionary…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-center mt-12 mb-6">
        <div className="px-4 w-full md:w-2/3 md:max-w-3xl">
          <AutomcompletionInputField
            currentWord={text}
            setCurrentWord={setText}
            inputRef={inputEl}
            filter={getDefinitionFilter}
            entries={definitionIndex.entries}
            sort={(a, b) => (a.subTitle.length > b.subTitle.length ? 1 : -1)}
            itemToString={(x: SearchEntry) => x.subTitle}
          />
        </div>
      </div>

      <div className="px-4 flex justify-center">
        <div className="max-w-6xl md:w-full flex flex-wrap flex-row place-content-center">
          {matches.map((match, i) => (
            <MatchEntryView key={match.simplifiedChar || match.definition || i} match={match} />
          ))}
        </div>
      </div>
    </div>
  );
};
