import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eatery — WEF Summer Camp",
  description: "Enrollment and snack planning for WEF Summer Camp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6 print:hidden">
          <span className="font-bold text-gray-900 text-lg">🍎 Eatery</span>
          <Link href="/students" className="text-sm text-gray-600 hover:text-gray-900">
            Enrollment
          </Link>
          <Link href="/snacks" className="text-sm text-gray-600 hover:text-gray-900">
            Snacks
          </Link>
        </nav>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
