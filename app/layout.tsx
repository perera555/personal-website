import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { getContent } from "@/lib/content";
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
  const displayName = profile.shortName || profile.name;
const title = `${displayName} - IT Director & Technology Professional`;
const description = `Meet ${displayName} (${profile.name}), an IT Director and technology professional with over 15 years of experience in IT administration, banking operations, data management and business leadership across Sri Lanka and Australia.`;
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s — ${profile.shortName || profile.name}` },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name, url: getSiteUrl() }],
    creator: profile.name,
    keywords: [...nameVariants(profile.name, profile.shortName), profile.role, profile.company, "personal website", "blog", ...profile.locations].filter(Boolean),
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description: profile.tagline,
      type: "profile",
      siteName: profile.name,
      locale: "en_AU",
    },
    twitter: { card: "summary_large_image", title, description: profile.tagline },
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
