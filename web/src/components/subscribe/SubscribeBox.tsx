import { useRef, useState, type FormEvent } from "react";
import { copy } from "@/copy/en";
import { SubscribeArt } from "@/components/subscribe/SubscribeArt";
import { useHoverFocus } from "@/components/subscribe/useHoverFocus";

type State = "idle" | "sending" | "done" | "invalid" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Get each new run by email": one field and a button; the status sits on a reserved line so nothing moves. */
export function SubscribeBox({ url, compact = false }: { url?: string; compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const boxRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useHoverFocus(boxRef, inputRef, !compact);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) { setState("invalid"); return; }
    setState("sending");
    const website = new FormData(e.currentTarget).get("website");
    if (!url) { await new Promise((r) => setTimeout(r, 700)); setState("done"); return; }
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: email.trim(), website }) }).catch(() => null);
    setState(res?.ok ? "done" : "failed");
  };

  const status = { idle: "", sending: "", done: copy.subscribe.done, invalid: copy.subscribe.invalid, failed: copy.subscribe.failed }[state];
  const tone = state === "done" ? "text-ok" : "text-bad";

  const id = compact ? "subscribe-footer" : "subscribe";
  const field = (
    <>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className={`fx flex w-full items-center gap-1 rounded-full border p-1 ${compact ? "border-line bg-page focus-within:border-accent-line" : "border-white/15 bg-white/8 focus-within:border-[#d4f36a]/60"}`}>
        <label className="sr-only" htmlFor={id}>{copy.subscribe.label}</label>
        <input ref={inputRef} id={id} type="email" inputMode="email" autoComplete="email" value={email} placeholder={copy.subscribe.placeholder}
          onChange={(e) => { setEmail(e.target.value); if (state === "invalid" || state === "failed") setState("idle"); }}
          disabled={state === "done"} aria-invalid={state === "invalid"}
          className={`h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none disabled:opacity-60 ${compact ? "text-fg placeholder:text-fg-faint" : "text-[#f1f5ea] placeholder:text-[#f1f5ea]/55"}`} />
        <button type="submit" disabled={state === "sending" || state === "done"}
          className={`fx relative grid h-10 flex-none place-items-center rounded-full px-5 text-sm font-semibold outline-none disabled:opacity-60 ${compact ? "bg-fg text-page hover:bg-accent-fill hover:text-on-accent focus-visible:bg-accent-fill focus-visible:text-on-accent" : "bg-[#d4f36a] text-[#11281d] hover:bg-[#e3fa94] focus-visible:bg-[#e3fa94]"}`}>
          <span className={state === "sending" ? "invisible" : undefined}>{copy.subscribe.cta}</span>
          {state === "sending" ? <span className="absolute size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" /> : null}
        </button>
      </div>
    </>
  );

  if (compact) {
    return (
      <form onSubmit={submit} noValidate className="flex flex-col gap-3" aria-label={copy.subscribe.title}>
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-fg">{copy.subscribe.title}</p>
          <p className="text-sm text-fg-muted">{copy.subscribe.body}</p>
        </div>
        {field}
        <p role="status" className={`min-h-[2lh] text-sm ${tone}`}>{status}</p>
      </form>
    );
  }

  const heroTone = state === "done" ? "text-[#d4f36a]" : "text-[#ffb3a7]";
  const heroIcon = state === "done" ? "M3.5 8.5l3 3 6-7" : "M8 4.5v4M8 11.2v.1";
  return (
    <form ref={boxRef} onSubmit={submit} noValidate className="sheet-card flex flex-col gap-5 p-6 pt-4 sm:p-7 sm:pt-4.5" aria-label={copy.subscribe.title}>
      <SubscribeArt />
      <div className="flex flex-col gap-2 pr-24 sm:pr-36">
        <p className="title text-[#f1f5ea]">{copy.subscribe.title}</p>
        <div className="grid">
          <p className={`fx col-start-1 row-start-1 text-sm text-[#f1f5ea]/75 ${status ? "opacity-0" : ""}`} aria-hidden={status ? true : undefined}>{copy.subscribe.body}</p>
          <p role="status" className={`fx col-start-1 row-start-1 flex items-start gap-1.5 text-sm font-medium ${heroTone} ${status ? "" : "opacity-0"}`}>
            {status ? <svg viewBox="0 0 16 16" className="mt-0.5 size-4 flex-none" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={heroIcon} /></svg> : null}
            {status}
          </p>
        </div>
      </div>
      {field}
    </form>
  );
}
