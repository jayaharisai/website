import type { Metadata, Viewport } from "next";
import { DM_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

// used to show a project's typeface in its design section; fetched only when shown
const project = DM_Sans({
  subsets: ["latin"],
  variable: "--font-project",
  preload: false,
});

export const metadata: Metadata = {
  title: "Tothala Jayaharisai | Senior AI Engineer",
  description:
    "Jay is a Senior AI Engineer who builds, breaks and learns until hard problems feel simple.",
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
    <html lang="en" className={`${sans.variable} ${project.variable}`}>
      <body>{children}</body>
    </html>
  );
}
