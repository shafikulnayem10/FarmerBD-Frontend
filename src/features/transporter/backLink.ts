"use client";

import { createContext, useContext, useEffect } from "react";

export const BackLinkContext = createContext<(href: string) => void>(() => {});

/** Shows a Back link in the transporter header. Use it for a page that was opened from another tab. */
export function useBackLink(href: string) {
  const setHref = useContext(BackLinkContext);
  useEffect(() => {
    setHref(href);
    return () => setHref("");
  }, [setHref, href]);
}
