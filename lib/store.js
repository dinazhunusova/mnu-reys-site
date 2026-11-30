import { Redis } from "@upstash/redis";
import { QUESTIONS, GROUPS } from "./data";

const P = "reys:";
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
export const hasDb = Boolean(url && token);
const redis = hasDb ? new Redis({ url, token }) : null;

// ---- in-memory fallback (local testing only) ----
const mem = globalThis.__reysMem || (globalThis.__reysMem = { p: {}, order: [], q: QUESTIONS.map(() => ({})), g: GROUPS.map(() => []), fb: [] });

const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export async function join(name) {
  const id = rid();
  name = String(name || "").trim().slice(0, 24) || "Қонақ";
  if (!hasDb) { mem.p[id] = { name, score: 0, answers: {}, group: null }; mem.order.push(id); return id; }
  await redis.pipeline().hset(P + "p:" + id, { name, score: 0 }).rpush(P + "order", id).exec();
  return id;
}

export async function answer(id, q, opt) {
  q = Number(q); opt = Number(opt);
  if (!(q >= 0 && q < QUESTIONS.length) || !(opt >= 0 && opt < 5)) throw new Error("bad");
  const correct = QUESTIONS[q].correct;
  const ok = opt === correct;
  if (!hasDb) {
    const p = mem.p[id]; if (!p) throw new Error("nouser");
    if (p.answers[q] === undefined) { p.answers[q] = opt; mem.q[q][opt] = (mem.q[q][opt] || 0) + 1; if (ok) p.score++; }
    return { ok, correct };
  }
  const first = await redis.hsetnx(P + "p:" + id, "a" + q, opt);
  if (first) {
    const pl = redis.pipeline().hincrby(P + "q" + q, String(opt), 1);
    if (ok) pl.hincrby(P + "p:" + id, "score", 1);
    await pl.exec();
  }
  return { ok, correct };
}

function pickGroup(counts, pref) {
  const min = Math.min(...counts);
  if (counts[pref] - min >= 2) return counts.indexOf(min);
  return pref;
}

export async function board(id, pain) {
  pain = Number(pain);
  if (!(pain >= 0 && pain < GROUPS.length)) throw new Error("bad");
  if (!hasDb) {
    const p = mem.p[id]; if (!p) throw new Error("nouser");
    if (p.group === null) { const g = pickGroup(mem.g.map((x) => x.length), pain); p.group = g; mem.g[g].push(p.name); }
    return { group: p.group, score: p.score, name: p.name };
  }
  const p = await redis.hgetall(P + "p:" + id);
  if (!p) throw new Error("nouser");
  if (p.group !== undefined && p.group !== null && p.group !== "") return { group: Number(p.group), score: Number(p.score || 0), name: p.name };
  const gc = (await redis.hgetall(P + "gc")) || {};
  const counts = GROUPS.map((_, i) => Number(gc[i] || 0));
  const g = pickGroup(counts, pain);
  await redis.pipeline().hset(P + "p:" + id, { group: g }).hincrby(P + "gc", String(g), 1).rpush(P + "g" + g, String(p.name)).exec();
  return { group: g, score: Number(p.score || 0), name: p.name };
}

export async function feedback(b) {
  const rating = Math.max(1, Math.min(5, Number(b.rating) || 0));
  if (!Number(b.rating)) throw new Error("rating");
  const item = { rating, wow: String(b.wow || "").slice(0, 200), plan: String(b.plan || "").slice(0, 200) };
  if (!hasDb) { mem.fb.push(item); return true; }
  await redis.rpush(P + "fb", JSON.stringify(item));
  return true;
}

function fbSummary(list) {
  const items = list.map((x) => (typeof x === "string" ? JSON.parse(x) : x));
  const avg = items.length ? items.reduce((a, x) => a + x.rating, 0) / items.length : 0;
  return { count: items.length, avg: Math.round(avg * 10) / 10, items: items.slice(-14).reverse() };
}

export async function state() {
  if (!hasDb) {
    return {
      db: false,
      count: mem.order.length,
      recent: mem.order.slice(-12).map((id) => mem.p[id].name),
      quiz: mem.q,
      groups: mem.g,
      fb: fbSummary(mem.fb),
    };
  }
  const pl = redis.pipeline().llen(P + "order").lrange(P + "order", -12, -1);
  QUESTIONS.forEach((_, i) => pl.hgetall(P + "q" + i));
  GROUPS.forEach((_, i) => pl.lrange(P + "g" + i, 0, -1));
  pl.lrange(P + "fb", 0, -1);
  const r = await pl.exec();
  const recentIds = r[1] || [];
  let recent = [];
  if (recentIds.length) {
    const pl2 = redis.pipeline();
    recentIds.forEach((id) => pl2.hget(P + "p:" + id, "name"));
    recent = (await pl2.exec()).map(String);
  }
  return {
    db: true,
    count: Number(r[0] || 0),
    recent,
    quiz: QUESTIONS.map((_, i) => r[2 + i] || {}),
    groups: GROUPS.map((_, i) => (r[2 + QUESTIONS.length + i] || []).map(String)),
    fb: fbSummary(r[2 + QUESTIONS.length + GROUPS.length] || []),
  };
}

export async function reset() {
  if (!hasDb) { mem.p = {}; mem.order = []; mem.q = QUESTIONS.map(() => ({})); mem.g = GROUPS.map(() => []); mem.fb = []; return; }
  let cursor = 0;
  do {
    const [next, keys] = await redis.scan(cursor, { match: P + "*", count: 500 });
    if (keys.length) await redis.del(...keys);
    cursor = Number(next);
  } while (cursor !== 0);
}
