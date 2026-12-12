import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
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
  title: "EduSense AI – Early Emotional Learning Assistant",
  description:
    "AI-powered emotional learning assistant that analyzes classroom videos to provide early emotional observations, personalized recommendations, and guidance for parents and teachers.",
  keywords: [
    "emotional learning",
    "child development",
    "AI education",
    "classroom anxiety",
    "Fireworks AI",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('edusense-storage');var d=true;if(s){var p=JSON.parse(s);d=p.state&&p.state.settings?p.state.settings.darkMode!==false:true;}document.documentElement.classList.add(d?'dark':'light');}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-mesh min-h-screen`}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
