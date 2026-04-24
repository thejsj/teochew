import { DictionaryEntry } from './dictionary';
import React, { useState, useRef } from 'react';
import PlayIcon from '@heroicons/react/20/solid/PlayIcon'
import { convertPemgImToIPA } from './lib/main';
import { Link, useLocation } from 'wouter';
import { encode, decode } from 'punycode';
import { CharacterEntry } from './types';
import { ChevronLeft, ChevronRight } from './Icons';
import { useHomophones } from './hooks/useHomophones';
import { useVocabularyList } from './hooks/useVocabularyList';

const HomophoneRow = (props: { homophone: [string, CharacterEntry] }) => {
  const [pengIm, character] = props.homophone;
  const audioRef = useRef<HTMLAudioElement>(null);
  const soundLink = character.romanizations.find(r => r.pengIm === pengIm)?.soundLink;

  return (
    <div className={'border-2 border-b-0 w-full flex flex-row items-center flex-1'}>
      <div className={'flex flex-row min-w-min flex-1 overflow-x-auto'}>
        <span className={'border-r-2 p-4'}>{character.simplifiedChar}</span>
        <span className={'border-r-2 p-4'}>{pengIm}</span>
        <span className={'grow p-4 whitespace-nowrap'}>{character.definition}</span>
      </div>
      {soundLink && (
        <div className={'flex items-center px-3 shrink-0'}>
          <button
            className="bg-zinc-200 cursor-pointer rounded-full h-8 w-8 flex justify-center items-center hover:bg-zinc-300"
            onClick={() => audioRef.current?.play()}
          >
            <PlayIcon className="h-4 w-4 text-zinc-600" />
          </button>
          <audio key={soundLink} ref={audioRef} className="hidden">
            <source src={`https://www.mogher.com/${soundLink}`} type="audio/mpeg" />
          </audio>
        </div>
      )}
    </div>
  );
};

export interface FlashCardsProps {
  entry: DictionaryEntry;
  incrementIndex?: () => void;
  decrementIndex?: () => void;
}

const FlashCard = (props: FlashCardsProps) => {
  const homophones = useHomophones(props.entry);
  const audioRef = useRef<HTMLAudioElement>(null)

  return (
    <div className="w-4/5 lg:w-3/5 lg:py-8 lg:pb-16 rounded-md">
      <div className={'relative flex flex-col items-center border-2'}>
        {props.entry.soundLink && (
          <>
            <button
              className="absolute top-2 right-2 bg-zinc-200 cursor-pointer rounded-full h-8 w-8 flex justify-center items-center hover:bg-zinc-300"
              onClick={() => audioRef.current?.play()}
            >
              <PlayIcon className="h-4 w-4 text-zinc-600" />
            </button>
            <audio key={props.entry.soundLink} ref={audioRef} className="hidden">
              <source src={`https://www.mogher.com/${props.entry.soundLink}`} type="audio/mpeg" />
            </audio>
          </>
        )}
        <div className={'flex flex-col items-center grow px-12 py-6 overflow-hidden'}>
          <div className={'flex justify-center flex-row h-6 mb-8'}>
            {props.entry.simplified !== '?' && <p className={'text-2xl'}>{props.entry.simplified}</p>}
            {props.entry.traditional && <p className={'text-2xl ml-6'}>{props.entry.traditional}</p>}
          </div>
          <p className={'text-4xl text-center mb-4'}>{props.entry.word}</p>
          <p className={'text-xl text-center tracking-wider'}>{convertPemgImToIPA(props.entry.word)}</p>
        </div>

        <div className={'border-t-2 w-full'}>
          <p className={'text-2xl text-center p-6'}>{props.entry.definition}</p>
        </div>

        {props.decrementIndex && props.incrementIndex && (
          <div className={'flex flex-row items-center h-12 w-full overflow-hidden border-t-2'}>
            <button
              className={'border-zinc-200 md:hover:bg-zinc-100 border-r p-6 flex justify-center items-center h-4 basis-3/6'}
              onClick={props.decrementIndex}
            >
              <ChevronLeft />
            </button>
            <button
              className={'border-zinc-200 md:hover:bg-zinc-100 border-l p-6 flex justify-center items-center h-4 basis-3/6'}
              onClick={props.incrementIndex}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>

      {homophones.length > 0 && (
        <div className={'mt-2 text-md border-b-2'}>
          {homophones.map((homophone: [string, CharacterEntry]) => (
            <HomophoneRow key={homophone[0] + homophone[1].simplifiedChar} homophone={homophone} />
          ))}
        </div>
      )}

      {props.entry.simplified && props.entry.simplified !== '' && (
        <div className={'mt-2 text-sm align-right'}>
          <Link href={`/flash-card/${encode(props.entry.simplified)}`}>
            <a
              className={'text-rose-600'}
              target={'_blank'}
              rel="noreferrer"
              href={`/flash-card/${encode(props.entry.simplified)}`}
            >
              Share
            </a>
          </Link>
        </div>
      )}
    </div>
  );
};

export const FlashCards = (props: { dictionary: DictionaryEntry[] }) => {
  const dictionary = props.dictionary;
  const [index, setIndex] = useState(0);

  const incrementIndex = () => {
    setIndex(index >= dictionary.length - 1 ? 0 : index + 1);
  };

  const decrementIndex = () => {
    setIndex(index <= 0 ? dictionary.length - 1 : index - 1);
  };

  return (
    <div className={'flex justify-center flex-col mt-6 lg:mt-12 mb-6'}>
      <div className={'flex justify-center flex-row pb-2 lg:pb-6 space-x-2.5'}>
        <p className={'text-base lg:text-xl tracking-widest'}>{index + 1}/{dictionary.length}</p>
      </div>
      <div className="flex flex-row justify-center">
        <FlashCard
          entry={dictionary[index]}
          incrementIndex={incrementIndex}
          decrementIndex={decrementIndex}
        />
      </div>
    </div>
  );
};

export const FlashCardSingleCard = () => {
  const [location] = useLocation();
  let word = location.split('/')[2] || null;
  word = (word && decode(word)) || null;

  const { data: vocabulary, loading } = useVocabularyList();
  const entry = word ? vocabulary.find((x) => x.simplified === word) ?? null : null;

  if (loading) {
    return (
      <div className={'flex justify-center flex-col mt-6 lg:mt-12 mb-6'}>
        <p className={'text-zinc-400 text-center'}>Loading…</p>
      </div>
    );
  }

  return (
    <div className={'flex justify-center flex-col mt-6 lg:mt-12 mb-6'}>
      <div className="flex flex-row justify-center">
        {!entry && <p>Not Found</p>}
        {entry && <FlashCard entry={entry} />}
      </div>
    </div>
  );
};
