import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Eizora AI Studio", template: "%s | Eizora AI Studio" },
  description: "One platform for personal AI conversations and intelligent business chatbots.",
  applicationName: "Eizora AI Studio",
};
export const viewport: Viewport = { themeColor: "#0b0d12", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}