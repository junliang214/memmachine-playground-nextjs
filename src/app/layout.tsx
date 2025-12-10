import type { Metadata } from "next";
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
  title: "🧠 MemMachine Playground – AI Memory for LLMs & Agents",
  description: "Official MemMachine playground for AI, agent memory for LLMs. Experience persistent memory, profile memory, and episodic memory for AI conversations.",
  keywords: [
    "AI memory",
    "persistent memory",
    "agent memory",
    "multi-llm",
    "llm-playground",
    "ai-agents",
    "memory",
    "chatbot",
    "open-source",
    "agents",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
