"use client";
import { useEffect, useState } from "react";
import { QUESTIONS, COUNTRIES, LETTERS, GROUPS, seatClass } from "@/lib/data";

const KEY = "mnu-reys-v1";
const post = (a, b) => fetch("/api/" + a, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error || "error"); return d; });

export default function Home() {
  const [s, setS] = useState(null); // {id, name, step, score, pass}
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [picked, setPicked] = useState(null); // {opt, correct}

  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); setS(v || { step: "start" }); } catch { setS({ step: "start" }); }
  }, []);
  const save = (v) => { setS(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

  if (!s) return <div className="wrap" />;

  async function start() {
    if (!name.trim()) { setErr("Атыңызды жазыңыз"); return; }
    setBusy(true); setErr("");
    try { const { id } = await post("join", { name: name.trim() }); save({ id, name: name.trim(), step: 0, score: 0 }); }
    catch { setErr("Байланыс жоқ. Қайта басып көріңіз."); }
    setBusy(false);
  }

  async function choose(opt) {
    if (picked || busy) return;
    setBusy(true);
    try {
      const r = await post("answer", { id: s.id, q: s.step, opt });
      setPicked({ opt, correct: r.correct });
      const next = { ...s, score: s.score + (r.ok ? 1 : 0), step: s.step + 1 >= QUESTIONS.length ? "pain" : s.step + 1 };
      setTimeout(() => { setPicked(null); save(next); }, 1300);
    } catch { setErr("Байланыс жоқ. Қайта басып көріңіз."); }
    setBusy(false);
  }

  async function pickPain(p) {
    setBusy(true); setErr("");
    try { const r = await post("board", { id: s.id, pain: p }); save({ ...s, step: "pass", pass: r }); }
    catch { setErr("Байланыс жоқ. Қайта басып көріңіз."); }
    setBusy(false);
  }

  if (s.step === "start") return (
    <main className="wrap">
      <div className="kicker">MNU Bridge Hub · 1 желтоқсан 2026</div>
      <h1 className="h1">Сіздің билетіңіз дайын. Рейс: Астана → ЖИ мектебі</h1>
      <p className="muted">50 минутта 4 елге «ұшамыз». Алдымен 5 сұрақтық квиз, сосын жүйе сізді топқа отырғызады.</p>
      <div style={{ height: 18 }} />
      <label className="muted" htmlFor="nm">Жолаушының аты</label>
      <input id="nm" className="input" style={{ marginTop: 8 }} value={name} maxLength={24} placeholder="Мысалы: Айгүл" onChange={(e) => { setName(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && start()} />
      <div className="err">{err}</div>
      <button className="btn" disabled={busy} onClick={start}>Тіркелу ✈</button>
      <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>Тек атыңызды жазыңыз. Тегі мен басқа дербес деректер қажет емес.</p>
    </main>
  );

  if (typeof s.step === "number") {
    const q = QUESTIONS[s.step];
    return (
      <main className="wrap">
        <div className="kicker">Квиз · {s.step + 1} / {QUESTIONS.length} · Қай ел?</div>
        <div className="progress">{QUESTIONS.map((_, i) => <i key={i} className={i <= s.step ? "on" : ""} />)}</div>
        <div className="card" style={{ fontSize: 19, lineHeight: 1.45, fontWeight: 700, marginBottom: 16 }}>{q.text}</div>
        {COUNTRIES.map((c, i) => {
          let cls = "opt";
          if (picked) { if (i === picked.correct) cls += " ok"; else if (i === picked.opt) cls += " bad"; }
          return <button key={i} className={cls} onClick={() => choose(i)}><span className="l">{LETTERS[i]}</span>{c}</button>;
        })}
        <div className="err" style={{ color: picked ? (picked.opt === picked.correct ? "var(--ok)" : "var(--bad)") : undefined }}>
          {picked ? (picked.opt === picked.correct ? "Дұрыс!" : "Жауабы: " + COUNTRIES[picked.correct]) : err}
        </div>
      </main>
    );
  }

  if (s.step === "pain") return (
    <main className="wrap">
      <div className="kicker">Соңғы сұрақ · Отырғызу</div>
      <h1 className="h1" style={{ fontSize: 26 }}>Сіздің мектепте ең көп кедергі не?</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Жауабыңызға қарай жүйе сізді топқа отырғызады.</p>
      {GROUPS.map((g, i) => (
        <button key={i} className="opt" disabled={busy} onClick={() => pickPain(i)}>
          <span className="l" style={{ background: g.color }}>{g.n}</span>
          <span style={{ fontWeight: 700 }}>{g.pain}</span>
        </button>
      ))}
      <div className="err">{err}</div>
    </main>
  );

  const g = GROUPS[s.pass.group];
  return (
    <main className="wrap">
      <div className="kicker">Отырғызу талоны</div>
      <div className="pass">
        <div className="top">
          <div><div style={{ fontSize: 12, color: "var(--mut)" }}>ЖОЛАУШЫ</div><div style={{ fontSize: 20, fontWeight: 800 }}>{s.pass.name}</div></div>
          <div style={{ textAlign: "right" }}><div style={{ fontSize: 12, color: "var(--mut)" }}>РЕЙС</div><div style={{ fontFamily: "var(--mono)", fontSize: 18, fontWeight: 800 }}>{g.flight}</div></div>
        </div>
        <div className="body">
          <div className="route">
            <div><b>NQZ</b><span>Астана</span></div>
            <div className="plane">✈</div>
            <div style={{ textAlign: "right" }}><b>{g.code}</b><span>{g.country}</span></div>
          </div>
          <div className="grid">
            <div><small>Топ</small><b>{g.n}-топ</b></div>
            <div><small>Гейт</small><b>{g.gate}</b></div>
            <div><small>Квиз</small><b>{s.score}/5</b></div>
            <div style={{ gridColumn: "span 2" }}><small>Класс</small><b>{seatClass(s.score)}</b></div>
            <div><small>Ұзақтығы</small><b>50 мин</b></div>
          </div>
        </div>
        <div className="tear" />
        <div className="stub">
          <div><small style={{ fontSize: 11, color: "#4a3f66", letterSpacing: ".08em" }}>СІЗДІҢ МІСІНІҢІЗ</small><div className="appname">{g.app}</div></div>
          <div className="barcode" />
        </div>
      </div>
      <p className="muted" style={{ marginTop: 18 }}>Экраннан табло қараңыз: тобыңыздағы әріптестеріңіз сонда. Практикада {g.n}-топ болып отырасыздар.</p>
      <a className="btn ghost" style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 10 }} href="/r">Соңында: ұшу туралы пікір ✍</a>
    </main>
  );
}
