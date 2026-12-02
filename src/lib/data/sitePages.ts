// Every page of the site with its title/description/text, for /search and llms.txt.
// Static pages come from src/lib/data/portedPages.json (written by scripts/make-static-pages.py
// from the live pages' <head>), posts from the blog collection.
import portedPages from "./portedPages.json";
import { getAllPosts, postHref } from "./blog";
import { stripHtml } from "../utils/stripHtml";

const ported = import.meta.glob<string>("../../ported/**/*.html", { query: "?raw", import: "default", eager: true });
const textOf = (route: string) => {
  const html = ported[`../../ported${route === "/" ? "/home" : route}.html`] ?? "";
  return stripHtml(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ""));
};
const clean = (title: string) => title.replace(/\s*[I|]\s*Franklin Veterinary Hospital\s*$/i, "").trim();

export interface SitePage { url: string; title: string; description: string; text: string; kind: "page" | "post" }

export async function getSitePages(): Promise<SitePage[]> {
  const pages: SitePage[] = [
    { url: "/", title: "Home", description: "Did You Search For \"Vet Near Me\"? We've Got You Covered. Franklin Veterinary Hospital Has Quality Vet Care In Franklin Call Us Today", text: textOf("/"), kind: "page" },
    ...portedPages.map((p) => ({ url: p.route, title: p.h1 || clean(p.title), description: p.description, text: textOf(p.route), kind: "page" as const })),
    { url: "/blog", title: "Blog", description: "Stay Updated With The Latest News And Information In Veterinary Care In Franklin, NC.", text: "", kind: "page" },
  ];
  for (const post of await getAllPosts()) {
    pages.push({ url: postHref(post), title: post.data.name, description: post.data.postSummary || post.data.metaDescription || "", text: stripHtml(post.body ?? ""), kind: "post" });
  }
  return pages;
}
