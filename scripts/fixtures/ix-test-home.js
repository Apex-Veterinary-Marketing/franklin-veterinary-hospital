// Interaction check for the homepage (run through scripts/cdp-eval.mjs on the live site and the rebuild).
// Real CDP mouse clicks; returns the resulting rects/states so the two runs can be diffed.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), cs.display, Math.round(+cs.opacity * 100) / 100]; };
const click = async (el) => {
  el.scrollIntoView({ block: "center" });
  await sleep(400);
  const b = el.getBoundingClientRect();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await __cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
};
const out = {};
const wide = innerWidth >= 992;
if (!wide) {
  await click(document.querySelector(".navbar .w-nav-button"));
  await sleep(800);
  out.menuOpen = [...document.querySelectorAll(".nav-menu > *")].map(r);
  out.overlay = r(document.querySelector(".w-nav-overlay"));
  const dd = [...document.querySelectorAll(".nav-menu .w-dropdown-toggle")].find((t) => t.offsetParent && /about/i.test(t.textContent));
  if (dd) { await click(dd); await sleep(500); out.ddInMenu = [...dd.parentElement.querySelectorAll(".w-dropdown-list > *")].map(r); out.menuAfterDd = [...document.querySelectorAll(".nav-menu > *")].map(r); }
  await click(document.querySelector(".navbar .w-nav-button"));
  await sleep(800);
  out.menuClosed = r(document.querySelector(".nav-menu"));
} else {
  const svc = [...document.querySelectorAll(".nav-menu .w-dropdown-toggle")].find((t) => /services/i.test(t.textContent));
  await click(svc); await sleep(400);
  out.services = [...svc.parentElement.querySelector(".w-dropdown-list").children].map(r);
  const nested = svc.parentElement.querySelector(".w-dropdown-list .w-dropdown-toggle");
  if (nested) { await click(nested); await sleep(400); out.nested = [...nested.parentElement.querySelector(".w-dropdown-list").children].map(r); }
  await click(document.querySelector(".hero")); await sleep(400);
  out.closed = r(svc.parentElement.querySelector(".w-dropdown-list"));
}
// review widget
await click(document.querySelector(".main-wrapper .rm-trigger"));
await sleep(1000);
out.rmOpen = [r(document.querySelector(".rm-wrapper.main")), r(document.querySelector(".rm-modal.main"))];
await click(document.querySelector(".rm-wrapper.main .rm-options-link-block.like"));
await sleep(1000);
out.rmLike = [".rm-content._1", ".rm-content._2", ".rm-content._3", ".rm-pet.neutral", ".rm-pet.happy"].map((s) => r(document.querySelector(".rm-wrapper.main " + s)));
await click(document.querySelector(".rm-wrapper.main .close"));
await sleep(1000);
out.rmClosed = r(document.querySelector(".rm-wrapper.main"));
// gallery lightbox
await click(document.querySelector(".home-gallery-lightbox-link"));
await sleep(1200);
const img = document.querySelector(".w-lightbox-backdrop img, .lb:not([hidden]) img");
out.lightbox = img ? [img.getAttribute("src").split("/").pop().replace(/^[0-9a-f]{24}_/, "").toLowerCase(), !!img.offsetParent] : null;
return out;
