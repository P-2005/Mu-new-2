import { useEffect, useRef, useState, useCallback } from "react";

/* ─── Data ─────────────────────────────────────────────────── */
interface Section {
  id: number;
  title: string;
  subtitle: string;
  accentColor: string;
  glowColor: string;
  bgGradient: string;
  stat1: { label: string; value: string };
  stat2: { label: string; value: string };
  stat3: { label: string; value: string };
  achievements: string[];
  quote: string;
  tag: string;
}

const SECTIONS: Section[] = [
  {
    id: 0, title: "SPEED", subtitle: "Sprint & Velocity",
    accentColor: "#00F5FF", glowColor: "rgba(0,245,255,0.3)",
    bgGradient: "linear-gradient(135deg, #000814 0%, #001a2e 50%, #002a4a 100%)",
    stat1: { label: "Top Speed", value: "97 km/h" },
    stat2: { label: "Reaction Time", value: "0.12s" },
    stat3: { label: "Sprint Wins", value: "34" },
    achievements: [
      "2023 World Sprint Championship — Gold",
      "UCI Track Cycling World Cup — 3× Podium",
      "National Velocity Record — 97.4 km/h",
      "Pan-European Sprint Series Champion",
    ],
    quote: "Speed is not a gift — it's a discipline.",
    tag: "JERSEY 01",
  },
  {
    id: 1, title: "ENDURANCE", subtitle: "Distance & Resilience",
    accentColor: "#FF6B35", glowColor: "rgba(255,107,53,0.3)",
    bgGradient: "linear-gradient(135deg, #1a0a00 0%, #2e1500 50%, #3d1f00 100%)",
    stat1: { label: "Total Distance", value: "48,200 km" },
    stat2: { label: "Longest Ride", value: "312 km" },
    stat3: { label: "Stage Races", value: "18" },
    achievements: [
      "Tour de France — Stage Winner 2022",
      "Giro d'Italia — Best Climber Jersey",
      "Paris–Roubaix — Top 5 Finisher",
      "Vuelta a España — GC Podium",
    ],
    quote: "Every kilometre is a conversation with yourself.",
    tag: "JERSEY 02",
  },
  {
    id: 2, title: "INNOVATION", subtitle: "Tech & Design",
    accentColor: "#7B2FFF", glowColor: "rgba(123,47,255,0.3)",
    bgGradient: "linear-gradient(135deg, #0d001a 0%, #1a0033 50%, #240047 100%)",
    stat1: { label: "Patents Filed", value: "7" },
    stat2: { label: "Fabric Weight", value: "89g/m²" },
    stat3: { label: "Lab Hours", value: "2,400+" },
    achievements: [
      "ISPO Award — Best Performance Textile 2023",
      "Aerodynamic drag reduced by 12%",
      "Co-authored ISO 18145 Sportswear Standard",
      "Featured in MIT Technology Review",
    ],
    quote: "What the body wears shapes what the mind believes.",
    tag: "JERSEY 03",
  },
  {
    id: 3, title: "LEGACY", subtitle: "Heritage & Honour",
    accentColor: "#FFD700", glowColor: "rgba(255,215,0,0.3)",
    bgGradient: "linear-gradient(135deg, #1a1400 0%, #2e2500 50%, #403400 100%)",
    stat1: { label: "Years Active", value: "19" },
    stat2: { label: "Career Titles", value: "52" },
    stat3: { label: "Countries Raced", value: "41" },
    achievements: [
      "Hall of Fame Inductee — 2021",
      "Olympic Games — 2× Gold Medallist",
      "UCI Lifetime Achievement Award",
      "Youngest ever World Champion — Age 19",
    ],
    quote: "Legacy is built one race at a time.",
    tag: "JERSEY 04",
  },
  {
    id: 4, title: "PERFORMANCE", subtitle: "Power & Precision",
    accentColor: "#39FF14", glowColor: "rgba(57,255,20,0.3)",
    bgGradient: "linear-gradient(135deg, #001400 0%, #002200 50%, #003300 100%)",
    stat1: { label: "Peak Power", value: "1,840W" },
    stat2: { label: "VO₂ Max", value: "89.2" },
    stat3: { label: "Personal Bests", value: "23" },
    achievements: [
      "World Hour Record Attempt — 58.4 km",
      "Keirin World Championship — Silver",
      "FTP: 512W at 68 kg — Elite Category",
      "Power output in top 0.1% globally",
    ],
    quote: "Numbers don't lie. Neither does the road.",
    tag: "JERSEY 05",
  },
  {
    id: 5, title: "CHAMPIONSHIP", subtitle: "Victory & Glory",
    accentColor: "#FF3EFF", glowColor: "rgba(255,62,255,0.3)",
    bgGradient: "linear-gradient(135deg, #1a001a 0%, #2e002e 50%, #3d003d 100%)",
    stat1: { label: "Championship Wins", value: "11" },
    stat2: { label: "Podiums", value: "67" },
    stat3: { label: "World Titles", value: "4" },
    achievements: [
      "UCI World Championships — 4× Gold",
      "Commonwealth Games — Triple Champion",
      "European Road Championships — 2023",
      "Points jersey at 3 Grand Tours simultaneously",
    ],
    quote: "Champions are made in the moments no one else sees.",
    tag: "JERSEY 06",
  },
];

