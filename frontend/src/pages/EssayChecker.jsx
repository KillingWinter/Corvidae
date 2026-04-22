import { useState } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CATEGORIES = [
  { key: "grammar",    label: "Grammar & Spelling",    icon: "✦", color: "#f59e0b" },
  { key: "structure",  label: "Structure & Flow",       icon: "◈", color: "#10b981" },
  { key: "clarity",    label: "Clarity & Conciseness",  icon: "◎", color: "#3b82f6" },
  { key: "argument",   label: "Argument Strength",      icon: "◆", color: "#8b5cf6" },
  { key: "vocabulary", label: "Vocabulary & Style",     icon: "◉", color: "#ec4899" },
];

const REWRITE_MODES = [
  { key: "standard",  label: "Standard",  desc: "Balanced rewrite",         color: "#a78bfa", emoji: "⚡" },
  { key: "formal",    label: "Formal",    desc: "Academic / professional",  color: "#3b82f6", emoji: "🎓" },
  { key: "casual",    label: "Casual",    desc: "Conversational tone",      color: "#10b981", emoji: "💬" },
  { key: "creative",  label: "Creative",  desc: "Vivid & expressive",       color: "#ec4899", emoji: "✨" },
  { key: "concise",   label: "Concise",   desc: "Shorter, tighter",         color: "#f59e0b", emoji: "✂" },
  { key: "expand",    label: "Expand",    desc: "More detail & depth",      color: "#f97316", emoji: "📖" },
  { key: "fluency",   label: "Fluency",   desc: "Natural & smooth",         color: "#06b6d4", emoji: "🌊" },
];

const TABS = [
  { key: "analyze", label: "Analyze",        icon: "◉" },
  { key: "rewrite", label: "Rewrite & Spin", icon: "↺" },
  { key: "fix",     label: "Grammar Fix",    icon: "✦" },
];

const gradeColor = (g) => {
  if (!g) return "#fff";
  if (g.startsWith("A")) return "#10b981";
  if (g.startsWith("B")) return "#3b82f6";
  if (g.startsWith("C")) return "#f59e0b";
  if (g.startsWith("D")) return "#f97316";
  return "#ef4444";
};

async function callClaude(prompt, maxTokens = 1400) {
  const res = await axios.post(`${API}/llm/claude`, { prompt, max_tokens: maxTokens });
  return (res.data?.text || "").replace(/```json|```/g, "").trim();
}

// ─────────────  Decorative SVGs  ─────────────
// Ink-drawn crow / raven skull — bone highlights, shadowed sockets,
// inspired by gothic tattoo / bone-and-botanical illustration.
function CrowSkull({ size = 90, style = {}, flip = false, tilt = 0 }) {
  const bone   = "#d9cdb4";   // aged bone
  const boneLo = "#8a7e66";   // shadow bone
  const ink    = "#0a0b10";   // deep shadow
  const stroke = "#1a1c24";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 160"
      fill="none"
      style={{ ...style, transform: `${style.transform || ""} scaleX(${flip ? -1 : 1}) rotate(${tilt}deg)` }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="boneGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"  stopColor={bone} />
          <stop offset="55%" stopColor="#c3b593" />
          <stop offset="100%" stopColor={boneLo} />
        </linearGradient>
        <radialGradient id="socket" cx="50%" cy="45%" r="60%">
          <stop offset="0%"  stopColor={ink} stopOpacity="1" />
          <stop offset="70%" stopColor={ink} stopOpacity="0.85" />
          <stop offset="100%" stopColor={ink} stopOpacity="0.35" />
        </radialGradient>
      </defs>
      {/* Cranium — domed skull */}
      <path
        d="M60 12
           C 32 12, 20 38, 24 62
           C 26 76, 34 88, 46 94
           L 52 100
           L 60 142
           L 68 100
           L 74 94
           C 86 88, 94 76, 96 62
           C 100 38, 88 12, 60 12 Z"
        fill="url(#boneGrad)"
        stroke={stroke}
        strokeWidth="1.2"
      />
      {/* Cranial suture line */}
      <path d="M60 14 C 58 30, 62 50, 58 68" stroke={boneLo} strokeWidth="0.8" fill="none" opacity="0.55" />
      {/* Eye socket (large, hollow) */}
      <ellipse cx="48" cy="58" rx="14" ry="16" fill="url(#socket)" stroke={stroke} strokeWidth="1" />
      <ellipse cx="48" cy="58" rx="10" ry="12" fill={ink} />
      {/* tiny inner bone highlight */}
      <path d="M42 50 Q 44 46 48 47" stroke={boneLo} strokeWidth="0.7" fill="none" opacity="0.7" />

      {/* Beak — long, curved, predatory */}
      <path
        d="M52 88
           C 54 104, 58 120, 60 140
           L 62 140
           C 72 128, 76 110, 72 92
           L 60 86 Z"
        fill="url(#boneGrad)"
        stroke={stroke}
        strokeWidth="1.2"
      />
      {/* beak ridge line */}
      <path d="M60 88 L 60 138" stroke={boneLo} strokeWidth="0.8" opacity="0.6" />
      {/* nostril slit */}
      <path d="M58 96 C 60 98, 64 98, 66 96" stroke={ink} strokeWidth="1.2" fill="none" />
      {/* tooth / curve under beak */}
      <path d="M54 130 C 58 138, 62 138, 66 132" stroke={stroke} strokeWidth="0.8" fill="none" opacity="0.6" />

      {/* cheek shadow */}
      <path d="M38 78 C 42 84, 48 88, 54 88" stroke={boneLo} strokeWidth="0.8" fill="none" opacity="0.6" />
      {/* little crack detail on forehead */}
      <path d="M56 22 L 60 30 L 58 38" stroke={ink} strokeWidth="0.6" fill="none" opacity="0.55" />

      {/* subtle side shadow */}
      <path
        d="M82 40 C 90 52, 92 70, 84 84"
        stroke={boneLo}
        strokeWidth="0.8"
        fill="none"
        opacity="0.5"
      />
    </svg>
  );
}

