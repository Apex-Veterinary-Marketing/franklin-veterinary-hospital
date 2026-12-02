// Interaction check for the inner pages (run through scripts/cdp-eval.mjs on the live site and the
// rebuild): FAQ accordion, team bio open/close, gallery hover + lightbox, service-box / blog-card hover.
// Real CDP mouse events; returns states so the two runs can be diffed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), cs.display, Math.round(+cs.opacity * 100) / 100, cs.transform]; };
const at = async (el, click) => {
  el.scrollIntoView({ block: "center" });
  await sleep(500);
  const b = el.getBoundingClientRect();
  const x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, 20);
  await __cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  if (click) for (const type of ["mousePressed", "mouseReleased"]) await __cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
};
const away = () => __cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: 2, y: 300 });
const out = {};
const faq = document.querySelector(".faq-trigger");
if (faq) {
  out.faqStart = [...document.querySelectorAll(".faq-content")].slice(0, 3).map(r);
  await at(faq.querySelector(".faq-header"), true); await sleep(600);
  out.faqOpen = [r(faq.querySelector(".faq-content")), r(document.querySelectorAll(".faq-trigger")[1])];
  await at(faq.querySelector(".faq-header"), true); await sleep(600);
  out.faqClosed = r(faq.querySelector(".faq-content"));
}
const bio = document.querySelector(".read-bio");
if (bio) {
  out.bioStart = r(bio.parentElement.querySelector(".team-bio-more"));
  await at(bio, true); await sleep(900);
  const more = bio.parentElement.querySelector(".team-bio-more");
  out.bioOpen = r(more);
  await at(more.querySelector(".button-light"), true); await sleep(900);
  out.bioClosed = r(more);
}
const box = document.querySelector(".gallery-image-box");
if (box) {
  await at(box, false); await sleep(900);
  out.galleryHover = [r(box.querySelector(".gallery-image-box-hover")), r(box.querySelector(".gallery-image"))];
  await away(); await sleep(900);
  out.galleryOut = [r(box.querySelector(".gallery-image-box-hover")), r(box.querySelector(".gallery-image"))];
}
for (const sel of [".service-box-link", ".blog-item"]) {
  const el = document.querySelector(sel);
  if (!el) continue;
  await at(el, false); await sleep(900);
  out[sel + " hover"] = r(el);
  await away(); await sleep(900);
  out[sel + " out"] = r(el);
}
const lb = document.querySelector(".w-lightbox");
if (lb) {
  await at(lb, true); await sleep(1500);
  const img = document.querySelector(".w-lightbox-backdrop img.w-lightbox-image, .lb:not([hidden]) img");
  out.lightbox = img ? [img.getAttribute("src").split("/").pop().replace(/^[0-9a-f]{24}_/, "").replace(/%20/g, "-").toLowerCase(), !!img.offsetParent] : null;
}
return out;
