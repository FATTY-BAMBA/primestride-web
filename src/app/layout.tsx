import type { Metadata } from "next";
import "./globals.css";
import "./interactive.css";

export const metadata: Metadata = {
  title: "PrimeStride AI · 首越人工智慧",
  description: "AI products and custom software for businesses and schools, built in Taipei. Explore examples in operations, HR, education, customer service and marketing.",
  metadataBase: new URL("https://www.primestrideai.com"),
  openGraph: {
    title: "PrimeStride AI · 首越人工智慧",
    description:
      "AI products and custom software for businesses and schools, built in Taipei. Explore examples in operations, HR, education, customer service and marketing.",
    url: "https://www.primestrideai.com",
    siteName: "PrimeStride AI",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrimeStride AI · 首越人工智慧",
    description:
      "AI products and custom software for businesses and schools, built in Taipei. Explore examples in operations, HR, education, customer service and marketing.",
  },
};

const fontVariables = {
  "--font-bricolage": 'StrideSans, "Avenir Next", "Segoe UI", Arial, sans-serif',
  "--font-plex": 'StrideSans, "Segoe UI", Arial, sans-serif',
  "--font-plex-mono": '"SFMono-Regular", Consolas, "Liberation Mono", monospace',
  "--font-noto-tc": '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
} as React.CSSProperties;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body style={fontVariables}>{children}</body>
    </html>
  );
}
