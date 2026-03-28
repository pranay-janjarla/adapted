import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adapted — PM Workflow Automation",
  description: "AI-powered workflow automation for Product Managers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
