import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/footer";
import AppBackground from "@/components/AppBackground";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "smart expense tracker",
  description:
    "Help you track your expenses and manage your budget effectively",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased relative`}>
        {/* 1. The Background: Fixed and route-aware */}
        <AppBackground />

        {/* 2. The Actual Content */}
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />
          <main className="pb-14 pt-16">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
