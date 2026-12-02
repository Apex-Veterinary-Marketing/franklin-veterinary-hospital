// Dynamic endpoint (not a static public/llms.txt) so it's generated from the
// same config singleton and content collections as the rest of the site,
// per Skeleton-Build-Spec.md §10 ("an llms.txt file at the site root,
// favoring structured Q&A-shaped content"). This is the structural half of
// that requirement — real per-client narrative copy (practice voice,
// differentiators) is still a content/authoring task at launch, not
// something this endpoint can generate; see Plan.md §8.
import type { APIRoute } from "astro";
import { getSiteInfo } from "../lib/data/site";
import { getSitePages } from "../lib/data/sitePages";

// Franklin's services, team and info pages are static pages on the old Webflow site (no Services /
// Doctors CMS collections), so this lists the site's real pages and posts (lib/data/sitePages).
export const GET: APIRoute = async ({ site }) => {
  const base = site!;
  const url = (path: string) => new URL(path, base).href;
  const [siteInfo, pages] = await Promise.all([getSiteInfo(), getSitePages()]);

  const lines: string[] = [];
  lines.push(`# ${siteInfo.practiceName}`);
  lines.push("");
  const summary = siteInfo.businessDescription || `Veterinary practice${siteInfo.cityState ? ` in ${siteInfo.cityState}` : ""}.`;
  const location = siteInfo.address || siteInfo.addressLine2;
  lines.push(`> ${summary}${location ? ` ${location}` : ""}${siteInfo.phoneNumber ? ` · ${siteInfo.phoneNumber}` : ""}`);
  lines.push("");
  const section = (title: string, list: typeof pages) => {
    if (!list.length) return;
    lines.push(`## ${title}`);
    for (const p of list) lines.push(`- [${p.title}](${url(p.url)})${p.description ? `: ${p.description}` : ""}`);
    lines.push("");
  };
  const isService = (u: string) => /^\/(services|surgery|dental-care)\//.test(u);
  section("Pages", pages.filter((p) => p.kind === "page" && !isService(p.url)));
  section("Services", pages.filter((p) => p.kind === "page" && isService(p.url)));
  section("Blog", pages.filter((p) => p.kind === "post"));

  const body = lines.join("\n").trimEnd() + "\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
