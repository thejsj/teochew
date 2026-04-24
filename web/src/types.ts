export interface RomaniationEntry {
  pengIm: string;
  verified: boolean | null;
  symbol: string;
  soundLink?: string;
  crId?: number;
}

export interface CharacterEntry {
  simplifiedChar: string;
  traditionalChar: string;
  romanizations: RomaniationEntry[];
  definition: string | null;
}

export interface LookupEntry {
  lookup: string;
  result: string[];
  verified: string[];
}

export interface SearchEntry {
  queryTerm: string;
  title: string;
  subTitle: string;
}

export type Definition = string;

export interface DictionaryEntry {
  pengIm: string;
  IPA: string;
  definitions: Definition[];
}
