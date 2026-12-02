// Site-wide config — NOT a content collection. Webflow models this as two
// CMS collections (Practice Information, Practice Social Links) but both
// are effectively singletons, not repeatable content. See
// Skeleton-Build-Spec.md §4.2. Per-client values get filled in here (or in
// a sibling .json this module imports) during client intake.
//
// NOTE (2026-09-08): direct social-profile links used to live here as a
// plain array (`socialLinks`). They're now their own real content
// collection (src/content/social-links/, accessed via
// getAllSocialLinks()) so each platform's icon renders from the inline-SVG
// library in src/lib/icons/social.ts instead of a name string — see
// content.config.ts. googleReviewsLink/facebookReviewsLink/yelpReviewLink
// below are a different thing (review-platform CTA links used by
// ReputationWidget), unaffected by that move.

export interface SiteInfo {
  practiceName: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+18635914728" — dialed, never displayed
  email?: string;
  address?: string; // street line — see showStreetAddress
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Publish the street address? Defaults to true, or to FALSE when mobileVet
  // is true (a mobile/home-based business usually works from a private home).
  // When false, getSiteInfo() drops address, addressLink and mapEmbedLink, so
  // no component, page or schema node can leak it; city/ZIP stay.
  // Confirm with the client at intake — never publish a home address by default.
  showStreetAddress?: boolean;
  mobileVet?: boolean;
  serviceAreaOfCoverage?: string; // comma-separated cities; becomes schema areaServed
  // Primary booking action — every "book" CTA (header button, service pages'
  // closing block, CTA bands) reads these instead of hard-coding a route.
  bookingUrl?: string;
  bookingLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours above is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML — formatted hours table, not a plain string
  afterHours?: string; // rich text/HTML
  mapEmbedLink?: string;
  googleReviewsLink?: string;
  facebookReviewsLink?: string;
  yelpReviewLink?: string;
  googleRating?: number; // static fallback shown until googleWidgetId is configured
  googleReviewCount?: number;
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char practice blurb, Footer's About Us column
  cityState?: string; // "[CITY, ST]" display string
  googleWidgetId?: string;
  gtmId?: string; // Google Tag Manager container id (rendered by GoogleTagManager.astro); from the live site's head custom code
  metaPixelId?: string; // Meta (Facebook) Pixel id, from the live site's head custom code
  // UserWay accessibility-widget account id. Optional override only — leave
  // unset to use the agency's own company-wide account (E6izlREqK3, baked
  // into AccessibilityWidget.astro as the default); set this only if a
  // specific client needs their own separate UserWay account.
  userwayAccountId?: string;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else. MUST be the real production domain (no trailing
  // slash) before launch, or canonical/sitemap URLs will point at the
  // placeholder below.
  // Schema.org @type for the site-wide Business node (see Skeleton-Build-Spec.md
  // §9/§14 item 8). Set it from intake — defaults to "VeterinaryCare", but a
  // non-clinic client (trainer, groomer, boarding) is NOT VeterinaryCare:
  // use e.g. ["LocalBusiness", "ProfessionalService"]. A mobile business
  // also sets mobileVet + serviceAreaOfCoverage (→ areaServed).
  businessSchemaType?: string | string[];
}

// Franklin's Webflow site (2021 build) has no Practice Information CMS record: these values come
// from the live site (header/footer/contact copy, head custom code, footer review-widget code).
export const siteInfo: SiteInfo = {
  practiceName: "Franklin Veterinary Hospital",
  phoneNumber: "(828) 369-8080",
  // Call-tracking line (given by the agency 2026-12-02): every tel: link dials it (phoneHref).
  callTrackingNumber: "+18283698080",
  email: "franklinvethospital@gmail.com",
  address: "2947 Georgia Rd",
  addressLine2: "Franklin, NC 28734",
  addressLocality: "Franklin",
  addressRegion: "NC",
  postalCode: "28734",
  addressLink: "https://goo.gl/maps/hiaRDtcBo9C8Qce38",
  cityState: "Franklin, NC",
  bookingUrl: "/contact-us",
  bookingLabel: "Contact Us",
  // Office hours exactly as the site footer shows them
  hours: "<p>Mon, Weds, Thurs, &amp; Fri<br>8:30 AM - 5:30 PM<br>Tues<br>8:30 AM - 12:00 PM<br>Closed for Lunch<br>1:00 - 2:00 pm</p>",
  afterHours: "<p>Please call our main phone number at (828) 369-8080, or contact MedVet Animal Emergency Hospital, 677 Brevard Road, Asheville, NC 28806, (828) 665-4399, or South Asheville Veterinary Emergency &amp; Specialty, 1836 Hendersonville Road, Asheville, NC 28803, (828) 210-8285.</p>",
  openingHoursSpecification: [
    { dayOfWeek: ["Monday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "17:30" },
    { dayOfWeek: ["Tuesday"], opens: "08:30", closes: "12:00" },
  ],
  mapEmbedLink: "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d13051.589846251216!2d-83.3979047!3d35.1342323!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xb3f03042349672c8!2sFranklin%20Veterinary%20Hospital%2C%20PA!5e0!3m2!1sen!2sgt!4v1628912616349!5m2!1sen!2sgt",
  googleReviewsLink: "https://search.google.com/local/writereview?placeid=ChIJ1RSR08IlWYgRyHKWNEIw8LM",
  // the review widget's "Leave a review on YELP" button (the footer social icon links the Yelp listing page)
  yelpReviewLink: "https://www.yelp.com/writeareview/biz/LGwsmNMynC2rfvUDlRwttQ?return_url=%2Fbiz%2FLGwsmNMynC2rfvUDlRwttQ&source=biz_details_war_button",
  googleWidgetId: "ChIJ1RSR08IlWYgRyHKWNEIw8LM",
  footerAbout: "Franklin Veterinary Hospital provides caring, down-to-earth, up-to-date veterinary care for dogs and cats in Franklin, NC.",
  gtmId: "GTM-N6X9PX83",
  url: "https://www.franklinvethospital.com",
  logoColor: "/images/site/logo-color.svg",
  logoWhite: "/images/site/logo-white.svg",
};