const SHIRT_ZONES = [
  { id: 0, x: 6.5,  y: 18, w: 10.5, h: 52, cx: 11.5, cy: 44 },
  { id: 1, x: 18,   y: 16, w: 11,   h: 54, cx: 23.5, cy: 43 },
  { id: 2, x: 29.5, y: 14, w: 12,   h: 56, cx: 35.5, cy: 42 },
  { id: 3, x: 42,   y: 14, w: 11.5, h: 56, cx: 47.5, cy: 42 },
  { id: 4, x: 54,   y: 16, w: 11,   h: 54, cx: 59.5, cy: 43 },
  { id: 5, x: 65,   y: 18, w: 12,   h: 52, cx: 71,   cy: 44 },
];

/* ─── Particle types ────────────────────────────────────────── */
interface Particle {
  id: number;
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  size: number; color: string;
  rotation: number; rotationSpeed: number;
}

const BASE_COLORS = [
  "#FF3EFF","#00F5FF","#FFD700","#FF6B35","#4ECDC4",
  "#FF1493","#00FF88","#7B2FFF","#FF8C00","#39FF14",
];

/* ─── Component ─────────────────────────────────────────────── */
type Phase = "idle" | "burst" | "zoom" | "fadewhite" | "section" | "sectionback" | "zoomback";

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const counterRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [activeSection, setActiveSection] = useState<Section | null>(null);
  const [zoomOrigin, setZoomOrigin] = useState({ cx: 50, cy: 42 });
  const [hoveredShirt, setHoveredShirt] = useState<number | null>(null);
  const [sectionVisible, setSectionVisible] = useState(false);
  const [shirtAccent, setShirtAccent] = useState("#00F5FF");

  /* Spawn particles */
  const spawnBurst = useCallback((cx: number, cy: number, count: number, colors: string[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (cx / 100) * rect.width;
    const py = (cy / 100) * rect.height;
    const newP: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      newP.push({
        id: counterRef.current++,
        x: px + (Math.random() - 0.5) * 50,
        y: py + (Math.random() - 0.5) * 50,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        life: 1,
        maxLife: 55 + Math.random() * 55,
        size: 4 + Math.random() * 9,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.35,
      });
    }
    particlesRef.current = [...particlesRef.current, ...newP];
  }, []);

  /* Particle loop */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const p = canvas.parentElement;
      if (!p) return;
      canvas.width = p.clientWidth;
      canvas.height = p.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);
      for (const p of particlesRef.current) {
        p.x += p.vx; p.y += p.vy;
        p.vy += 0.28; p.vx *= 0.97;
        p.life -= 1 / p.maxLife;
        p.rotation += p.rotationSpeed;
        const alpha = Math.pow(p.life, 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        g.addColorStop(0, p.color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.25, -p.size * 1.1, p.size * 0.5, p.size * 0.5);
        ctx.restore();
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(animFrameRef.current); window.removeEventListener("resize", resize); };
  }, []);

  /* Shirt click handler */
  const handleShirtClick = useCallback((shirt: typeof SHIRT_ZONES[0]) => {
    if (phase !== "idle") return;
    const section = SECTIONS[shirt.id];
    const colors = [section.accentColor, ...BASE_COLORS];
    setZoomOrigin({ cx: shirt.cx, cy: shirt.cy });
    setActiveSection(section);
    setShirtAccent(section.accentColor);
    setPhase("burst");

    for (let w = 0; w < 5; w++) setTimeout(() => spawnBurst(shirt.cx, shirt.cy, 45, colors), w * 70);

    setTimeout(() => setPhase("zoom"), 380);
    setTimeout(() => setPhase("fadewhite"), 1300);
    setTimeout(() => { setPhase("section"); setSectionVisible(true); }, 1600);
  }, [phase, spawnBurst]);

  /* Back handler */
  const handleBack = useCallback(() => {
    if (phase !== "section") return;
    setSectionVisible(false);
    setPhase("sectionback");
    setTimeout(() => { setPhase("zoomback"); }, 500);
    setTimeout(() => { setPhase("idle"); setActiveSection(null); }, 1350);
  }, [phase]);

  /* ── Zoom transform for hero bg ── */
  const getHeroStyle = (): React.CSSProperties => {
    const origin = `${zoomOrigin.cx}% ${zoomOrigin.cy}%`;
    if (phase === "idle") return {};
    if (phase === "burst") return { transformOrigin: origin };
    if (phase === "zoom") return { transformOrigin: origin, transform: "scale(5)", transition: "transform 0.95s cubic-bezier(0.4,0,0.2,1)", filter: "brightness(1.4)" };
    if (phase === "fadewhite") return { transformOrigin: origin, transform: "scale(14)", transition: "transform 0.4s ease-in", filter: "brightness(4) blur(6px)" };
    if (phase === "section" || phase === "sectionback") return { transformOrigin: origin, transform: "scale(14)", filter: "brightness(4) blur(6px)" };
    if (phase === "zoomback") return { transformOrigin: origin, transform: "scale(1)", transition: "transform 0.85s cubic-bezier(0.4,0,0.2,1)", filter: "brightness(1)" };
    return {};
  };

  /* ── White flash overlay opacity ── */
  const flashOpacity =
    phase === "fadewhite" ? 1 :
    phase === "section" ? 0 :
    phase === "sectionback" ? 1 :
    phase === "zoomback" ? 0 : 0;

  const heroVisible = phase === "idle" || phase === "burst" || phase === "zoom" || phase === "zoomback";

  const section = activeSection;

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black select-none" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── HERO SCENE ── */}
      <div className="absolute inset-0" style={{ opacity: heroVisible || phase === "fadewhite" || phase === "section" || phase === "sectionback" ? 1 : 0 }}>
        <div className="absolute inset-0 w-full h-full" style={{ ...getHeroStyle(), willChange: "transform" }}>
          <img src="/__mockup/locker-room.png" alt="Locker Room" className="w-full h-full object-cover" draggable={false} />

          {/* Shirt click zones (no labels) */}
          {(phase === "idle" || phase === "burst") && SHIRT_ZONES.map(shirt => (
            <div
              key={shirt.id}
              className="absolute cursor-pointer"
              style={{ left: `${shirt.x}%`, top: `${shirt.y}%`, width: `${shirt.w}%`, height: `${shirt.h}%` }}
              onMouseEnter={() => setHoveredShirt(shirt.id)}
              onMouseLeave={() => setHoveredShirt(null)}
              onClick={() => handleShirtClick(shirt)}
            >
              <div
                className="absolute inset-0 transition-all duration-300"
                style={{
                  background: hoveredShirt === shirt.id ? `radial-gradient(ellipse at center, ${SECTIONS[shirt.id].glowColor} 0%, transparent 70%)` : "transparent",
                  boxShadow: hoveredShirt === shirt.id ? `inset 0 0 30px ${SECTIONS[shirt.id].glowColor}, 0 0 40px ${SECTIONS[shirt.id].glowColor}` : "none",
                  border: hoveredShirt === shirt.id ? `1px solid ${SECTIONS[shirt.id].accentColor}44` : "1px solid transparent",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── WHITE FLASH ── */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "#fff", opacity: flashOpacity, transition: phase === "fadewhite" ? "opacity 0.35s ease-in" : phase === "zoomback" ? "opacity 0.4s ease-out" : "opacity 0.4s ease", zIndex: 60 }} />

      {/* ── PARTICLE CANVAS ── */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 35 }} />

      {/* ── HERO HEADER ── */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-10 py-6"
        style={{ zIndex: 50, background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)", opacity: phase === "idle" || phase === "burst" ? 1 : 0, transition: "opacity 0.3s ease" }}
      >
        <div style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.3em" }}>◈ SPORT LAB</div>
        <nav className="flex gap-8" style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.72rem", letterSpacing: "0.2em" }}>
          {["Collection", "Technology", "Heritage", "Contact"].map(item => (
            <span key={item} className="cursor-pointer hover:text-white transition-colors uppercase">{item}</span>
          ))}
        </nav>
      </div>

      {/* ── HERO BOTTOM CTA ── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-10"
        style={{ zIndex: 50, background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)", opacity: phase === "idle" ? 1 : 0, transition: "opacity 0.3s ease" }}
      >
        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.65rem", letterSpacing: "0.4em", textTransform: "uppercase", marginBottom: "0.6rem" }}>
          Select a jersey to explore
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {SHIRT_ZONES.map(s => (
            <div key={s.id} style={{ width: 5, height: 5, borderRadius: "50%", background: hoveredShirt === s.id ? SECTIONS[s.id].accentColor : "rgba(255,255,255,0.25)", transition: "background 0.2s" }} />
          ))}
        </div>
      </div>

      {/* ── PORTFOLIO SECTION ── */}
      {section && (
        <div
          className="absolute inset-0 flex flex-col overflow-hidden"
          style={{
            background: section.bgGradient,
            zIndex: 70,
            opacity: sectionVisible ? 1 : 0,
            transform: sectionVisible ? "translateY(0) scale(1)" : "translateY(30px) scale(0.97)",
            transition: "opacity 0.55s cubic-bezier(0.4,0,0.2,1), transform 0.55s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {/* Grid lines background decoration */}
          <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.04 }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: `${i * 6.25}%`, top: 0, bottom: 0, width: 1, background: section.accentColor }} />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} style={{ position: "absolute", top: `${i * 10}%`, left: 0, right: 0, height: 1, background: section.accentColor }} />
            ))}
          </div>

          {/* Ambient glow blob */}
          <div className="absolute pointer-events-none" style={{
            width: "60vw", height: "60vw", borderRadius: "50%",
            background: `radial-gradient(circle, ${section.glowColor} 0%, transparent 70%)`,
            top: "50%", left: "50%", transform: "translate(-50%, -60%)",
            filter: "blur(60px)", opacity: 0.5,
          }} />

          {/* Top bar */}
          <div className="relative flex items-center justify-between px-10 pt-8 pb-4" style={{ zIndex: 2 }}>
            <div style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.3em" }}>◈ SPORT LAB</div>
            <div style={{ color: section.accentColor, fontSize: "0.65rem", letterSpacing: "0.5em", fontWeight: 600 }}>{section.tag}</div>
          </div>

          {/* Main content */}
          <div className="relative flex-1 flex flex-col px-10 pt-6 pb-8" style={{ zIndex: 2 }}>

            {/* Tag line */}
            <div style={{
              color: section.accentColor, fontSize: "0.65rem", letterSpacing: "0.5em",
              fontWeight: 700, textTransform: "uppercase", marginBottom: "0.6rem",
              animation: sectionVisible ? "slideInLeft 0.5s 0.1s both" : "none",
            }}>
              {section.subtitle}
            </div>

            {/* Big title */}
            <div style={{
              color: "#fff", fontSize: "clamp(3.5rem, 9vw, 6.5rem)", fontWeight: 900,
              letterSpacing: "-0.02em", lineHeight: 1, marginBottom: "1.5rem",
              textShadow: `0 0 80px ${section.glowColor}`,
              animation: sectionVisible ? "slideInLeft 0.5s 0.15s both" : "none",
            }}>
              {section.title}
            </div>

            {/* Stats row */}
            <div className="flex gap-8 mb-8" style={{ animation: sectionVisible ? "slideInLeft 0.5s 0.25s both" : "none" }}>
              {[section.stat1, section.stat2, section.stat3].map((stat, i) => (
                <div key={i} style={{ borderLeft: `2px solid ${section.accentColor}`, paddingLeft: "1rem" }}>
                  <div style={{ color: section.accentColor, fontSize: "1.7rem", fontWeight: 800, lineHeight: 1 }}>{stat.value}</div>
                  <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase", marginTop: "0.25rem" }}>{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: `linear-gradient(to right, ${section.accentColor}, transparent)`, marginBottom: "1.5rem", opacity: 0.4, animation: sectionVisible ? "slideInLeft 0.5s 0.3s both" : "none" }} />

            {/* Achievements */}
            <div style={{ marginBottom: "auto", animation: sectionVisible ? "slideInLeft 0.5s 0.35s both" : "none" }}>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.6rem", letterSpacing: "0.4em", textTransform: "uppercase", marginBottom: "0.9rem" }}>Achievements</div>
              <div className="flex flex-col gap-3">
                {section.achievements.map((a, i) => (
                  <div key={i} className="flex items-start gap-3" style={{ animation: sectionVisible ? `slideInLeft 0.45s ${0.4 + i * 0.08}s both` : "none" }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: section.accentColor, flexShrink: 0, marginTop: "0.35rem", boxShadow: `0 0 10px ${section.accentColor}` }} />
                    <div style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.9rem", fontWeight: 500 }}>{a}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quote */}
            <div style={{
              borderTop: `1px solid rgba(255,255,255,0.08)`,
              paddingTop: "1.2rem",
              animation: sectionVisible ? "slideInLeft 0.5s 0.75s both" : "none",
            }}>
              <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.75rem", fontStyle: "italic", letterSpacing: "0.05em" }}>
                "{section.quote}"
              </div>
            </div>
          </div>

          {/* Right panel — decorative jersey silhouette area */}
          <div className="absolute right-0 top-0 bottom-0 w-2/5 pointer-events-none" style={{ zIndex: 1 }}>
            <div style={{
              position: "absolute", inset: 0,
              background: `radial-gradient(ellipse at 60% 40%, ${section.glowColor} 0%, transparent 65%)`,
              opacity: 0.6,
            }} />
            {/* Number display */}
            <div style={{
              position: "absolute", bottom: "8%", right: "10%",
              fontSize: "clamp(6rem, 18vw, 13rem)", fontWeight: 900,
              color: "transparent",
              WebkitTextStroke: `1px ${section.accentColor}22`,
              lineHeight: 1,
              userSelect: "none",
            }}>
              0{section.id + 1}
            </div>
          </div>

          {/* Back button */}
          <button
            onClick={handleBack}
            className="absolute flex items-center gap-2 cursor-pointer"
            style={{
              bottom: "2rem", left: "2.5rem", zIndex: 80,
              background: "rgba(255,255,255,0.06)",
              border: `1px solid ${section.accentColor}44`,
              color: section.accentColor,
              padding: "0.6rem 1.4rem",
              borderRadius: "2rem",
              fontSize: "0.7rem",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              fontWeight: 700,
              backdropFilter: "blur(12px)",
              cursor: "pointer",
              transition: "background 0.2s, box-shadow 0.2s",
              animation: sectionVisible ? "slideInLeft 0.5s 0.8s both" : "none",
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${section.accentColor}18`; (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${section.glowColor}`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
          >
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
              <path d="M13 5H1M1 5L5 1M1 5L5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Collection
          </button>
        </div>
      )}

      <style>{`
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-28px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
