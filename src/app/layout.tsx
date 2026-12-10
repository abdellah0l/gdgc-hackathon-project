import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { Toaster } from "react-hot-toast";
import QueryProvider from "@/components/query-provider";
import { Navigation } from "@/components/navigation";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

// configures here the metadata for your application
export const metadata: Metadata = {
  title: "ProCom",
  description: "Test product demand with pre-orders before you buy the stock.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={figtree.variable}>
      <body className="antialiased">
        <QueryProvider>
          <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
            },
            success: {
              iconTheme: {
                primary: 'var(--chart-2)',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: 'var(--destructive)',
                secondary: '#fff',
              },
            },
          }}
        />
          <Navigation />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
