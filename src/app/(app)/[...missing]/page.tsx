import { notFound } from "next/navigation";

/** Every address that is not a page, so it keeps the menus around it. */
export default function MissingRoute() {
  notFound();
}
