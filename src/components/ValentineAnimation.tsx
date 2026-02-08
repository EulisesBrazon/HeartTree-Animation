import { useState, useEffect, useCallback, useRef } from "react";

// ============ CONFIGURABLE OPTIONS ============
const CONFIG = {
  // Message displayed next to the tree
  message: "Te deseo un día tranquilo y lleno de buenos momentos...\nRecibe mis mejores deseos el dia de hoy\nFeliz San Valentín 💝",
  // Colors
  colors: {
    background: "#f5ece0",
    trunk: "#8B5E3C",
    trunkDark: "#6B4226",
    heartColors: ["#e74c3c", "#ff6b81", "#f8a5c2", "#c0392b", "#e84393"],
    textColor: "#8B1A1A",
    ground: "#d4a76a",
    seed: "#e74c3c",
  },
  // Timing (ms)
  timing: {
    seedFallDuration: 1200,
    trunkGrowDuration: 2000,
    branchGrowDuration: 1500,
    leafAppearInterval: 60,
    treeMoveDuration: 1500,
    typewriterSpeed: 50,
    windLeafInterval: 350, // Más frecuente
  },
};

// Heart SVG path
const HeartPath = ({ size, color, style, className }: { size: number; color: string; style?: React.CSSProperties; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style} className={className}>
    <path
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      fill={color}
    />
  </svg>
);

type Phase = "initial" | "falling" | "growing-trunk" | "growing-branches" | "growing-leaves" | "moving-tree" | "showing-message" | "wind";

interface Leaf {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  visible: boolean;
  rotation: number; // Nueva propiedad para rotación
}

interface FallingLeaf {
  id: number;
  startX: number;
  startY: number;
  size: number;
  color: string;
  offset: number;
  rotation?: number;
}

// Generate heart-shaped crown leaves
const generateLeaves = (): Leaf[] => {
  const leaves: Leaf[] = [];
  const cx = 9;
  const cy = 22;
  const heartScale = 2.8;
  let id = 0;

  for (let angle = 0; angle < Math.PI * 2; angle += 0.13) {
    for (let r = 0; r <= 1; r += 0.13) {
      // Menos hojas en el centro (r < 0.25): saltar algunos puntos
      if (r < 0.25 && Math.random() < 0.6) continue;
      const t = angle;
      // Heart parametric formula
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      // Margen de error mayor
      const x = cx + hx * heartScale * r + (Math.random() - 0.5) * 6;
      const y = cy + hy * heartScale * r + (Math.random() - 0.5) * 6;
      // Tamaño depende de r: pequeño en el centro, grande en el borde
      const size = 2.5 + r * 3 + Math.random() * 0.8;
      const color = CONFIG.colors.heartColors[Math.floor(Math.random() * CONFIG.colors.heartColors.length)];
      const rotation = (Math.random() - 0.5) * 40; // Rotación aleatoria entre -20 y 20 grados
      leaves.push({ id: id++, x, y, size, color, delay: id * CONFIG.timing.leafAppearInterval, visible: false, rotation });
    }
  }
  return leaves;
};

