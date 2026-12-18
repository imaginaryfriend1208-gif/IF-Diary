// Original pen drawings. No chat data goes into SVG markup.
const glyphs = {
    write: 'M3 21c3-2 6-9 13-13M6 16C5 8 12 3 21 2c0 4-1 7-3 10l-5 1 2 1q-4 4-9 3M8 21h11',
    journal:
        'M5 3Q6 2 8 2.5l11 .2v18L7 20q-3 0-3-2L4 5q0-1 1-2ZM4 18q0-2 3-2l12 .6M8 3v13m5-13v7l2-1.5L17 10V3',
    archive: 'M3 5v5h5M4 10a8.5 8.5 0 1 1 .9 7M12 7v5l3 2',
    settings:
        'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    close: 'm5 5 14 14M5 19 19 5',
    expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    redo: 'M20 4v6h-6M20 10a8.5 8.5 0 1 0-.5 6',
    down: 'm6 9 6 6 6-6',
};
const svg = (cls, view, drawing) =>
    `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="0 0 ${view}">${drawing}</svg>`;
export const icon = (name) => svg('glyph', '24 24', `<path d="${glyphs[name]}"/>`);
export const kofi = svg(
    'social-icon',
    '24 24',
    `
    <path d="M2 5h15v8q0 5-5 5H7q-5 0-5-5ZM17 5h1.5a4 4 0 0 1 0 8H17M3 21h13"/>
    <path class="solid" stroke="none" d="M9.5 15 5.9 11.2c-2-2.5 1.4-5.3 3.6-2.6 2.2-2.7 5.6.1 3.6 2.6Z"/>`,
);
export const discord = svg(
    'social-icon',
    '24 24',
    `
    <path d="M3.1 17.7Q2 12 6 5.5l3.5-1.1.8 1.7q1.7-.3 3.4 0l.8-1.7L18 5.5q4 6.5 2.9 12.2l-4.5 2.1-1.6-2.6m-5.6 0-1.6 2.6-4.5-2.1ZM7 16q5 3 10 0M8 6.9q4-1.8 8 0"/>
    <ellipse cx="8.8" cy="12" rx="1.45" ry="1.85" class="solid" stroke="none"/>
    <ellipse cx="15.2" cy="12" rx="1.45" ry="1.85" class="solid" stroke="none"/>`,
);
const star = (x, y, scale = 1) =>
    `<path transform="translate(${x} ${y}) scale(${scale})" d="M0-5V5M-5 0H5M-3-3 3 3M-3 3 3-3" stroke-width="1.3"/>`;

export const avatar = svg(
    'avatar drawing',
    '46 46',
    `
    <circle cx="24.8" cy="24.6" r="19.2" class="spot"/>
    <path d="M42 22.1C42.7 33 33.6 42 22.2 42 11 42 2.6 33.2 2.8 22.1 3.1 11.4 11.5 2.8 22 2.5 33 2.3 41.6 11.5 42 22.1Z"/>
    <path class="solid" d="M10.4 37C12 33 13.8 32 16 31c-4-2-5.3-5.4-4.2-10l-.6-9.7 7.1 5c2.6-.8 5.3-.9 8.2 0l6-5.2-.2 10c1.7 4.8-.8 8.2-4.3 10 3.3 1.5 4.4 3.8 5.1 7-6.4 5.3-16.2 5.1-22.7-1Z"/>
    <path class="spot" d="M13.6 23Q17 19.3 20 23q-3 3.9-6.4 0Zm10.2 0q3-3.7 6.6-.1-3.6 3.7-6.6.1Z"/>
    <path d="M17.1 21.6v2.5m10-2.6v2.7M13 26l-6-1.8m6.4 3.2-6 .7m23-2.3 6.7-2m-6.9 3.7 6.4.5" stroke-width="1.1"/>
    <path class="reverse" d="m20.8 26.4 1.2.8 1.3-.8M16.5 32.4q6 3.5 11 .1" stroke-width="1.15"/>
    <circle cx="22.4" cy="36" r="1.45" class="spot"/>${star(23, 9, 0.72)}`,
);

