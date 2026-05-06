import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Achievements",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
