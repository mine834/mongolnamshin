import { SiteLanguageProvider, type SiteLang } from "../components/SiteLanguage";
import { cookies } from "next/headers";
import { CmsDataProvider } from "../components/MnCmsRender";
import { MnCmsSnapshotProvider } from "../components/MnCmsSnapshot";
import { loadCmsInitial } from "./cms-initial";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./khayah-unified.css";
import "./header-stable.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Avoid streaming an empty HTML shell while the CMS snapshot resolves.
export const instant = false;

export const metadata: Metadata = {
  title: "Mongol Namshin | Монгол Намшин",
  description: "Монгол Намшин — Монгол, Солонгосын аялал жуулчлал, бизнес, үйлчилгээний хамтын ажиллагаа.",
};

async function CmsReadyContent({ children }: { children: ReactNode }) {
  const cmsInitial = await loadCmsInitial();
  // MN_CMS_IMAGE_PRELOAD_V1: Give the browser the final CMS image URLs
  // before it parses and paints the page. This does not hide content.
  const wantedSources = new Set(['/director.jpg', '__MN_GLOBAL_HEADER_LOGO_V1__']);
  const imageRows = (cmsInitial.mn || []).filter(row =>
    row.kind === 'image' && wantedSources.has(row.source) &&
    /^https:\/\//.test(row.value)
  );
  const preloadImages = [...new Set(imageRows.map(row => row.value))].slice(0, 2);


  return (
    <>
      {preloadImages.map(src => (
        <link key={src} rel="preload" as="image" href={src} />
      ))}
      <CmsDataProvider data={cmsInitial}>
        <MnCmsSnapshotProvider data={cmsInitial}>
        {children}
        </MnCmsSnapshotProvider>
      </CmsDataProvider>
    </>
  );
}

export default async function RootLayout({
  children
}: LayoutProps<"/">) {
  const store = await cookies();
  const saved = store.get("mn-lang")?.value;
  const initialLang: SiteLang =
    saved === "en" || saved === "ko" ? saved : "mn";
  return (
    <html
      lang={initialLang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >

      <body className="min-h-full flex flex-col">
        <SiteLanguageProvider initialLang={initialLang}>
          <CmsReadyContent>{children}</CmsReadyContent>
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