export const ribbon = svg(
    'ribbon drawing',
    '25 44',
    `
    <path class="spot" d="m4 4 19-.4.2 37.5-9.5-8.6L4 41Z"/>
    <path d="M1.6 2.1 20.8 2l.2 37.2-9.6-8.6-9.7 8.7Z"/>`,
);

export const wave = `<svg class="wave" viewBox="0 0 430 6" preserveAspectRatio="none" aria-hidden="true"><path d="M-1 3.8Q12 5 26 3t27-.4 30-.1 26 .1 30 .4 28-.5 31 .4 25-.3 24 .1 28 .1 30-.3 25 .1 28 .1 29 .5 25-.8 27 .4"/></svg>`;
export const underline = (cycles) =>
    svg('squiggle', `${cycles * 10 + 2} 7`, `<path d="M1 3.5${'q2.5-4 5 0t5 0'.repeat(cycles)}"/>`);

// A quill and a square bottle of ink, printed twice, slightly out of register.
const feather = 'M34.5 49C29 36 41 13 72.6 4.7Q73 18 63 29l-8 1 5.1 2.3Q51 43 34.5 49Z';
export const quill = svg(
    'quill drawing',
    '92 75',
    `
    <path d="${feather}" class="spot" transform="translate(3 2)"/>
    <path d="${feather}M25 59Q40 32 65 13M35.7 43q1-9.4 3.6-15M45.8 30l1.4-8M51.2 24.7l1.7-6.5"/>
    <path class="hatch" d="m37 47 5-8m-.7 6.8 7-11m-2.4 9.2 9-14.8m-3.8 11.6 5.2-8.1M61 27l9.6-15.7M56.4 27.7l8-13M48 33l7-1.7M43 38l8-2"/>
    <path class="stock" d="M13 43v6l-6 5q-1 1-1 4l1 9q0 3 4 3h24q4 0 3-4l-.8-10q0-2-2-3l-6-4-1-6Z"/>
    <path class="solid" d="M7.5 57q8 1 16 0t12.4.1l1 10.2q-.3 1.4-2 1.5L10 69q-1.9 0-2-2Z"/>
    <path class="stock" d="M11 43a10 2.4 0 0 1 19 0v3a10 2.4 0 0 1-19 0Z"/>
    <path class="hatch" d="M11 43q10 3 19-.3M14 50l-5 5m9-5-5 5m9-5-5 5m8-5-4 5m7-4-3 4"/>
    <path class="reverse" d="M11.4 60.3l.6 4.5m2.8-4.4.4 2.7"/>
    <path d="M3 70q17 1 42 0m3.5-.1h6"/>
    ${star(17, 23)}${star(73.5, 43, 0.85)}
    <path class="specks" d="M8 31h.1m16-16h.1M76 34h.1M83 43h.1M48 55h.1M52 52h.1"/>`,
);

export const pencil = svg(
    'pencil drawing',
    '88 96',
    `
    <g transform="rotate(38,44,48)">
      <path class="spot" d="M40 3h14v72l-7 20-7-20Z"/>
      <path d="M37 1h14v72l-7 20-7-20Z M37 73l4-3 3 3 3-3 4 3m-10-3V13m6 57V13M37 12h14"/>
      <path class="solid" d="M37 1h14v7H37Zm5 85h4l-2 7Z"/>
    </g>`,
);

