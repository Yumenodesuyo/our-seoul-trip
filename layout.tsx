import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Our Seoul Trip ♡",
  description: "Yume & Mom — our shared Korea travel planner",
  manifest: "/manifest.json",
  themeColor: "#fff7fa"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}