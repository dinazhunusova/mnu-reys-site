import { join, answer, board, state, reset, feedback } from "@/lib/store";

export const dynamic = "force-dynamic";

const json = (d, s = 200) => Response.json(d, { status: s, headers: { "Cache-Control": "no-store" } });

export async function GET(_req, { params }) {
  const { action } = await params;
  if (action !== "state") return json({ error: "not found" }, 404);
  try { return json(await state()); } catch (e) { return json({ error: String(e.message || e) }, 500); }
}

export async function POST(req, { params }) {
  const { action } = await params;
  let b = {};
  try { b = await req.json(); } catch {}
  try {
    if (action === "join") return json({ id: await join(b.name) });
    if (action === "answer") return json(await answer(b.id, b.q, b.opt));
    if (action === "board") return json(await board(b.id, b.pain));
    if (action === "feedback") return json({ ok: await feedback(b) });
    if (action === "reset") {
      if (b.key !== (process.env.ADMIN_KEY || "mnu2026")) return json({ error: "key" }, 403);
      await reset();
      return json({ ok: true });
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    return json({ error: String(e.message || e) }, 400);
  }
}
