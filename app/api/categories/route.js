import { getServiciosBySector } from "@/lib/repos/serviciosRepo";
import { requireSessionGuard } from "@/lib/auth/guard";
import { json } from "@/lib/core/http";

export async function GET(req) {
  const { ok, res } = await requireSessionGuard();
  if (!ok) return res;
  const sector = new URL(req.url).searchParams.get("sector") || "";
  const items = await getServiciosBySector(sector);
  return json(items);
}
