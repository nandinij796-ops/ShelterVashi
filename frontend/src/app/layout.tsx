import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Sheetlawashi | Climate-Responsive Shelter Design",
  description: "AI-assisted, climate-responsive shelter design and optimization platform for extreme environments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-brand-bg text-brand-text flex flex-col`}>
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 glass-panel border-b border-brand-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="font-bold text-xl tracking-tight text-brand-text">
                  Sheetlawashi
                </Link>
              </div>
              <nav className="block">
                <ul className="flex items-center space-x-5 text-sm font-medium text-brand-muted">
                  <li>
                    <Link href="/" className="hover:text-brand-accent transition-colors">Home</Link>
                  </li>
                  <li>
                    <Link href="/wizard" className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/40 text-cyan-300 rounded hover:bg-cyan-500 hover:text-black transition-all font-semibold shadow-[0_0_10px_rgba(6,182,212,0.2)]">
                      ✨ AI Design Wizard
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="hover:text-brand-accent transition-colors">Climate NASA</Link>
                  </li>
                  <li>
                    <Link href="/optimize" className="hover:text-brand-accent transition-colors">Optimization AI</Link>
                  </li>
                  <li>
                    <Link href="/impact" className="hover:text-brand-accent transition-colors">Impact & PDF</Link>
                  </li>
                  <li>
                    <Link href="/3d-design" className="px-3 py-1.5 bg-brand-accent/10 border border-brand-accent/40 text-brand-accent rounded hover:bg-brand-accent hover:text-brand-bg transition-all font-semibold">
                      🧊 3D CAD
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-brand-border py-6 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-brand-muted">
            &copy; {new Date().getFullYear()} Sheetlawashi SIH Project. All rights reserved.
          </div>
        </footer>
      </body>
    </html>
  );
}
