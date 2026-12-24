import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { canAnimate } from "../animation/motion";

/* ── SplitHeading ─────────────────────────────────────────────────────────
   Renders a heading split into lines / words / chars so letters can be
   animated individually. Screen readers get the plain text via aria-label.
   Lines are separated with "\n" in the `text` prop. */
export const SplitHeading = ({
  text,
  as: Tag = "h2",
  className = "",
  animate = true,
  ...rest
}) => {
  const lines = text.split("\n");
  return (
    <Tag
      className={className}
      aria-label={lines.join(" ")}
      {...(animate ? { "data-split": "" } : {})}
      {...rest}
    >
      {lines.map((line, li) => (
        <span className="split-line" aria-hidden="true" key={li}>
          {line.split(" ").map((word, wi, words) => (
            <React.Fragment key={wi}>
              <span className="split-word">
                {[...word].map((char, ci) => (
                  <span className="split-char" key={ci}>
                    {char}
                  </span>
                ))}
              </span>
              {wi < words.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
};

SplitHeading.propTypes = {
  text: PropTypes.string.isRequired,
  as: PropTypes.string,
  className: PropTypes.string,
  animate: PropTypes.bool,
};

/* ── Wave divider ─────────────────────────────────────────────────────────
   `fill` is the colour of the section the wave belongs to visually. */
export const Wave = ({ fill, position = "bottom", flip = false }) => (
  <svg
    className={`wave wave--${position}`}
    viewBox="0 0 1440 170"
    preserveAspectRatio="none"
    aria-hidden="true"
    data-wave=""
  >
    <path
      fill={fill}
      transform={
        [
          position === "top" ? "translate(0 170) scale(1 -1)" : "",
          flip ? "translate(1440 0) scale(-1 1)" : "",
        ]
          .join(" ")
          .trim() || undefined
      }
      d="M0,120 C150,40 330,30 520,96 C690,156 800,150 960,96 C1100,48 1240,96 1440,20 L1440,171 L0,171 Z"
    />
  </svg>
);

Wave.propTypes = {
  fill: PropTypes.string.isRequired,
  position: PropTypes.oneOf(["top", "bottom"]),
  flip: PropTypes.bool,
};

/* ── Blob button (router link) ────────────────────────────────────────── */
export const BlobLink = ({ to, children, variant = "", ...rest }) => (
  <Link
    to={to}
    className={`blob-btn ${variant ? `blob-btn--${variant}` : ""}`}
    {...rest}
  >
    {children}
  </Link>
);

BlobLink.propTypes = {
  to: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  variant: PropTypes.string,
};

/* ── Rolling label used inside pills / links ──────────────────────────── */
export const Roll = ({ children }) => (
  <span className="roll">
    <span>{children}</span>
    <span aria-hidden="true">{children}</span>
  </span>
);

Roll.propTypes = { children: PropTypes.node.isRequired };

/* ── Googly eyes that follow the cursor ───────────────────────────────── */
export const Eyes = ({ className = "", style }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!canAnimate()) return undefined;
    const el = ref.current;
    const pupils = el.querySelectorAll(".pupil");
    let frame = 0;

    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        pupils.forEach((pupil) => {
          const eye = pupil.parentElement.getBoundingClientRect();
          const dx = e.clientX - (eye.left + eye.width / 2);
          const dy = e.clientY - (eye.top + eye.height / 2);
          const angle = Math.atan2(dy, dx);
          const reach = Math.min(1, Math.hypot(dx, dy) / 300);
          const x = Math.cos(angle) * eye.width * 0.22 * reach;
          const y = Math.sin(angle) * eye.height * 0.24 * reach;
          pupil.style.transform = `translate(${x}px, ${y}px)`;
        });
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className={`eyes ${className}`} style={style} ref={ref} aria-hidden>
      <div className="eye">
        <span className="pupil" />
      </div>
      <div className="eye">
        <span className="pupil" />
      </div>
    </div>
  );
};

Eyes.propTypes = { className: PropTypes.string, style: PropTypes.object };

/* ── Mascot stickers (original NOMNOM line-art characters) ────────────── */
const R = "#fa1a14";

const StickerDefs = ({ id }) => (
  <defs>
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology
        in="SourceAlpha"
        operator="dilate"
        radius="7"
        result="fat"
      />
      <feFlood floodColor="#ffffff" />
      <feComposite in2="fat" operator="in" result="outline" />
      <feDropShadow
        in="outline"
        dx="3"
        dy="6"
        stdDeviation="3"
        floodOpacity="0.28"
        result="shadow"
      />
      <feMerge>
        <feMergeNode in="shadow" />
        <feMergeNode in="outline" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

StickerDefs.propTypes = { id: PropTypes.string.isRequired };

const line = {
  fill: "none",
  stroke: R,
  strokeWidth: 6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const solid = { ...line, fill: "#fff" };

/** Pizza-slice character giving a thumbs up. */
export const SliceMascot = ({ className = "" }) => (
  <svg
    className={`mascot ${className}`}
    viewBox="-20 -20 260 300"
    aria-hidden="true"
  >
    <StickerDefs id="sticker-slice" />
    <g filter="url(#sticker-slice)">
      {/* legs + shoes */}
      <path d="M98 196 L84 236" {...line} />
      <path d="M114 196 L130 236" {...line} />
      <ellipse cx="74" cy="242" rx="18" ry="9" {...solid} fill={R} />
      <ellipse cx="140" cy="242" rx="18" ry="9" {...solid} fill={R} />
      {/* arms */}
      <path d="M62 120 Q28 118 24 86" {...line} />
      <path d="M150 122 Q186 128 190 156" {...line} />
      <circle cx="190" cy="162" r="11" {...solid} />
      {/* thumbs-up glove */}
      <path
        d="M12 84 Q8 66 24 62 L24 44 Q26 36 33 38 Q39 40 38 48 L38 60 Q50 62 48 76 Q46 90 30 92 Q16 92 12 84 Z"
        {...solid}
      />
      {/* slice body */}
      <path d="M40 78 Q106 44 172 78 L112 210 Q106 220 100 210 Z" {...solid} />
      {/* crust */}
      <path
        d="M28 58 Q106 6 184 58 Q190 72 176 80 Q106 42 36 80 Q22 72 28 58 Z"
        {...solid}
      />
      <path d="M52 52 Q106 22 160 52" {...line} strokeWidth="3" />
      {/* toppings */}
      <circle cx="72" cy="96" r="9" fill={R} />
      <circle cx="142" cy="98" r="8" fill={R} />
      <circle cx="106" cy="178" r="8" fill={R} />
      <path d="M124 150 q8 -6 14 2" {...line} strokeWidth="4" />
      <path d="M76 140 q6 8 14 2" {...line} strokeWidth="4" />
      {/* face */}
      <ellipse cx="92" cy="112" rx="8" ry="11" {...solid} strokeWidth="4" />
      <ellipse cx="122" cy="112" rx="8" ry="11" {...solid} strokeWidth="4" />
      <circle cx="94" cy="115" r="4" fill={R} />
      <circle cx="124" cy="115" r="4" fill={R} />
      <path
        d="M86 134 Q107 160 128 134 Z"
        fill={R}
        stroke={R}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M82 96 q8 -8 18 -2" {...line} strokeWidth="4" />
      <path d="M114 94 q10 -6 18 2" {...line} strokeWidth="4" />
    </g>
  </svg>
);

SliceMascot.propTypes = { className: PropTypes.string };

/** Soda-cup character waving. */
export const CupMascot = ({ className = "" }) => (
  <svg
    className={`mascot ${className}`}
    viewBox="-20 -20 260 300"
    aria-hidden="true"
  >
    <StickerDefs id="sticker-cup" />
    <g filter="url(#sticker-cup)">
      {/* straw */}
      <path d="M122 58 L138 10 L168 4" {...line} strokeWidth="9" />
      {/* legs + shoes */}
      <path d="M92 210 L82 238" {...line} />
      <path d="M126 210 L138 238" {...line} />
      <ellipse cx="72" cy="244" rx="18" ry="9" fill={R} {...{ stroke: R }} />
      <ellipse cx="148" cy="244" rx="18" ry="9" fill={R} stroke={R} />
      {/* arms */}
      <path d="M64 130 Q34 138 30 168" {...line} />
      <circle cx="30" cy="174" r="11" {...solid} />
      <path d="M154 128 Q186 112 190 82" {...line} />
      <path
        d="M176 80 Q172 60 188 58 Q194 44 204 52 Q214 50 212 64 Q220 72 210 82 Q200 94 186 90 Q178 88 176 80 Z"
        {...solid}
      />
      {/* cup */}
      <path d="M58 74 L160 74 L146 214 L72 214 Z" {...solid} />
      <path
        d="M78 76 L88 212 M104 76 L106 212 M132 76 L126 212"
        {...line}
        strokeWidth="3"
      />
      <rect x="48" y="56" width="122" height="20" rx="8" {...solid} />
      <path d="M62 200 L156 200" {...line} strokeWidth="3" />
      {/* face */}
      <ellipse cx="94" cy="122" rx="9" ry="12" {...solid} strokeWidth="4" />
      <ellipse cx="126" cy="122" rx="9" ry="12" {...solid} strokeWidth="4" />
      <circle cx="96" cy="125" r="4.5" fill={R} />
      <circle cx="128" cy="125" r="4.5" fill={R} />
      <path
        d="M90 148 Q110 172 130 148 Z"
        fill={R}
        stroke={R}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="80" cy="146" r="6" fill="#ffd9d6" />
      <circle cx="140" cy="146" r="6" fill="#ffd9d6" />
    </g>
  </svg>
);

CupMascot.propTypes = { className: PropTypes.string };

/** Round smiley badge. */
export const SmileyBadge = ({ className = "" }) => (
  <svg
    className={`mascot ${className}`}
    viewBox="0 0 120 120"
    aria-hidden="true"
  >
    <circle
      cx="60"
      cy="60"
      r="54"
      fill="#f2a900"
      stroke="#fff"
      strokeWidth="8"
    />
    <path
      d="M44 40 q2 12 6 20 M70 34 q2 12 6 20"
      fill="none"
      stroke="#fff"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M34 70 Q64 102 92 60"
      fill="none"
      stroke="#fff"
      strokeWidth="8"
      strokeLinecap="round"
    />
  </svg>
);

SmileyBadge.propTypes = { className: PropTypes.string };
