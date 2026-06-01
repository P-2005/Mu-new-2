import { useEffect, useRef, useState, useCallback } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
}

const COLORS = [
  "#FF3EFF", "#00F5FF", "#FFD700", "#FF6B35", "#4ECDC4",
  "#FF1493", "#00FF88", "#7B2FFF", "#FF8C00", "#00BFFF",
  "#FF4500", "#39FF14", "#FF69B4", "#1E90FF", "#FFE600",
];

const SHIRT_ZONES = [
  { id: 0, label: "Jersey 01", x: 6.5, y: 18, w: 10.5, h: 52, cx: 11.5, cy: 44 },
  { id: 1, label: "Jersey 02", x: 18, y: 16, w: 11, h: 54, cx: 23.5, cy: 43 },
  { id: 2, label: "Jersey 03", x: 29.5, y: 14, w: 12, h: 56, cx: 35.5, cy: 42 },
  { id: 3, label: "Jersey 04", x: 42, y: 14, w: 11.5, h: 56, cx: 47.5, cy: 42 },
  { id: 4, label: "Jersey 05", x: 54, y: 16, w: 11, h: 54, cx: 59.5, cy: 43 },
  { id: 5, label: "Jersey 06", x: 65, y: 18, w: 12, h: 52, cx: 71, cy: 44 },
];

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const counterRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hoveredShirt, setHoveredShirt] = useState<number | null>(null);
  const [zoomTarget, setZoomTarget] = useState<{ cx: number; cy: number } | null>(null);
  const [phase, setPhase] = useState<"idle" | "burst" | "zoom" | "inside" | "returning">("idle");
  const [activeShirt, setActiveShirt] = useState<number | null>(null);

  const spawnBurst = useCallback((cx: number, cy: number, count: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (cx / 100) * rect.width;
    const py = (cy / 100) * rect.height;

    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 3 + Math.random() * 9;
      newParticles.push({
        id: counterRef.current++,
        x: px + (Math.random() - 0.5) * 40,
        y: py + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1,
        maxLife: 60 + Math.random() * 60,
        size: 3 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
      });
    }
    particlesRef.current = [...particlesRef.current, ...newParticles];
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current = particlesRef.current.filter(p => p.life > 0);

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        p.vx *= 0.97;
        p.life -= 1 / p.maxLife;
        p.rotation += p.rotationSpeed;

        const alpha = Math.pow(p.life, 1.5);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.3, -p.size * 1.2, p.size * 0.6, p.size * 0.6);

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleShirtClick = useCallback((shirt: typeof SHIRT_ZONES[0]) => {
    if (phase !== "idle") return;
    setActiveShirt(shirt.id);
    setZoomTarget({ cx: shirt.cx, cy: shirt.cy });
    setPhase("burst");

    for (let wave = 0; wave < 4; wave++) {
      setTimeout(() => spawnBurst(shirt.cx, shirt.cy, 40), wave * 80);
    }

    setTimeout(() => setPhase("zoom"), 400);
    setTimeout(() => setPhase("inside"), 1400);
    setTimeout(() => {
      setPhase("returning");
      setTimeout(() => {
        setPhase("idle");
        setZoomTarget(null);
        setActiveShirt(null);
      }, 800);
    }, 3200);
  }, [phase, spawnBurst]);

  const zoomStyle = zoomTarget && phase !== "idle" ? {
    transformOrigin: `${zoomTarget.cx}% ${zoomTarget.cy}%`,
    transform: phase === "zoom" ? "scale(4)" :
               phase === "inside" ? "scale(12)" :
               phase === "returning" ? "scale(1)" : "scale(1)",
    transition: phase === "zoom" ? "transform 1s cubic-bezier(0.4,0,0.2,1)" :
                phase === "inside" ? "transform 0.5s ease-in" :
                phase === "returning" ? "transform 0.8s cubic-bezier(0.4,0,0.2,1)" : "none",
    filter: phase === "inside" ? "brightness(3) blur(8px)" : "brightness(1) blur(0px)",
  } : {};

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-black select-none"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Background image with zoom */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{ ...zoomStyle, willChange: "transform" }}
      >
        <img
          src="/__mockup/locker-room.png"
          alt="Locker Room"
          className="w-full h-full object-cover"
          draggable={false}
        />

        {/* Shirt clickable overlays */}
        {SHIRT_ZONES.map((shirt) => (
          <div
            key={shirt.id}
            className="absolute cursor-pointer group"
            style={{
              left: `${shirt.x}%`,
              top: `${shirt.y}%`,
              width: `${shirt.w}%`,
              height: `${shirt.h}%`,
            }}
            onMouseEnter={() => setHoveredShirt(shirt.id)}
            onMouseLeave={() => setHoveredShirt(null)}
            onClick={() => handleShirtClick(shirt)}
          >
            {/* Hover glow ring */}
            <div
              className="absolute inset-0 rounded-sm transition-all duration-300"
              style={{
                background: hoveredShirt === shirt.id
                  ? "radial-gradient(ellipse at center, rgba(0,245,255,0.15) 0%, transparent 70%)"
                  : "transparent",
                boxShadow: hoveredShirt === shirt.id
                  ? "inset 0 0 30px rgba(0,245,255,0.2), 0 0 40px rgba(0,245,255,0.1)"
                  : "none",
                border: hoveredShirt === shirt.id
                  ? "1px solid rgba(0,245,255,0.3)"
                  : "1px solid transparent",
              }}
            />

            {/* Hover label */}
            {hoveredShirt === shirt.id && (
              <div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full mt-2 whitespace-nowrap pointer-events-none"
                style={{ zIndex: 20 }}
              >
                <div
                  className="px-3 py-1 rounded text-xs font-semibold tracking-widest uppercase"
                  style={{
                    background: "rgba(0,0,0,0.7)",
                    color: "#00F5FF",
                    border: "1px solid rgba(0,245,255,0.4)",
                    backdropFilter: "blur(8px)",
                    letterSpacing: "0.15em",
                  }}
                >
                  {shirt.label} — Click to explore
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Particle canvas — always on top, not zoomed */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 30 }}
      />

      {/* Top header overlay */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-10 py-6"
        style={{
          zIndex: 40,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)",
          opacity: phase === "inside" ? 0 : 1,
          transition: "opacity 0.5s ease",
        }}
      >
        <div style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.3em" }}>
          ◈ SPORT LAB
        </div>
        <nav className="flex gap-8" style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.75rem", letterSpacing: "0.2em" }}>
          {["Collection", "Technology", "Heritage", "Contact"].map(item => (
            <span key={item} className="cursor-pointer hover:text-white transition-colors uppercase">{item}</span>
          ))}
        </nav>
      </div>

      {/* Bottom overlay CTA */}
      <div
        className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-12"
        style={{
          zIndex: 40,
          background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%)",
          opacity: phase === "idle" ? 1 : 0,
          transition: "opacity 0.4s ease",
        }}
      >
        <div
          className="text-center mb-4"
          style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.7rem", letterSpacing: "0.35em", textTransform: "uppercase" }}
        >
          Select a jersey to explore
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {SHIRT_ZONES.map((s) => (
            <div
              key={s.id}
              style={{
                width: 6, height: 6, borderRadius: "50%",
                background: hoveredShirt === s.id ? "#00F5FF" : "rgba(255,255,255,0.3)",
                transition: "background 0.2s ease",
              }}
            />
          ))}
        </div>
      </div>

      {/* Inside shirt — flash overlay */}
      {phase === "inside" && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{
            zIndex: 50,
            background: "radial-gradient(ellipse at center, rgba(0,200,255,0.3) 0%, rgba(0,0,0,0.6) 100%)",
            animation: "fadeInOut 2.5s ease forwards",
          }}
        >
          <div
            style={{
              color: "#fff",
              fontSize: "2rem",
              fontWeight: 800,
              letterSpacing: "0.4em",
              textTransform: "uppercase",
              textShadow: "0 0 40px #00F5FF, 0 0 80px #00F5FF",
              animation: "glowPulse 1s ease infinite alternate",
            }}
          >
            Jersey {String(activeShirt !== null ? activeShirt + 1 : 1).padStart(2, "0")}
          </div>
          <div
            style={{
              color: "rgba(0,245,255,0.8)",
              fontSize: "0.7rem",
              letterSpacing: "0.5em",
              textTransform: "uppercase",
              marginTop: "1rem",
            }}
          >
            Performance Collection
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInOut {
          0% { opacity: 0; }
          30% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes glowPulse {
          from { text-shadow: 0 0 20px #00F5FF, 0 0 40px #00F5FF; }
          to { text-shadow: 0 0 60px #00F5FF, 0 0 100px #7B2FFF, 0 0 140px #FF3EFF; }
        }
      `}</style>
    </div>
  );
}
