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

export const metadata = {
  title: {
    default: "SwiftCart | Online Shopping for Electronics, Fashion & More",
    template: "%s | SwiftCart",
  },
  description: "Shop the best deals on electronics, fashion, and home essentials at SwiftCart — fast delivery, secure payments, easy returns.",
  keywords: ["online shopping", "ecommerce India", "electronics", "fashion", "SwiftCart"],
  openGraph: {
    title: "SwiftCart",
    description: "Shop the best deals on electronics, fashion, and home essentials.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
