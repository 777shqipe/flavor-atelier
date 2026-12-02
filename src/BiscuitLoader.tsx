import { useId, type CSSProperties } from "react";
import "./biscuitloader.css";

/**
 * Row of four kawaii scalloped biscuits nibbled one by one while lazy content loads.
 * Bites are punched through an SVG <mask> so nibbled cutouts stay truly transparent
 * over both the cream page surface and the dark emerald contact overlay.
 */

type BiscuitFlavor = {
  id: string;
  top: string;
  bottom: string;
  crumb: string;
  chip: string;
  sprinkles?: boolean;
  catSmile?: boolean;
};

const FLAVORS: ReadonlyArray<BiscuitFlavor> = [
  { id: "honey", top: "#fce19b", bottom: "#e5a454", crumb: "#f0be74", chip: "#754524" },
  { id: "berry", top: "#ffd1df", bottom: "#f295b1", crumb: "#f9afc5", chip: "#fff7ef", sprinkles: true, catSmile: true },
  { id: "matcha", top: "#c6eed2", bottom: "#7bc796", crumb: "#95d8ab", chip: "#fff6e5" },
  { id: "cocoa", top: "#dda57a", bottom: "#a86a3e", crumb: "#bf8154", chip: "#4d2915", catSmile: true },
];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** 10-scallop round biscuit outline centered at (32, 32). */
function scallopedPath(cx = 32, cy = 32, radius = 20.5, lobes = 10, arcRadius = 6.8) {
  const pt = (k: number) => {
    const a = (k / lobes) * Math.PI * 2 - Math.PI / 2;
    return `${r1(cx + radius * Math.cos(a))} ${r1(cy + radius * Math.sin(a))}`;
  };
  let d = `M${pt(0)}`;
  for (let k = 1; k <= lobes; k += 1) d += `A${arcRadius} ${arcRadius} 0 0 1 ${pt(k)}`;
  return `${d}Z`;
}

const BISCUIT_PATH = scallopedPath();
const OUTER_INK = "#4a2e1b";

function KawaiiBiscuit({ flavor, index, uid }: { flavor: BiscuitFlavor; index: number; uid: string }) {
  const gradId = `bl-grad-${uid}-${flavor.id}`;
  const maskId = `bl-mask-${uid}-${flavor.id}`;

  return (
    <span className="bl-item" style={{ "--i": index } as CSSProperties}>
      <svg className="bl-svg" viewBox="0 0 64 64" overflow="visible" focusable="false">
        <defs>
          <linearGradient id={gradId} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={flavor.top} />
            <stop offset="100%" stopColor={flavor.bottom} />
          </linearGradient>
          <mask id={maskId}>
            <rect x="-20" y="-20" width="104" height="104" fill="#fff" />
            <g className="bl-bite bl-bite-1" fill="#000">
              <circle cx="48" cy="18" r="8.5" />
              <circle cx="41" cy="14" r="6.5" />
              <circle cx="52" cy="25" r="6.5" />
            </g>
            <g className="bl-bite bl-bite-2" fill="#000">
              <circle cx="38" cy="26" r="10.5" />
              <circle cx="31" cy="19" r="9.5" />
              <circle cx="46" cy="34" r="9.5" />
              <circle cx="28" cy="31" r="8" />
            </g>
          </mask>
        </defs>

        {/* Biscuit body masked by the sequential bite cutouts */}
        <g className="bl-body" mask={`url(#${maskId})`}>
          <path d={BISCUIT_PATH} fill={`url(#${gradId})`} stroke={OUTER_INK} strokeWidth="2.1" strokeLinejoin="round" />
          {/* Soft upper crust specular arc */}
          <path
            d="M17 21 Q25 13 38 14"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.48"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Toppings: pastel sprinkles or chocolate/butter chips */}
          {flavor.sprinkles ? (
            <g strokeLinecap="round" strokeWidth="2.2">
              <line x1="21" y1="21" x2="24" y2="19" stroke="#fff7ef" />
              <line x1="39" y1="19" x2="42" y2="21.5" stroke="#ffd65a" />
              <line x1="18" y1="43" x2="21.5" y2="45" stroke="#7de0be" />
              <line x1="42" y1="43.5" x2="45" y2="41.5" stroke="#fff7ef" />
            </g>
          ) : (
            <g fill={flavor.chip}>
              <circle cx="22" cy="20.5" r="2.1" />
              <circle cx="41.5" cy="21.5" r="1.9" />
              <circle cx="18.5" cy="43.5" r="1.8" />
              <circle cx="43" cy="44" r="2.1" />
            </g>
          )}

          {/* Glossy kawaii eyes + catchlights */}
          <g>
            <circle cx="25" cy="33" r="2.3" fill={OUTER_INK} />
            <circle cx="24.2" cy="32.2" r="0.85" fill="#ffffff" />
            <circle cx="37" cy="33" r="2.3" fill={OUTER_INK} />
            <circle cx="36.2" cy="32.2" r="0.85" fill="#ffffff" />
          </g>

          {/* Rosy cheeks */}
          <g fill="#ff8fab" opacity="0.78">
            <ellipse cx="20.5" cy="36.2" rx="2.7" ry="1.5" />
            <ellipse cx="41.5" cy="36.2" rx="2.7" ry="1.5" />
          </g>

          {/* Cute smile */}
          <path
            d={flavor.catSmile ? "M26.5 35.6q2.25 2.7 4.5 0q2.25 2.7 4.5 0" : "M28 35.6q3 3.2 6 0"}
            fill="none"
            stroke={OUTER_INK}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Flying cookie crumbs bursting on nibbles */}
        <g className="bl-crumbs" fill={flavor.crumb} stroke={OUTER_INK} strokeWidth="0.9">
          <circle className="bl-c1" cx="49" cy="18" r="2.1" />
          <circle className="bl-c2" cx="43" cy="13" r="1.5" />
          <circle className="bl-c3" cx="53" cy="27" r="1.8" />
          <circle className="bl-c4" cx="38" cy="22" r="1.4" />
        </g>

        {/* Happy pastel heart rising when the biscuit is all eaten */}
        <path
          className="bl-heart"
          d="M32 39 C26 34.5 23 30 25.5 27.2 C27.4 25.1 30.3 25.6 32 28 C33.7 25.6 36.6 25.1 38.5 27.2 C41 30 38 34.5 32 39 Z"
          fill="#ff7ba3"
          stroke={OUTER_INK}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function BiscuitLoader({ label }: { label: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <div className="biscuit-loader">
      <span className="sr-only">{label}</span>
      <div className="bl-row" aria-hidden="true">
        {FLAVORS.map((flavor, index) => (
          <KawaiiBiscuit key={flavor.id} flavor={flavor} index={index} uid={uid} />
        ))}
      </div>
    </div>
  );
}
