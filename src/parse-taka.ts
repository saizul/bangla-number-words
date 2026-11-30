import { englishWordsToNumberString } from './parse-words-en';
import { wordsToNumberString } from './parse-words';

export interface ParseTakaWordsOptions {
  /** Input language. Default: detected (Bangla when the text contains Bangla letters). */
  lang?: 'bn' | 'en';
  /** Words accepted for the major unit. Default ['টাকা'] (Bangla) or ['taka', 'tk', 'bdt'] (English). */
  majorUnits?: readonly string[];
  /** Words accepted for the minor unit. Default ['পয়সা'] (Bangla) or ['paisa', 'poisha', 'poisa'] (English). */
  minorUnits?: readonly string[];
  /** Closing words that may end the amount. Default ['মাত্র'] (Bangla) or ['only'] (English). */
  suffixes?: readonly string[];
  /** Words that mark a negative amount. Default ['ঋণাত্মক'] (Bangla) or ['minus', 'negative'] (English). */
  negativeWords?: readonly string[];
}

const BANGLA_LETTER = /[ঀ-৿]/;

const DEFAULTS = {
  bn: {
    majorUnits: ['টাকা'],
    minorUnits: ['পয়সা'],
    suffixes: ['মাত্র'],
    negativeWords: ['ঋণাত্মক'],
  },
  en: {
    majorUnits: ['taka', 'tk', 'bdt'],
    minorUnits: ['paisa', 'poisha', 'poisa'],
    suffixes: ['only'],
    negativeWords: ['minus', 'negative'],
  },
} as const;

function fail(text: string): never {
  throw new TypeError(`Cannot parse Taka amount in words: ${JSON.stringify(text)}`);
}

/**
 * Parse a Taka amount written in words, as produced by `takaWords`, back into
 * an exact decimal string with two fraction digits.
 *
 * Accepts Bangla ("এক হাজার দুইশত পঞ্চাশ টাকা পঞ্চাশ পয়সা মাত্র") and English
 * ("One Thousand Two Hundred Fifty Taka and Fifty Paisa Only") in either the
 * lakh/crore or the million/billion system. The unit words are required, the
 * closing word ("মাত্র", "Only") is optional and paisa must be 0 to 99.
 * Throws a TypeError for anything else.
 *
 * @example parseTakaWordsString('এক হাজার দুইশত পঞ্চাশ টাকা পঞ্চাশ পয়সা মাত্র') // "1250.50"
 */
export function parseTakaWordsString(text: string, options: ParseTakaWordsOptions = {}): string {
  if (typeof text !== 'string') throw new TypeError('Expected a string');
  const lang = options.lang ?? (BANGLA_LETTER.test(text) ? 'bn' : 'en');
  const defaults = DEFAULTS[lang];
  const norm = (w: string): string => (lang === 'en' ? w.toLowerCase() : w.normalize('NFC'));
  const majors = (options.majorUnits ?? defaults.majorUnits).map(norm);
  const minors = (options.minorUnits ?? defaults.minorUnits).map(norm);
  const suffixes = (options.suffixes ?? defaults.suffixes).map(norm);
  const negatives = (options.negativeWords ?? defaults.negativeWords).map(norm);

  // NFC turns a precomposed য় (U+09DF) into য + nukta, the form the word tables use.
  let cleaned = text.normalize('NFC');
  if (lang === 'en') cleaned = cleaned.toLowerCase().replace(/[,.\-‐–]/g, ' ');
  else cleaned = cleaned.replace(/[,।]/g, ' ');
  const words = cleaned.trim().split(/\s+/).filter(Boolean);

  if (words.length > 0 && suffixes.includes(words[words.length - 1] as string)) words.pop();
  let negative = false;
  if (words.length > 0 && negatives.includes(words[0] as string)) {
    negative = true;
    words.shift();
  }

  const majorAt = words.findIndex((w) => majors.includes(w));
  const minorAt = words.findIndex((w) => minors.includes(w));
  if (majorAt === -1 && minorAt === -1) fail(text);
  // Each unit at most once, the minor unit last and after the major unit.
  if (words.filter((w) => majors.includes(w) || minors.includes(w)).length > (majorAt !== -1 && minorAt !== -1 ? 2 : 1)) {
    fail(text);
  }
  if (minorAt !== -1 && minorAt !== words.length - 1) fail(text);
  if (majorAt !== -1 && minorAt === -1 && majorAt !== words.length - 1) fail(text);
  if (majorAt !== -1 && minorAt !== -1 && minorAt < majorAt) fail(text);

  const parse = (part: string[]): string => {
    if (part.length === 0) fail(text);
    const joined = part.join(' ');
    try {
      const value = lang === 'bn' ? wordsToNumberString(joined) : englishWordsToNumberString(joined);
      if (!/^\d+$/.test(value)) fail(text);
      return value;
    } catch {
      fail(text);
    }
  };

  const taka = majorAt === -1 ? '0' : parse(words.slice(0, majorAt));
  let paisa = 0;
  if (minorAt !== -1) {
    let part = words.slice(majorAt + 1, minorAt);
    if (lang === 'en' && majorAt !== -1 && part[0] === 'and') part = part.slice(1);
    paisa = Number(parse(part));
    if (paisa > 99) fail(text);
  }

  const value = `${taka}.${String(paisa).padStart(2, '0')}`;
  return negative && value !== '0.00' ? `-${value}` : value;
}

/**
 * Parse a Taka amount written in words into a JavaScript number.
 * Throws a RangeError when the amount is too large to be represented exactly;
 * use `parseTakaWordsString` for very large amounts.
 *
 * @example parseTakaWords('One Thousand Two Hundred Fifty Taka and Fifty Paisa Only') // 1250.5
 */
export function parseTakaWords(text: string, options: ParseTakaWordsOptions = {}): number {
  const s = parseTakaWordsString(text, options);
  const whole = s.replace(/^-/, '').split('.')[0] as string;
  if (BigInt(whole) > BigInt(Math.floor(Number.MAX_SAFE_INTEGER / 100))) {
    throw new RangeError(`Amount is too large for a JavaScript number: ${s}. Use parseTakaWordsString().`);
  }
  return Number(s);
}
