import type { Metadata } from "next";
import { Cairo } from "next/font/google";

import "./globals.css";
import { dirFor } from "@/lib/i18n/config";
import { getDictionary, getLocale } from "@/lib/i18n/get-locale";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return {
    title: {
      default: `${dict.app.name} — ${dict.app.tagline}`,
      template: `%s | ${dict.app.name}`,
    },
    description: dict.app.description,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={dirFor(locale)}
      className={`${cairo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
