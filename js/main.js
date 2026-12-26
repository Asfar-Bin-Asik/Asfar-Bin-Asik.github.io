const D = PORTFOLIO, P = D.profile;
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(Boolean));
  return n;
};
const svg = (tag, attrs = {}) => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
};
const link = l => el("a", { href: l.url, textContent: l.label, rel: "noopener",
  target: /^(#|mailto:)/.test(l.url) ? "_self" : "_blank" });

const nameEl = document.querySelector(".name");
if (P.logo) nameEl.append(el("img", { src: P.logo, alt: "RUET logo", className: "brand-logo" }));
nameEl.append(P.name);

const button = (url, text, cls) => Object.assign(link({ url, label: text }), { className: cls });
const links = [P.cv && button(P.cv, "Download CV", "outline")].filter(Boolean);

const main = document.querySelector("main");
main.append(el("div", { className: "band" },
  el("div", { className: "hero" },
    el("div", {}, el("h1", { textContent: P.name }), el("p", { className: "lead", textContent: P.intro }),
      el("div", { className: "links" }, ...links)),
    P.photo && el("img", { className: "photo", src: P.photo, alt: "Portrait of " + P.name }))));

// Draggable rocksalt cell: blue = Na, gold = Cl
function lattice() {
  const s = svg("svg", { viewBox: "-110 -105 220 210", class: "lattice", role: "img", "aria-label": "Rotatable NaCl lattice" });
  let angle = .6, last = null;
  const draw = () => {
    const ions = [];
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      const rx = x * Math.cos(angle) - z * Math.sin(angle), rz = x * Math.sin(angle) + z * Math.cos(angle);
      ions.push({ x: rx * 55, y: y * 55 + rz * 18, z: rz, cl: (x + y + z) & 1 });
    }
    s.replaceChildren(...ions.sort((a, b) => a.z - b.z).map(i =>
      svg("circle", { cx: i.x, cy: i.y, r: (i.cl ? 14 : 9) + i.z, fill: i.cl ? "#d98c32" : "#163f73", stroke: "#fff" })));
  };
  s.onpointerdown = e => { last = e.clientX; s.setPointerCapture(e.pointerId); };
  s.onpointermove = e => { if (last === null) return; angle += (e.clientX - last) / 80; last = e.clientX; draw(); };
  s.onpointerup = s.onpointercancel = () => last = null;
  draw();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    setInterval(() => { if (last === null) { angle += .012; draw(); } }, 50);
  return s;
}

const sections = { research: "Research", projects: "Projects and lab work", publications: "Publications",
  skills: "Skills", certificates: "Certificates", experience: "Experience and activities", education: "Education" };
for (const [id, title] of Object.entries(sections)) {
  if (!D[id]?.length) continue;
  const list = el("div", { className: "grid" }, ...D[id].map(e => el("article", { className: "entry" },
    e.image && el("img", { src: e.image, alt: e.title }),
    e.model === "nacl" && lattice(),
    el("h3", { textContent: e.title }),
    e.meta && el("p", { className: "meta", textContent: e.meta }),
    e.text && el("p", { textContent: e.text }),
    e.images?.length && el("div", { className: "gallery" }, ...e.images.map((src, i) =>
      el("a", { href: src, target: "_blank" }, el("img", { src, alt: e.title + ", photo " + (i + 1), loading: "lazy" })))),
    e.tags?.length && el("p", { className: "tags" }, ...e.tags.map(t => el("span", { textContent: t }))),
    e.url && link({ url: e.url, label: e.linkText || "View details" }))));
  main.append(el("section", { id, className: "block" }, el("h2", { textContent: title }), list));
  document.querySelector("nav").append(link({ url: "#" + id, label: title }));
}
const icons = { Email: "fa-solid fa-envelope", LinkedIn: "fa-brands fa-linkedin", GitHub: "fa-brands fa-github",
  ResearchGate: "fa-brands fa-researchgate", Facebook: "fa-brands fa-facebook", YouTube: "fa-brands fa-youtube" };
const social = D.links.map(l => {
  const a = link(l);
  a.textContent = "";
  a.append(el("i", { className: icons[l.label] || "fa-solid fa-link", ariaHidden: "true" }),
    l.label === "Email" ? P.email : l.label);
  return a;
});
const footer = document.querySelector("footer");
footer.id = "contact";
footer.append(el("h2", { textContent: "Get in touch" }), el("div", { className: "social" }, ...social),
  el("p", { textContent: "© " + new Date().getFullYear() + " " + P.name }));
document.querySelector("nav").append(link({ url: "#contact", label: "Contact" }));
