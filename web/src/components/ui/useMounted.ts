import { useEffect, useState } from "react";

/** False on the server and the first client render, true after mount; for parts that must only render in the browser. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
