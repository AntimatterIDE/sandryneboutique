"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMetaPageView } from "@/lib/meta-pixel";

/**
 * Sends a Meta PageView on every client-side page change. The base pixel
 * script in app/layout.tsx sends the PageView for the first page load, so the
 * first render is skipped here. Without this, Next.js navigation only ever
 * reports the landing page.
 */
export function MetaPixelPageView() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    trackMetaPageView();
  }, [pathname]);
  return null;
}
