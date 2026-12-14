import type { APIRoute } from "astro";
import { loadTokenTax } from "@/lib/tokenTax";

export const GET: APIRoute = () =>
  new Response(JSON.stringify(loadTokenTax(), null, 1), { headers: { "Content-Type": "application/json" } });
