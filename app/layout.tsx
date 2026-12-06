import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { getContent } from "@/lib/content";
import { displayName, homeDescription, homeTitle, professionalTitle } from "@/lib/identity";
import { getSiteUrl, nameVariants } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  const name = displayName(profile);
  const role = professionalTitle(profile);
  const title = homeTitle(profile);
  const description = homeDescription(profile);
  const siteUrl = getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${name}` },
    description,
    applicationName: `${name} — ${role}`,
    authors: [{ name: profile.name, url: siteUrl }],
    creator: profile.name,
    keywords: [
      ...nameVariants(profile.name, profile.shortName),
      role,
      "IT Director",
      "Technology Professional",
      "IT Administration",
      "Banking Operations",
      "Data Management",
      "Business Leadership",
      profile.company,
      ...profile.locations,
    ].filter(Boolean),
    // No canonical here: each page sets its own, so pages never inherit the home page's.
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: `${name} — ${role}`,
      locale: "en_AU",
    },
    twitter: { card: "summary_large_image", title, description },
    // Google Search Console: paste the verification code into GOOGLE_SITE_VERIFICATION
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
