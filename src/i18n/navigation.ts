import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Lightweight wrappers around Next.js' navigation APIs that keep the current
// locale in the URL.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
