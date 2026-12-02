// Helpers for the markup ported from the live Webflow site.

/**
 * Webflow marks every link that points at the page being viewed with
 * `aria-current="page"` and the class `w--current`. The ported header/footer
 * come from one saved page, so clear its marks and set them for `pathname`.
 */
export function markCurrent(html: string, pathname: string) {
  const here = pagePath(pathname);
  return html
    .replace(/ aria-current="page"/g, "")
    .replace(/ w--current/g, "")
    .replace(/<a ([^>]*?)href="([^"]*)"([^>]*?)>/g, (tag, before, href, after) => {
      const target = href.replace(/^https?:\/\/(www\.)?franklinvethospital.com/, "").replace(/\/+$/, "") || "/";
      if (target !== here) return tag;
      const withClass = /class="/.test(before + after)
        ? tag.replace(/class="([^"]*)"/, 'class="$1 w--current"')
        : tag;
      return withClass.replace(`href="${href}"`, `href="${href}" aria-current="page"`);
    });
}

/**
 * The page's public URL path. Pages build as files (astro.config: build.format "file", so the
 * live Webflow URLs are kept: /contact-us, not /contact-us/), which makes Astro.url.pathname
 * "/contact-us.html" at build time; this turns it back into "/contact-us" ("/index.html" -> "/").
 */
export function pagePath(pathname: string) {
  return pathname.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "").replace(/\/+$/, "") || "/";
}
