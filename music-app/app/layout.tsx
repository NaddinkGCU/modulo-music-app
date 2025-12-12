import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionWrapper from "./SessionWrapper";
import localFont from "next/font/local";

const pixellari = localFont({
  src: [
    {
      path: '../public/fonts/Pixellari.woff2',
      weight: '400'
    }
  ],
  variable: '--font-pixellari'
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Modulo",
  description: "Noah Addink CST-391",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${pixellari.variable} font-sans`}>
        <SessionWrapper>
            {children}
        </SessionWrapper>
      </body>
    </html>
  );
}


