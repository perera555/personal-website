import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/components/og-card";
import { getContent } from "@/lib/content";
import { displayName, professionalTitle } from "@/lib/identity";

// The picture shown when the website is shared on LinkedIn, Facebook, WhatsApp, etc.
export const alt = "Dhanushka Perera — IT Director & Technology Professional";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const { profile } = await getContent();
  return new ImageResponse(
    (
      <OgCard
        kicker={professionalTitle(profile)}
        title={displayName(profile)}
        subtitle={[profile.name, profile.company].filter(Boolean).join(" · ")}
        initials={profile.initials}
        footer={profile.locations.join("  ·  ")}
      />
    ),
    size,
  );
}
