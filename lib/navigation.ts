// One list of the website's pages, used by the menu, footer, home page,
// "continue exploring" links and the sitemap.

export type PageLink = { href: string; label: string; text: string };

export const profilePages: PageLink[] = [
  { href: "/about", label: "About Me", text: "Who I am, where I'm based and the languages I speak." },
  { href: "/experience", label: "Career Experience", text: "15+ years across banking, IT and business operations." },
  { href: "/education", label: "Education & Qualifications", text: "Degrees, diplomas and professional certificates." },
];

export const expertisePages: PageLink[] = [
  { href: "/skills", label: "Skills & Expertise", text: "IT, business, data and people skills at a glance." },
  { href: "/it-technology", label: "IT & Technology", text: "IT administration, systems, security and data management." },
  { href: "/business-leadership", label: "Business Leadership", text: "Directing operations, strategy and compliance." },
  { href: "/companies", label: "Companies & Business", text: "The organisations and business activities I work with." },
];

export const resourcePages: PageLink[] = [
  { href: "/projects", label: "Projects & Portfolio", text: "Apps and projects I've built." },
  { href: "/blog", label: "Blog & Articles", text: "Stories and lessons from IT and business." },
  { href: "/cv", label: "CV", text: "Printable curriculum vitae and PDF download." },
];

export const contactPage: PageLink = { href: "/contact", label: "Contact", text: "Send a message or connect on LinkedIn." };

export const allPages = [...profilePages, ...expertisePages, ...resourcePages, contactPage];

/** Related pages for the bottom of a page, excluding the page itself. */
export function relatedTo(href: string, count = 3) {
  const order = [...profilePages, ...expertisePages, contactPage, ...resourcePages];
  const i = order.findIndex((p) => p.href === href);
  return [...order.slice(i + 1), ...order.slice(0, Math.max(i, 0))].filter((p) => p.href !== href).slice(0, count);
}
