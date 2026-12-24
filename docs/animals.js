/* Drawn animals, so no real listing photo is ever used. Light comes from the top left. */
let animalId = 0;
function animalArt({ cat, c = "#e58a2e", c2 = "#fff", dark = "#b8611a", mark = "none", ear = "up", eye = "#4a7a2c" }) {
  const id = "an" + ++animalId, ink = "#2b1a33";
  const head = cat ? "M38 118C34 76 62 58 100 58s66 18 62 60c-3 32-30 48-62 48s-59-16-62-48z" : "M44 104C42 66 66 48 100 48s58 18 56 56c-1 22-10 34-22 44-8 14-20 22-34 22s-26-8-34-22c-12-10-21-22-22-44z";
  const body = cat ? "M46 210c0-40 20-62 54-62s54 22 54 62z" : "M38 210c0-46 24-66 62-66s62 20 62 66z";
  const ears = cat
    ? `<path d="M42 100C36 70 36 44 42 26c18 8 34 20 44 36z" fill="${mark === "tux" || mark === "cap" ? dark : c}"/><path d="M158 100c6-30 6-56 0-74-18 8-34 20-44 36z" fill="${dark}"/><path d="M49 82c-3-16-3-29 0-40 10 6 18 13 24 22zM151 82c3-16 3-29 0-40-10 6-18 13-24 22z" fill="#f3a9a5"/>`
    : ear === "up"
      ? `<path d="M50 84C40 58 42 32 52 16c18 10 28 24 34 42z" fill="${c}"/><path d="M150 84c10-26 8-52-2-68-18 10-28 24-34 42z" fill="${dark}"/><path d="M57 66c-4-14-3-25 1-34 9 7 14 15 18 25zM143 66c4-14 3-25-1-34-9 7-14 15-18 25z" fill="#f3a9a5"/>`
      : "";
  const flop = !cat && ear !== "up" ? `<path d="M62 56C40 50 24 66 22 92c-1 22 6 38 18 40 14 1 18-20 20-40 1-14 4-24 2-36z" fill="${dark}"/><path d="M138 56c22-6 38 10 40 36 1 22-6 38-18 40-14 1-18-20-20-40-1-14-4-24-2-36z" fill="${dark}"/>` : "";
  const marks = {
    none: "", stripes: `<path d="M100 56v26M84 58l4 20M116 58l-4 20M40 112l20 4M40 128l20-1M160 112l-20 4M160 128l-20-1" stroke="${dark}" stroke-width="7" stroke-linecap="round" fill="none"/>`,
    patch: `<path d="M100 40c40-6 70 20 66 66-14 12-44 14-56-4-8-14-14-40-10-62z" fill="${dark}"/>`,
    tux: `<path d="M20 30h160v70c-20 14-44 10-62-8-8-8-14-24-18-34-4 10-10 26-18 34-18 18-42 22-62 8z" fill="${dark}"/>`,
    cap: `<path d="M20 30h160v68c-26 8-50-4-80-4s-54 12-80 4z" fill="${dark}"/>`, brows: `<ellipse cx="76" cy="84" rx="8" ry="5" fill="${c2}"/><ellipse cx="124" cy="84" rx="8" ry="5" fill="${c2}"/>`
  }[mark];
  const eyes = [72, 128].map(x => cat
    ? `<ellipse cx="${x}" cy="108" rx="13" ry="13" fill="${eye}"/><ellipse cx="${x}" cy="108" rx="6" ry="11" fill="${ink}"/><circle cx="${x - 4}" cy="103" r="3.5" fill="#fff"/>`
    : `<circle cx="${x + (x < 100 ? 4 : -4)}" cy="102" r="10" fill="${ink}"/><circle cx="${x + (x < 100 ? 1 : -7)}" cy="98" r="3.5" fill="#fff"/>`).join("");
  const face = cat
    ? `<ellipse cx="88" cy="136" rx="17" ry="13" fill="${c2}"/><ellipse cx="112" cy="136" rx="17" ry="13" fill="${c2}"/><path d="M93 124h14l-7 8z" fill="#d9646e"/><path d="M100 132v5c-3 6-10 6-13 2M100 137c3 6 10 6 13 2" stroke="${ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M66 132l-34-6M66 139l-34 4M134 132l34-6M134 139l34 4" stroke="${ink}" stroke-width="1.6" opacity=".55"/>`
    : `<path d="M72 138c0-20 12-30 28-30s28 10 28 30-12 32-28 32-28-12-28-32z" fill="${c2}"/><path d="M90 150c2 14 4 20 10 20s8-6 10-20z" fill="#e2707c"/><path d="M86 119c0-6 28-6 28 0 0 8-8 13-14 13s-14-5-14-13z" fill="${ink}"/><ellipse cx="95" cy="118" rx="4" ry="2" fill="#fff" opacity=".6"/><path d="M100 132v12c-5 8-15 7-18 1M100 144c5 8 15 7 18 1" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  return `<g><clipPath id="${id}"><path d="${head}"/></clipPath><path d="${body}" fill="${c}"/><path d="M100 146c30 0 ${cat ? "54 20 54 64" : "62 20 62 66"}h-40c4-30-2-50-14-66z" fill="${dark}" opacity=".45"/><path d="M78 166c6 26 38 26 44 0l6 44H72z" fill="${c2}"/>${ears}<path d="${head}" fill="${c}"/><g clip-path="url(#${id})">${marks}<path d="M150 40c20 50 10 100-40 134h70V40z" fill="${ink}" opacity=".1"/><path d="M52 90c4-20 18-32 38-34" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/></g>${flop}${face}${eyes}<path d="M${cat ? "62 164c22 14 54 14 76 0l2 9c-24 15-56 15-80 0z" : "58 162c26 18 58 18 84 0l3 11c-28 18-62 18-90 0z"}" fill="#d1214a"/><circle cx="100" cy="${cat ? 182 : 185}" r="7" fill="#ffc533" stroke="#b8860b" stroke-width="1.5"/></g>`;
}
const animalSvg = (o, label) => `<svg viewBox="0 0 200 200" role="img" aria-label="${label}">${animalArt(o)}</svg>`;
