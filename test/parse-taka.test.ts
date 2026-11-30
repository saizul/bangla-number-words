import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { parseTakaWords, parseTakaWordsString, takaWordsBn, takaWordsEn } from '../src';

describe('parseTakaWordsString (Bangla)', () => {
  it.each([
    [takaWordsBn(1250.5), '1250.50'],
    [takaWordsBn(0), '0.00'],
    [takaWordsBn(1), '1.00'],
    [takaWordsBn(0.25), '0.25'],
    [takaWordsBn(0.01, { suffix: '' }), '0.01'],
    [takaWordsBn(100000, { suffix: '' }), '100000.00'],
    [takaWordsBn(100000, { lakh: 'লাখ' }), '100000.00'],
    [takaWordsBn(250, { hundred: 'শ', suffix: '' }), '250.00'],
    [takaWordsBn(12345678.99), '12345678.99'],
    [takaWordsBn(-250), '-250.00'],
    [`  ${takaWordsBn(1200).replace(' দুইশত', ', দুইশত')}।  `, '1200.00'],
  ])('%s', (text, expected) => {
    expect(parseTakaWordsString(text)).toBe(expected);
  });

  it('accepts the precomposed য় (U+09DF) as well as য + nukta', () => {
    const decomposed = takaWordsBn(5.1, { suffix: '' });
    const precomposed = decomposed.replace(/য়/g, 'য়');
    expect(precomposed).not.toBe(decomposed);
    expect(parseTakaWordsString(precomposed)).toBe('5.10');
  });

  it('keeps huge amounts exact', () => {
    expect(parseTakaWordsString(takaWordsBn('100000000000000'))).toBe('100000000000000.00');
  });
});

describe('parseTakaWordsString (English)', () => {
  it.each([
    ['One Thousand Two Hundred Fifty Taka and Fifty Paisa Only', '1250.50'],
    ['Zero Taka Only', '0.00'],
    ['Fifty Paisa Only', '0.50'],
    ['twelve lakh thirty-four thousand taka only', '1234000.00'],
    ['One Million Two Hundred Thousand Taka', '1200000.00'],
    ['ONE LAC TAKA ONLY', '100000.00'],
    ['Five Hundred Tk Only', '500.00'],
    ['Ten Taka Five Paisa', '10.05'],
    ['Minus Two Hundred Fifty Taka Only', '-250.00'],
    ['One Thousand Taka and Ninety-Nine Paisa Only.', '1000.99'],
  ])('%s', (text, expected) => {
    expect(parseTakaWordsString(text)).toBe(expected);
  });
});

describe('parseTakaWordsString options', () => {
  it('takes custom units, suffixes and negative words', () => {
    expect(
      parseTakaWordsString('Five Hundred Rupees and Ten Cents', { majorUnits: ['rupees'], minorUnits: ['cents'] }),
    ).toBe('500.10');
    expect(parseTakaWordsString('Fifty Taka Exactly', { suffixes: ['exactly'] })).toBe('50.00');
    expect(parseTakaWordsString(`ঋণ ${takaWordsBn(10)}`, { negativeWords: ['ঋণ'] })).toBe('-10.00');
  });

  it('can force the language', () => {
    expect(() => parseTakaWordsString('one taka', { lang: 'bn' })).toThrow(TypeError);
    expect(parseTakaWordsString(takaWordsBn(1), { lang: 'bn' })).toBe('1.00');
  });

  it('does not return a negative zero', () => {
    expect(parseTakaWordsString('minus zero taka')).toBe('0.00');
  });
});

describe('parseTakaWordsString rejects malformed input', () => {
  const bn = (n: number) => takaWordsBn(n, { suffix: '' });
  it.each([
    [''],
    ['মাত্র'],
    ['এক হাজার'],
    ['one thousand'],
    ['টাকা মাত্র'],
    ['Taka Only'],
    [`${bn(1)} ${bn(2)}`],
    [`${bn(0.5)} ${bn(1)}`],
    [`${bn(1)} পঞ্চাশ`],
    [bn(1).replace('টাকা', 'টাকা একশত') + ' ' + bn(0.01).split(' ').pop()],
    ['one taka one hundred paisa'],
    ['one taka and paisa'],
    ['one taka fifty'],
    ['one point five taka'],
    ['এক দশমিক পাঁচ টাকা'],
    ['হাজার এক টাকা'],
    ['one taka only only'],
  ])('%j', (text) => {
    expect(() => parseTakaWordsString(text)).toThrow(TypeError);
  });

  it('rejects non-strings', () => {
    expect(() => parseTakaWordsString(12 as unknown as string)).toThrow(TypeError);
  });
});

describe('parseTakaWords', () => {
  it('returns a number', () => {
    expect(parseTakaWords(takaWordsBn(1250.5))).toBe(1250.5);
    expect(parseTakaWords('Minus Ten Taka Only')).toBe(-10);
  });

  it('refuses amounts that cannot be represented exactly', () => {
    expect(() => parseTakaWords(takaWordsBn('100000000000000'))).toThrow(RangeError);
  });

  it('round-trips takaWordsBn and takaWordsEn', () => {
    const amounts = fc.integer({ min: -9_999_999_999, max: 9_999_999_999 }).map((n) => n / 100);
    fc.assert(
      fc.property(amounts, (amount) => {
        const expected = amount === 0 ? 0 : amount;
        expect(parseTakaWords(takaWordsBn(amount))).toBe(expected);
        expect(parseTakaWords(takaWordsBn(amount, { lakh: 'লাখ', hundred: 'শ' }))).toBe(expected);
        expect(parseTakaWords(takaWordsEn(amount))).toBe(expected);
        expect(parseTakaWords(takaWordsEn(amount, { system: 'international', hyphenate: true }))).toBe(expected);
      }),
    );
  });
});
