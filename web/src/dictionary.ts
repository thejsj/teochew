export interface DictionaryEntry {
  word: string;
  pengIm: string;
  definition: string;
  simplified: string | null;
  traditional: string | null;
  wordGroup: string;
  dateAdded: string;
  soundLink?: string;
}

export const shuffleArray = (array: any[]) => {
  return array
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
};

export const orderDictionaryAlphtabetically = (
  array: DictionaryEntry[]
): DictionaryEntry[] => {
  return array
    .map((value) => ({ value, sort: value.pengIm }))
    .sort((a, b) => {
      if (a.sort < b.sort) return -1;
      if (a.sort > b.sort) return 1;
      return 0;
    })
    .map(({ value }) => value);
};
