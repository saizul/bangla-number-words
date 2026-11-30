# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- `parseTakaWords` and `parseTakaWordsString` read Taka amounts in words (Bangla or English, as written by `takaWords` or by hand) back into a number or an exact two-decimal string, with language detection, optional মাত্র/Only, configurable unit, suffix and negative words, and strict rejection of malformed amounts.
- `englishWordsToNumber` and `englishWordsToNumberString` parse English number words (South Asian lakh/crore or international million/billion) back into numbers, case-insensitive, accepting hyphens, commas, "and", lac/lakhs/crores spellings and a trailing "only", and rejecting malformed or mixed-system input.
- Contributor community files: `CODE_OF_CONDUCT.md`, issue templates and a pull request template.
- `wordsToNumber` and `wordsToNumberString` parse Bangla number words back into numbers (exact strings for huge values), accepting লক্ষ/লাখ and শত/শ/শো spellings and rejecting malformed input.
- `formatOrdinal(n, { locale, style })` formats ordinals in English or Bangla, as digits (1st, ১ম) or words.
- `englishOrdinalSuffix(n)` returns `st`, `nd`, `rd` or `th`.
- `formatCompact(n, options)` writes numbers in compact thousand/lakh/crore notation (`12.5 Lakh`, `১২.৫ লক্ষ`, `৳3.45Cr`) with half-up rounding, long or short English labels, custom unit labels and an optional currency symbol.
- `parseCompact` and `parseCompactString` read compact notation back (`'১২.৫ লক্ষ'` -> `1250000`), exact for values of any size.
- `parseBanglaDate` and `tryParseBanglaDate` read Bangla calendar dates written in Bangla or English (`'রবিবার, ১লা বৈশাখ ১৪৩১'`, `'1st Baishakh, 1431 BS'`, `'1431-01-01'`) back into `{ year, month, day }`, accepting common month spelling variants and rejecting impossible dates, mismatched day suffixes and wrong weekdays.
- Bangla date arithmetic: `addBanglaDays`, `addBanglaMonths` and `addBanglaYears` (clamping to the end of shorter months, including 30 Falgun), `banglaDaysBetween` and `compareBanglaDates`.
- `banglaMonthCalendar(year, month, { weekStart })` builds a week-by-week month grid with the matching Gregorian date for every cell.

## [1.0.0] - 2026-11-07

### Added
- Bangla number words in the Bangladeshi system (হাজার, লক্ষ/লাখ, কোটি with
  repetition above 99 crore), decimals (দশমিক) and negatives.
- Bangla and English ordinals (প্রথম, দ্বিতীয় ... generic "তম" rule, 1st/2nd/3rd).
- English words in the South Asian system (thousand, lakh, crore) and an
  international system option.
- Taka amounts in words for invoices and cheques, Bangla and English, with
  configurable units, suffix and casing.
- Number formatting with lakh/crore grouping in Bangla or English digits,
  parsing formatted strings back to numbers, digit conversion helpers.
- Bangla (Bangabda) calendar conversion based on the revised Bangladesh
  calendar, with Bangla month, weekday and season names.
- ESM and CommonJS builds with bundled TypeScript types.
