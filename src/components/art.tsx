import { useId } from "react";
import type { CategorySlug } from "../content";

/* All illustrations are drawn in code: sharp at any size, tiny, recolourable and RTL-safe.
   Motion lives in styles.css and is switched off by prefers-reduced-motion. */

const useIds = () => useId().replace(/:/g, "");

export function HeroScene({ label }: { label: string }) {
  const id = useIds();
  return (
    <svg className="hero-art" viewBox="0 0 600 460" role="img" aria-label={label}>
      <defs>
        <linearGradient id={`wall${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2ede3" />
          <stop offset="1" stopColor="#e8e0d1" />
        </linearGradient>
        <linearGradient id={`floor${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ddd0ba" />
          <stop offset="1" stopColor="#cdbea3" />
        </linearGradient>
        <linearGradient id={`glass${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cddfd8" />
          <stop offset="1" stopColor="#ecf1ec" />
        </linearGradient>
        <radialGradient id={`glow${id}`} cx=".5" cy=".2" r=".5">
          <stop offset="0" stopColor="#ffd88f" stopOpacity=".95" />
          <stop offset=".45" stopColor="#f7b45f" stopOpacity=".38" />
          <stop offset="1" stopColor="#f7b45f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`sun${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff9ea" stopOpacity=".75" />
          <stop offset="1" stopColor="#fff9ea" stopOpacity=".15" />
        </linearGradient>
        <filter id={`soft${id}`} x="-30%" y="-200%" width="160%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={`blur${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={`panel${id}`}>
          <path d="M0 460V176A176 176 0 0 1 176 0H572A28 28 0 0 1 600 28V432A28 28 0 0 1 572 460Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#panel${id})`}>
        <rect width="600" height="460" fill={`url(#wall${id})`} />
        <rect y="330" width="600" height="130" fill={`url(#floor${id})`} />
        <rect y="324" width="600" height="8" fill="#e7ddcc" />
        <g className="h-win">
          <rect x="64" y="64" width="160" height="214" rx="6" fill="#f9f6ef" />
          <rect x="76" y="76" width="64" height="190" rx="2" fill={`url(#glass${id})`} />
          <rect x="148" y="76" width="64" height="190" rx="2" fill={`url(#glass${id})`} />
          <g className="night-sky">
            <rect x="76" y="76" width="64" height="190" rx="2" fill="#1d2f4a" />
            <rect x="148" y="76" width="64" height="190" rx="2" fill="#1d2f4a" />
            <circle cx="186" cy="112" r="11" fill="#f6efd8" />
            <circle cx="191" cy="108" r="10" fill="#1d2f4a" />
            <g className="stars" fill="#f6efd8">
              <circle cx="96" cy="104" r="1.4" />
              <circle cx="122" cy="140" r="1.1" />
              <circle cx="104" cy="180" r="1.3" />
              <circle cx="166" cy="160" r="1.2" />
              <circle cx="198" cy="206" r="1.1" />
              <circle cx="130" cy="96" r="0.9" />
            </g>
          </g>
          <path d="M84 84h20L84 130z" fill="#fff" opacity=".45" />
          <path d="M156 84h14l-14 22z" fill="#fff" opacity=".45" />
          <rect x="54" y="276" width="180" height="10" rx="3" fill="#f3eee4" />
        </g>
        <path className="h-sun" d="M84 336H232L310 460H116Z" fill={`url(#sun${id})`} filter={`url(#blur${id})`} />
        <g className="h-art">
          <rect x="318" y="58" width="116" height="136" rx="3" fill="#a8865e" />
          <rect x="326" y="66" width="100" height="120" fill="#faf6ec" />
          <path d="M350 172V142A26 26 0 0 1 402 142V172Z" fill="#c9845e" />
          <circle cx="398" cy="104" r="14" fill="#8ea898" />
          <rect x="340" y="171" width="72" height="3" rx="1.5" fill="#dccfb6" />
        </g>

        <g className="h-lamp">
          <ellipse cx="560" cy="357" rx="24" ry="5" fill="#000" opacity=".12" filter={`url(#soft${id})`} />
          <rect x="543" y="347" width="34" height="8" rx="4" fill="#3e4a52" />
          <path d="M560 349V156C560 108 530 90 503 106" stroke="#3e4a52" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M471 136Q473 104 501 102Q529 104 531 136Z" fill="#efe5d1" />
          <rect x="469" y="133" width="64" height="5" rx="2.5" fill="#e0d3ba" />
        </g>
        <g className="h-plant">
          <path d="M184 322C178 290 176 256 184 222C192 256 194 290 192 322Z" fill="#4f6f58" />
          <path d="M190 322C188 280 192 236 203 194C209 238 205 282 199 322Z" fill="#5f826a" />
          <path d="M197 322C199 292 207 262 219 238C219 268 211 296 205 322Z" fill="#4f6f58" />
          <path d="M178 322C170 300 165 276 165 250C175 271 182 296 187 322Z" fill="#5f826a" />
          <path d="M203 322C209 302 218 288 230 278C226 296 215 311 210 322Z" fill="#6c8f76" />
        </g>
        <g>
          <ellipse cx="192" cy="380" rx="32" ry="5" fill="#000" opacity=".12" filter={`url(#soft${id})`} />
          <path d="M170 326H214L208 372Q207 378 201 378H183Q177 378 176 372Z" fill="#b9744f" />
          <rect x="164" y="317" width="56" height="11" rx="3" fill="#c98762" />
        </g>
        <g className="h-sofa">
          <ellipse cx="375" cy="352" rx="160" ry="8" fill="#000" opacity=".12" filter={`url(#soft${id})`} />
          <rect x="250" y="228" width="250" height="72" rx="18" fill="#86a090" />
          <rect x="262" y="236" width="109" height="58" rx="14" fill="#93ab9c" />
          <rect x="379" y="236" width="109" height="58" rx="14" fill="#93ab9c" />
          <rect x="236" y="282" width="278" height="50" rx="14" fill="#7b9585" />
          <rect x="248" y="288" width="125" height="10" rx="5" fill="#86a090" />
          <rect x="377" y="288" width="125" height="10" rx="5" fill="#86a090" />
          <rect x="226" y="262" width="42" height="78" rx="16" fill="#6e897a" />
          <rect x="482" y="262" width="42" height="78" rx="16" fill="#6e897a" />
          <rect x="248" y="338" width="8" height="14" rx="2" fill="#5a4a3c" />
          <rect x="494" y="338" width="8" height="14" rx="2" fill="#5a4a3c" />
          <rect x="420" y="250" width="50" height="42" rx="10" fill="#e8dcc4" transform="rotate(-9 445 271)" />
        </g>
        <g className="h-table">
          <ellipse cx="380" cy="414" rx="178" ry="30" fill="#e9ddc4" />
          <ellipse cx="380" cy="414" rx="156" ry="23" fill="none" stroke="#dccdae" strokeWidth="2" strokeDasharray="2 7" />
          <ellipse cx="384" cy="406" rx="72" ry="7" fill="#000" opacity=".12" filter={`url(#soft${id})`} />
          <rect x="372" y="386" width="16" height="18" fill="#8f6f4b" />
          <ellipse cx="380" cy="404" rx="26" ry="5" fill="#8f6f4b" />
          <ellipse cx="380" cy="385" rx="80" ry="15" fill="#8f6f4b" />
          <ellipse cx="380" cy="380" rx="80" ry="15" fill="#b08d63" />
          <rect x="338" y="367" width="48" height="8" rx="2" fill="#173b57" />
          <rect x="342" y="360" width="40" height="7" rx="2" fill="#c9845e" />
          <path d="M412 374C406 374 404 363 408 355C410 351 410 347 409 344H419C418 347 418 351 420 355C424 363 422 374 416 374Z" fill="#f6f1e7" />
          <path d="M414 344C414 328 419 318 427 310" stroke="#5f826a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="424" cy="318" rx="7" ry="3.5" fill="#6c8f76" transform="rotate(-35 424 318)" />
        </g>
        <g className="h-tools">
          <ellipse cx="130" cy="415" rx="42" ry="5" fill="#000" opacity=".14" filter={`url(#soft${id})`} />
          <path d="M114 377V368H146V377" stroke="#c8b48f" strokeWidth="4" fill="none" strokeLinejoin="round" />
          <rect x="94" y="385" width="72" height="28" rx="4" fill="#173b57" />
          <rect x="92" y="376" width="76" height="12" rx="3" fill="#21486a" />
          <rect x="124" y="383" width="12" height="7" rx="1.5" fill="#e8dcc4" />
        </g>
        <rect className="night-shade" width="600" height="460" fill="#40527e" />
        <ellipse className="h-glow" cx="500" cy="236" rx="150" ry="170" fill={`url(#glow${id})`} />
        <ellipse className="lamp-light" cx="501" cy="134" rx="26" ry="5" fill="#fff6dc" />
      </g>
    </svg>
  );
}

const blobs = [
  "M52 34C90 4 170 8 202 40C232 70 226 126 190 148C150 172 74 168 42 138C12 110 16 62 52 34Z",
  "M188 34C150 4 70 8 38 40C8 70 14 126 50 148C90 172 166 168 198 138C228 110 224 62 188 34Z",
  "M60 28C100 2 176 12 204 46C230 78 218 130 180 150C140 170 70 164 40 132C12 102 22 52 60 28Z",
  "M180 30C140 2 64 10 36 44C10 76 20 128 58 150C98 170 170 164 200 132C228 102 218 54 180 30Z",
];

/** One illustration per service. Each reacts on hover of its card (see .card-art rules). */
const teeth = Array.from({ length: 18 }, (_, i) => {
  const x = 64 + i * 5;
  const y = 97 - (x - 62) * 0.042;
  return `M${x} ${y.toFixed(1)}l2.5 4.2 2.5-4.2Z`;
}).join("");

export function CategoryArt({ slug }: { slug: CategorySlug }) {
  const id = useIds();
  const index = ["electrical", "plumbing", "ac", "painting", "carpentry", "cleaning", "appliances", "handyman"].indexOf(slug);
  const soft = (
    <filter id={`s${id}`} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4" />
    </filter>
  );
  return (
    <svg className={`cat-art art-${slug} svc-${slug}`} viewBox="0 0 240 170" aria-hidden="true">
      <defs>{soft}</defs>
      <path className="blob" d={blobs[index % 4]} fill="var(--svc-blob)" />
      {slug === "electrical" && (
        <>
          <rect x="64" y="56" width="76" height="76" rx="13" fill="#000" opacity=".08" filter={`url(#s${id})`} />
          <rect x="62" y="48" width="76" height="76" rx="13" fill="#fbf8f2" stroke="#e2d9c9" strokeWidth="1.5" />
          <rect x="72" y="58" width="56" height="56" rx="9" fill="#f3eee4" />
          <rect x="96" y="66" width="8" height="16" rx="1.5" fill="#4a5560" />
          <rect x="80" y="94" width="14" height="7" rx="1.5" fill="#4a5560" />
          <rect x="106" y="94" width="14" height="7" rx="1.5" fill="#4a5560" />
          <g className="plug">
            <rect x="141" y="77" width="11" height="5" rx="1.5" fill="#b9c1c8" />
            <rect x="141" y="93" width="11" height="5" rx="1.5" fill="#b9c1c8" />
            <rect x="150" y="66" width="36" height="44" rx="9" fill="#173b57" />
            <rect x="156" y="72" width="5" height="32" rx="2.5" fill="#2a5576" />
            <path d="M186 88C208 88 212 120 197 134C183 147 154 140 142 154" stroke="#173b57" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        </>
      )}
      {slug === "plumbing" && (
        <>
          <rect x="40" y="118" width="160" height="12" rx="6" fill="#e6ddcd" />
          <ellipse cx="124" cy="124" rx="44" ry="4.5" fill="#d3c8b4" />
          <ellipse className="ripple" cx="124" cy="124" rx="12" ry="3" fill="none" stroke="#6aa3b4" strokeWidth="2" />
          <rect x="72" y="96" width="22" height="24" rx="5" fill="#9aa7b1" />
          <path d="M83 98V72C83 50 106 44 118 57C123 62 125 70 125 78" stroke="#9aa7b1" strokeWidth="11" fill="none" strokeLinecap="round" />
          <path d="M80 92V72C80 56 94 49 106 52" stroke="#c3ccd3" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="118" y="76" width="14" height="9" rx="3" fill="#86939e" />
          <path d="M83 90 62 82" stroke="#86939e" strokeWidth="6" strokeLinecap="round" />
          <path className="drop" d="M125 89C125 89 118 98 118 102A7 7 0 0 0 132 102C132 98 125 89 125 89Z" fill="#6aa3b4" />
        </>
      )}
      {slug === "ac" && (
        <>
          <defs>
            <linearGradient id={`air${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#86b6c1" />
              <stop offset="1" stopColor="#86b6c1" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="42" y="50" width="160" height="50" rx="12" fill="#000" opacity=".08" filter={`url(#s${id})`} />
          <rect x="40" y="40" width="160" height="50" rx="12" fill="#fcfbf8" stroke="#e5dfd3" strokeWidth="1.5" />
          <rect x="50" y="48" width="104" height="4" rx="2" fill="#efebe3" />
          <rect x="48" y="78" width="144" height="8" rx="4" fill="#e8e3d9" />
          <rect x="58" y="80.5" width="124" height="3" rx="1.5" fill="#c9c2b4" />
          <circle cx="184" cy="56" r="3" fill="#6aa889" />
          <g className="air" stroke={`url(#air${id})`} strokeWidth="4" fill="none" strokeLinecap="round">
            <path d="M82 100C77 114 89 122 83 138" />
            <path d="M120 100C115 116 127 126 121 144" />
            <path d="M158 100C153 114 165 122 159 138" />
          </g>
        </>
      )}
      {slug === "painting" && (
        <g transform="translate(8 0)">
          <defs>
            <linearGradient id={`paint${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ea8c79" />
              <stop offset="1" stopColor="#d8705e" />
            </linearGradient>
            <clipPath id={`wall${id}`}>
              <rect x="44" y="22" width="122" height="116" rx="10" />
            </clipPath>
          </defs>
          <rect x="44" y="28" width="122" height="116" rx="10" fill="#000" opacity=".07" filter={`url(#s${id})`} />
          <rect x="44" y="22" width="122" height="116" rx="10" fill="#f6efe4" stroke="#e5ddcf" strokeWidth="1.5" />
          <g clipPath={`url(#wall${id})`}>
            {/* the wall before: tired, a little stained */}
            <circle cx="62" cy="48" r="9" fill="#ebe0cf" />
            <circle cx="150" cy="118" r="7" fill="#ebe0cf" />
            {/* fresh paint over most of the wall, still wet: a soft wavy top edge, a sheen and one run */}
            <g className="band">
              <path d="M44 140V92C52 86 60 95 69 90C78 85 86 94 95 89C104 84 112 93 121 88C126 85 131 89 136 87V140Z" fill={`url(#paint${id})`} />
              <path d="M58 92C58 102 60 107 60 111A2.6 2.6 0 0 1 54.8 111C54.8 107 58 102 58 92Z" fill="#c75d4c" />
              <path d="M112 91C112 98 113.6 101 113.6 104A2.2 2.2 0 0 1 109.2 104C109.2 101 112 98 112 91Z" fill="#c75d4c" />
              <rect x="66" y="102" width="5" height="32" rx="2.5" fill="#f7c0b3" opacity=".55" />
              <rect x="96" y="100" width="4" height="22" rx="2" fill="#f7c0b3" opacity=".4" />
            </g>
          </g>
          <g className="roller-in">
            <g className="roller">
              <path d="M136 69H150V94L176 104V118" stroke="#4a5560" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="170" y="116" width="12" height="34" rx="6" fill="#173b57" />
              <rect x="74" y="58" width="62" height="22" rx="11" fill="#e07f6c" />
              <rect x="81" y="62" width="48" height="5" rx="2.5" fill="#f4b2a3" />
              <rect x="74" y="74" width="62" height="6" rx="3" fill="#c96350" opacity=".5" />
            </g>
          </g>
        </g>
      )}
      {slug === "carpentry" && (
        <>
          <rect x="38" y="106" width="164" height="26" rx="5" fill="#000" opacity=".08" filter={`url(#s${id})`} />
          <rect x="38" y="100" width="164" height="26" rx="5" fill="#c99d6e" />
          <path d="M48 108C80 106 120 112 190 108M52 118C96 115 140 121 186 117" stroke="#b5875a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="98" y="100" width="4" height="9" rx="1" fill="#8e6741" />
          <g className="dust" fill="#dcbf97">
            <circle cx="92" cy="138" r="2.2" />
            <circle cx="104" cy="142" r="1.6" />
            <circle cx="110" cy="136" r="1.3" />
          </g>
          <g className="saw">
            <path d="M62 97 64 89 150 61 157 93Z" fill="#cdd4da" />
            <path d="M62 97 157 93" stroke="#aab4bd" strokeWidth="1.5" />
            <path d={teeth} fill="#aab4bd" />
            <path d="M146 58h28a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10h-20a8 8 0 0 1-8-8Z" fill="#173b57" />
            <rect x="158" y="68" width="16" height="22" rx="7" fill="var(--svc-blob)" />
          </g>
        </>
      )}
      {slug === "cleaning" && (
        <>
          <rect x="40" y="140" width="160" height="8" rx="4" fill="#ddd5c6" />
          <rect x="98" y="84" width="44" height="64" rx="12" fill="#000" opacity=".08" filter={`url(#s${id})`} />
          <g className="mist" fill="#9cc9ba">
            <circle cx="76" cy="58" r="3.2" />
            <circle cx="66" cy="51" r="2.6" />
            <circle cx="64" cy="64" r="2.2" />
            <circle cx="55" cy="57" r="2" />
          </g>
          <rect x="108" y="64" width="20" height="16" rx="3" fill="#e9e4da" />
          <path d="M98 50H136Q144 50 144 58V66H98Z" fill="#173b57" />
          <rect x="82" y="52" width="20" height="8" rx="3" fill="#173b57" />
          <path d="M114 66Q106 75 111 86" stroke="#173b57" strokeWidth="5" fill="none" strokeLinecap="round" />
          <rect x="96" y="78" width="44" height="64" rx="12" fill="#8fbfae" />
          <rect x="104" y="96" width="28" height="26" rx="4" fill="#f7f5ef" />
          <rect x="109" y="103" width="18" height="3" rx="1.5" fill="#cfd9d3" />
          <rect x="109" y="110" width="12" height="3" rx="1.5" fill="#cfd9d3" />
          <g className="sparkle" fill="#e9a85b">
            <path d="M166 104l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" />
            <path d="M184 86l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" />
          </g>
        </>
      )}
      {slug === "appliances" && (
        <>
          <rect x="78" y="42" width="88" height="110" rx="12" fill="#000" opacity=".08" filter={`url(#s${id})`} />
          <rect x="76" y="34" width="88" height="110" rx="12" fill="#fbfaf7" stroke="#e3ddd2" strokeWidth="1.5" />
          <path d="M77 58V46A11 11 0 0 1 88 35H152A11 11 0 0 1 163 46V58Z" fill="#f1ede5" />
          <circle cx="148" cy="46" r="6" fill="#dcd5c8" />
          <rect x="146.8" y="41" width="2.4" height="5" rx="1.2" fill="#9aa7b1" />
          <rect x="88" y="43" width="16" height="5" rx="2.5" fill="#dcd5c8" />
          <rect x="108" y="43" width="10" height="5" rx="2.5" fill="#e9a85b" />
          <circle cx="120" cy="99" r="30" fill="#d9e3e8" stroke="#bcc6cd" strokeWidth="6" />
          <circle cx="120" cy="99" r="22" fill="#c9dbe2" />
          <g className="drum">
            <circle cx="120" cy="99" r="22" fill="none" />
            <path d="M101 106C108 101 114 109 121 104C128 99 134 107 139 103V109A20 20 0 0 1 101 109Z" fill="#9fc2cf" />
            <rect x="108" y="86" width="12" height="8" rx="3" fill="#c9845e" transform="rotate(-18 114 90)" />
            <circle cx="130" cy="90" r="2.2" fill="#fff" opacity=".8" />
          </g>
          <path d="M104 86A22 22 0 0 1 116 78" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
          <rect x="84" y="144" width="10" height="5" rx="2" fill="#9aa7b1" />
          <rect x="146" y="144" width="10" height="5" rx="2" fill="#9aa7b1" />
        </>
      )}
      {slug === "handyman" && (
        <>
          <rect x="62" y="100" width="116" height="46" rx="8" fill="#000" opacity=".1" filter={`url(#s${id})`} />
          <g className="tool tool-a">
            <g transform="rotate(-16 96 92)">
              <rect x="91" y="46" width="10" height="50" rx="5" fill="#9aa7b1" />
              <circle cx="96" cy="44" r="11.5" fill="#9aa7b1" />
              <rect x="91.5" y="29" width="9" height="14" rx="2" fill="var(--svc-blob)" />
            </g>
          </g>
          <g className="tool tool-b">
            <g transform="rotate(14 150 92)">
              <rect x="148" y="32" width="5" height="28" rx="2" fill="#9aa7b1" />
              <rect x="143" y="56" width="15" height="38" rx="7" fill="#c9845e" />
              <rect x="146" y="62" width="3" height="24" rx="1.5" fill="#dfa47e" />
            </g>
          </g>
          <path d="M101 92V80H139V92" stroke="#c8b48f" strokeWidth="5" fill="none" strokeLinejoin="round" />
          <rect x="62" y="96" width="116" height="46" rx="8" fill="#173b57" />
          <rect x="58" y="90" width="124" height="14" rx="5" fill="#21486a" />
          <rect x="112" y="100" width="16" height="8" rx="2" fill="#e8dcc4" />
        </>
      )}
    </svg>
  );
}

export type EmptyKind = "search" | "bookings" | "door" | "order" | "help";
export function EmptyArt({ kind }: { kind: EmptyKind }) {
  return (
    <svg className={`empty-art empty-${kind}`} viewBox="0 0 200 150" aria-hidden="true">
      <path d="M44 30C78 4 146 8 170 38C194 66 186 114 154 132C120 152 60 148 34 122C10 98 14 54 44 30Z" fill="var(--blob)" />
      {kind === "search" && (
        <>
          <circle cx="92" cy="70" r="30" fill="#fff" stroke="#173b57" strokeWidth="7" />
          <path d="M77 60A18 18 0 0 1 92 52" stroke="#c9dbe2" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M114 92 136 114" stroke="#173b57" strokeWidth="10" strokeLinecap="round" />
          <circle cx="146" cy="44" r="5" fill="#e9a85b" />
        </>
      )}
      {kind === "bookings" && (
        <>
          <rect x="56" y="40" width="88" height="78" rx="10" fill="#fff" stroke="#d9e0e4" strokeWidth="2" />
          <path d="M57 62V50A10 10 0 0 1 67 41H133A10 10 0 0 1 143 50V62Z" fill="#173b57" />
          <rect x="74" y="32" width="6" height="16" rx="3" fill="#3e5c74" />
          <rect x="120" y="32" width="6" height="16" rx="3" fill="#3e5c74" />
          {[0, 1, 2, 3].map((c) =>
            [0, 1, 2].map((r) => (
              <rect key={`${c}${r}`} x={68 + c * 17} y={72 + r * 14} width="10" height="7" rx="2" fill="#e6ebee" />
            )),
          )}
          <circle cx="107" cy="89.5" r="6" fill="#e9a85b" />
        </>
      )}
      {kind === "order" && (
        <>
          <rect x="62" y="34" width="76" height="94" rx="10" fill="#fff" stroke="#d9e0e4" strokeWidth="2" />
          <rect x="82" y="28" width="36" height="14" rx="6" fill="#173b57" />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <circle cx="80" cy={62 + r * 22} r="6" fill={["#f6e4b5", "#c9e5ea", "#cfe0f1"][r]} />
              <rect x="92" y={58 + r * 22} width={[34, 28, 30][r]} height="4" rx="2" fill="#c9d3da" />
              <rect x="92" y={65 + r * 22} width="18" height="3" rx="1.5" fill="#e3e8ea" />
            </g>
          ))}
          <circle cx="138" cy="122" r="13" fill="#e9a85b" />
          <path d="M132 122l4 4 8-8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {kind === "help" && (
        <>
          <path d="M52 48a14 14 0 0 1 14-14h58a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H84l-18 14v-14a14 14 0 0 1-14-14Z" fill="#fff" stroke="#d9e0e4" strokeWidth="2" />
          <path d="M84 56a11 11 0 1 1 15 10c-3 1-4 3-4 6" stroke="#173b57" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="95" cy="83" r="3.2" fill="#173b57" />
          <path d="M120 98a10 10 0 0 1 10-10h24a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10h-4v10l-12-10h-8a10 10 0 0 1-10-10Z" fill="#e9a85b" />
          <circle cx="132" cy="106" r="2.2" fill="#fff" />
          <circle cx="141" cy="106" r="2.2" fill="#fff" />
          <circle cx="150" cy="106" r="2.2" fill="#fff" />
        </>
      )}
      {kind === "door" && (
        <>
          <rect x="66" y="34" width="68" height="96" rx="4" fill="#173b57" />
          <path d="M72 40H128V130H72Z" fill="#fff4d6" />
          <path className="door-leaf" d="M72 40 108 48V122L72 130Z" fill="#e8dcc4" />
          <circle cx="102" cy="88" r="2.6" fill="#a8865e" />
          <path d="M72 130H40L56 140H72Z" fill="#fff4d6" opacity=".7" />
          <rect x="50" y="128" width="100" height="4" rx="2" fill="#d9d1c2" />
        </>
      )}
    </svg>
  );
}

/** Same-day requests: a clock whose hands are caught mid-turn, with the brand's spark. */
export function UrgentArt() {
  return (
    <svg className="urgent-art" viewBox="0 0 240 180" aria-hidden="true">
      <path d={blobs[0]} fill="var(--urgent-blob)" />
      <circle cx="120" cy="92" r="52" fill="#fff" stroke="#173b57" strokeWidth="7" />
      <circle cx="120" cy="92" r="40" fill="none" stroke="#e8dcc4" strokeWidth="2" strokeDasharray="2 8.47" />
      <g className="clock-hand">
        <path d="M120 92V60" stroke="#173b57" strokeWidth="6" strokeLinecap="round" />
      </g>
      <path d="M120 92 141 104" stroke="#c9845e" strokeWidth="6" strokeLinecap="round" />
      <circle cx="120" cy="92" r="6" fill="#173b57" />
      <rect x="111" y="28" width="18" height="12" rx="4" fill="#173b57" />
      <path className="bolt" d="M182 34 166 62H178L170 86 192 54H180L188 34Z" fill="#e9a85b" />
    </svg>
  );
}

export function SuccessTick() {
  return (
    <svg className="tick" width="88" height="88" viewBox="0 0 72 72" aria-hidden="true">
      <circle className="tick-bg" cx="36" cy="36" r="32" fill="var(--success-soft)" />
      <circle className="tick-ring" cx="36" cy="36" r="32" fill="none" stroke="var(--success)" strokeWidth="3" transform="rotate(-90 36 36)" />
      <path className="tick-check" d="M23 37l9 9 18-19" fill="none" stroke="var(--success)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
