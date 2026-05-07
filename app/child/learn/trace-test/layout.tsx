import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trace Test (internal)",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
