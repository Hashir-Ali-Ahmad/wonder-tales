import { Suspense } from "react";
import PageTransition from "@/components/PageTransition";
import FinishBar from "@/components/FinishBar";
import SoftMode from "@/components/SoftMode";

export default function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageTransition>
      {children}
      <Suspense fallback={null}>
        <FinishBar />
      </Suspense>
      <SoftMode />
    </PageTransition>
  );
}
