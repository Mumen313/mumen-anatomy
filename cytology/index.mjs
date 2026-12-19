import a from './ch1.mjs'; import b from './ch2.mjs'; import c from './ch3.mjs';
export const CHAPTERS = [...a, ...b, ...c].map((ch, i) => ({ ...ch, no: i + 1 }));
