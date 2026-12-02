// The /search page's index: every page and post (title, URL, summary, plain text).
import type { APIRoute } from "astro";
import { getSitePages } from "../lib/data/sitePages";

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await getSitePages()), { headers: { "Content-Type": "application/json; charset=utf-8" } });
