import { Icon, type ICONS } from "@/components/Badge";

interface Props { icon: keyof typeof ICONS; title: string; body?: string; action?: string; onAction?: () => void; tone?: "neutral" | "bad"; size?: "md" | "sm" }

/** A designed state inside a fixed frame: an icon tile, a short title naming what happened, an optional line below and one action. */
export function StatusPanel({ icon, title, body, action, onAction, tone = "neutral", size = "md" }: Props) {
  const sm = size === "sm";
  return (
    <div role={tone === "bad" ? "alert" : "status"} className={`fade-in flex h-full flex-col items-center justify-center gap-3 px-4 text-center ${sm ? "min-h-32 py-5" : "min-h-48 py-8"}`}>
      {(<span className={`grid place-items-center rounded-control ${sm ? "size-10" : "size-12"} ${tone === "bad" ? "bg-bad-soft text-bad" : "tile"}`}><Icon name={icon} className={sm ? "size-5" : "size-6"} /></span>)}
      <p className="font-semibold text-fg">{title}</p>
      {body ? <p className="max-w-sm text-sm text-fg-muted">{body}</p> : null}
      {action && onAction ? (
        <button type="button" onClick={onAction} className="fx h-10 rounded-full bg-accent-fill px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover">{action}</button>
      ) : null}
    </div>
  );
}