// Ink-drawn floral sprig with buds and trailing vines
function FloralSprig({ size = 120, style = {}, flip = false, tilt = 0, accent = "#8b0f2c" }) {
  const ink    = "#0a0b10";
  const vine   = "#1a1d26";
  const leaf   = "#2a2f3c";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      style={{ ...style, transform: `${style.transform || ""} scaleX(${flip ? -1 : 1}) rotate(${tilt}deg)` }}
      aria-hidden="true"
    >
      {/* main curling stem */}
      <path
        d="M80 150
           C 70 130, 60 112, 58 90
           C 56 70, 64 52, 78 38
           C 90 26, 104 22, 118 26"
        stroke={vine}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      {/* secondary curl */}
      <path
        d="M80 150
           C 88 132, 96 118, 102 100
           C 108 86, 110 70, 102 56"
        stroke={vine}
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      {/* small whip tendrils */}
      <path d="M58 90 C 48 86, 42 92, 40 100" stroke={vine} strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M102 56 C 110 50, 118 54, 122 62" stroke={vine} strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M78 38 C 70 30, 60 32, 56 40" stroke={vine} strokeWidth="1" fill="none" strokeLinecap="round"/>

      {/* leaves */}
      <path d="M62 110 Q 50 104, 48 92 Q 58 96, 64 104 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
      <path d="M92 70 Q 104 64, 112 72 Q 102 78, 94 78 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>
      <path d="M74 52 Q 66 44, 58 48 Q 62 56, 72 58 Z" fill={leaf} stroke={vine} strokeWidth="0.6"/>

      {/* dark blossom (five-petal) */}
      <g transform="translate(110 32)">
        <g fill={ink} stroke={vine} strokeWidth="0.6">
          <ellipse cx="0"   cy="-8"  rx="5" ry="8" transform="rotate(0)" />
          <ellipse cx="7"   cy="-2"  rx="5" ry="8" transform="rotate(72 7 -2)" />
          <ellipse cx="4"   cy="7"   rx="5" ry="8" transform="rotate(144 4 7)" />
          <ellipse cx="-4"  cy="7"   rx="5" ry="8" transform="rotate(216 -4 7)" />
          <ellipse cx="-7"  cy="-2"  rx="5" ry="8" transform="rotate(288 -7 -2)" />
        </g>
        <circle r="2.4" fill={accent} opacity="0.9"/>
      </g>

      {/* smaller blossom */}
      <g transform="translate(46 98)">
        <g fill={ink} stroke={vine} strokeWidth="0.5">
          <ellipse cx="0"  cy="-5" rx="3" ry="5" />
          <ellipse cx="5"  cy="-1" rx="3" ry="5" transform="rotate(72 5 -1)"/>
          <ellipse cx="3"  cy="5"  rx="3" ry="5" transform="rotate(144 3 5)"/>
          <ellipse cx="-3" cy="5"  rx="3" ry="5" transform="rotate(216 -3 5)"/>
          <ellipse cx="-5" cy="-1" rx="3" ry="5" transform="rotate(288 -5 -1)"/>
        </g>
        <circle r="1.6" fill={accent} opacity="0.8"/>
      </g>

      {/* small buds at the ends of tendrils */}
      <circle cx="40" cy="100" r="1.8" fill={ink}/>
      <circle cx="122" cy="62" r="1.8" fill={ink}/>
      <circle cx="56" cy="40" r="1.8" fill={ink}/>

      {/* tiny ink droplets */}
      <circle cx="70" cy="140" r="1" fill={ink} opacity="0.7"/>
      <circle cx="86" cy="144" r="0.8" fill={ink} opacity="0.6"/>
    </svg>
  );
}

function AshDust() {
  // subtle floating ash/ember particles — replaces the "stars" for a darker, grittier vibe
  const dots = [
    { x: 8,  y: 12, s: 1.2, d: 0,   c: "#c3b593" },
    { x: 22, y: 30, s: 1,   d: 0.6, c: "#8b0f2c" },
    { x: 55, y: 8,  s: 1.4, d: 1.2, c: "#c3b593" },
    { x: 78, y: 38, s: 1,   d: 1.8, c: "#c3b593" },
    { x: 92, y: 18, s: 1.2, d: 0.4, c: "#8b0f2c" },
    { x: 40, y: 62, s: 0.9, d: 1.5, c: "#c3b593" },
    { x: 15, y: 72, s: 1.1, d: 0.9, c: "#c3b593" },
    { x: 68, y: 75, s: 1.3, d: 2.1, c: "#8b0f2c" },
    { x: 88, y: 62, s: 0.9, d: 1.1, c: "#c3b593" },
    { x: 30, y: 88, s: 1,   d: 0.3, c: "#c3b593" },
  ];
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      {dots.map((st, i) => (
        <circle
          key={i}
          cx={st.x}
          cy={st.y}
          r={st.s * 0.22}
          fill={st.c}
          opacity="0.55"
          style={{ animation: `twinkle 3.6s ease-in-out ${st.d}s infinite` }}
        />
      ))}
    </svg>
  );
}
// ─────────────────────────────────────────────

