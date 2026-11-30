"use client";
import { useState } from "react";

export default function Review() {
  const [rating, setRating] = useState(0);
  const [wow, setWow] = useState("");
  const [plan, setPlan] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!rating) { setErr("Бағаны таңдаңыз (1–5)"); return; }
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, wow, plan }) });
      if (!r.ok) throw new Error();
      setDone(true);
    } catch { setErr("Байланыс жоқ. Қайта басып көріңіз."); }
    setBusy(false);
  }

  if (done) return (
    <main className="wrap">
      <div className="kicker">Ұшақ қонды</div>
      <h1 className="h1">Рақмет! Пікіріңіз экранда.</h1>
      <p className="muted">Ертең мектепте: 1 есепті алып тастаңыз, 1 процесті автоматтандырыңыз, қосымшаңызды ұжымға көрсетіңіз.</p>
    </main>
  );

  return (
    <main className="wrap">
      <div className="kicker">Кері байланыс · 1 минут</div>
      <h1 className="h1" style={{ fontSize: 26 }}>Ұшу қалай өтті?</h1>
      <p className="muted">Мастер-класс қаншалықты пайдалы болды?</p>
      <div style={{ display: "flex", gap: 8, margin: "12px 0 20px" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} onClick={() => { setRating(n); setErr(""); }} className="opt" style={{ justifyContent: "center", marginBottom: 0, fontSize: 22, borderColor: rating === n ? "var(--lila)" : undefined, background: rating === n ? "var(--blk3)" : undefined }}>{n}</button>
        ))}
      </div>
      <label className="muted" htmlFor="wow">Не таң қалдырды?</label>
      <input id="wow" className="input" style={{ margin: "8px 0 16px" }} maxLength={200} value={wow} onChange={(e) => setWow(e.target.value)} />
      <label className="muted" htmlFor="plan">Ертең мектепте нені қолданасыз?</label>
      <input id="plan" className="input" style={{ margin: "8px 0 4px" }} maxLength={200} value={plan} onChange={(e) => setPlan(e.target.value)} />
      <div className="err">{err}</div>
      <button className="btn" disabled={busy} onClick={send}>Жіберу</button>
    </main>
  );
}
