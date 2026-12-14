"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function ResumePrintControls() {
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("download") === "1") {
      const timer = window.setTimeout(() => {
        window.print();
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  return (
    <button
      type="button"
      className="btn-primary"
      onClick={() => window.print()}
    >
      Download / Save as PDF
    </button>
  );
}

