import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentGallery } from "@/features/component-gallery/components/component-gallery";

export const metadata: Metadata = { title: "Components" };

/** Every shared component in every state. Exists only while developing. */
export default function ComponentsPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <ComponentGallery />;
}
