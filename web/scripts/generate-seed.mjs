import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const srcDir = join(__dirname, '../src');
const outDir = join(__dirname, '../data/seed');

mkdirSync(outDir, { recursive: true });

const dictionary = JSON.parse(readFileSync(join(srcDir, 'dictionary.json'), 'utf8'));
const customDictionary = JSON.parse(readFileSync(join(srcDir, 'dictionary.custom.json'), 'utf8'));

// MM/DD/YYYY → ISO 8601
function parseDate(mmddyyyy) {
  if (!mmddyyyy) return null;
  const parts = mmddyyyy.split('/');
  if (parts.length !== 3) return null;
  const [mm, dd, yyyy] = parts;
  const d = new Date(`${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T00:00:00.000Z`);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

let nextId = 1;
const id = () => nextId++;

// ── characters ────────────────────────────────────────────────────────────────
// Key on simplifiedChar to deduplicate traditional/simplified pairs
const charMap = new Map(); // simple → row

for (const entry of Object.values(dictionary)) {
  const simple = entry.simplifiedChar;
  if (!charMap.has(simple)) {
    charMap.set(simple, {
      id: id(),
      created_at: null,
      updated_at: null,
      simple,
      traditional: entry.traditionalChar ?? null,
      word_group: null,
      created_by: null,
    });
  }
}

// Merge word_group + dateAdded from custom dictionary
for (const entry of customDictionary) {
  const row = charMap.get(entry.simplified);
  if (row) {
    row.word_group = entry.wordGroup ?? null;
    const iso = parseDate(entry.dateAdded);
    row.created_at = iso;
    row.updated_at = iso;
  }
}

const characters = Array.from(charMap.values());

// ── romanizations ─────────────────────────────────────────────────────────────
const romMap = new Map(); // pengIm → row

for (const entry of Object.values(dictionary)) {
  for (const rom of entry.romanizations) {
    if (!romMap.has(rom.pengIm)) {
      romMap.set(rom.pengIm, {
        id: id(),
        created_at: null,
        updated_at: null,
        peng_im: rom.pengIm,
        sound_link: rom.soundLink ?? null,
        created_by: null,
      });
    } else if (rom.soundLink && !romMap.get(rom.pengIm).sound_link) {
      // fill in sound_link if we didn't have one yet
      romMap.get(rom.pengIm).sound_link = rom.soundLink;
    }
  }
}

const romanizations = Array.from(romMap.values());

// ── definitions ───────────────────────────────────────────────────────────────
const defMap = new Map(); // definition string → row

for (const entry of Object.values(dictionary)) {
  if (!defMap.has(entry.definition)) {
    defMap.set(entry.definition, {
      id: id(),
      created_at: null,
      updated_at: null,
      definition: entry.definition,
      created_by: null,
    });
  }
}

const definitions = Array.from(defMap.values());

// ── character_romanizations ───────────────────────────────────────────────────
const charRomSeen = new Set(); // "charId-romId"
const character_romanizations = [];

for (const entry of Object.values(dictionary)) {
  const char = charMap.get(entry.simplifiedChar);
  if (!char) continue;

  for (const rom of entry.romanizations) {
    const romRow = romMap.get(rom.pengIm);
    if (!romRow) continue;

    const key = `${char.id}-${romRow.id}`;
    if (charRomSeen.has(key)) continue;
    charRomSeen.add(key);

    character_romanizations.push({
      id: id(),
      created_at: null,
      updated_at: null,
      char_id: char.id,
      romanization_id: romRow.id,
      symbol: rom.symbol ?? null,
      accepted: rom.verified === true ? true : null,
      accepted_at: null,
      created_by: null,
      notes: null,
    });
  }
}

// ── character_definitions ─────────────────────────────────────────────────────
const charDefSeen = new Set(); // "charId-defId"
const character_definitions = [];

for (const entry of Object.values(dictionary)) {
  const char = charMap.get(entry.simplifiedChar);
  const def = defMap.get(entry.definition);
  if (!char || !def) continue;

  const key = `${char.id}-${def.id}`;
  if (charDefSeen.has(key)) continue;
  charDefSeen.add(key);

  character_definitions.push({
    id: id(),
    created_at: null,
    updated_at: null,
    char_id: char.id,
    definition_id: def.id,
    accepted: null,
    accepted_at: null,
    created_by: null,
    notes: null,
  });
}

// ── write output ──────────────────────────────────────────────────────────────
const write = (name, data) => {
  writeFileSync(join(outDir, `${name}.json`), JSON.stringify(data, null, 2), 'utf8');
  console.log(`${name}.json — ${data.length.toLocaleString()} rows`);
};

write('characters', characters);
write('romanizations', romanizations);
write('definitions', definitions);
write('character_romanizations', character_romanizations);
write('character_definitions', character_definitions);

console.log('\nDone. Files written to web/data/seed/');
