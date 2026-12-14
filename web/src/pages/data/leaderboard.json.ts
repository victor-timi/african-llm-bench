import type { APIRoute } from "astro";
import { loadLeaderboard } from "@/lib/data";

export const GET: APIRoute = () =>
  new Response(JSON.stringify(loadLeaderboard(), null, 1), { headers: { "Content-Type": "application/json" } });
