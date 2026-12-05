import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "AI Job Agent — Your global career assistant",
  description: "Find suitable jobs, prepare applications and track every opportunity."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
