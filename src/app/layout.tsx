import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bytebeats.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ByteBeats — Stream Unlimited Music Free | Bollywood, Punjabi, Lo-Fi & YouTube Music",
    template: "%s | ByteBeats",
  },
  description:
    "Stream unlimited free music on ByteBeats. Listen to Bollywood hits, Punjabi bangers, Lo-Fi chill, 90s evergreen songs, and any YouTube track or playlist ad-free with live lyrics, sleep timer, and rain ambiance.",
  keywords: [
    "ByteBeats",
    "free music streaming",
    "online music player",
    "YouTube music player",
    "Bollywood songs online",
    "Punjabi songs",
    "Lo-Fi Hindi",
    "ad-free music web app",
    "listen music online free",
    "music player with lyrics",
  ],
  authors: [{ name: "ByteBeats" }],
  creator: "ByteBeats",
  publisher: "ByteBeats",
  applicationName: "ByteBeats",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "ByteBeats",
    title: "ByteBeats — Stream Unlimited Music Free",
    description:
      "Listen to Bollywood, Punjabi, Lo-Fi & YouTube tracks free with live lyrics, focus timer, and rain ambiance.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ByteBeats — Stream Unlimited Music Free",
    description:
      "Stream unlimited music free on ByteBeats with live lyrics, sleep timer, and YouTube playlist support.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full">
      <head>
        <meta name="theme-color" content="#0b0b0e" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "ByteBeats",
              url: SITE_URL,
              applicationCategory: "MusicApplication",
              operatingSystem: "Web, Android",
              description:
                "Stream unlimited free music online with live lyrics, focus timer, rain ambiance, and YouTube playlist support.",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "INR",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "ByteBeats",
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: `${SITE_URL}/?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Is ByteBeats free to stream music?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, ByteBeats is 100% free to stream unlimited Bollywood, Punjabi, Lo-Fi, 90s evergreen, and YouTube songs without any login.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Can I listen to songs with lyrics on ByteBeats?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, ByteBeats includes live synced lyrics, a sleep timer, focus mode, and rain ambiance for every track.",
                  },
                },
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full h-full bg-[#0b0b0e] text-gray-100 flex flex-col antialiased selection:bg-rose-500 selection:text-white">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5ZNM64RW"
          strategy="afterInteractive"
        />
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
