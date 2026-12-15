// The hero banner: TELL ONCE in a box-drawing block font, drawn by hand (no figlet at build time).
// Each letter is six rows of equal width. word() sets the letters side by side, as figlet does.
const L = {
  T: ['████████╗', '╚══██╔══╝', '   ██║   ', '   ██║   ', '   ██║   ', '   ╚═╝   '],
  E: ['███████╗', '██╔════╝', '█████╗  ', '██╔══╝  ', '███████╗', '╚══════╝'],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
  O: [' ██████╗ ', '██╔═══██╗', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  N: ['███╗   ██╗', '████╗  ██║', '██╔██╗ ██║', '██║╚██╗██║', '██║ ╚████║', '╚═╝  ╚═══╝'],
  C: [' ██████╗', '██╔════╝', '██║     ', '██║     ', '╚██████╗', ' ╚═════╝'],
};

export const word = (w) =>
  L[w[0]].map((_, row) => [...w].map((ch) => L[ch][row]).join('')).join('\n');

export const BANNER = { tell: word('TELL'), once: word('ONCE') };
