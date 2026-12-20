// Textos ES/EN. El español vive en src/pages/index.astro (sin JS se ve en español).
const en = {
  skip: "Skip to content",
  h1: "Every corner, ready to tell its story",
  lead: "Sibela turns any space into a conversational audio guide. Visitors listen, ask, and discover, at their own pace, in their own language.",
  cta: "Request a demo",
  motto: "Listen. Ask. Discover.",
  valueTitle: "Listen. Ask. Discover.",
  v1h: "Listen.", v1: "Guided narration led by the place itself, with no rigid script or leaflet to read.",
  v2h: "Ask.", v2: "Every visitor can ask what interests them and get an answer on the spot, in Sibela's voice.",
  v3h: "Discover.", v3: "The conversation adapts: more detail for those who want it, the essentials for those in a hurry.",
  howTitle: "How it works",
  s1: "Sibela is activated at your site.",
  s2: "The visitor listens to the introduction and asks questions by voice.",
  s3: "Sibela answers with information about the place, in multiple languages.",
  forTitle: "Who it's for",
  forLead: "Built for places with a story to tell and visitors who want more than a sign:",
  a1: "Museums and other monuments", a2: "Town councils and tourist offices", a3: "Churches and parishes",
  forOther: "Is your space different? Tell us in the form.",
  formTitle: "Request a demo",
  fName: "Name", fEmail: "Email", fOrg: "Organization", fType: "Type of site", fMsg: "Message (optional)",
  t1: "Museum or monument", t2: "Town council or tourist office", t3: "Church or parish", t4: "Other",
  consent: "By submitting this form, you agree we may use your data to respond to your inquiry.",
  send: "Send"
};
const nodes = [...document.querySelectorAll("[data-i18n]")];
// Nodes with data-en carry their own English text (built at build time from env variables).
for (const n of nodes) if (n.dataset.en) en[n.dataset.i18n] = n.dataset.en;
const es = Object.fromEntries(nodes.map((n) => [n.dataset.i18n, n.textContent]));
const titles = { es: document.title, en: "Sibela · Every corner, ready to tell its story" };

function setLang(lang) {
  const dict = lang === "en" ? en : es;
  for (const n of nodes) n.textContent = dict[n.dataset.i18n];
  document.documentElement.lang = lang;
  document.title = titles[lang];
  for (const b of document.querySelectorAll("[data-set-lang]")) b.setAttribute("aria-pressed", String(b.dataset.setLang === lang));
  try { localStorage.setItem("lang", lang); } catch {}
}
for (const b of document.querySelectorAll("[data-set-lang]")) b.addEventListener("click", () => setLang(b.dataset.setLang));
let saved = null;
try { saved = localStorage.getItem("lang"); } catch {}
const initial = saved || (navigator.language || "es").slice(0, 2);
if (initial === "en") setLang("en");
