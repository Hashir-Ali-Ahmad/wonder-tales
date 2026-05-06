import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create a Story",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