function ScoreRing({ score, color, size = 80 }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={6}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={6}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1.2s ease" }}/>
    </svg>
  );
}

function Spinner() {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
      style={{ animation: "spin 1s linear infinite", flexShrink: 0 }}>
      <circle cx={12} cy={12} r={10} strokeOpacity={0.2}/>
      <path d="M12 2a10 10 0 0 1 10 10"/>
    </svg>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      data-testid="copy-btn"
      onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      style={{ background: copied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.05)",
        border: `1px solid ${copied ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.1)"}`,
        borderRadius: 7, padding: "6px 13px", color: copied ? "#10b981" : "rgba(255,255,255,0.45)",
        fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: "0.06em",
        cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 5 }}>
      {copied ? "✓ Copied" : "⧉ Copy"}
    </button>
  );
}

function CategoryCard({ cat, data, delay }) {
  if (!data) return null;
  const score = data.score ?? 0;
  return (
    <div data-testid={`category-card-${cat.key}`} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12, padding: "16px 18px", animation: "fadeUp 0.5s ease both", animationDelay: `${delay}ms` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: cat.color, fontSize: 14 }}>{cat.icon}</span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(255,255,255,0.5)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{cat.label}</span>
        </div>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: cat.color, fontWeight: 700 }}>{score}</span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 4, height: 4, overflow: "hidden", marginBottom: 10 }}>
        <div style={{ height: "100%", borderRadius: 4, width: `${score}%`,
          background: `linear-gradient(90deg, ${cat.color}88, ${cat.color})`, transition: "width 1s ease" }}/>
      </div>
      <p style={{ fontFamily: "'Lora', serif", fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.6, margin: 0 }}>{data.feedback}</p>
      {data.suggestions?.length > 0 && (
        <ul style={{ margin: "10px 0 0", paddingLeft: 0, listStyle: "none" }}>
          {data.suggestions.map((s, i) => (
            <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 5 }}>
              <span style={{ color: cat.color, marginTop: 2, flexShrink: 0 }}>›</span>
              <span style={{ fontFamily: "'Lora', serif", fontSize: 12, color: "rgba(255,255,255,0.5)", lineHeight: 1.5 }}>{s}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DiffView({ corrections }) {
  if (!corrections?.length) return null;
  const typeStyle = (type) => {
    if (type === "grammar")     return { bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)",   text: "#fca5a5" };
    if (type === "spelling")    return { bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  text: "#fcd34d" };
    if (type === "punctuation") return { bg: "rgba(139,92,246,0.12)",  border: "rgba(139,92,246,0.25)",  text: "#c4b5fd" };
    return                             { bg: "rgba(59,130,246,0.12)",  border: "rgba(59,130,246,0.25)",  text: "#93c5fd" };
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {corrections.map((c, i) => {
        const ts = typeStyle(c.type);
        return (
          <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 10, padding: "13px 15px", animation: "fadeUp 0.4s ease both", animationDelay: `${i * 50}ms` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10,
                background: ts.bg, border: `1px solid ${ts.border}`, color: ts.text,
                borderRadius: 5, padding: "2px 8px", letterSpacing: "0.07em", textTransform: "uppercase" }}>{c.type}</span>
              <span style={{ fontFamily: "'Lora', serif", fontSize: 12, color: "rgba(255,255,255,0.35)", fontStyle: "italic" }}>{c.explanation}</span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: 1, background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.18)",
                borderRadius: 7, padding: "8px 12px", fontFamily: "'Lora', serif", fontSize: 14,
                color: "#fca5a5", lineHeight: 1.6, textDecoration: "line-through",
                textDecorationColor: "rgba(239,68,68,0.4)", minWidth: 120 }}>{c.original}</div>
              <span style={{ color: "rgba(255,255,255,0.18)", fontSize: 16, flexShrink: 0 }}>→</span>
              <div style={{ flex: 1, background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.22)",
                borderRadius: 7, padding: "8px 12px", fontFamily: "'Lora', serif", fontSize: 14,
                color: "#6ee7b7", lineHeight: 1.6, minWidth: 120 }}>{c.corrected}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function EssayChecker() {
  const [tab, setTab]           = useState("analyze");
  const [essay, setEssay]       = useState("");
  const [error, setError]       = useState(null);

  const [analyzing, setAnalyzing]       = useState(false);
  const [analyzeResult, setAnalyzeResult] = useState(null);

  const [rewriteMode, setRewriteMode]   = useState("standard");
  const [rewriting, setRewriting]       = useState(false);
  const [rewriteResult, setRewriteResult] = useState(null);
  const [rewriteStats, setRewriteStats]   = useState(null);

  const [fixing, setFixing]     = useState(false);
  const [fixResult, setFixResult] = useState(null);

  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const charCount = essay.length;
  const activeMode = REWRITE_MODES.find(m => m.key === rewriteMode);

  async function analyzeEssay() {
    if (wordCount < 20) { setError("Please enter at least 20 words."); return; }
    setAnalyzing(true); setAnalyzeResult(null); setError(null);
    try {
      const raw = await callClaude(`You are an expert academic writing coach. Analyze the essay and return ONLY valid JSON (no markdown, no extra text):
{"overall_score":<0-100>,"overall_summary":"<2-3 sentences>","grade":"<A+ to F>","reading_level":"<e.g. Grade 10>","categories":{"grammar":{"score":<0-100>,"feedback":"<text>","suggestions":["s1","s2"]},"structure":{"score":<0-100>,"feedback":"<text>","suggestions":["s1","s2"]},"clarity":{"score":<0-100>,"feedback":"<text>","suggestions":["s1","s2"]},"argument":{"score":<0-100>,"feedback":"<text>","suggestions":["s1","s2"]},"vocabulary":{"score":<0-100>,"feedback":"<text>","suggestions":["s1","s2"]}},"strengths":["s1","s2","s3"],"areas_to_improve":["a1","a2","a3"],"highlight_phrase":"<best line or empty string>"}
Essay:
"""${essay}"""`);
      setAnalyzeResult(JSON.parse(raw));
    } catch { setError("Analysis failed. Please try again."); }
    finally { setAnalyzing(false); }
  }

  async function rewriteEssay() {
    if (wordCount < 8) { setError("Please enter at least 8 words."); return; }
    setRewriting(true); setRewriteResult(null); setRewriteStats(null); setError(null);
    const modeInstructions = {
      standard: "Rewrite with improved word choice, sentence variety, and flow. Keep the same meaning and approximate length.",
      formal:   "Rewrite in a formal academic register: precise vocabulary, third-person where appropriate, and well-structured sentences.",
      casual:   "Rewrite conversationally: friendly, approachable tone, natural speech patterns, contractions welcome.",
      creative: "Rewrite with vivid imagery, expressive language, metaphors, and engaging narrative energy.",
      concise:  "Rewrite significantly shorter (target 40-60% of original word count) by eliminating filler, redundancy, and wordiness.",
      expand:   "Rewrite with substantially more detail, examples, context, and elaboration (target 150-200% of original length).",
      fluency:  "Rewrite to maximize natural readability: smooth transitions, varied sentence lengths, and organic rhythm.",
    }[rewriteMode];
    try {
      const raw = await callClaude(`You are a world-class writing editor. ${modeInstructions}
Return ONLY valid JSON (no markdown, no extra text):
{"rewritten":"<full rewritten text>","changes_made":["<change 1>","<change 2>","<change 3>","<change 4>"],"improvement_notes":"<1-2 sentences>"}
Original text:
"""${essay}"""`, 1600);
      const parsed = JSON.parse(raw);
      const newWords = parsed.rewritten?.trim().split(/\s+/).length || 0;
      setRewriteResult(parsed);
      setRewriteStats({ origWords: wordCount, newWords, diff: newWords - wordCount });
    } catch { setError("Rewrite failed. Please try again."); }
    finally { setRewriting(false); }
  }

  async function fixGrammar() {
    if (wordCount < 4) { setError("Please enter some text to fix."); return; }
    setFixing(true); setFixResult(null); setError(null);
    try {
      const raw = await callClaude(`You are an expert grammar editor like Grammarly and Microsoft Editor. Find ALL grammar, spelling, punctuation, and style errors.
Return ONLY valid JSON (no markdown, no extra text):
{"corrected_text":"<full corrected version>","error_count":<number>,"corrections":[{"type":"<grammar|spelling|punctuation|style>","original":"<problematic phrase>","corrected":"<fixed version>","explanation":"<brief why>"}],"overall_quality":"<Poor|Fair|Good|Excellent>","quality_note":"<one sentence>"}
Text:
"""${essay}"""`, 1600);
      setFixResult(JSON.parse(raw));
    } catch { setError("Grammar fix failed. Please try again."); }
    finally { setFixing(false); }
  }

  const resetAll = () => {
    setAnalyzeResult(null); setRewriteResult(null); setFixResult(null);
    setRewriteStats(null); setEssay(""); setError(null);
  };

  return (
    <div data-testid="essay-checker-app" style={{ minHeight: "100vh", background: "#0b0d12", fontFamily: "'Lora', serif", paddingBottom: 80, position: "relative", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Lora:ital@0;1&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        textarea { resize: none; }
        textarea:focus { outline: none; }
        ::selection { background: rgba(167,139,250,0.25); }
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes twinkle{ 0%,100%{opacity:0.25} 50%{opacity:1} }
        @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        @keyframes driftCrow { 0%{transform:translateX(0) rotate(-4deg)} 50%{transform:translateX(6px) rotate(2deg)} 100%{transform:translateX(0) rotate(-4deg)} }
        .ab:hover:not(:disabled){filter:brightness(1.1);transform:translateY(-1px)}
        .ab:active:not(:disabled){transform:translateY(0)}
        .ab:disabled{opacity:0.4;cursor:not-allowed}
        .mc:hover{border-color:rgba(255,255,255,0.2)!important}
      `}</style>

      {/* Ambient gradient glows — deep wine + bone vignettes */}
      <div style={{ position:"fixed",inset:0,pointerEvents:"none",zIndex:0,
        background:"radial-gradient(ellipse 60% 40% at 15% 5%,rgba(139,15,44,0.09) 0%,transparent 55%),radial-gradient(ellipse 50% 35% at 85% 90%,rgba(167,139,250,0.05) 0%,transparent 55%),radial-gradient(ellipse 40% 30% at 70% 10%,rgba(195,181,147,0.05) 0%,transparent 60%)"}}/>

      {/* Ash / ember particles */}
      <div style={{ position:"fixed", inset:0, zIndex:0, pointerEvents:"none", opacity:0.6 }}>
        <AshDust/>
      </div>

      {/* Decorative crow skulls + floral sprigs scattered around the page */}
      <div data-testid="skull-topleft" style={{ position:"fixed", top:"3%", left:"2%", zIndex:0, pointerEvents:"none", animation:"floatY 8s ease-in-out infinite", filter:"drop-shadow(0 6px 18px rgba(0,0,0,0.55))" }}>
        <CrowSkull size={130} tilt={-18}/>
      </div>
      <div data-testid="skull-topright" style={{ position:"fixed", top:"5%", right:"3%", zIndex:0, pointerEvents:"none", animation:"floatY 9s ease-in-out infinite", filter:"drop-shadow(0 6px 18px rgba(0,0,0,0.55))" }}>
        <CrowSkull size={120} flip tilt={14}/>
      </div>
      <div data-testid="skull-midleft" style={{ position:"fixed", top:"48%", left:"1%", zIndex:0, pointerEvents:"none", animation:"floatY 11s ease-in-out infinite", filter:"drop-shadow(0 6px 18px rgba(0,0,0,0.55))" }}>
        <CrowSkull size={90} tilt={-8}/>
      </div>
      <div data-testid="skull-bottomright" style={{ position:"fixed", bottom:"6%", right:"2%", zIndex:0, pointerEvents:"none", animation:"floatY 10s ease-in-out infinite", filter:"drop-shadow(0 6px 18px rgba(0,0,0,0.55))" }}>
        <CrowSkull size={110} flip tilt={-10}/>
      </div>

      <div data-testid="sprig-topmid" style={{ position:"fixed", top:"-2%", left:"38%", zIndex:0, pointerEvents:"none", opacity:0.65, animation:"floatY 12s ease-in-out infinite" }}>
        <FloralSprig size={220} tilt={180}/>
      </div>
      <div data-testid="sprig-midright" style={{ position:"fixed", top:"40%", right:"-2%", zIndex:0, pointerEvents:"none", opacity:0.55, animation:"floatY 9.5s ease-in-out infinite" }}>
        <FloralSprig size={180} flip tilt={-20}/>
      </div>
      <div data-testid="sprig-bottomleft" style={{ position:"fixed", bottom:"-3%", left:"4%", zIndex:0, pointerEvents:"none", opacity:0.6, animation:"floatY 10.5s ease-in-out infinite" }}>
        <FloralSprig size={200} tilt={-15}/>
      </div>
      <div data-testid="sprig-bottommid" style={{ position:"fixed", bottom:"-2%", left:"42%", zIndex:0, pointerEvents:"none", opacity:0.5, animation:"floatY 13s ease-in-out infinite" }}>
        <FloralSprig size={160} flip tilt={10}/>
      </div>

      <div style={{ position:"relative", zIndex:2, maxWidth:820, margin:"0 auto", padding:"0 20px" }}>

        {/* Header */}
        <div style={{ textAlign:"center", padding:"48px 0 34px", position:"relative" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, marginBottom:16,
            background:"rgba(167,139,250,0.08)", border:"1px solid rgba(167,139,250,0.2)",
            borderRadius:999, padding:"5px 16px" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"#a78bfa", display:"inline-block", animation:"pulse 2s infinite" }}/>
            <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#c3b593", letterSpacing:"0.12em", textTransform:"uppercase" }}>Corvidae · AI Writing Suite</span>
          </div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(34px,5.5vw,54px)",
            fontWeight:900, color:"#fff", margin:"0 0 10px", lineHeight:1.1, letterSpacing:"-0.02em" }}>
            Write <em style={{ color:"#c3b593", fontStyle:"italic" }}>Better.</em>
          </h1>
          <p style={{ color:"rgba(255,255,255,0.4)", fontSize:15, margin:0, fontStyle:"italic" }}>
            Analyze · Rewrite · Fix — bone, bloom & ink
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:4, background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.07)", borderRadius:12, padding:5, marginBottom:18 }}>
          {TABS.map(t => (
            <button key={t.key} data-testid={`tab-${t.key}`} onClick={() => { setTab(t.key); setError(null); }}
              style={{ flex:1, padding:"10px 8px", borderRadius:8, border:"none", cursor:"pointer",
                fontFamily:"'DM Mono',monospace", fontSize:12, letterSpacing:"0.06em", transition:"all 0.2s",
                background: tab===t.key ? "rgba(255,255,255,0.08)" : "transparent",
                color: tab===t.key ? "#fff" : "rgba(255,255,255,0.35)",
                boxShadow: tab===t.key ? "0 1px 8px rgba(0,0,0,0.3)" : "none",
                display:"flex", alignItems:"center", justifyContent:"center", gap:7 }}>
              <span style={{ fontSize:14 }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>

        {/* Editor */}
        <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:14, overflow:"hidden", marginBottom:12, boxShadow:"0 16px 48px rgba(0,0,0,0.45)" }}>
          <div style={{ borderBottom:"1px solid rgba(255,255,255,0.05)", padding:"10px 18px",
            display:"flex", alignItems:"center", gap:10, justifyContent:"space-between" }}>
            <div style={{ display:"flex", gap:7 }}>
              {["#ff5f57","#febc2e","#28c840"].map(c => (
                <div key={c} style={{ width:9, height:9, borderRadius:"50%", background:c, opacity:0.65 }}/>
              ))}
            </div>
            <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.18)", letterSpacing:"0.05em" }}>
              {tab==="analyze" ? "essay.txt" : tab==="rewrite" ? "rewrite.txt" : "fix.txt"}
            </span>
            <div style={{ display:"flex", gap:14 }}>
              {[["Words",wordCount],["Chars",charCount]].map(([l,v]) => (
                <span key={l} style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.22)" }}>
                  <span style={{ color:"rgba(255,255,255,0.5)" }}>{v}</span> {l}
                </span>
              ))}
            </div>
          </div>
          <textarea
            data-testid="essay-textarea"
            value={essay}
            onChange={e => { setEssay(e.target.value); setError(null); }}
            placeholder={
              tab==="analyze" ? "Paste your essay here for a full academic analysis…" :
              tab==="rewrite" ? "Paste any text to rewrite, rephrase, or spin into a new version…" :
              "Paste your text here to fix grammar, spelling, and punctuation errors…"
            }
            style={{ width:"100%", minHeight:220, background:"transparent", border:"none",
              color:"rgba(255,255,255,0.85)", fontFamily:"'Lora',serif", fontSize:15,
              lineHeight:1.85, padding:"20px 22px 16px", letterSpacing:"0.01em" }}/>
        </div>

        {/* Rewrite mode picker */}
        {tab==="rewrite" && (
          <div style={{ marginBottom:12, animation:"fadeUp 0.3s ease both" }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:"rgba(255,255,255,0.28)",
              letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:9 }}>Rewrite Mode</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
              {REWRITE_MODES.map(m => (
                <button key={m.key} data-testid={`mode-${m.key}`} className="mc" onClick={() => setRewriteMode(m.key)}
                  style={{ padding:"7px 13px", borderRadius:8,
                    border:`1px solid ${rewriteMode===m.key ? m.color : "rgba(255,255,255,0.09)"}`,
                    background: rewriteMode===m.key ? `${m.color}18` : "rgba(255,255,255,0.02)",
                    color: rewriteMode===m.key ? m.color : "rgba(255,255,255,0.42)",
                    fontFamily:"'DM Mono',monospace", fontSize:11, cursor:"pointer", transition:"all 0.18s",
                    display:"flex", alignItems:"center", gap:6, letterSpacing:"0.04em" }}>
                  <span>{m.emoji}</span>{m.label}
                  {rewriteMode===m.key && <span style={{ fontSize:9, opacity:0.65, marginLeft:2 }}>— {m.desc}</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div data-testid="error-banner" style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)",
            borderRadius:9, padding:"11px 16px", marginBottom:12, color:"#fca5a5",
            fontFamily:"'DM Mono',monospace", fontSize:12 }}>⚠ {error}</div>
        )}

        {/* Action buttons */}
        <div style={{ marginBottom:22 }}>
          {tab==="analyze" && (
            <button data-testid="analyze-btn" className="ab" onClick={analyzeEssay} disabled={analyzing||wordCount<5}
              style={{ width:"100%", padding:"14px", borderRadius:10, border:"none", cursor:"pointer",
                background:"linear-gradient(135deg,#7c3aed,#a78bfa)", color:"#fff",
                fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:500, letterSpacing:"0.08em",
                textTransform:"uppercase", transition:"all 0.2s",
                display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                boxShadow:"0 4px 20px rgba(124,58,237,0.3)" }}>
              {analyzing ? <><Spinner/> Analyzing…</> : "◉  Analyze Essay"}
            </button>
          )}
          {tab==="rewrite" && (
            <button data-testid="rewrite-btn" className="ab" onClick={rewriteEssay} disabled={rewriting||wordCount<5}
              style={{ width:"100%", padding:"14px", borderRadius:10, border:"none", cursor:"pointer",
                background:`linear-gradient(135deg,${activeMode.color}bb,${activeMode.color})`,
                color:"#fff", fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:500,
                letterSpacing:"0.08em", textTransform:"uppercase", transition:"all 0.2s",
                display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                boxShadow:`0 4px 20px ${activeMode.color}44` }}>
              {rewriting ? <><Spinner/> Rewriting…</> : `↺  Rewrite — ${activeMode.label} Mode`}
            </button>
          )}
          {tab==="fix" && (
            <button data-testid="fix-btn" className="ab" onClick={fixGrammar} disabled={fixing||wordCount<3}
              style={{ width:"100%", padding:"14px", borderRadius:10, border:"none", cursor:"pointer",
                background:"linear-gradient(135deg,#0ea5e9,#06b6d4)", color:"#fff",
                fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:500,
                letterSpacing:"0.08em", textTransform:"uppercase", transition:"all 0.2s",
                display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                boxShadow:"0 4px 20px rgba(6,182,212,0.25)" }}>
              {fixing ? <><Spinner/> Scanning…</> : "✦  Fix Grammar & Spelling"}
            </button>
          )}
        </div>

        {/* ══ ANALYZE RESULTS ══ */}
        {tab==="analyze" && analyzeResult && (
          <div data-testid="analyze-results" style={{ animation:"fadeUp 0.5s ease both" }}>
            <div style={{ background:"linear-gradient(135deg,rgba(124,58,237,0.1),rgba(167,139,250,0.05))",
              border:"1px solid rgba(167,139,250,0.18)", borderRadius:16, padding:"26px 30px",
              marginBottom:14, display:"flex", gap:26, alignItems:"center", flexWrap:"wrap" }}>
              <div style={{ position:"relative", flexShrink:0 }}>
                <ScoreRing score={analyzeResult.overall_score} color="#a78bfa" size={108}/>
                <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
                  <span style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:"#fff", lineHeight:1 }}>{analyzeResult.overall_score}</span>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:"rgba(255,255,255,0.35)" }}>/100</span>
                </div>
              </div>
              <div style={{ flex:1, minWidth:180 }}>
                <div style={{ display:"flex", alignItems:"baseline", gap:12, marginBottom:8, flexWrap:"wrap" }}>
                  <span style={{ fontFamily:"'Playfair Display',serif", fontSize:44, fontWeight:900, color:gradeColor(analyzeResult.grade), lineHeight:1 }}>{analyzeResult.grade}</span>
                  {analyzeResult.reading_level && (
                    <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.3)",
                      background:"rgba(255,255,255,0.05)", borderRadius:4, padding:"3px 8px", letterSpacing:"0.05em" }}>
                      {analyzeResult.reading_level}
                    </span>
                  )}
                </div>
                <p style={{ fontFamily:"'Lora',serif", fontSize:14, color:"rgba(255,255,255,0.6)", lineHeight:1.7, margin:0, fontStyle:"italic" }}>{analyzeResult.overall_summary}</p>
              </div>
            </div>

            {analyzeResult.highlight_phrase && (
              <div style={{ borderLeft:"3px solid #a78bfa", background:"rgba(167,139,250,0.05)",
                borderRadius:"0 10px 10px 0", padding:"13px 20px", marginBottom:14 }}>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:"#a78bfa", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:6 }}>Best Line</div>
                <p style={{ fontFamily:"'Playfair Display',serif", fontStyle:"italic", fontSize:15, color:"rgba(255,255,255,0.7)", margin:0, lineHeight:1.6 }}>"{analyzeResult.highlight_phrase}"</p>
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:10, marginBottom:12 }}>
              {CATEGORIES.map((cat,i) => (
                <CategoryCard key={cat.key} cat={cat} data={analyzeResult.categories?.[cat.key]} delay={i*70}/>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[
                { title:"Strengths",        items:analyzeResult.strengths,        color:"#10b981", icon:"✓" },
                { title:"Areas to Improve", items:analyzeResult.areas_to_improve, color:"#f97316", icon:"↑" },
              ].map(({ title, items, color, icon }) => (
                <div key={title} style={{ background:"rgba(255,255,255,0.02)", border:`1px solid ${color}1e`,
                  borderRadius:12, padding:"18px", animation:"fadeUp 0.6s ease both", animationDelay:"350ms" }}>
                  <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color, letterSpacing:"0.09em", textTransform:"uppercase", marginBottom:12 }}>{title}</div>
                  <ul style={{ margin:0, paddingLeft:0, listStyle:"none" }}>
                    {items?.map((item,i) => (
                      <li key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", marginBottom:9 }}>
                        <span style={{ color, fontWeight:700, flexShrink:0, fontSize:13 }}>{icon}</span>
                        <span style={{ fontFamily:"'Lora',serif", fontSize:13, color:"rgba(255,255,255,0.55)", lineHeight:1.55 }}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══ REWRITE RESULTS ══ */}
        {tab==="rewrite" && rewriteResult && (
          <div data-testid="rewrite-results" style={{ animation:"fadeUp 0.5s ease both" }}>
            {rewriteStats && (
              <div style={{ display:"flex", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                {[
                  { label:"Original",  value:`${rewriteStats.origWords} words`, color:"rgba(255,255,255,0.4)" },
                  { label:"Rewritten", value:`${rewriteStats.newWords} words`,  color:activeMode.color },
                  { label:"Change",    value:`${rewriteStats.diff>0?"+":""}${rewriteStats.diff} words`, color:rewriteStats.diff>0?"#10b981":rewriteStats.diff<0?"#f97316":"rgba(255,255,255,0.4)" },
                  { label:"Mode",      value:activeMode.label,                  color:activeMode.color },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)",
                    borderRadius:8, padding:"8px 14px", flex:1, minWidth:90 }}>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:"rgba(255,255,255,0.28)", letterSpacing:"0.09em", textTransform:"uppercase", marginBottom:3 }}>{label}</div>
                    <div style={{ fontFamily:"'DM Mono',monospace", fontSize:13, color }}>{value}</div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
              {[
                { label:"Original",  text:essay,                    color:"rgba(255,255,255,0.3)", bc:"rgba(255,255,255,0.07)" },
                { label:"Rewritten", text:rewriteResult.rewritten,  color:activeMode.color,        bc:`${activeMode.color}40` },
              ].map(({ label, text, color, bc }) => (
                <div key={label} style={{ background:"rgba(255,255,255,0.02)", border:`1px solid ${bc}`, borderRadius:12, overflow:"hidden" }}>
                  <div style={{ borderBottom:`1px solid ${bc}`, padding:"10px 16px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color, letterSpacing:"0.08em", textTransform:"uppercase" }}>{label}</span>
                    <CopyBtn text={text}/>
                  </div>
                  <div style={{ padding:"16px", fontFamily:"'Lora',serif", fontSize:14,
                    color: label==="Rewritten" ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)",
                    lineHeight:1.8, maxHeight:320, overflowY:"auto" }}>{text}</div>
                </div>
              ))}
            </div>

            {rewriteResult.changes_made?.length > 0 && (
              <div style={{ background:"rgba(255,255,255,0.02)", border:`1px solid ${activeMode.color}22`,
                borderRadius:12, padding:"16px 18px", marginBottom:12 }}>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:activeMode.color, letterSpacing:"0.09em", textTransform:"uppercase", marginBottom:12 }}>Changes Made</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(230px,1fr))", gap:8 }}>
                  {rewriteResult.changes_made.map((c,i) => (
                    <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                      <span style={{ color:activeMode.color, flexShrink:0, marginTop:2 }}>✓</span>
                      <span style={{ fontFamily:"'Lora',serif", fontSize:13, color:"rgba(255,255,255,0.55)", lineHeight:1.5 }}>{c}</span>
                    </div>
                  ))}
                </div>
                {rewriteResult.improvement_notes && (
                  <p style={{ fontFamily:"'Lora',serif", fontSize:13, color:"rgba(255,255,255,0.42)", fontStyle:"italic",
                    marginTop:12, marginBottom:0, paddingTop:12, borderTop:"1px solid rgba(255,255,255,0.05)", lineHeight:1.6 }}>
                    {rewriteResult.improvement_notes}
                  </p>
                )}
              </div>
            )}

            <button data-testid="use-rewritten-btn" onClick={() => { setEssay(rewriteResult.rewritten); setRewriteResult(null); setRewriteStats(null); }}
              style={{ width:"100%", padding:"12px", borderRadius:10, border:`1px solid ${activeMode.color}35`,
                background:`${activeMode.color}0e`, color:activeMode.color,
                fontFamily:"'DM Mono',monospace", fontSize:12, letterSpacing:"0.07em",
                textTransform:"uppercase", cursor:"pointer", transition:"all 0.2s" }}>
              ↑  Use Rewritten Text as Input
            </button>
          </div>
        )}

        {/* ══ GRAMMAR FIX RESULTS ══ */}
        {tab==="fix" && fixResult && (
          <div data-testid="fix-results" style={{ animation:"fadeUp 0.5s ease both" }}>
            <div style={{ display:"flex", gap:10, marginBottom:12, flexWrap:"wrap" }}>
              <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:10, padding:"14px 20px", flex:1, display:"flex", gap:18, alignItems:"center", flexWrap:"wrap" }}>
                {[
                  { label:"Quality", value:fixResult.overall_quality,
                    color:fixResult.overall_quality==="Excellent"?"#10b981":fixResult.overall_quality==="Good"?"#3b82f6":fixResult.overall_quality==="Fair"?"#f59e0b":"#ef4444" },
                  { label:"Errors Found", value:String(fixResult.error_count),
                    color:fixResult.error_count>0?"#f97316":"#10b981" },
                ].map(({ label, value, color }, idx) => (
                  <div key={label} style={{ display:"flex", alignItems:"center", gap:14 }}>
                    {idx > 0 && <div style={{ width:1, height:34, background:"rgba(255,255,255,0.07)" }}/>}
                    <div>
                      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:"rgba(255,255,255,0.28)", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:3 }}>{label}</div>
                      <div style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color }}>{value}</div>
                    </div>
                  </div>
                ))}
                {fixResult.quality_note && (
                  <>
                    <div style={{ width:1, height:34, background:"rgba(255,255,255,0.07)" }}/>
                    <p style={{ fontFamily:"'Lora',serif", fontSize:13, color:"rgba(255,255,255,0.5)", margin:0, fontStyle:"italic", flex:1, lineHeight:1.5 }}>{fixResult.quality_note}</p>
                  </>
                )}
              </div>
            </div>

            {fixResult.corrected_text && (
              <div style={{ background:"rgba(16,185,129,0.04)", border:"1px solid rgba(16,185,129,0.2)",
                borderRadius:12, overflow:"hidden", marginBottom:12 }}>
                <div style={{ borderBottom:"1px solid rgba(16,185,129,0.14)", padding:"10px 16px",
                  display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"#10b981", letterSpacing:"0.08em", textTransform:"uppercase" }}>✓  Corrected Text</span>
                  <div style={{ display:"flex", gap:8 }}>
                    <CopyBtn text={fixResult.corrected_text}/>
                    <button data-testid="use-corrected-btn" onClick={() => setEssay(fixResult.corrected_text)}
                      style={{ background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.25)",
                        borderRadius:7, padding:"6px 13px", color:"#6ee7b7",
                        fontFamily:"'DM Mono',monospace", fontSize:11, letterSpacing:"0.06em", cursor:"pointer", transition:"all 0.2s" }}>
                      ↑ Use This
                    </button>
                  </div>
                </div>
                <div style={{ padding:"18px", fontFamily:"'Lora',serif", fontSize:14,
                  color:"rgba(255,255,255,0.85)", lineHeight:1.85, maxHeight:240, overflowY:"auto" }}>
                  {fixResult.corrected_text}
                </div>
              </div>
            )}

            {fixResult.corrections?.length > 0 ? (
              <>
                <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.35)",
                  letterSpacing:"0.09em", textTransform:"uppercase", marginBottom:10 }}>
                  Corrections Breakdown ({fixResult.corrections.length})
                </div>
                <DiffView corrections={fixResult.corrections}/>
              </>
            ) : (
              <div style={{ textAlign:"center", padding:"28px", background:"rgba(16,185,129,0.04)",
                border:"1px solid rgba(16,185,129,0.15)", borderRadius:12 }}>
                <div style={{ fontSize:28, marginBottom:8 }}>✓</div>
                <div style={{ fontFamily:"'Playfair Display',serif", fontSize:18, color:"#10b981", marginBottom:6 }}>No Errors Found</div>
                <div style={{ fontFamily:"'Lora',serif", fontSize:13, color:"rgba(255,255,255,0.5)", fontStyle:"italic" }}>Your text is already grammatically correct!</div>
              </div>
            )}
          </div>
        )}

        {/* Reset */}
        {(analyzeResult || rewriteResult || fixResult) && (
          <div style={{ textAlign:"center", marginTop:30 }}>
            <button data-testid="reset-btn" onClick={resetAll}
              style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.08)", borderRadius:8,
                color:"rgba(255,255,255,0.4)", fontFamily:"'DM Mono',monospace", fontSize:11,
                letterSpacing:"0.08em", textTransform:"uppercase", padding:"10px 22px", cursor:"pointer", transition:"all 0.2s" }}>
              ↩  Start Over
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign:"center", marginTop:50, fontFamily:"'DM Mono',monospace",
          fontSize:10, color:"rgba(255,255,255,0.22)", letterSpacing:"0.15em", textTransform:"uppercase" }}>
          ✦ Bone, bloom & ink · powered by Claude ✦
        </div>
      </div>
    </div>
  );
}
