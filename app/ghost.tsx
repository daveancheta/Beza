export function Ghost({ rough = false }: { rough?: boolean }) {
  const ink = rough ? "#46464c" : "#12131a";
  return (
    <svg className="ghost" viewBox="0 0 340 250" aria-hidden="true">
      {rough && (
        <defs>
          <filter id="pencil" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence baseFrequency=".064" numOctaves="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
          </filter>
          <pattern
            id="hatch"
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <path stroke="#777" strokeWidth="1.8" d="M0 0V5" />
          </pattern>
        </defs>
      )}
      <g
        filter={rough ? "url(#pencil)" : undefined}
        fill="none"
        stroke={ink}
        strokeWidth={rough ? 2.6 : 5}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {rough && (
          <g opacity=".32" strokeWidth="1.2">
            <circle cx="185" cy="107" r="82" />
            <ellipse cx="185" cy="105" rx="80" ry="84" />
            <path d="M57 136L289 76M175 8L224 184M36 204Q94 181 108 68M38 193Q94 212 176 223" />
          </g>
        )}
        <g id={rough ? "draft" : "finished"}>
          <path d="M70 97L45 92M77 77L34 63M89 59L70 49" />
          <path
            fill={rough ? "none" : "#ffdc56"}
            d="M284 20Q286 43 304 45Q286 49 285 70Q281 49 264 46Q282 42 284 20ZM42 130Q45 146 57 148Q44 152 42 167Q39 151 26 149Q40 145 42 130Z"
          />
          <path d="M284 197l17 7m-8-28 24 2" />
          <path
            fill={rough ? "none" : "#546aff"}
            d="M49 193C95 175 89 125 109 79C142 3 248 14 261 90C267 126 248 144 269 180C288 214 241 232 217 206C195 249 146 232 143 211C116 242 82 225 80 213C53 218 34 200 49 193Z"
          />
          <path
            fill={rough ? "url(#hatch)" : "#3046ed"}
            stroke="none"
            d="M47 197Q92 184 102 119Q98 194 133 185Q160 180 170 162Q163 204 200 194Q227 188 254 145Q255 163 268 183C285 215 236 224 217 201C193 245 150 229 144 206Q106 242 81 210Q54 215 47 197Z"
          />
          <path
            fill={rough ? "none" : "#546aff"}
            d="M241 137C297 77 324 113 263 163M144 159C76 175 85 107 134 130"
          />
          <g fill={ink} stroke="none" transform="rotate(-11 200 105)">
            <ellipse cx="170" cy="92" rx="9" ry="18" />
            <ellipse cx="222" cy="92" rx="9" ry="18" />
            <path d="M177 119Q198 124 216 117C215 154 180 151 177 119" />
            <path
              fill={rough ? "white" : "#ff97ac"}
              d="M187 137Q196 127 208 135Q199 147 187 137"
            />
            <path
              stroke={ink}
              strokeWidth="3"
              fill="none"
              d="M177 119Q198 124 216 117C215 154 180 151 177 119Z"
            />
            <path
              stroke={rough ? ink : "#ffb4bf"}
              strokeWidth="4"
              d="M145 116l-3 6m11-6-3 6m85-6-3 6m11-6-3 6"
            />
          </g>
          <path
            stroke={rough ? "#aaa" : "#acbaff"}
            d="M132 76Q144 55 164 50M176 47l3-1"
          />
        </g>
        {rough && (
          <use
            href="#draft"
            opacity=".36"
            transform="translate(-3 2) skewX(1)"
            strokeWidth="1.3"
          />
        )}
      </g>
    </svg>
  );
}
