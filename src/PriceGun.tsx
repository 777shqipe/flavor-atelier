import { useId, useState, type CSSProperties } from "react";
import "./pricegun.css";

/**
 * Interactive Monarch-style industrial price gun + retail shelf price card.
 * Clicking stamps stacked markdown stickers over the base shelf price while
 * squeezing the trigger, rotating the paper label spool, and updating live savings.
 */

export interface PriceGunStage {
  price: string;
  tag: string;
  saved: string;
}

export interface PriceGunCopy {
  cardEyebrow: string;
  rrpLabel: string;
  basePrice: string;
  hint: string;
  stages: ReadonlyArray<PriceGunStage>;
  ariaLabel: (step: number, price: string) => string;
}

const MAX_STEP = 3;
const BAR_WEIGHTS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 1, 2, 1, 3, 2];
const EDGE = "#1f332c";

/** Monarch notched sticker silhouette with tiny feed holes cut out on both sides. */
const NOTCHED_STICKER_PATH =
  "M 10 3 H 150 Q 157 3 157 10 V 25 A 7 7 0 0 0 157 39 V 54 Q 157 61 150 61 H 10 Q 3 61 3 54 V 39 A 7 7 0 0 0 3 25 V 10 Q 3 3 10 3 Z " +
  "M 14 32 A 2.1 2.1 0 1 0 14 32.01 Z " +
  "M 146 32 A 2.1 2.1 0 1 0 146 32.01 Z";

