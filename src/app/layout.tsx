
import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";


const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-body",
});

import ConditionalWrapper from '../components/ConditionalWrapper';

export const metadata: Metadata = {
  title: "Mothilal Fabrication & Erection",
  description: "Enterprise Operations Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className={`${outfit.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <ConditionalWrapper>
          {children}
        </ConditionalWrapper>
      </body>
    </html>
  );
}