const catBook = `
    <path class="solid" d="M37 57C29 52 27 46 28 39l-1-15 11 8q7-2 14 0l9-10 1 15q8 12-1 24L43 67Z"/>
    <path class="stock" d="M31 41q5-5.5 10 0-4.8 5.7-10 0Zm15-.5q4.7-5.5 10 0-4 5.5-10 0Z"/>
    <path d="M36.5 39v3.2M51 38.4v3.5M31 45l-11-1.6m11 4-10 2m34-5 12-3m-12 5 11 1.2"/>
    <path class="reverse" d="m42 46 1.7 1 1.5-1"/>
    <path class="stock" d="M6 54Q25 52 44 61q15-11 38-11l2 25Q61 74 47 83l-7 .2Q23 77 5 79Z"/>
    <path class="stock" d="M9 49q20-1 35 11c9-9 22-14 35-14l1.3 25Q60 72 44 80 29 72 8 75Z"/>
    <path d="M43.5 60 44 80M13 56q13-.5 24 6M13 61q12 0 20 4M52 61q12-7 22-7M52 66q9-5 19-6"/>
    <path class="hatch" d="m12 73 4-6m1 6 3.5-5.5M22 73l3-5m2 6 3-5m1 6 3-5m2 6 3-4m23 2 6-9m-1 8 6-10m-1 9 5.5-9m-.5 8 2-3M8 77q14-1 28 3m17-2 28-5"/>
    <path class="stock" d="M30 54q-2-7 4-6 6 2 4 9-2 3-8-3ZM54 54q-1-7 5-7 6 0 4 5-6 6-9 2Z"/>
    ${star(13, 33, 0.85)}${star(75, 25)}<path class="specks" d="M17 22h.1M9 38h.1M70 13h.1M78 37h.1M65 19h.1"/>`;
const map = `
    <path class="stock" d="m6 36 23-10 27 8 22-9 5 46-23 10-26-9-25 9Z"/>
    <path d="m29 26 5 46m22-38 4 47M12 46l6-11 8 12-5-2-5 1Zm22-8 7 4 7-1M63 38l8-4M63 42l9-4M67 60l7 6m-7 0 7-7"/>
    <path stroke-dasharray="2 4" d="M17 67C34 57-1 50 38 53S27 87 65 63"/>
    <path class="hatch" d="m37 70 4-6m1 8 3-4m1 5 2-3m12 4 5-7m-1 10 6-9m-1 7 4-6m1 4 5-7"/>
    ${star(15, 21)}${star(54, 17, 0.75)}<path class="specks" d="M68 24h.1m5-7h.1M27 14h.1"/>`;
const letter = `
    <path class="stock" d="M7 28l69-6 5 48-70 7Z"/>
    <path d="m7 28 38 26 31-32M10 76l27-27m15 0 29 21"/>
    <circle cx="45" cy="52" r="9" class="solid"/>
    <path class="reverse" d="m41 52 3 3 5-7"/>
    <path class="hatch" d="m48 73 7-11m-1 10 6-10m-1 9 5-9m0 9 5-8m0 8 3-6m2 5 2-3"/>
    ${star(16, 16)}${star(68, 80, 0.8)}`;
const cup = `
    <path class="stock" d="M60 43Q85 30 79 51 74 61 59 63Zm2 5Q78 40 73 50 71 55 61 57Z"/>
    <ellipse class="stock" cx="39" cy="72" rx="34" ry="7"/>
    <path class="stock" d="M13 38q0 34 20 35 31 5 32-36Z"/>
    <ellipse class="stock" cx="39" cy="37" rx="26" ry="7"/>
    <ellipse class="solid" cx="39" cy="39" rx="21" ry="4"/>
    <path class="hatch" d="m40 72 14-23m-9 22 15-24m-9 22 12-18m-6 16 4-7M23 48q-.5 10 5 15"/>
    <path d="M31 26c7-5-8-9 0-16m12 14c8-5-6-7 1-14"/>
    ${star(72, 25)}${star(10, 18, 0.8)}`;

const subjects = [cup, letter, catBook, map];
const grounds = ['sage', 'straw', 'clay', 'dusk', 'plum', 'dark', 'olive'];
export function plate(version, mode, archived = false) {
    const number = Number.isSafeInteger(version) && version > 0 ? version : 1;
    const serial = String(number).padStart(2, '0');
    const index = number - 1 + (mode === 'gm' ? 2 : 0);
    const subject = archived ? subjects[index % subjects.length] : mode === 'gm' ? map : catBook;
    return `<span class="plate ${grounds[index % grounds.length]}" aria-hidden="true">
        <span class="serial">No. ${serial}</span>${svg('drawing', '88 88', subject)}</span>`;
}
