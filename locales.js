'use strict';

// (A)-class Philippines-specific Beta app: single English UI per R127.
// Unsupported browser languages fall back to English.
const messages = {
  en: {
    name: 'English',
    appTitle: 'PH Parcel Vol Weight Calc',
    regionBadge: 'PH Only',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & Courier Rules',
    close: 'Close',
    tabMeasure: 'Measure & Calc',
    tabTiers: 'Pouch & Limits',
    reviewDueBanner: 'Courier tariff guidelines may have updated after {date}. Verify latest PHLPost, LBC, or J&T advisories — calculator remains open for reference.',
    heroLabel: 'Chargeable weight',
    billedVol: 'Billed by Volumetric',
    billedActual: 'Billed by Actual Scale',
    heroSub: 'Volumetric: {vol} kg (÷{div}) · Actual: {actual} kg',
    bdActual: 'Actual Weight',
    bdVol3500: 'Vol (÷3500)',
    bdVol5000: 'Vol (÷5000)',
    bdDelta: '÷3500 vs ÷5000',
    recPrefix: 'Best tier:',
    recNone: 'Exceeds standard pouch/box — Use Own Box / Cargo',
    recOwnBox: 'Own Box / Custom Carton required',
    courierLabel: 'Philippines Courier',
    presetsLabel: 'Quick real-world samples',
    presetPouch: 'Apparel Pouch',
    presetShoebox: 'Shoe Box',
    presetGadget: 'Phone Box',
    presetBulky: 'Bulky Pillow',
    dimsLabel: 'Parcel dimensions',
    unitCm: 'cm',
    unitIn: 'in',
    lengthLabel: 'Length',
    widthLabel: 'Width',
    heightLabel: 'Height',
    weightLabel: 'Actual Scale Weight (kg)',
    divisorLabel: 'Volumetric Divisor',
    div3500Sub: 'PH Domestic Express',
    div5000Sub: 'Air / PHLPost Std',
    rigidBoxLabel: 'Rigid box / non-foldable item (skip flat mailers)',
    copySummary: 'Copy summary',
    printSlip: 'Print A4 slip',
    reset: 'Reset',
    copied: 'Summary copied to clipboard.',
    copyFallback: 'Copy failed. Please select and copy from screen.',
    resetDone: 'Inputs reset to default sample.',
    sampleLoaded: 'Sample loaded.',
    undo: 'Undo',
    limitsTitle: 'Courier Size & Weight Guardrails',
    tiersTitle: 'Pouch & Box Tier Fit Checker',
    tiersSub: 'Checked with flat-pouch wrap allowance (L+H, W+H) and tier weight caps.',
    disclaimerShort: 'Local estimation only (PH 2025–2026 courier guidelines). Not official courier billing, legal, or tax advice. Branch scale & tape measure govern (PHLPost / LBC Express / J&T Express PH).',
    rulesHeading: 'Philippines Volumetric Weight & Pouch Rules (2025–2026)',
    rulesVolNote: 'Domestic couriers charge whichever is higher between Actual Scale Weight and Volumetric Weight = (L × W × H in cm) ÷ Divisor. PH domestic e-commerce/express lanes (such as J&T Express PH and local LBC domestic box tiers) commonly apply ÷3500, while PHLPost air/EMS parcels and standard air cargo apply ÷5000.',
    rulesPouchNote: 'Flat courier pouches (J&T A1/A4/A3, LBC N-Pack Sakto/S/M/L, PHLPost B4) require items to fit without stretching seams. Rigid or thick items (> 2.5–6 cm bulge) must step up to LBC Kilobox or Own Box packaging.',
    regionHeading: 'Applicable Region & Disclaimer',
    regionNotice: 'Built specifically for Philippines (PH) domestic parcel shipments via PHLPost, LBC Express, and J&T Express Philippines (2025–2026 reference rules). Calculations run 100% locally in your browser for reference only and do not constitute official courier quotes, legal advice, or tax advice. Confirm final rates at your branch counter or seller portal.',
    share: 'Share',
    shareCopied: 'Link copied.',
    shareFailed: 'Unable to share or copy the link.',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.'
  }
};

function matchLanguage() {
  return 'en';
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
