"use client";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { QUESTIONS, COUNTRIES, LETTERS, GROUPS } from "@/lib/data";

export default function Screen() {
  const [st, setSt] = useState(null);
  const [mode, setMode] = useState("lobby");
  const [reveal, setReveal] = useState(false);
  const [closed, setClosed] = useState(false);
  const [origin, setOrigin] = useState("");
  const [admin, setAdmin] = useState("");
  const [now, setNow] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    setAdmin(new URLSearchParams(window.location.search).get("admin") || "");
    let alive = true;
    const tick = async () => {
      try { const r = await fetch("/api/state", { cache: "no-store" }); if (r.ok && alive) setSt(await r.json()); } catch {}
    };
    tick();
    const t = setInterval(tick, 1500);
    const c = setInterval(() => setNow(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })), 1000);
    const key = (e) => {
      if (e.key === "1") setMode("lobby"); if (e.key === "2") setMode("quiz"); if (e.key === "3") setMode("board"); if (e.key === "4") setMode("fb");
      if (e.key === "r" || e.key === "к") setReveal((v) => !v);
      if (e.key === "c" || e.key === "с") setClosed((v) => !v);
    };
    window.addEventListener("keydown", key);
    return () => { alive = false; clearInterval(t); clearInterval(c); window.removeEventListener("keydown", key); };
  }, []);

  async function doReset() {
    if (!confirm("Барлық жауаптарды өшіру керек пе?")) return;
    await fetch("/api/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: admin }) });
  }

  const count = st?.count || 0;
  const seated = st ? st.groups.reduce((a, g) => a + g.length, 0) : 0;

  return (
    <main className="scr">
      <div className="scr-head">
        <div>
          <div className="kicker" style={{ fontSize: "1.7vh" }}>MNU Bridge Hub · Ұшу табло</div>
          <div className="scr-title">{mode === "lobby" ? "Тіркеу ашық" : mode === "quiz" ? "Квиз: қай ел?" : mode === "fb" ? "Ұшақ қонды: пікірлер" : closed ? "Отырғызу аяқталды" : "Отырғызу жүріп жатыр"}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="clock">{now}</div>
          <div className="muted" style={{ fontSize: "1.8vh" }}>Тіркелді: {count} · Отырды: {seated}</div>
        </div>
      </div>

      {st && st.db === false && <div className="muted" style={{ color: "var(--bad)", fontSize: "1.6vh" }}>Дерекқор қосылмаған: тек тест режимі.</div>}

      {mode === "lobby" && (
        <div className="lobby">
          <div className="qrbox">{origin && <QRCodeSVG value={origin} size={Math.round(typeof window !== "undefined" ? window.innerHeight * 0.48 : 400)} level="M" />}</div>
          <div>
            <div className="kicker" style={{ fontSize: "2vh" }}>Телефонмен сканерлеңіз</div>
            <div className="big" style={{ margin: "1.5vh 0" }}>Сіздің билетіңіз</div>
            <div className="muted" style={{ fontSize: "2.6vh" }}>{origin.replace(/^https?:\/\//, "")}</div>
            <div className="big" style={{ color: "var(--lila)", marginTop: "4vh" }}>{count}</div>
            <div className="muted" style={{ fontSize: "2.2vh" }}>жолаушы тіркелді</div>
            <div className="chips">{(st?.recent || []).map((n, i) => <span key={i + n} className="chip">✈ {n}</span>)}</div>
          </div>
        </div>
      )}

      {mode === "quiz" && (
        <div className="quizgrid">
          {QUESTIONS.map((q, qi) => {
            const counts = st?.quiz?.[qi] || {};
            const tot = Object.values(counts).reduce((a, b) => a + Number(b), 0);
            const right = tot ? Math.round((Number(counts[q.correct] || 0) / tot) * 100) : 0;
            return (
              <div key={qi} className="qcol">
                <div className="kicker" style={{ fontSize: "1.6vh" }}>{qi + 1}-факт · {tot} жауап</div>
                <p>{q.text}</p>
                {COUNTRIES.map((c, ci) => {
                  const n = Number(counts[ci] || 0);
                  const w = tot ? (n / tot) * 100 : 0;
                  const isR = reveal && ci === q.correct;
                  return (
                    <div key={ci} className={"bar" + (isR ? " right" : "")}>
                      <b style={{ color: isR ? "var(--ok)" : "#fff" }}>{LETTERS[ci]}</b>
                      <div className="t"><div className="f" style={{ width: w + "%" }} /></div>
                      <span className="n">{n}</span>
                    </div>
                  );
                })}
                <div style={{ marginTop: "1.5vh", minHeight: "6vh" }}>
                  {reveal && <><div style={{ fontSize: "2.6vh", fontWeight: 800, color: "var(--ok)" }}>{COUNTRIES[q.correct]}</div><div className="muted" style={{ fontSize: "1.6vh" }}>{right}% дұрыс тапты</div></>}
                </div>
              </div>
            );
          })}
          <div className="muted" style={{ gridColumn: "1 / -1", fontSize: "1.7vh" }}>А – Англия · Б – Қытай · В – Сингапур · Г – Эстония · Д – Малайзия</div>
        </div>
      )}

      {mode === "board" && (
        <div className="board">
          <div className="brow h"><span>Рейс</span><span>Бағыт</span><span>Миссия</span><span>Гейт</span><span>Жолаушылар</span><span>Статус</span></div>
          {GROUPS.map((g, i) => {
            const names = st?.groups?.[i] || [];
            return (
              <div key={i} className="brow">
                <span><span className="flap">{g.flight}</span></span>
                <span style={{ color: g.color, fontWeight: 800 }}>{g.country}</span>
                <span>{g.app}</span>
                <span><span className="flap">{g.gate}</span></span>
                <span className="names"><b style={{ fontFamily: "var(--mono)", color: "#fff", marginRight: 10 }}>{names.length}</b>{names.join(" · ")}</span>
                <span className={"status" + (closed ? "" : " blink")} style={{ color: closed ? "var(--ok)" : "var(--lila)" }}>{closed ? "ҰШУҒА ДАЙЫН" : "ОТЫРҒЫЗУ"}</span>
              </div>
            );
          })}
        </div>
      )}

      {mode === "fb" && (
        <div className="lobby" style={{ alignItems: "start", marginTop: "3vh" }}>
          <div>
            <div className="qrbox">{origin && <QRCodeSVG value={origin + "/r"} size={Math.round(typeof window !== "undefined" ? window.innerHeight * 0.3 : 300)} level="M" />}</div>
            <div className="big" style={{ color: "var(--lila)", marginTop: "3vh" }}>{st?.fb?.avg || "–"}<span style={{ fontSize: "3vh", color: "var(--mut)" }}> / 5</span></div>
            <div className="muted" style={{ fontSize: "2vh" }}>{st?.fb?.count || 0} пікір</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2vh 1.2vw", alignContent: "start" }}>
            {(st?.fb?.items || []).map((x, i) => (
              <div key={i} className="card chip" style={{ borderRadius: 14, fontSize: "1.9vh" }}>
                <div style={{ color: "var(--lila)", fontWeight: 800 }}>{"★".repeat(x.rating)}</div>
                {x.wow && <div>✨ {x.wow}</div>}
                {x.plan && <div className="muted" style={{ fontSize: "1.8vh" }}>→ {x.plan}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="tabs">
        <button className={mode === "lobby" ? "on" : ""} onClick={() => setMode("lobby")}>1 · QR</button>
        <button className={mode === "quiz" ? "on" : ""} onClick={() => setMode("quiz")}>2 · Квиз</button>
        <button className={mode === "board" ? "on" : ""} onClick={() => setMode("board")}>3 · Табло</button>
        <button className={mode === "fb" ? "on" : ""} onClick={() => setMode("fb")}>4 · Пікір</button>
        {mode === "quiz" && <button onClick={() => setReveal((v) => !v)}>{reveal ? "Жауапты жасыру" : "Жауапты ашу"}</button>}
        {mode === "board" && <button onClick={() => setClosed((v) => !v)}>{closed ? "Отырғызуды ашу" : "Отырғызуды аяқтау"}</button>}
        {admin && <button onClick={doReset} style={{ color: "var(--bad)" }}>Тазалау</button>}
      </div>
    </main>
  );
}
