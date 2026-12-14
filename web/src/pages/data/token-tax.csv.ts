import type { APIRoute } from "astro";
import { loadTokenTax } from "@/lib/tokenTax";
import { taxCsv } from "@/lib/taxCsv";

export const GET: APIRoute = () => {
  const data = loadTokenTax();
  return new Response(data ? taxCsv(data) : "", { headers: { "Content-Type": "text/csv; charset=utf-8" } });
};