const ValentineAnimation = () => {
  const [phase, setPhase] = useState<Phase>("initial");
  const [leaves, setLeaves] = useState<Leaf[]>([]);
  const [fallingLeaves, setFallingLeaves] = useState<FallingLeaf[]>([]);
  const [displayedText, setDisplayedText] = useState("");
  const [trunkHeight, setTrunkHeight] = useState(0);
  const [branchProgress, setBranchProgress] = useState(0);
  const [treeOffset, setTreeOffset] = useState(0);
  const [seedY, setSeedY] = useState(0);
  const [seedScale, setSeedScale] = useState(1);
  const [name, setName] = useState("");
  const fallingLeafId = useRef(0);
  const animFrameRef = useRef<number>();

  const handleHeartClick = useCallback(() => {
    if (phase !== "initial") return;
    setPhase("falling");

    // Animate seed falling
    const startTime = Date.now();
    const animateFall = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / CONFIG.timing.seedFallDuration, 1);
      const eased = progress * progress; // ease-in
      setSeedY(eased * 300);
      setSeedScale(1 - eased * 0.85);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animateFall);
      } else {
        setPhase("growing-trunk");
      }
    };
    animFrameRef.current = requestAnimationFrame(animateFall);
  }, [phase]);

  // Trunk growth
  useEffect(() => {
    if (phase !== "growing-trunk") return;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / CONFIG.timing.trunkGrowDuration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out
      setTrunkHeight(eased * 200);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setPhase("growing-branches");
      }
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, [phase]);

  // Branch growth
  useEffect(() => {
    if (phase !== "growing-branches") return;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / CONFIG.timing.branchGrowDuration, 1);
      setBranchProgress(1 - Math.pow(1 - progress, 3));
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setPhase("growing-leaves");
      }
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, [phase]);

  // Leaves appearing
  useEffect(() => {
    if (phase !== "growing-leaves") return;
    const generatedLeaves = generateLeaves();
    setLeaves(generatedLeaves);

    // Shuffle order so leaves appear randomly, not in a clock pattern
    const shuffledIndices = generatedLeaves
      .map((_, i) => i)
      .sort(() => Math.random() - 0.5);

    const timers: ReturnType<typeof setTimeout>[] = [];
    const groupSize = 10;
    const totalGroups = Math.ceil(shuffledIndices.length / groupSize);
    for (let group = 0; group < totalGroups; group++) {
      const t = setTimeout(() => {
        setLeaves(prev => prev.map(l => {
          if (shuffledIndices.slice(group * groupSize, (group + 1) * groupSize).includes(l.id)) {
            return { ...l, visible: true };
          }
          return l;
        }));
      }, group * CONFIG.timing.leafAppearInterval);
      timers.push(t);
    }

    const totalTime = totalGroups * CONFIG.timing.leafAppearInterval + 500;
    const moveTimer = setTimeout(() => setPhase("moving-tree"), totalTime);
    timers.push(moveTimer);

    return () => timers.forEach(clearTimeout);
  }, [phase]);
  

  // Tree moves right
  useEffect(() => {
    if (phase !== "moving-tree") return;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / CONFIG.timing.treeMoveDuration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setTreeOffset(eased * 200);
      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setPhase("showing-message");
      }
    };
    animFrameRef.current = requestAnimationFrame(animate);
  }, [phase]);

  // Typewriter effect
  useEffect(() => {
    if (phase !== "showing-message") return;
    const text = CONFIG.message;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setTimeout(() => setPhase("wind"), 500);
      }
    }, CONFIG.timing.typewriterSpeed);
    return () => clearInterval(interval);
  }, [phase]);

  // Wind effect - falling leaves
  useEffect(() => {
    if (phase !== "wind") return;
    const interval = setInterval(() => {
      if (leaves.length === 0) return;
      const sourceLeaf = leaves[Math.floor(Math.random() * leaves.length)];
      const newLeaf: FallingLeaf = {
        id: fallingLeafId.current++,
        // Use SVG-local coordinates (match how leaves are positioned: leaf.x + 86, leaf.y + 95)
        startX: sourceLeaf.x + 86,
        startY: sourceLeaf.y + 95,
        size: sourceLeaf.size * 1.5, // Más grande
        color: sourceLeaf.color,
        offset: Math.random() * Math.PI * 2,
        rotation: sourceLeaf.rotation,
      };
      setFallingLeaves(prev => {
        const next = [...prev, newLeaf];
        return next.length > 20 ? next.slice(-20) : next;
      });
    }, CONFIG.timing.windLeafInterval);
    return () => clearInterval(interval);
  }, [phase, leaves, treeOffset]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Read optional `name` query param and show it at the start
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const n = params.get("name") || params.get("nombre") || "";
      if (n) setName(n.trim());
    } catch (e) {
      // ignore in non-browser environments
    }
  }, []);

  const showTree = phase === "growing-trunk" || phase === "growing-branches" || phase === "growing-leaves" || phase === "moving-tree" || phase === "showing-message" || phase === "wind";
  const showLeaves = phase === "growing-leaves" || phase === "moving-tree" || phase === "showing-message" || phase === "wind";
  const showMessage = phase === "showing-message" || phase === "wind";
  // Scale the trunk from the bottom: trunkHeight goes 0..200
  const trunkScale = Math.max(trunkHeight / 200, 0.001);

  return (
    <div
      className="relative w-full min-h-screen overflow-hidden flex items-center justify-center select-none"
      style={{ backgroundColor: CONFIG.colors.background }}
    >
      {/* Initial heart */}
      {(phase === "initial" || phase === "falling") && (
        <div
          className="absolute cursor-pointer transition-none flex flex-col items-center"
          style={{
            transform: `translateY(${seedY}px) scale(${seedScale})`,
            top: phase === "initial" ? "calc(50% - 60px)" : "calc(50% - 60px)",
          }}
          onClick={handleHeartClick}
        >
          <HeartPath size={phase === "initial" ? 120 : 120} color={CONFIG.colors.seed} />
          {phase === "initial" && (
            <span
              className="mt-2 text-xl font-serif tracking-wider animate-pulse text-center w-full"
              style={{ color: CONFIG.colors.textColor, display: 'block' }}
            >
              {"Hola,"}{name ? ` ${name}` : ""}<br />
              {"Feliz San Valentín"}
            </span>
          )}
        </div>
      )}

      {/* Ground line */}
      {showTree && (
        <div
          className="absolute w-full h-[2px]"
          style={{
            bottom: "15%",
            backgroundColor: CONFIG.colors.ground,
          }}
        />
      )}

      {/* Tree container */}
      {showTree && (
        <svg
          className="absolute valentine-tree"
          style={{
            bottom: "15%",
            left: `calc(50% + ${treeOffset}px)`,
            transform: "translateX(-50%)",
            overflow: "visible",
          }}
          width="320"
          height="440"
          viewBox="0 0 65 85"
        >
          {/* Main Group with transformation to bring raw coordinates into viewbox */}
          <g transform="translate(-56.5, -93)">

            {/* Trunk and Branches Group (scaled from bottom) */}
            <g
              style={{
                transformBox: 'fill-box',
                transformOrigin: '50% 100%',
                transform: `scaleY(${trunkScale})`,
              }}
              opacity={trunkHeight > 0 ? Math.min(1, trunkHeight / 200) : 0}
            >
              {/* Branch 1 */}
              <path
                d="m 67.942428,106.87653 c -3.001675,-4.21518 -5.355777,-10.061798 -4.984399,-10.667349 0.282822,-0.461156 1.735752,5.839519 8.80575,12.692789 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Branch 2 */}
              <path
                d="m 82.96841,118.34542 c -6.250489,-3.19952 -15.333486,-1.56259 -15.216526,-1.25453 0.192016,0.50575 10.804635,-0.34409 17.998447,4.25563 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Main trunk/branch */}
              <path
                d="M 95.381348,129.4723 C 77.659295,106.70633 58.160841,101.92968 56.536596,102.57989 c -0.779796,0.31217 19.373691,2.85622 38.113759,31.3655 0.317835,0.48352 0.730993,-4.47309 0.730993,-4.47309 z"
                fill={CONFIG.colors.trunk}
              />
              {/* Branch 3 */}
              <path
                d="m 72.510519,133.14239 c -1.474309,-2.11662 -3.988883,-3.87071 -3.901629,-3.55296 0.132001,0.48071 1.478981,0.79786 2.378339,3.52987 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Branch 4 */}
              <path
                d="m 93.263104,146.30454 c -10.403009,-13.99171 -33.56413,-16.82574 -33.97558,-16.31028 -0.524,0.65647 22.830839,3.09138 32.927434,21.64631 0.276566,0.50826 1.048146,-5.33603 1.048146,-5.33603 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Central trunk body */}
              <path
                d="M 87.091555,176.46998 C 93.107894,149.59606 94.81842,111.35277 85.971242,95.141835 82.99014,89.679477 103.32035,106.0147 97.573035,176.46998 Z"
                fill={CONFIG.colors.trunk}
              />
              {/* Small branch detail */}
              <path
                d="m 90.792772,105.01423 c 0.92904,-0.90744 0.643527,-6.826394 0.777234,-6.940943 0.862728,-0.739114 1.496296,10.440423 1.40547,10.505303 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress * 0.8 : 0}
              />
              {/* Branch 5 */}
              <path
                d="m 96.906033,131.78077 c 7.963047,-10.1095 18.700037,-11.89443 19.914807,-11.43434 1.82682,0.69189 -8.10307,-1.11756 -19.390735,15.43636 -0.325981,0.47807 -0.524072,-4.00202 -0.524072,-4.00202 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Branch 6 */}
              <path
                d="m 101.38448,129.85122 c 4.59974,0.0346 8.96427,2.12563 8.64722,2.21541 -0.59628,0.16886 -4.23533,-1.22 -9.57626,-0.59555 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress * 0.7 : 0}
              />
              {/* Branch 7 */}
              <path
                d="m 95.177223,117.86841 c 9.392347,-13.58745 18.217007,-18.429257 18.628457,-17.913799 0.524,0.656469 -8.00779,3.360889 -18.104385,21.915819 -0.276566,0.50826 -0.524072,-4.00202 -0.524072,-4.00202 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress : 0}
              />
              {/* Branch 8 */}
              <path
                d="m 102.08307,111.36005 c 4.80189,-0.87682 7.4146,-2.73203 7.09755,-2.82181 -0.59628,-0.16886 -2.214,1.32107 -6.7801,1.10088 z"
                fill={CONFIG.colors.trunk}
                opacity={phase === "growing-branches" || showLeaves ? branchProgress * 0.6 : 0}
              />
            </g>

            {/* Heart-shaped leaves - Coordinates centered at the tree top (approx 86, 95) */}
            {showLeaves &&
              leaves.map(leaf =>
                leaf.visible ? (
                  <g
                    key={leaf.id}
                    transform={`translate(${leaf.x + 86}, ${leaf.y + 95}) rotate(${leaf.rotation})`}
                    style={{ animation: "pop-in 0.3s ease-out" }}
                  >
                    <HeartPath
                      size={leaf.size}
                      color={leaf.color}
                      style={{ transform: `translate(-${leaf.size / 2}px, -${leaf.size / 2}px)` }}
                    />
                  </g>
                ) : null
              )
            }
            {/* Falling leaves (wind effect) rendered inside same SVG coordinate space */}
            {fallingLeaves.map(fl => (
              <FallingLeafSVG key={fl.id} leaf={fl} />
            ))}
          </g>
        </svg>
      )}

      {/* Message */}
      {showMessage && (
        <div
          className="absolute flex flex-col justify-center items-start px-8 valentine-message"
          style={{
            left: "5%",
            top: "30%",
            maxWidth: `calc(50% - ${treeOffset > 100 ? 0 : 100 - treeOffset}px)`,
          }}
        >
          {name && (
            <p
              className="text-2xl md:text-3xl font-serif font-bold mb-2 text-pink-700"
              style={{ color: CONFIG.colors.textColor }}
            >
              {"Hola, "}{name}
            </p>
          )}
          <p
            className="text-2xl md:text-3xl font-serif leading-relaxed whitespace-pre-line"
            style={{ color: CONFIG.colors.textColor }}
          >
            {displayedText}
            <span className="valentine-cursor" aria-hidden="true"></span>
          </p>
        </div>
      )}

      {/* ...existing code... */}

      <style>{`
        @keyframes pop-in {
          0% { transform: scale(0); opacity: 0; }
          70% { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
        /* Responsive: move message higher and wider on small screens */
        @media (max-width: 900px) {
          .valentine-message {
            left: 3% !important;
            top: 12% !important;
            max-width: 88vw !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
          }
          .valentine-message p {
            font-size: 1.05rem;
          }
        }
        /* Extra adjustments for large mobile screens (iPhone 14 Pro Max, etc.) */
        @media (max-width: 430px) {
          .valentine-message {
            left: 3% !important;
            top: 8% !important;
            max-width: 94vw !important;
          }
          .valentine-tree {
            /* reduce tree size and nudge to the right so message fits */
            width: 260px !important;
            height: auto !important;
            left: auto !important;
            right: 4% !important;
            transform: none !important;
          }
        }
        /* Custom blinking cursor that won't overlap emoji */
        .valentine-cursor {
          display: inline-block;
          width: 2px;
          height: 1.05em;
          margin-left: 6px;
          vertical-align: text-bottom;
          background-color: currentColor;
          opacity: 1;
          animation: valentine-blink 1s steps(2,start) infinite;
        }
        @keyframes valentine-blink {
          0% { opacity: 1; }
          50% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

const FallingLeafSVG = ({ leaf }: { leaf: FallingLeaf }) => {
  const ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 7000 + Math.random() * 2000;
    let frame: number;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (ref.current) {
        // Movimiento diagonal hacia la izquierda y abajo
        const x = leaf.startX - progress * 80 + Math.sin(progress * 6 + leaf.offset) * 8;
        const y = leaf.startY + progress * 60 + Math.abs(Math.sin(progress * 3 + leaf.offset)) * 6;
        const rotation = Math.sin(progress * 8 + leaf.offset) * 30 + (leaf.rotation || 0);
        const opacity = progress > 0.85 ? 1 - (progress - 0.85) / 0.15 : 1;

        ref.current.setAttribute('transform', `translate(${x}, ${y}) rotate(${rotation})`);
        (ref.current.style as any).opacity = String(opacity);
      }

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [leaf]);

  return (
    <g ref={ref} style={{ opacity: 0 }}>
      <HeartPath size={leaf.size} color={leaf.color} style={{ transform: `translate(-${leaf.size / 2}px, -${leaf.size / 2}px)` }} />
    </g>
  );
};

export default ValentineAnimation;
