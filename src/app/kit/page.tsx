import type { Metadata } from "next";
import { notFound } from "next/navigation";
import KitShowcase from "@/features/kit/kit-showcase";

export const metadata: Metadata = {
  title: "UI kit",
  robots: {
    index: false
  }
};

export default function KitPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <KitShowcase />;
}
