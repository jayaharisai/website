import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { themeScript } from "@/lib/theme";
import avatar from "@/public/profile/avatar.jpg";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

// the italic accent words in large headlines
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-display",
});

// used to show a project's typeface in its design section; fetched only when shown
const project = DM_Sans({
  subsets: ["latin"],
  variable: "--font-project",
  preload: false,
});

// the public address; the deploy workflow passes it in
const site = new URL(process.env.SITE_URL || "http://localhost:3000");
const title = "Tothala Jayaharisai | Senior AI Engineer";
const description =
  "Jay is a Senior AI Engineer who builds, breaks and learns until hard problems feel simple.";

export const metadata: Metadata = {
  // only the origin: image paths already include the base path
  metadataBase: new URL(site.origin),
  title,
  description,
  alternates: { canonical: site.href },
  // the card shown when the link is shared
  openGraph: {
    type: "profile",
    url: site.href,
    title,
    description,
    images: [{ url: avatar.src, width: avatar.width, height: avatar.height, alt: "Tothala Jayaharisai" }],
  },
  twitter: { card: "summary", title, description, images: [avatar.src] },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // lets the opened card reach the edges on phones with a notch
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // the script may set the theme before React starts
    <html lang="en" className={`${sans.variable} ${display.variable} ${project.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
