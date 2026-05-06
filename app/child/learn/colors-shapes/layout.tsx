import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colors & Shapes",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
