import { useRef } from "react";
import NumberFlow from "@number-flow/react";
import { useInView } from "motion/react";
import { useMounted } from "@/components/ui/useMounted";

interface Props {
  value: number;
  decimals?: number;
  className?: string;
}

/** A number that counts up from zero the first time it is on screen, then eases between later values. Plain text on the server. */
export function CountUp({ value, decimals = 0, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const mounted = useMounted();
  const format = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  return (
    <span ref={ref} className={className}>
      {mounted ? <NumberFlow value={seen ? value : 0} format={format} locales="en-GB" /> : value.toLocaleString("en-GB", format)}
    </span>
  );
}
