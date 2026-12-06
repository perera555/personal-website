import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/page-header";
import { ContactPanel, RelatedPages } from "@/components/sections";
import { Container, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata, professionalTitle } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/contact",
    title: "Contact",
    description: `Get in touch with ${displayName(profile)}, ${professionalTitle(profile)}. Send a message or connect on LinkedIn.`,
  });
}

export default async function ContactPage() {
  const c = await getContent();
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="relative flex-1 overflow-hidden">
        <div aria-hidden className="glow -top-48 left-1/3 size-[30rem] opacity-50" />
        <Container className="relative pt-10 pb-20">
          <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
          <div className="rise mt-10">
            <ContactPanel c={c} headingLevel={1} />
          </div>
        </Container>
        <RelatedPages items={relatedTo("/contact")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
