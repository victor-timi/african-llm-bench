/** A placeholder block in the shape of the content it stands for; it pulses only while something is loading. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-lg bg-raised-2 motion-reduce:animate-none ${className}`} />;
}
