import { useEffect } from "react";

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} — Rankflix` : "Rankflix";
    return () => { document.title = "Rankflix"; };
  }, [title]);
}
