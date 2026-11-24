import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ByteBeats — Stream Unlimited Music Free",
  description: "Next-gen music streaming platform powered by YouTube IFrame API. Enjoy millions of songs, playlists, artist profiles, and personalized sound without login barriers.",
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
      </head>
      <body className="min-h-full h-full bg-[#0b0b0e] text-gray-100 flex flex-col antialiased selection:bg-rose-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
