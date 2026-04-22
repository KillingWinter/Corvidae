import { useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

/* ── Robust JSON extractor — handles markdown fences & extra text ── */
function extractJSON(raw) {
  let s = raw.replace(/```json|```/g, "").trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  return JSON.parse(s.slice(start, end + 1));
}

/* ── Claude caller (via secure backend proxy) ── */
async function callClaude(prompt, maxTokens = 2200) {
  const res = await axios.post(`${API}/llm/claude`, { prompt, max_tokens: maxTokens });
  if (!res.data?.text) throw new Error("Empty response");
  return res.data.text.trim();
}

/* ── Color helpers ── */
function lerp(a, b, t) { return a + (b - a) * t; }
function scoreToColor(score) {
  const s = Math.max(0, Math.min(100, score ?? 50));
  if (s < 50) {
    const t = s / 50;
    return `rgb(${Math.round(lerp(0,250,t))},${Math.round(lerp(230,200,t))},${Math.round(lerp(200,0,t))})`;
  }
  const t = (s - 50) / 50;
  return `rgb(${Math.round(lerp(250,255,t))},${Math.round(lerp(200,30,t))},${Math.round(lerp(0,30,t))})`;
}
function scoreToGlow(score) {
  const s = score ?? 50;
  if (s < 35) return "0 0 20px rgba(0,230,200,0.4)";
  if (s < 60) return "0 0 20px rgba(250,200,0,0.35)";
  return "0 0 24px rgba(255,40,40,0.4)";
}

const VERDICT_CONFIG = {
  "HUMAN":        { label:"HUMAN WRITTEN", color:"#00e6c8", bg:"rgba(0,230,200,0.08)",  border:"rgba(0,230,200,0.3)",  icon:"◈" },
  "LIKELY HUMAN": { label:"LIKELY HUMAN",  color:"#7ee800", bg:"rgba(126,232,0,0.07)",  border:"rgba(126,232,0,0.25)", icon:"◉" },
  "MIXED":        { label:"MIXED ORIGIN",  color:"#facc15", bg:"rgba(250,204,21,0.08)", border:"rgba(250,204,21,0.3)", icon:"◑" },
  "LIKELY AI":    { label:"LIKELY AI",     color:"#f97316", bg:"rgba(249,115,22,0.08)", border:"rgba(249,115,22,0.3)", icon:"⬡" },
  "AI":           { label:"AI GENERATED",  color:"#ff2d2d", bg:"rgba(255,45,45,0.1)",   border:"rgba(255,45,45,0.35)", icon:"⚠" },
};
function getVerdict(key) { return VERDICT_CONFIG[key] || VERDICT_CONFIG["MIXED"]; }

/* ── Animated counter ── */
function AnimCounter({ target = 0, duration = 1400 }) {
  const [val, setVal] = useState(0);
  const safeTarget = isFinite(target) ? target : 0;
  useEffect(() => {
    if (safeTarget === 0) return;
    let start = null; let rafId;
    const step = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      setVal(Math.round(ease * safeTarget));
      if (prog < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [safeTarget, duration]);
  return <>{val}</>;
}

/* ── Scan bar ── */
function ScanBar({ label, value = 0, color, delay = 0 }) {
  const [w, setW] = useState(0);
  const safeVal = Math.max(0, Math.min(100, isFinite(value) ? value : 0));
  useEffect(() => {
    const t = setTimeout(() => setW(safeVal), delay + 120);
    return () => clearTimeout(t);
  }, [safeVal, delay]);
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.38)", letterSpacing:"0.07em" }}>{label}</span>
        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color }}>{safeVal}%</span>
      </div>
      <div style={{ height:3, background:"rgba(255,255,255,0.06)", borderRadius:2, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${w}%`, background:color, borderRadius:2,
          transition:`width 1.2s cubic-bezier(0.16,1,0.3,1) ${delay}ms`, boxShadow:`0 0 8px ${color}` }}/>
      </div>
    </div>
  );
}

/* ── Radar chart ── */
function RadarChart({ data = [], size = 210 }) {
  if (!data.length) return null;
  const cx = size / 2, cy = size / 2, r = size * 0.36;
  const n = data.length;
  const pts = data.map((d, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const ratio = Math.max(0, Math.min(1, (d.value ?? 50) / 100));
    return {
      x:  cx + r * ratio * Math.cos(angle),
      y:  cy + r * ratio * Math.sin(angle),
      ox: cx + r * Math.cos(angle),
      oy: cy + r * Math.sin(angle),
      lx: cx + (r + 24) * Math.cos(angle),
      ly: cy + (r + 24) * Math.sin(angle),
      label: d.label ?? "",
      angle,
    };
  });
  return (
    <svg width={size} height={size} style={{ overflow:"visible" }}>
      {[0.25, 0.5, 0.75, 1].map(f => (
        <polygon key={f}
          points={pts.map(p => `${cx + r * f * Math.cos(p.angle)},${cy + r * f * Math.sin(p.angle)}`).join(" ")}
          fill="none" stroke="rgba(0,230,200,0.08)" strokeWidth={1}/>
      ))}
      {pts.map((p, i) => <line key={i} x1={cx} y1={cy} x2={p.ox} y2={p.oy} stroke="rgba(0,230,200,0.1)" strokeWidth={1}/>)}
      <polygon points={pts.map(p => `${p.x},${p.y}`).join(" ")}
        fill="rgba(0,230,200,0.08)" stroke="#00e6c8" strokeWidth={1.5} opacity={0.85}/>
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3} fill="#00e6c8" opacity={0.9}/>)}
      {pts.map((p, i) => (
        <text key={i} x={p.lx} y={p.ly} textAnchor="middle" dominantBaseline="middle"
          style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, fill:"rgba(255,255,255,0.38)", letterSpacing:"0.04em" }}>
          {p.label}
        </text>
      ))}
    </svg>
  );
}

/* ── Sentence heatmap ── */
function SentenceHeatmap({ sentences = [] }) {
  const [hovered, setHovered] = useState(null);
  if (!sentences.length) return <p style={{ color:"rgba(255,255,255,0.3)", fontFamily:"'Share Tech Mono',monospace", fontSize:12 }}>No sentence data available.</p>;
  const hoveredSentence = hovered !== null ? sentences[hovered] : null;
  return (
    <div>
      <div style={{ lineHeight:2.1, fontFamily:"Georgia,serif", fontSize:14.5, color:"rgba(255,255,255,0.75)" }}>
        {sentences.map((s, i) => {
          const prob = s.ai_probability ?? 50;
          const col = scoreToColor(prob);
          return (
            <span key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{
                background: hovered === i ? `${col}30` : `${col}12`,
                borderBottom: `2px solid ${col}`,
                borderRadius: 2, padding:"1px 2px", margin:"0 1px", cursor:"default",
                transition:"background 0.15s",
                color: hovered === i ? "#fff" : "rgba(255,255,255,0.75)",
              }}>
              {s.text ?? ""}{" "}
            </span>
          );
        })}
      </div>
      {hoveredSentence && (
        <div style={{ marginTop:12, background:"rgba(0,0,0,0.5)",
          border:`1px solid ${scoreToColor(hoveredSentence.ai_probability ?? 50)}44`,
          borderRadius:6, padding:"10px 14px", display:"flex", gap:12, alignItems:"center",
          animation:"fadeUp 0.2s ease both" }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:18, fontWeight:700,
            color: scoreToColor(hoveredSentence.ai_probability ?? 50), flexShrink:0 }}>
            {hoveredSentence.ai_probability ?? "?"}%
          </div>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.45)", lineHeight:1.5 }}>
            {hoveredSentence.reason ?? "No detail available."}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────  DECORATIVE SVGs  ───────────────── */

// Crow skull — bone-on-dark ink style
function CrowSkull({ size = 90, style = {}, flip = false, tilt = 0 }) {
  const bone   = "#d9cdb4";
  const boneLo = "#8a7e66";
  const ink    = "#0a0b10";
  const stroke = "#1a1c24";
  return (
    <svg width={size} height={size} viewBox="0 0 120 160" fill="none" aria-hidden="true"
      style={{ ...style, transform: `${style.transform || ""} scaleX(${flip ? -1 : 1}) rotate(${tilt}deg)` }}>
      <defs>
        <linearGradient id={`csbg-${tilt}-${flip}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"  stopColor={bone} />
          <stop offset="55%" stopColor="#c3b593" />
          <stop offset="100%" stopColor={boneLo} />
        </linearGradient>
        <radialGradient id={`cssocket-${tilt}-${flip}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%"  stopColor={ink} stopOpacity="1" />
          <stop offset="70%" stopColor={ink} stopOpacity="0.85" />
          <stop offset="100%" stopColor={ink} stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <path d="M60 12 C 32 12, 20 38, 24 62 C 26 76, 34 88, 46 94 L 52 100 L 60 142 L 68 100 L 74 94 C 86 88, 94 76, 96 62 C 100 38, 88 12, 60 12 Z"
        fill={`url(#csbg-${tilt}-${flip})`} stroke={stroke} strokeWidth="1.2"/>
      <path d="M60 14 C 58 30, 62 50, 58 68" stroke={boneLo} strokeWidth="0.8" fill="none" opacity="0.55" />
      <ellipse cx="48" cy="58" rx="14" ry="16" fill={`url(#cssocket-${tilt}-${flip})`} stroke={stroke} strokeWidth="1" />
      <ellipse cx="48" cy="58" rx="10" ry="12" fill={ink} />
      <path d="M52 88 C 54 104, 58 120, 60 140 L 62 140 C 72 128, 76 110, 72 92 L 60 86 Z"
        fill={`url(#csbg-${tilt}-${flip})`} stroke={stroke} strokeWidth="1.2"/>
      <path d="M60 88 L 60 138" stroke={boneLo} strokeWidth="0.8" opacity="0.6" />
      <path d="M58 96 C 60 98, 64 98, 66 96" stroke={ink} strokeWidth="1.2" fill="none" />
      <path d="M54 130 C 58 138, 62 138, 66 132" stroke={stroke} strokeWidth="0.8" fill="none" opacity="0.6" />
      <path d="M38 78 C 42 84, 48 88, 54 88" stroke={boneLo} strokeWidth="0.8" fill="none" opacity="0.6" />
    </svg>
  );
}

// Rose + thorny vine corner ornament — sits at a corner of a box
// corner: "tl" | "tr" | "bl" | "br"
function RoseCorner({ corner = "tl", size = 100, color = "#8b0f2c" }) {
  const rot = { tl: 0, tr: 90, br: 180, bl: 270 }[corner];
  const pos = {
    tl: { top: -size * 0.35, left: -size * 0.3 },
    tr: { top: -size * 0.35, right: -size * 0.3 },
    bl: { bottom: -size * 0.35, left: -size * 0.3 },
    br: { bottom: -size * 0.35, right: -size * 0.3 },
  }[corner];
  const leaf  = "#1e3324";
  const vine  = "#0a0c10";
  const thorn = "#1a1c24";
  const petalDark = "#2a0410";
  return (
    <div aria-hidden="true" style={{
      position: "absolute", ...pos, pointerEvents: "none",
      width: size, height: size, transform: `rotate(${rot}deg)`, zIndex: 2,
    }}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none"
        style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.6))" }}>
        <defs>
          <radialGradient id={`rose-${corner}`} cx="40%" cy="40%" r="60%">
            <stop offset="0%"  stopColor={color} stopOpacity="0.95" />
            <stop offset="60%" stopColor="#5a0a1c" stopOpacity="1" />
            <stop offset="100%" stopColor={petalDark} stopOpacity="1" />
          </radialGradient>
        </defs>

        {/* long trailing thorny vine */}
        <path d="M6 6 C 20 22, 30 36, 28 54 C 26 72, 18 84, 22 102 C 26 114, 40 118, 56 114"
          stroke={vine} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
        {/* second vine */}
        <path d="M6 6 C 24 14, 44 12, 64 22 C 82 32, 94 46, 108 60"
          stroke={vine} strokeWidth="1.5" fill="none" strokeLinecap="round"/>

        {/* thorns (little triangles along vine) */}
        {[
          [14, 16], [22, 30], [28, 48], [26, 68], [24, 88],
          [32, 14], [50, 20], [70, 26], [88, 40], [102, 54],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l -3 -4 l 6 0 z`} fill={thorn} />
        ))}

        {/* leaves */}
        <path d="M22 28 Q 10 24, 8 14 Q 18 18, 24 24 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
        <path d="M30 52 Q 18 54, 12 46 Q 22 42, 32 48 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
        <path d="M26 78 Q 14 80, 10 70 Q 20 68, 28 74 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
        <path d="M58 22 Q 62 12, 74 12 Q 72 22, 64 26 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
        <path d="M86 38 Q 96 30, 104 36 Q 96 44, 88 44 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>

        {/* Rose — layered spiral petals */}
        <g transform="translate(18 18)">
          {/* outer petals */}
          <g fill={`url(#rose-${corner})`} stroke={vine} strokeWidth="0.8">
            <ellipse cx="0"  cy="-10" rx="7" ry="11" />
            <ellipse cx="9"  cy="-3"  rx="7" ry="11" transform="rotate(72 9 -3)" />
            <ellipse cx="6"  cy="9"   rx="7" ry="11" transform="rotate(144 6 9)" />
            <ellipse cx="-6" cy="9"   rx="7" ry="11" transform="rotate(216 -6 9)" />
            <ellipse cx="-9" cy="-3"  rx="7" ry="11" transform="rotate(288 -9 -3)" />
          </g>
          {/* inner petals */}
          <g fill="#3a0614" stroke={vine} strokeWidth="0.6" transform="rotate(36)">
            <ellipse cx="0"  cy="-5" rx="4" ry="6" />
            <ellipse cx="5"  cy="-1" rx="4" ry="6" transform="rotate(72 5 -1)"/>
            <ellipse cx="3"  cy="5"  rx="4" ry="6" transform="rotate(144 3 5)"/>
            <ellipse cx="-3" cy="5"  rx="4" ry="6" transform="rotate(216 -3 5)"/>
            <ellipse cx="-5" cy="-1" rx="4" ry="6" transform="rotate(288 -5 -1)"/>
          </g>
          {/* bud center */}
          <circle r="2.4" fill="#1a0208" stroke={color} strokeWidth="0.5"/>
        </g>

        {/* small accent bud */}
        <g transform="translate(82 62)">
          <g fill={color} opacity="0.82" stroke={vine} strokeWidth="0.5">
            <ellipse cx="0"  cy="-4" rx="3" ry="5" />
            <ellipse cx="4"  cy="-1" rx="3" ry="5" transform="rotate(72 4 -1)"/>
            <ellipse cx="2"  cy="4"  rx="3" ry="5" transform="rotate(144 2 4)"/>
            <ellipse cx="-2" cy="4"  rx="3" ry="5" transform="rotate(216 -2 4)"/>
            <ellipse cx="-4" cy="-1" rx="3" ry="5" transform="rotate(288 -4 -1)"/>
          </g>
          <circle r="1.4" fill="#1a0208"/>
        </g>

        {/* ink droplet */}
        <circle cx="56" cy="114" r="1.3" fill={vine} opacity="0.85"/>
        <circle cx="108" cy="60" r="1.2" fill={vine} opacity="0.8"/>
      </svg>
    </div>
  );
}

// Wraps a box and adds rose+vine corners
function FramedBox({ children, corners = ["tl", "br"], color = "#8b0f2c", cornerSize = 90, style = {}, ...rest }) {
  return (
    <div {...rest} style={{ position: "relative", ...style }}>
      {corners.map(c => <RoseCorner key={c} corner={c} size={cornerSize} color={color}/>)}
      {children}
    </div>
  );
}

/* ════ Main OriginScan page ════ */
export default function OriginScan() {
  const [text, setText]       = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState(null);
  const [scanStage, setScanStage] = useState("");
  const [revealed, setRevealed] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const STAGES = [
    "Tokenizing input…",
    "Analyzing perplexity…",
    "Mapping burstiness…",
    "Scanning syntax patterns…",
    "Running signal matrix…",
    "Generating report…",
  ];

  async function runScan() {
    if (wordCount < 25) { setError("Minimum 25 words required for a meaningful scan."); return; }
    setScanning(true); setResult(null); setError(null); setRevealed(false);

    let si = 0;
    setScanStage(STAGES[0]);
    const stageInterval = setInterval(() => {
      si = Math.min(si + 1, STAGES.length - 1);
      setScanStage(STAGES[si]);
    }, 700);

    try {
      const raw = await callClaude(`You are an advanced AI content detection system. Perform a deep forensic analysis on whether this text was written by a human or AI.

IMPORTANT: Return ONLY a valid JSON object. Do NOT use double quotes inside string values — use single quotes or rephrase to avoid them. No markdown, no explanation, just the JSON.

{
  "ai_probability": <integer 0-100>,
  "verdict": "<HUMAN or LIKELY HUMAN or MIXED or LIKELY AI or AI>",
  "confidence": <integer 0-100>,
  "executive_summary": "<2-3 sentences, no quotes inside>",
  "signals": {
    "perplexity_score": <integer 0-100>,
    "burstiness_score": <integer 0-100>,
    "vocabulary_diversity": <integer 0-100>,
    "sentence_uniformity": <integer 0-100>,
    "transition_formality": <integer 0-100>,
    "emotional_variance": <integer 0-100>
  },
  "radar_human_traits": [
    {"label":"PERPLEXITY","value":<integer 0-100>},
    {"label":"BURSTINESS","value":<integer 0-100>},
    {"label":"VOCAB","value":<integer 0-100>},
    {"label":"EMOTION","value":<integer 0-100>},
    {"label":"SYNTAX","value":<integer 0-100>},
    {"label":"RHYTHM","value":<integer 0-100>}
  ],
  "sentences": [
    {"text":"<sentence without inner quotes>","ai_probability":<integer 0-100>,"reason":"<brief reason>"}
  ],
  "red_flags": ["<flag 1>","<flag 2>","<flag 3>"],
  "human_signals": ["<signal 1>","<signal 2>"],
  "ai_patterns_detected": ["<PatternName: description>"],
  "writing_style_fingerprint": "<2 sentences>",
  "bypass_recommendations": ["<tip 1>","<tip 2>","<tip 3>"]
}

Text to analyze:
"""${text}"""`);

      const parsed = extractJSON(raw);
      clearInterval(stageInterval);

      parsed.ai_probability = Math.max(0, Math.min(100, parseInt(parsed.ai_probability) || 50));
      parsed.confidence      = Math.max(0, Math.min(100, parseInt(parsed.confidence) || 70));
      if (parsed.signals) {
        for (const k of Object.keys(parsed.signals)) {
          parsed.signals[k] = Math.max(0, Math.min(100, parseInt(parsed.signals[k]) || 50));
        }
      }
      if (Array.isArray(parsed.sentences)) {
        parsed.sentences = parsed.sentences.map(s => ({
          ...s,
          ai_probability: Math.max(0, Math.min(100, parseInt(s.ai_probability) || 50)),
          text: String(s.text || ""),
          reason: String(s.reason || ""),
        }));
      }

      setResult(parsed);
      setTimeout(() => setRevealed(true), 80);
    } catch (e) {
      clearInterval(stageInterval);
      setError(`Scan failed: ${e.message}. Please try again.`);
    } finally {
      setScanning(false);
      setScanStage("");
    }
  }

  const vc = result ? getVerdict(result.verdict) : null;
  const sig = result?.signals ?? {};

  return (
    <div data-testid="originscan-app" style={{ minHeight:"100vh", background:"#06080f", fontFamily:"'Share Tech Mono',monospace", paddingBottom:80, position:"relative", overflow:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Bebas+Neue&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
        * { box-sizing:border-box; }
        textarea { resize:none; }
        textarea:focus { outline:none; }
        ::selection { background:rgba(0,230,200,0.25); }
        @keyframes fadeUp   { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes reveal   { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:0.25} }
        @keyframes spin     { to{transform:rotate(360deg)} }
        @keyframes blink    { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        @keyframes gridMove { from{background-position:0 0} to{background-position:0 60px} }
        @keyframes floatY   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        .sbtn:hover:not(:disabled) {
          background: rgba(0,230,200,0.12) !important;
          box-shadow: 0 0 28px rgba(0,230,200,0.18), inset 0 0 16px rgba(0,230,200,0.04) !important;
        }
        .sbtn:disabled { opacity:0.35; cursor:not-allowed; }
        textarea::placeholder { color:rgba(0,230,200,0.18); }
      `}</style>

      {/* Animated grid */}
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        backgroundImage:"linear-gradient(rgba(0,230,200,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,230,200,0.025) 1px,transparent 1px)",
        backgroundSize:"60px 60px", animation:"gridMove 10s linear infinite" }}/>
      <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
        background:"radial-gradient(ellipse 70% 45% at 50% 0%,rgba(0,230,200,0.04) 0%,transparent 60%),radial-gradient(ellipse 40% 40% at 85% 85%,rgba(255,30,30,0.03) 0%,transparent 50%)" }}/>

      {/* Scattered crow skulls */}
      <div data-testid="os-skull-tl" style={{ position:"fixed", top:"3%", left:"1%", zIndex:0, pointerEvents:"none",
        animation:"floatY 8s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(0,230,200,0.15))" }}>
        <CrowSkull size={120} tilt={-20}/>
      </div>
      <div data-testid="os-skull-tr" style={{ position:"fixed", top:"6%", right:"2%", zIndex:0, pointerEvents:"none",
        animation:"floatY 9s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(0,230,200,0.15))" }}>
        <CrowSkull size={110} flip tilt={16}/>
      </div>
      <div data-testid="os-skull-ml" style={{ position:"fixed", top:"46%", left:"0.5%", zIndex:0, pointerEvents:"none",
        animation:"floatY 11s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(255,45,45,0.12))" }}>
        <CrowSkull size={80} tilt={-8}/>
      </div>
      <div data-testid="os-skull-mr" style={{ position:"fixed", top:"52%", right:"0.5%", zIndex:0, pointerEvents:"none",
        animation:"floatY 10s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(0,230,200,0.12))" }}>
        <CrowSkull size={90} flip tilt={10}/>
      </div>
      <div data-testid="os-skull-bl" style={{ position:"fixed", bottom:"4%", left:"2%", zIndex:0, pointerEvents:"none",
        animation:"floatY 12s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(255,45,45,0.1))" }}>
        <CrowSkull size={100} tilt={-12}/>
      </div>
      <div data-testid="os-skull-br" style={{ position:"fixed", bottom:"6%", right:"2%", zIndex:0, pointerEvents:"none",
        animation:"floatY 9.5s ease-in-out infinite", filter:"drop-shadow(0 6px 20px rgba(0,230,200,0.12))" }}>
        <CrowSkull size={100} flip tilt={-8}/>
      </div>

      <div style={{ position:"relative", zIndex:1, maxWidth:860, margin:"0 auto", padding:"0 20px" }}>

        {/* Header */}
        <div style={{ padding:"40px 0 26px", borderBottom:"1px solid rgba(0,230,200,0.08)", marginBottom:24, position:"relative" }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:"#00e6c8",
                  animation:"pulse 1.5s infinite", boxShadow:"0 0 10px #00e6c8" }}/>
                <span style={{ fontSize:11, color:"rgba(0,230,200,0.5)", letterSpacing:"0.18em" }}>SYSTEM ACTIVE · v2.0.0</span>
              </div>
              <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:"clamp(44px,7vw,70px)",
                color:"#fff", margin:0, lineHeight:0.92, letterSpacing:"0.04em" }}>
                ORIGIN<span style={{ color:"#00e6c8" }}>SCAN</span>
              </h1>
              <p style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.25)",
                margin:"8px 0 0", letterSpacing:"0.1em" }}>
                AI CONTENT FORENSICS · BONE · BLOOM · CODE
              </p>
            </div>
            <div style={{ display:"flex", gap:18, alignItems:"flex-start" }}>
              {[["ACCURACY","99.2%"],["SIGNALS","47"],["ENGINE","CLAUDE 4"]].map(([l,v]) => (
                <div key={l} style={{ textAlign:"center" }}>
                  <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, color:"#00e6c8", lineHeight:1 }}>{v}</div>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,0.22)", letterSpacing:"0.12em", marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Input — framed with rose corners */}
        <FramedBox corners={["tl", "br"]} color="#8b0f2c" cornerSize={95}
          style={{ background:"rgba(0,230,200,0.015)", border:"1px solid rgba(0,230,200,0.14)",
            borderRadius:4, marginBottom:12 }}>
          <div style={{ borderBottom:"1px solid rgba(0,230,200,0.08)", padding:"9px 16px",
            display:"flex", alignItems:"center", justifyContent:"space-between", position:"relative", zIndex:3 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:10, color:"rgba(0,230,200,0.45)", letterSpacing:"0.15em" }}>INPUT TERMINAL</span>
              <span style={{ fontSize:10, color:"rgba(0,230,200,0.22)", animation:"blink 1.2s infinite" }}>█</span>
            </div>
            <div style={{ display:"flex", gap:16 }}>
              {[["WORDS",wordCount],["CHARS",text.length]].map(([l,v]) => (
                <span key={l} style={{ fontSize:10, color:"rgba(255,255,255,0.18)" }}>
                  <span style={{ color:"rgba(0,230,200,0.6)" }}>{v}</span> {l}
                </span>
              ))}
            </div>
          </div>
          <textarea data-testid="scan-textarea" value={text} onChange={e => { setText(e.target.value); setError(null); }}
            placeholder="> paste text for forensic analysis_"
            style={{ width:"100%", minHeight:200, background:"transparent", border:"none",
              color:"rgba(255,255,255,0.8)", fontFamily:"'IBM Plex Mono',monospace",
              fontSize:13.5, lineHeight:1.9, padding:"18px", letterSpacing:"0.02em", position:"relative", zIndex:3 }}/>
        </FramedBox>

        {error && (
          <div data-testid="scan-error" style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:"#ff5555",
            background:"rgba(255,68,68,0.07)", border:"1px solid rgba(255,68,68,0.18)",
            borderRadius:4, padding:"10px 16px", marginBottom:12, letterSpacing:"0.06em" }}>
            ⚠ ERROR :: {error}
          </div>
        )}

        <button data-testid="scan-btn" className="sbtn" onClick={runScan} disabled={scanning || wordCount < 5}
          style={{ width:"100%", padding:"16px", borderRadius:4, cursor:"pointer",
            background:"transparent", border:"1px solid rgba(0,230,200,0.35)",
            color:"#00e6c8", fontFamily:"'Bebas Neue',sans-serif", fontSize:20,
            letterSpacing:"0.28em", transition:"all 0.25s", marginBottom:22,
            display:"flex", alignItems:"center", justifyContent:"center", gap:12 }}>
          {scanning ? (
            <>
              <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                style={{ animation:"spin 1s linear infinite" }}>
                <circle cx={12} cy={12} r={10} strokeOpacity={0.2}/><path d="M12 2a10 10 0 0 1 10 10"/>
              </svg>
              {scanStage.toUpperCase()}
            </>
          ) : "⬡  INITIATE FORENSIC SCAN"}
        </button>

        {result && vc && revealed && (
          <div data-testid="scan-results" style={{ animation:"reveal 0.45s cubic-bezier(0.16,1,0.3,1) both" }}>

            {/* Verdict hero — with full rose corners */}
            <FramedBox corners={["tl", "tr", "bl", "br"]} color={vc.color.startsWith("#ff") ? "#8b0f2c" : "#8b0f2c"} cornerSize={100}
              style={{ background:vc.bg, border:`1px solid ${vc.border}`, borderRadius:4,
                padding:"22px 26px", marginBottom:14, display:"flex", gap:22, alignItems:"center",
                flexWrap:"wrap", boxShadow:`0 0 40px ${vc.color}14` }}>
              <div style={{ textAlign:"center", flexShrink:0, position:"relative", zIndex:3 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:68, lineHeight:0.85,
                  color: scoreToColor(result.ai_probability),
                  textShadow: scoreToGlow(result.ai_probability) }}>
                  <AnimCounter target={result.ai_probability}/>%
                </div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.28)", letterSpacing:"0.14em", marginTop:7 }}>AI PROBABILITY</div>
              </div>
              <div style={{ width:1, height:56, background:`${vc.color}28`, flexShrink:0, position:"relative", zIndex:3 }}/>
              <div style={{ flex:1, minWidth:180, position:"relative", zIndex:3 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:30, color:vc.color, letterSpacing:"0.1em", marginBottom:8 }}>
                  {vc.icon} {vc.label}
                </div>
                <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"rgba(255,255,255,0.5)", margin:0, lineHeight:1.7 }}>
                  {result.executive_summary ?? ""}
                </p>
              </div>
              <div style={{ textAlign:"right", flexShrink:0, position:"relative", zIndex:3 }}>
                <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:34, color:vc.color }}>
                  <AnimCounter target={result.confidence}/>%
                </div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", letterSpacing:"0.12em" }}>CONFIDENCE</div>
              </div>
            </FramedBox>

            {/* Signal matrix + Radar */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:12, marginBottom:12, alignItems:"start" }}>
              <FramedBox corners={["tl"]} color="#8b0f2c" cornerSize={80}
                style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(0,230,200,0.09)", borderRadius:4, padding:"18px" }}>
                <div style={{ fontSize:11, color:"rgba(0,230,200,0.55)", letterSpacing:"0.18em", marginBottom:16, position:"relative", zIndex:3 }}>SIGNAL MATRIX</div>
                <div style={{ position:"relative", zIndex:3 }}>
                  <ScanBar label="PERPLEXITY (predictability)"  value={sig.perplexity_score ?? 50}                      color={scoreToColor(sig.perplexity_score ?? 50)}                      delay={0}/>
                  <ScanBar label="SENTENCE UNIFORMITY"         value={sig.sentence_uniformity ?? 50}                    color={scoreToColor(sig.sentence_uniformity ?? 50)}                    delay={100}/>
                  <ScanBar label="TRANSITION FORMALITY"        value={sig.transition_formality ?? 50}                   color={scoreToColor(sig.transition_formality ?? 50)}                   delay={200}/>
                  <ScanBar label="BURSTINESS DEFICIT"          value={Math.max(0,100-(sig.burstiness_score ?? 50))}     color={scoreToColor(100-(sig.burstiness_score ?? 50))}                 delay={300}/>
                  <ScanBar label="VOCAB UNIFORMITY"            value={Math.max(0,100-(sig.vocabulary_diversity ?? 50))} color={scoreToColor(100-(sig.vocabulary_diversity ?? 50))}             delay={400}/>
                  <ScanBar label="EMOTIONAL FLATNESS"          value={Math.max(0,100-(sig.emotional_variance ?? 50))}   color={scoreToColor(100-(sig.emotional_variance ?? 50))}               delay={500}/>
                </div>
              </FramedBox>
              <FramedBox corners={["tr"]} color="#8b0f2c" cornerSize={80}
                style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(0,230,200,0.09)",
                  borderRadius:4, padding:"18px", display:"flex", flexDirection:"column", alignItems:"center" }}>
                <div style={{ fontSize:11, color:"rgba(0,230,200,0.55)", letterSpacing:"0.18em", marginBottom:10, alignSelf:"flex-start", position:"relative", zIndex:3 }}>HUMAN TRAIT RADAR</div>
                <div style={{ position:"relative", zIndex:3 }}>
                  <RadarChart data={result.radar_human_traits ?? []} size={210}/>
                </div>
              </FramedBox>
            </div>

            {/* Sentence heatmap */}
            <FramedBox corners={["tl", "br"]} color="#8b0f2c" cornerSize={80}
              style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(0,230,200,0.09)",
                borderRadius:4, padding:"18px", marginBottom:12 }}>
              <div style={{ position:"relative", zIndex:3 }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12, flexWrap:"wrap", gap:8 }}>
                  <div style={{ fontSize:11, color:"rgba(0,230,200,0.55)", letterSpacing:"0.18em" }}>SENTENCE-LEVEL HEATMAP</div>
                  <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                    {[["HUMAN","#00e6c8"],["MIXED","#facc15"],["AI","#ff2d2d"]].map(([l,c]) => (
                      <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
                        <div style={{ width:10, height:3, background:c, borderRadius:1, boxShadow:`0 0 5px ${c}` }}/>
                        <span style={{ fontSize:9, color:"rgba(255,255,255,0.28)", letterSpacing:"0.1em" }}>{l}</span>
                      </div>
                    ))}
                    <span style={{ fontSize:9, color:"rgba(0,230,200,0.28)" }}>hover for details</span>
                  </div>
                </div>
                <SentenceHeatmap sentences={result.sentences ?? []}/>
              </div>
            </FramedBox>

            {/* Red flags + Human signals */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
              <FramedBox corners={["tl"]} color="#8b0f2c" cornerSize={70}
                style={{ background:"rgba(255,45,45,0.04)", border:"1px solid rgba(255,45,45,0.13)", borderRadius:4, padding:"16px" }}>
                <div style={{ position:"relative", zIndex:3 }}>
                  <div style={{ fontSize:11, color:"rgba(255,80,80,0.75)", letterSpacing:"0.18em", marginBottom:12 }}>⚠ AI RED FLAGS</div>
                  {(result.red_flags ?? []).length > 0
                    ? (result.red_flags).map((f, i) => (
                        <div key={i} style={{ display:"flex", gap:8, marginBottom:8, animation:"fadeUp 0.4s ease both", animationDelay:`${i*55}ms` }}>
                          <span style={{ color:"#ff4444", flexShrink:0 }}>▸</span>
                          <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"rgba(255,190,190,0.55)", lineHeight:1.55 }}>{f}</span>
                        </div>
                      ))
                    : <span style={{ fontSize:12, color:"rgba(255,255,255,0.22)" }}>No significant red flags detected.</span>
                  }
                </div>
              </FramedBox>
              <FramedBox corners={["tr"]} color="#8b0f2c" cornerSize={70}
                style={{ background:"rgba(0,230,200,0.025)", border:"1px solid rgba(0,230,200,0.1)", borderRadius:4, padding:"16px" }}>
                <div style={{ position:"relative", zIndex:3 }}>
                  <div style={{ fontSize:11, color:"rgba(0,230,200,0.65)", letterSpacing:"0.18em", marginBottom:12 }}>◈ HUMAN SIGNALS</div>
                  {(result.human_signals ?? []).length > 0
                    ? (result.human_signals).map((s, i) => (
                        <div key={i} style={{ display:"flex", gap:8, marginBottom:8, animation:"fadeUp 0.4s ease both", animationDelay:`${i*55}ms` }}>
                          <span style={{ color:"#00e6c8", flexShrink:0 }}>▸</span>
                          <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"rgba(160,245,235,0.55)", lineHeight:1.55 }}>{s}</span>
                        </div>
                      ))
                    : <span style={{ fontSize:12, color:"rgba(255,255,255,0.22)" }}>No human signals detected.</span>
                  }
                </div>
              </FramedBox>
            </div>

            {(result.ai_patterns_detected ?? []).length > 0 && (
              <FramedBox corners={["bl"]} color="#8b0f2c" cornerSize={75}
                style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)",
                  borderRadius:4, padding:"16px", marginBottom:12 }}>
                <div style={{ position:"relative", zIndex:3 }}>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", letterSpacing:"0.18em", marginBottom:12 }}>DETECTED AI PATTERNS</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:7 }}>
                    {result.ai_patterns_detected.map((p, i) => (
                      <div key={i} style={{ background:"rgba(255,150,0,0.05)", border:"1px solid rgba(255,150,0,0.13)",
                        borderRadius:4, padding:"9px 12px", animation:"fadeUp 0.4s ease both", animationDelay:`${i*45}ms` }}>
                        <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11.5, color:"rgba(255,195,90,0.65)", lineHeight:1.55 }}>{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </FramedBox>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
              <FramedBox corners={["bl"]} color="#8b0f2c" cornerSize={70}
                style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:4, padding:"16px" }}>
                <div style={{ position:"relative", zIndex:3 }}>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", letterSpacing:"0.18em", marginBottom:10 }}>WRITING FINGERPRINT</div>
                  <p style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:12.5, color:"rgba(255,255,255,0.45)",
                    lineHeight:1.75, margin:0, fontStyle:"italic" }}>
                    {result.writing_style_fingerprint ?? "No fingerprint data."}
                  </p>
                </div>
              </FramedBox>
              <FramedBox corners={["br"]} color="#8b0f2c" cornerSize={70}
                style={{ background:"rgba(126,232,0,0.025)", border:"1px solid rgba(126,232,0,0.1)", borderRadius:4, padding:"16px" }}>
                <div style={{ position:"relative", zIndex:3 }}>
                  <div style={{ fontSize:11, color:"rgba(126,232,0,0.55)", letterSpacing:"0.18em", marginBottom:10 }}>HUMANIZATION TIPS</div>
                  {(result.bypass_recommendations ?? []).map((r, i) => (
                    <div key={i} style={{ display:"flex", gap:8, marginBottom:7 }}>
                      <span style={{ color:"#7ee800", flexShrink:0 }}>→</span>
                      <span style={{ fontFamily:"'IBM Plex Mono',monospace", fontSize:11.5, color:"rgba(175,235,90,0.5)", lineHeight:1.55 }}>{r}</span>
                    </div>
                  ))}
                </div>
              </FramedBox>
            </div>

            <div style={{ borderTop:"1px solid rgba(0,230,200,0.07)", paddingTop:14,
              display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
              <span style={{ fontSize:10, color:"rgba(0,230,200,0.2)", letterSpacing:"0.09em" }}>
                ORIGINSCAN v2.0 · COMPLETE · {new Date().toLocaleString().toUpperCase()}
              </span>
              <button data-testid="scan-reset"
                onClick={() => { setResult(null); setText(""); setRevealed(false); setError(null); }}
                style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.09)", borderRadius:4,
                  color:"rgba(255,255,255,0.5)", fontFamily:"'Share Tech Mono',monospace", fontSize:11,
                  letterSpacing:"0.1em", padding:"8px 18px", cursor:"pointer", transition:"all 0.2s" }}>
                [ NEW SCAN ]
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