export function PriceGun({ copy, className = "" }: { copy: PriceGunCopy; className?: string }) {
  const [step, setStep] = useState(0);
  const [totalShots, setTotalShots] = useState(0);
  const [shotSide, setShotSide] = useState<"a" | "b" | null>(null);

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const bodyGradId = `pg-body-${uid}`;
  const gripGradId = `pg-grip-${uid}`;
  const mintGradId = `pg-mint-${uid}`;
  const triggerGradId = `pg-trig-${uid}`;
  const glassGradId = `pg-glass-${uid}`;
  const knobGradId = `pg-knob-${uid}`;
  const rollerGradId = `pg-roller-${uid}`;
  const spoolClipId = `pg-spool-clip-${uid}`;

  const currentStage = step > 0 ? copy.stages[step - 1] : undefined;
  const currentPrice = currentStage ? currentStage.price : copy.basePrice;

  const handleClick = () => {
    setStep((prev) => (prev >= MAX_STEP ? 0 : prev + 1));
    setTotalShots((prev) => prev + 1);
    setShotSide((prev) => (prev === "a" ? "b" : "a"));
  };

  return (
    <button
      type="button"
      className={`price-gun ${className}`}
      data-step={step}
      data-shot={shotSide ?? undefined}
      aria-label={copy.ariaLabel(step, currentPrice)}
      onClick={handleClick}
    >
      <span className="pg-stage" aria-hidden="true">
        {/* Friendly chubby pastel-mint & pearl-cream sticker dispenser poised above the shelf card */}
        <span className="pg-gun-wrap">
          <svg className="pg-gun" viewBox="0 0 250 185" overflow="visible" focusable="false">
            <defs>
              <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="10%" y2="100%">
                <stop offset="0%" stopColor="#fffdf8" />
                <stop offset="58%" stopColor="#f5efe0" />
                <stop offset="100%" stopColor="#e4dbc4" />
              </linearGradient>
              <linearGradient id={gripGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fffcf4" />
                <stop offset="60%" stopColor="#f2ead6" />
                <stop offset="100%" stopColor="#ddd2b8" />
              </linearGradient>
              <linearGradient id={mintGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7ae8c4" />
                <stop offset="55%" stopColor="#4cc9a0" />
                <stop offset="100%" stopColor="#31a681" />
              </linearGradient>
              <linearGradient id={triggerGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff8dbe" />
                <stop offset="55%" stopColor="#ef4f8f" />
                <stop offset="100%" stopColor="#c72b6a" />
              </linearGradient>
              <linearGradient id={glassGradId} x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
                <stop offset="50%" stopColor="#c9f7e7" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2b7e63" stopOpacity="0.22" />
              </linearGradient>
              <linearGradient id={knobGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffe585" />
                <stop offset="65%" stopColor="#f6b531" />
                <stop offset="100%" stopColor="#d99114" />
              </linearGradient>
              <radialGradient id={rollerGradId} cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#ff9a76" />
                <stop offset="60%" stopColor="#f45c34" />
                <stop offset="100%" stopColor="#c93918" />
              </radialGradient>
              <clipPath id={spoolClipId}>
                <circle cx="116" cy="54" r="37" />
              </clipPath>
            </defs>

            {/* Dark emerald dome interior behind the sticker roll */}
            <circle cx="116" cy="54" r="40" fill="#1b332b" stroke={EDGE} strokeWidth="1.8" />

            {/* Big cheerful rotating sticker roll inside the dome */}
            <g clipPath={`url(#${spoolClipId})`}>
              <g className="pg-spool" style={{ "--turns": totalShots } as CSSProperties}>
                <circle cx="116" cy="54" r="32" fill="#fffdf6" stroke="#d9ceb2" strokeWidth="1.2" />
                <circle cx="116" cy="54" r="26.5" fill="none" stroke="#ff7a48" strokeWidth="4" />
                <circle cx="116" cy="54" r="20" fill="none" stroke="#ffd65a" strokeWidth="3.2" />
                <circle cx="116" cy="54" r="14.5" fill="none" stroke="#5ed8b1" strokeWidth="2.4" />
                {/* Four crisp winding markers so the spin reads clearly on every click */}
                <g fill={EDGE} opacity="0.55">
                  <circle cx="116" cy="30.5" r="1.9" />
                  <circle cx="116" cy="77.5" r="1.9" />
                  <circle cx="92.5" cy="54" r="1.9" />
                  <circle cx="139.5" cy="54" r="1.9" />
                </g>
                <circle cx="116" cy="54" r="10.5" fill="#f4eee0" stroke="#c8bea6" strokeWidth="1.1" />
                <circle cx="116" cy="54" r="6" fill="#ff65a3" stroke={EDGE} strokeWidth="1.2" />
                <circle cx="114.4" cy="52.4" r="1.8" fill="#ffffff" />
              </g>
            </g>

            {/* Sticker ribbon feeding smoothly out toward the blunt front snout */}
            <path
              d="M90 80 Q68 88 46 102 L34 111 L40 116 L54 106 Q74 93 95 88 Z"
              fill="#ff7a48"
              stroke={EDGE}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Clear mint-tinted bubble dome with soft specular shine */}
            <circle cx="116" cy="54" r="39" fill={`url(#${glassGradId})`} stroke="#7dcab1" strokeWidth="1.2" />
            <path
              d="M91 34 A31 31 0 0 1 138 30"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.72"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="85" cy="43" r="2.2" fill="#ffffff" fillOpacity="0.65" />

            {/* Glossy berry-pink rounded squeeze trigger */}
            <g className="pg-trigger">
              <path
                d="M148 100 C150 122 158 144 170 156 C174 160 182 158 182 150 C172 136 164 118 162 100 Z"
                fill={`url(#${triggerGradId})`}
                stroke={EDGE}
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M155 112 C158 126 164 140 171 149"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.75"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>

            {/* Short, plump rounded pearl-cream grip */}
            <path
              d="M166 78 C192 75 208 86 215 106 L228 144 C233 160 222 174 205 174 C192 174 185 166 181 153 L166 110 Z"
              fill={`url(#${gripGradId})`}
              stroke={EDGE}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Soft mint rubber grip cushion on the back of the handle */}
            <path
              d="M196 92 C205 97 211 106 215 118 L223 142 C226 152 221 162 213 164 C211 150 203 124 196 92 Z"
              fill={`url(#${mintGradId})`}
              stroke={EDGE}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Cute wrist strap eyelet */}
            <circle cx="208" cy="162" r="3.6" fill="#1b332b" stroke={EDGE} strokeWidth="1" />

            {/* Blunt rounded mint snout + peeking coral sticker tip */}
            <path
              d="M24 102 C26 86 42 80 56 84 L54 112 L28 116 Z"
              fill={`url(#${mintGradId})`}
              stroke={EDGE}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M16 112 L31 106 L34 113 L19 119 Z"
              fill="#ff7a48"
              stroke={EDGE}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Chubby rounded pearl-cream body shell */}
            <path
              d="M36 96 C38 78 52 70 72 70 L166 70 C184 70 198 81 198 97 C198 110 187 116 172 116 L60 114 C44 114 35 107 36 96 Z"
              fill={`url(#${bodyGradId})`}
              stroke={EDGE}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Glossy white highlight pill along the top shoulder */}
            <path
              d="M54 78 Q72 74 96 74 H162"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.92"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Fresh mint side pill plate with pearl rivets & CBM ♥ 95 */}
            <rect
              x="86"
              y="79"
              width="84"
              height="27"
              rx="12"
              fill={`url(#${mintGradId})`}
              stroke={EDGE}
              strokeWidth="1.5"
            />
            <path
              d="M96 82.5 H160"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.48"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <text
              x="128"
              y="96"
              textAnchor="middle"
              fontFamily="'Space Mono', monospace"
              fontWeight="700"
              fontSize="8.8"
              letterSpacing="0.8"
              fill="#13342a"
            >
              CBM ♥ 95
            </text>
            <circle cx="97" cy="92.5" r="3.1" fill="#fffdf6" stroke={EDGE} strokeWidth="1.1" />
            <circle cx="159" cy="92.5" r="3.1" fill="#fffdf6" stroke={EDGE} strokeWidth="1.1" />

            {/* Cute butter-gold print dial knob on front shoulder */}
            <g>
              <circle cx="72" cy="70" r="11" fill={`url(#${knobGradId})`} stroke={EDGE} strokeWidth="1.5" />
              <circle cx="72" cy="70" r="5" fill="#fffdf6" stroke={EDGE} strokeWidth="1" />
              <circle cx="69.5" cy="65.5" r="1.5" fill="#ffffff" />
            </g>

            {/* Plump coral-pink application roller */}
            <g>
              <circle cx="30" cy="108" r="12" fill={`url(#${rollerGradId})`} stroke={EDGE} strokeWidth="1.8" />
              <circle cx="30" cy="108" r="5.5" fill="#fffdf6" stroke={EDGE} strokeWidth="1.2" />
              <circle cx="30" cy="108" r="2" fill={EDGE} />
              <circle cx="26" cy="102" r="1.8" fill="#ffffff" fillOpacity="0.7" />
            </g>
          </svg>
        </span>

        {/* Retail shelf price card receiving stacked markdown labels */}
        <span className="pg-card">
          <span className="pg-card-head">
            <span>{copy.cardEyebrow}</span>
            <i />
          </span>

          <span className="pg-price-zone">
            <small className="pg-rrp-label">{copy.rrpLabel}</small>
            <strong className="pg-base-price">
              {copy.basePrice}
              <i className="pg-strike" />
            </strong>

            {/* Minimal crisp radial ticks flashing on each stamp */}
            <svg className="pg-impact" viewBox="0 0 120 80" focusable="false">
              <line x1="18" y1="18" x2="10" y2="10" />
              <line x1="102" y1="18" x2="110" y2="10" />
              <line x1="18" y1="62" x2="10" y2="70" />
              <line x1="102" y1="62" x2="110" y2="70" />
            </svg>

            {/* Stacked notched Monarch labels */}
            {copy.stages.slice(0, step).map((stage, index) => (
              <span key={`${index}-${step > 0}`} className={`pg-sticker s${index + 1}`}>
                <svg className="pg-sticker-bg" viewBox="0 0 160 64" preserveAspectRatio="none" focusable="false">
                  <path
                    className="pg-sticker-shape"
                    fillRule="evenodd"
                    d={NOTCHED_STICKER_PATH}
                  />
                </svg>
                <span className="pg-sticker-copy">
                  <small>{stage.tag}</small>
                  <strong>{stage.price}</strong>
                </span>
              </span>
            ))}
          </span>

          <span className="pg-card-foot">
            <span className="pg-bars">
              {BAR_WEIGHTS.map((w, i) => (
                <i key={i} style={{ "--w": w } as CSSProperties} />
              ))}
            </span>
            <span className="pg-ean">9 319950 001007</span>
          </span>
        </span>
      </span>

      {/* Live savings / action pill */}
      <span className="pg-status" aria-hidden="true">
        {step === 0 ? (
          <span className="pg-hint">
            <svg className="pg-tag-ico" viewBox="0 0 16 16" focusable="false">
              <path d="M2 8.2V2.8A.8.8 0 0 1 2.8 2h5.4l5.8 5.8-5.4 5.4L2 8.2Z" />
              <circle cx="5.2" cy="5.2" r="1" />
            </svg>
            {copy.hint}
          </span>
        ) : (
          <span className="pg-saved">
            <span className="pg-saved-text">{currentStage?.saved}</span>
            <span className="pg-dots">
              {[1, 2, 3].map((dot) => (
                <i key={dot} data-on={dot <= step || undefined} />
              ))}
            </span>
          </span>
        )}
      </span>
    </button>
  );
}
