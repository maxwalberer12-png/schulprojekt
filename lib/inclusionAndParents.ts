import type { InclusionMode, ParentFooterLang, WorksheetFontChoice } from './teacherProfile'

export interface ParentFooterEntry {
  lang: ParentFooterLang
  label: string
  nativeLabel: string
  dir: 'ltr' | 'rtl'
  text: string
}

export const PARENT_FOOTER_ENTRIES: Record<Exclude<ParentFooterLang, 'none'>, ParentFooterEntry> = {
  de: {
    lang: 'de',
    label: 'Deutsch',
    nativeLabel: 'Deutsch',
    dir: 'ltr',
    text: 'Kurze Übung für zu Hause (ca. 10 Min.) – bitte gemeinsam in Ruhe probieren. Lösungen liegen auf der Lösungsseite.',
  },
  tr: {
    lang: 'tr',
    label: 'Türkisch',
    nativeLabel: 'Türkçe',
    dir: 'ltr',
    text: 'Evde kısa alıştırma (yakl. 10 dk.) – lütfen birlikte sakin bir şekilde deneyin. Çözümler çözüm sayfasındadır.',
  },
  ar: {
    lang: 'ar',
    label: 'Arabisch',
    nativeLabel: 'العربية',
    dir: 'rtl',
    text: 'تمرين قصير للمنزل (حوالي 10 دقائق) – يرجى حله معًا بهدوء. الحلول موجودة في صفحة الحلول.',
  },
  uk: {
    lang: 'uk',
    label: 'Ukrainisch',
    nativeLabel: 'Українська',
    dir: 'ltr',
    text: 'Коротка вправа для дому (прибл. 10 хв) – будь ласка, спробуйте спокійно разом. Відповіді на сторінці рішень.',
  },
  ru: {
    lang: 'ru',
    label: 'Russisch',
    nativeLabel: 'Русский',
    dir: 'ltr',
    text: 'Короткое упражнение для дома (около 10 мин.) – пожалуйста, попробуйте спокойно вместе. Ответы на странице решений.',
  },
  pl: {
    lang: 'pl',
    label: 'Polnisch',
    nativeLabel: 'Polski',
    dir: 'ltr',
    text: 'Krótkie ćwiczenie do domu (ok. 10 min) – proszę spróbować spokojnie razem. Rozwiązania są na stronie z odpowiedziami.',
  },
  en: {
    lang: 'en',
    label: 'Englisch',
    nativeLabel: 'English',
    dir: 'ltr',
    text: 'Short practice for home (about 10 min.) – please try together calmly. Answers are on the solution page.',
  },
}

export const INCLUSION_MODE_META: Record<
  InclusionMode,
  {
    label: string
    description: string
    recommendedFont?: WorksheetFontChoice
    letterSpacing?: string
    lineHeight?: string
    fontSizeBoost?: string
  }
> = {
  none: {
    label: 'Standard',
    description: 'Normale Schriftgröße, Zeilenhöhe und Buchstabenabstand.',
  },
  lrs: {
    label: 'LRS-freundlich',
    description: 'Etwas größerer Buchstaben- und Zeilenabstand sowie gut lesbare Schrift für leichteres Entziffern.',
    recommendedFont: 'lexend',
    letterSpacing: '0.04em',
    lineHeight: '1.65',
    fontSizeBoost: '1.08em',
  },
  large_print: {
    label: 'Großdruck',
    description: 'Deutlich vergrößerte Schrift und großzügiger Zeilenabstand für hohen Sehkomfort.',
    recommendedFont: 'atkinson',
    letterSpacing: '0.02em',
    lineHeight: '1.6',
    fontSizeBoost: '1.25em',
  },
}
