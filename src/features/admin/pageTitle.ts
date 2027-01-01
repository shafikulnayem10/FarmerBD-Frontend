"use client";

import { createContext, useContext, useEffect } from "react";

export const PageTitleContext = createContext<(title: string) => void>(() => {});

/** Replaces the heading in the admin shell, for example with a driver's name. */
export function usePageTitle(title: string) {
  const setTitle = useContext(PageTitleContext);
  useEffect(() => {
    setTitle(title);
    return () => setTitle("");
  }, [setTitle, title]);
}
