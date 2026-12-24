import type { Metadata } from 'next';
import '../index.css';

export const metadata: Metadata = {
  title: 'Gemstone — Certified Colored Gemstones & Bespoke High Jewelry',
  description:
    'Certified natural colored gemstones, interactive custom ring builder, and bespoke high jewelry atelier.',
  openGraph: {
    title: 'Gemstone — Certified Colored Gemstones & Bespoke High Jewelry',
    description:
      'Certified natural colored gemstones, interactive custom ring builder, and bespoke high jewelry atelier.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,400;0,500;0,600;1,400&family=Lato:wght@400;700&family=Red+Hat+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF9FD] text-[#2F3033] antialiased selection:bg-[#00271E] selection:text-white">
        {children}
      </body>
    </html>
  );
}
