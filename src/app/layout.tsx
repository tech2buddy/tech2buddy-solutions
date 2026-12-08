import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import BuddyHelper from "@/components/BuddyHelper";
import Intro from "@/components/Intro";
import Guide from "@/components/Guide";
import { themeScript } from "@/components/Theme";

// Runs before first paint: returning visitors, reduced-motion users and shoppers (store links) skip the intro.
const introGate = `try{if(location.pathname.startsWith("/store")||sessionStorage.getItem("t2b-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-done")}catch(e){document.documentElement.classList.add("intro-done")}`;

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// only used for small details (order numbers, labels), so it isn't worth preloading
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], preload: false });
const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Tech2Buddy Solutions | Software and tech supply, South Africa", template: "%s | Tech2Buddy" },
  description:
    "Tech2Buddy Solutions is a South African tech company: we build websites, apps and business systems, and supply devices and accessories to students, businesses and government.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
      </head>
      <body className="min-h-screen">
        <Intro />
        <SmoothScroll>
          <Nav />
          {children}
          <Footer />
          <BuddyHelper />
        </SmoothScroll>
        <Guide />
      </body>
    </html>
  );
}
