import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuizFlow — Knowledge Assessment",
  description: "Test your full-stack development knowledge",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
