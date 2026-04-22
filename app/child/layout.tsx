import PageTransition from "@/components/PageTransition";

export default function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageTransition>{children}</PageTransition>;
}
