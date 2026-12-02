// Per-client Gravity Forms EMBED SNIPPETS — added 2026-09-21 (audit item
// A1). GravityFormEmbed.astro (§6, §8 of Skeleton-Build-Spec.md) was a
// static placeholder in all 6 places it's used, with no mechanism for a
// client's real form to appear at all.
//
// STAGE 1 (this file): a plain <iframe> pointing at a minimal WordPress
// page that hosts the real form (its shortcode rendered on the WP side,
// where shortcodes actually work) — confirmed as the mechanism for now.
// NOT a raw WordPress shortcode pasted directly: `[gravityform id="1"]`
// (what you'd copy straight out of the GF admin) only renders inside
// WordPress's own PHP pipeline and does nothing on a static Astro site —
// GravityFormEmbed detects that specific mistake and warns instead of
// silently showing broken bracket text.
//
// STAGE 2 (confirmed direction, not yet built): a native Astro-built form
// UI posting straight to the Gravity Forms REST API instead of an iframe —
// matches the client's design exactly instead of inheriting GF's own field
// styling. Tracked in Ideas.md idea #2 (needs a server-side proxy for the
// API consumer key/secret — idea #1's Cloudflare Worker is the natural fit
// — plus real per-client field-mapping work). Do that as its own build, not
// a silent replacement of this file's mechanism.
//
// This component also tolerates a JS-widget <script>-loader snippet, if a
// specific client's setup ever needs one instead of a plain iframe — a
// browser never executes a <script> tag that arrives via innerHTML/
// set:html, only ones created via the DOM API, so GravityFormEmbed
// re-creates and re-runs any script tags it finds. A no-op for the normal
// iframe case; there for the exception, not the rule.
//
// If a client's GF form has reCAPTCHA enabled, it's already part of the
// form itself (GF's own reCAPTCHA field) — it ships for free inside
// whatever snippet is pasted here, nothing extra to wire up in Skeleton for
// that case. (A separate, NOT-Gravity-Forms reCAPTCHA v3 Cloudflare Worker
// for fully custom one-off forms is a different, parked idea — see
// Ideas.md #1 — this file isn't that.)
//
// Key = the same `formId` string each <GravityFormEmbed formId="..."> call
// already uses. Current call sites (Skeleton-Build-Spec.md §8):
//   contact                 — /contact-us
//   appointment-request     — /appointment-request
//   general-information-request — /general-information-request
//   new-patient              — /online-forms
//   contact (again)          — the sitewide contact modal (BaseLayout)
//   reputation-feedback      — ReputationWidget's negative-feedback stage
//
// Leave a key out (or empty) and that form renders GravityFormEmbed's
// placeholder instead — safe to fill these in one at a time during client
// intake, never blocks a build.
export const gravityFormEmbeds: Record<string, string> = {
  // Franklin's forms on the agency's onboarding site, each duplicated from its "[PRACTICE] - …" template;
  // notifications go to franklinvethospital@gmail.com, each with a Gravity PDF named like the form.
  // The replica's pages embed them directly in src/ported/ (scripts/port-home.py GF_EMBEDS); these keys
  // are for the Skeleton components that look embeds up by name.
  // 1142: Franklin Veterinary Hospital - Appointment Request Form (Contact Us; hidden there, as on the live site)
  "appointment-request": `<iframe class="gfiframe" src="//onboarding.apexveterinarymarketing.com/gfembed/?f=1142" width="100%" height="500" frameborder="0" loading="lazy" title="Appointment request form"></iframe>`,
  // 1143: Franklin Veterinary Hospital - General Request Form (service-page sidebars; hidden there, as live)
  "general-information-request": `<iframe class="gfiframe" src="//onboarding.apexveterinarymarketing.com/gfembed/?f=1143" width="100%" height="500" frameborder="0" loading="lazy" title="General request form"></iframe>`,
  contact: `<iframe class="gfiframe" src="//onboarding.apexveterinarymarketing.com/gfembed/?f=1143" width="100%" height="500" frameborder="0" loading="lazy" title="Contact form"></iframe>`,
  // 1144: Franklin Veterinary Hospital - How'd We Do? Form (the "How did we do?" widget, every page)
  "reputation-feedback": `<iframe class="gfiframe" src="//onboarding.apexveterinarymarketing.com/gfembed/?f=1144" width="100%" height="500" frameborder="0" loading="lazy" title="How'd we do? feedback form"></iframe>`,
  // contact: `<iframe src="https://example.com/embed/contact-form/" title="Contact form" loading="lazy" style="width:100%;border:0;min-height:32rem;"></iframe>`,
};
