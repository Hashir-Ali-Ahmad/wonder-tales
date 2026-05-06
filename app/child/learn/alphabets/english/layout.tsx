import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "English Alphabet",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
