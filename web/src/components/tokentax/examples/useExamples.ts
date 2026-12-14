import { useEffect, useRef, useState } from "react";
import { examplesUrl, piecesUrl, type TaxExamples } from "@/lib/tokenTax";

export type Pieces = Record<string, string[][]>;
export type LoadState = "loading" | "ready" | "error";

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return (await r.json()) as T;
}

/** Fetches every sampled sentence once, and the picked model's token pieces when it is picked; pieces already fetched are kept. Each file has its own state and retry. */
export function useExamples(base: string, model: string) {
  const [examples, setExamples] = useState<TaxExamples | null>(null);
  const [pieces, setPieces] = useState<Pieces | null>(null);
  const [state, setState] = useState<{ examples: LoadState; pieces: LoadState }>({ examples: "loading", pieces: "loading" });
  const [tries, setTries] = useState({ examples: 0, pieces: 0 });
  const cache = useRef(new Map<string, Pieces>());
  const mark = (k: "examples" | "pieces", s: LoadState) => setState((x) => ({ ...x, [k]: s }));

  useEffect(() => {
    let live = true;
    mark("examples", "loading");
    getJson<TaxExamples>(examplesUrl(base))
      .then((d) => { if (live) { setExamples(d); mark("examples", "ready"); } })
      .catch(() => { if (live) mark("examples", "error"); });
    return () => { live = false; };
  }, [base, tries.examples]);

  useEffect(() => {
    let live = true;
    const kept = cache.current.get(model);
    if (kept) { setPieces(kept); mark("pieces", "ready"); return; }
    setPieces(null);
    mark("pieces", "loading");
    getJson<Pieces>(piecesUrl(base, model))
      .then((d) => { cache.current.set(model, d); if (live) { setPieces(d); mark("pieces", "ready"); } })
      .catch(() => { if (live) mark("pieces", "error"); });
    return () => { live = false; };
  }, [base, model, tries.pieces]);

  return {
    examples, pieces, state,
    retry: (k: "examples" | "pieces") => setTries((t) => ({ ...t, [k]: t[k] + 1 })),
  };
}
