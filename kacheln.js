// Azulejo-Kacheln: jede Kategorie hat ein eigenes Viertelmotiv, das viermal gedreht wird.
(function () {
  const MOTIV = {
    AL: (a, b) => `<path d="M0 0h13A13 13 0 0 1 0 13z" fill="${a}"/><path d="M0 0h6A6 6 0 0 1 0 6z" fill="${b}"/><path d="M20 9v11H9A11 11 0 0 1 20 9z" fill="${a}"/>`,
    RE: (a, b) => `<path d="M20 20 2 12l10 0V2z" fill="${a}"/><path d="M20 20 12 12 20 1z" fill="${b}"/>`,
    ES: (a, b) => `<path d="M20 20C8 20 4 14 4 4 14 4 20 8 20 20z" fill="${b}"/><path d="M0 11C6 11 9 14 9 20H0z" fill="${a}"/><path d="M11 0c0 6 3 9 9 9V0z" fill="${a}"/>`,
    NA: (a, b) => `<path d="M20 20C10 19 3 12 1 1c11 2 18 9 19 19z" fill="${a}"/><path d="M3 3l14 14" stroke="#fff" stroke-width="1.4"/><circle cx="17" cy="4" r="2.6" fill="${b}"/><circle cx="4" cy="17" r="2.6" fill="${b}"/>`,
    KU: (a, b) => `<path d="M20 20V2A18 18 0 0 0 2 20z" fill="${a}"/><path d="M20 20V8A12 12 0 0 0 8 20z" fill="#fff"/><path d="M20 20v-7a7 7 0 0 0-7 7z" fill="${b}"/><path d="M0 0h7L0 7z" fill="${b}"/>`,
    GE: (a, b) => `<path d="M0 0h20v5H5v15H0z" fill="${a}"/><path d="M10 10h10v10H10z" fill="${b}"/><path d="M14 20a6 6 0 0 1 6-6v6z" fill="#fff"/>`,
    WI: (a, b) => `<path d="M20 1A19 19 0 0 0 1 20h4A15 15 0 0 1 20 5z" fill="${a}"/><path d="M20 9A11 11 0 0 0 9 20h4a7 7 0 0 1 7-7z" fill="${a}"/><circle cx="4" cy="4" r="3.4" fill="${b}"/>`,
    SO: (a, b) => `<path d="M0 0h10L0 10zM20 0v10L10 20H0z" fill="${a}"/><path d="M20 13v7h-7z" fill="${b}"/>`,
    AR: (a, b) => `<path d="M20 2v6h-6v6H8v6H2v-6h6V8h6V2z" fill="${a}"/><path d="M20 14v6h-6z" fill="${b}"/><path d="M0 0h5v5H0z" fill="${b}"/>`,
    ER: (a, b) => `<path d="M20 20A18 18 0 0 1 2 2a18 18 0 0 1 18 18z" fill="${b}"/><path d="M20 20C16 12 10 6 2 2c0 10 8 18 18 18z" fill="${a}"/><path d="M12 0h8v6z" fill="${a}"/><path d="M0 12v8h6z" fill="${a}"/>`
  };
  const FARBEN = [['#b5121b', '#ffc52b'], ['#1d3f94', '#ffc52b'], ['#ffc52b', '#b5121b'], ['#b5121b', '#1d3f94']];
  window.kachel = function (kat, nr, klasse) {
    const [a, b] = FARBEN[nr % FARBEN.length];
    const q = MOTIV[kat](a, b);
    const viertel = [0, 90, 180, 270].map(w => `<g transform="rotate(${w} 20 20)">${q}</g>`).join('');
    return `<svg class="kachel ${klasse || ''}" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M0 0h40v40H0z" fill="#fff"/>${viertel}</svg>`;
  };
})();
