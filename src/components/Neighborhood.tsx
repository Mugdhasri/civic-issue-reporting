export function Neighborhood() {
  return (
    <svg
      viewBox="0 0 620 420"
      fill="none"
      role="img"
      aria-label="Illustrated green neighbourhood with homes, trees, and a reported location"
    >
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="#bed2bc" strokeWidth=".5" />
        </pattern>
        <linearGradient id="bg" x2="1" y2="1">
          <stop stopColor="#e5eddf" />
          <stop offset="1" stopColor="#cddfc9" />
        </linearGradient>
        <filter id="shadow">
          <feDropShadow dx="0" dy="12" stdDeviation="10" floodOpacity=".12" />
        </filter>
      </defs>
      <rect width="620" height="420" rx="24" fill="url(#bg)" />
      <rect width="620" height="420" rx="24" fill="url(#grid)" />
      <g transform="translate(310 65) rotate(30) skewX(-30) scale(1 .86)">
        <rect x="-188" y="0" width="380" height="300" rx="16" fill="#b8cca9" />
        <path d="M-200 112H206M-22-8V316" stroke="#faf9ed" strokeWidth="62" />
        <path d="M-200 112H206M-22-8V316" stroke="#d8dbd1" strokeWidth="39" />
        <path
          d="M-200 112H206M-22-8V316"
          stroke="#fff"
          strokeWidth="2"
          strokeDasharray="12 12"
        />
        <rect x="-160" y="20" width="90" height="57" rx="8" fill="#9ab38b" />
        <rect x="45" y="165" width="114" height="90" rx="10" fill="#9ab38b" />
        <path
          d="M60 185H145M60 202H145M60 219H145M60 236H145"
          stroke="#c3d4b3"
          strokeWidth="3"
        />
      </g>
      <g filter="url(#shadow)">
        <path d="M132 166l65 35v73l-65-36z" fill="#edf0df" />
        <path d="M197 201l57-34v71l-57 36z" fill="#cedac1" />
        <path d="M120 165l62-54 83 55-68 40z" fill="#467961" />
        <path d="M182 111v55l15 40-77-41z" fill="#365f4d" />
        <path
          d="M151 199l18 10v25l-18-10zM210 208l17-10v25l-17 10z"
          fill="#739e8d"
        />
        <path d="M352 117l59 33v82l-59-34z" fill="#f7f1db" />
        <path d="M411 150l64-35v82l-64 35z" fill="#d8d9bd" />
        <path d="M340 116l70-40 77 39-76 44z" fill="#d9ae72" />
        <path
          d="M367 143l14 8v19l-14-8zM389 155l13 8v19l-13-8zM428 159l15-8v20l-15 8zM451 146l13-7v20l-13 7zM367 177l14 8v18l-14-8zM428 193l15-8v19l-15 8z"
          fill="#789388"
        />
        <path d="M304 272l49 27v61l-49-27z" fill="#e8ebd8" />
        <path d="M353 299l48-28v62l-48 27z" fill="#b9cbb5" />
        <path d="M293 271l52-44 66 44-58 35z" fill="#628873" />
        <path
          d="M323 299l15 8v25l-15-8zM367 309l14-8v19l-14 8z"
          fill="#759384"
        />
      </g>
      {[
        [110, 230],
        [278, 128],
        [487, 243],
        [262, 325],
        [441, 321],
        [318, 89],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cy="25" rx="22" ry="10" fill="#93b08c" opacity=".5" />
          <path d="M0 0v26" stroke="#8b8062" strokeWidth="5" />
          <ellipse
            cy="-7"
            rx="20"
            ry="28"
            fill={i % 2 ? '#588264' : '#6b936c'}
          />
          <ellipse cx="-7" cy="-13" rx="12" ry="21" fill="#82a27b" />
        </g>
      ))}
      <ellipse
        className="neighborhood-ripple"
        cx="305"
        cy="245"
        rx="27"
        ry="11"
        fill="#216448"
        opacity=".18"
      />
      <g transform="translate(305 194)" filter="url(#shadow)">
        <g className="neighborhood-marker">
          <path
            d="M0 43S-24 17-24 0a24 24 0 1148 0C24 17 0 43 0 43z"
            fill="#216448"
          />
          <circle r="10" fill="#f4f6e7" />
          <path d="M-5 0l4 4 7-8" stroke="#216448" strokeWidth="3" />
        </g>
      </g>
      <g transform="translate(432 38)">
        <rect width="150" height="44" rx="12" fill="#fff" />
        <circle cx="24" cy="22" r="10" fill="#e4f0dc" />
        <path d="M19 22l4 4 6-7" stroke="#377255" strokeWidth="2" />
        <text
          x="43"
          y="26"
          fontSize="12"
          fill="#365d48"
          fontFamily="sans-serif"
        >
          Small acts. Real change.
        </text>
      </g>
    </svg>
  )
}
