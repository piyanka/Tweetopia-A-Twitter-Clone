import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import QueryProvider from "@/components/queryProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tweetopia",
  description: "Share thoughts, connect with people, and search in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black text-[#e7e9ea] min-h-screen`}
      >
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#16181c",
              color: "#e7e9ea",
              border: "1px solid #2f3336",
              borderRadius: "9999px",
              fontSize: "14px",
              padding: "10px 18px",
            },
          }}
        />
        <QueryProvider>
          <GoogleOAuthProvider clientId="1020024037932-siad11cpc4qg9lgmg6a8m77rm1ho5mva.apps.googleusercontent.com">
            {children}
            <ReactQueryDevtools />
          </GoogleOAuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
