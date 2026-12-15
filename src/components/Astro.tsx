export default function Astro() {
  return (
    <svg viewBox="0 0 120 124" aria-hidden className="spaceCat">
      <defs>
        <radialGradient id="suit" cx=".35" cy=".2" r=".82">
          <stop stopColor="white" />
          <stop offset=".54" stopColor="#e9e9ee" />
          <stop offset=".84" stopColor="#aba8b1" />
          <stop offset="1" stopColor="#615d67" />
        </radialGradient>
        <radialGradient id="visor" cx=".34" cy=".08" r="1">
          <stop stopColor="#626980" />
          <stop offset=".38" stopColor="#161622" />
          <stop offset=".8" stopColor="#070610" />
          <stop offset="1" stopColor="#302a37" />
        </radialGradient>
        <path
          id="glint"
          d="M0 -11Q2 -2 9 0Q2 2 0 11Q-2 2 -9 0Q-2 -2 0 -11"
          fill="white"
        />
      </defs>
      <g stroke="#342e3c" strokeWidth="1.6" fill="url(#suit)">
        <path
          className="catTail"
          d="M50 95Q9 111 12 84Q14 71 24 79"
          fill="none"
          stroke="#15131e"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {[45, 74].map((x) => (
          <g key={x} className={x === 45 ? "footA" : "footB"}>
            <rect x={x - 9} y="88" width="21" height="27" rx="10" />
            <rect x={x - 10} y="105" width="26" height="13" rx="6" />
            <path d={"M" + (x - 8) + " 115h22"} strokeWidth="4" />
          </g>
        ))}
        <rect x="30" y="61" width="23" height="32" rx="7" />
        <rect x="36" y="54" width="50" height="49" rx="19" />
        <rect x="53" y="79" width="21" height="14" rx="5" fill="#353345" />
        <path d="M58 84h11" stroke="#8feaff" strokeWidth="3" />
        <path d="M40 95Q60 102 82 95" strokeWidth="4" fill="none" />
        <circle cx="63" cy="98" r="4" fill="#f3c576" />
        <g className="helmet">
          <path d="M26 35Q18 -8 34 8L53 20M69 21L92 5Q102 4 96 37" />
          <path d="M29 27L27 11L43 21M80 21L93 10L92 27" fill="#171420" />
          <ellipse cx="60" cy="44" rx="42" ry="34" />
          <rect x="16" y="35" width="11" height="21" rx="5" />
          <g className="look">
            <ellipse
              cx="61"
              cy="46"
              rx="34"
              ry="26"
              fill="url(#visor)"
              stroke="#bfa88a"
              strokeWidth="2"
            />
            <path
              d="M36 35Q44 23 62 25"
              stroke="#fff9"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
            <g className="eyes" stroke="none">
              <use href="#glint" x="46" y="44" />
              <use href="#glint" x="77" y="44" />
            </g>
            <path
              d="M55 54Q59 59 62 54Q65 59 69 54"
              stroke="#fff"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g className="sleeve">
          <ellipse cx="36" cy="84" rx="11" ry="14" />
          <circle cx="36" cy="94" r="9" fill="#161421" />
        </g>
        <g className="waveArm">
          <path d="M81 79Q98 79 98 94Q89 105 82 96L76 85Z" />
          <circle cx="92" cy="99" r="12" fill="url(#visor)" />
          <g fill="#e2bab6" stroke="none">
            <ellipse cx="92" cy="96" rx="5" ry="4" />
            <circle cx="86" cy="102" r="2" />
            <circle cx="92" cy="105" r="2" />
            <circle cx="98" cy="102" r="2" />
          </g>
        </g>
      </g>
    </svg>
  );
}
