"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timeoutId = setTimeout(() => setVisible(false), 400);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  return (
    <div
      className={
        `fixed left-0 top-0 h-0.5 z-[9999] pointer-events-none ` +
        `bg-primary transition-[width,opacity] duration-200 ease-out ` +
        `${visible ? "w-full opacity-100" : "w-0 opacity-0"}`
      }
    />
  );
}


