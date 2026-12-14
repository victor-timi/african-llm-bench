import { useEffect, useState } from "react";

const QUERY = "(max-width: 767px)";

/** True below the md breakpoint, where menus open as bottom sheets. */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(QUERY);
    const update = () => setPhone(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  return phone;
}
