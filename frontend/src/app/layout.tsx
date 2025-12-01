import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vera C. Rubin Observatory Gallery",
  description: "Photo gallery for Vera C. Rubin Observatory",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-100 min-h-screen">
        <nav className="bg-white shadow mb-8">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Link href="/" className="text-xl font-semibold text-gray-800">
                Vera C. Rubin Observatory Gallery
              </Link>
              <div className="space-x-4">
                <Link href="/" className="text-gray-600 hover:text-gray-900">
                  Gallery
                </Link>
                <Link href="/upload" className="text-gray-600 hover:text-gray-900">
                  Upload
                </Link>
                <Link href="/admin" className="text-gray-600 hover:text-gray-900">
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-6xl mx-auto px-4">{children}</main>
      </body>
    </html>
  );
}
