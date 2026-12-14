export function AtlasSheet() {
  return (
    <div className="hero-art__sheet">
      <svg
        viewBox="0 0 560 620"
        role="img"
        aria-labelledby="atlas-title atlas-desc"
        style={{ width: "100%", height: "auto" }}
      >
        <title id="atlas-title">The channel atlas — an automated route from idea to upload</title>
        <desc id="atlas-desc">
          A paper map with five pins: idea, script, voice, render, and upload, joined by a dashed
          route. A stamp reads approved for upload.
        </desc>

        <defs>
          <pattern id="atlas-grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#c8b99d" strokeWidth="0.55" opacity="0.5" />
          </pattern>
          <pattern id="atlas-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="#2d534a" strokeWidth="0.7" opacity="0.28" />
          </pattern>
          <clipPath id="atlas-clip">
            <rect x="26" y="26" width="508" height="568" />
          </clipPath>
        </defs>

        {/* sheet */}
        <rect x="10" y="10" width="540" height="600" fill="#f7f1e2" stroke="#25221c" strokeWidth="1.6" />
        <rect x="26" y="26" width="508" height="568" fill="#f9f4e6" stroke="#c8b99d" strokeWidth="1" />
        <rect x="26" y="26" width="508" height="568" fill="url(#atlas-grid)" />

        <g clipPath="url(#atlas-clip)">
          {/* land masses */}
          <path
            d="M36 300C66 268 124 270 150 296C180 286 216 308 222 340C250 358 248 398 226 420C224 456 190 480 154 472C122 492 76 480 62 450C34 438 24 404 38 380C22 356 22 322 36 300Z"
            fill="#dde1cd"
            stroke="#a9b397"
            strokeWidth="1.2"
          />
          <path
            d="M330 156C360 130 410 128 438 148C470 138 508 154 514 186C536 204 534 238 514 256C512 286 486 302 458 294C432 312 396 302 384 276C352 268 338 238 350 212C332 196 326 172 330 156Z"
            fill="#e0e4d2"
            stroke="#a9b397"
            strokeWidth="1.2"
          />
          <path
            d="M380 460C404 444 440 448 456 468C478 476 486 502 472 522C466 546 436 556 412 544C388 550 368 530 372 506C360 488 366 470 380 460Z"
            fill="#e3e5d4"
            stroke="#a9b397"
            strokeWidth="1.2"
          />

          {/* contours */}
          <path
            d="M66 330C92 312 128 318 142 340C160 352 154 380 132 390C108 404 76 392 70 368C62 352 58 338 66 330Z"
            fill="none"
            stroke="#bcc3ab"
            strokeWidth="0.9"
          />
          <path
            d="M84 344C100 332 122 338 130 350"
            fill="none"
            stroke="#bcc3ab"
            strokeWidth="0.9"
          />
          <path
            d="M372 176C396 160 432 162 448 182C464 196 458 222 438 230C416 242 386 232 378 212C372 198 366 184 372 176Z"
            fill="none"
            stroke="#bcc3ab"
            strokeWidth="0.9"
          />
          <path
            d="M398 486C412 478 432 480 440 492"
            fill="none"
            stroke="#bcc3ab"
            strokeWidth="0.9"
          />

          {/* lakes */}
          <path
            d="M130 372C142 364 158 368 162 378C166 390 154 398 142 396C130 394 122 382 130 372Z"
            fill="#cfdad6"
            stroke="#93a9a3"
            strokeWidth="1"
          />
          <path
            d="M414 206C426 198 442 202 446 212C450 224 438 232 426 230C414 228 406 216 414 206Z"
            fill="#cfdad6"
            stroke="#93a9a3"
            strokeWidth="1"
          />
          <path
            d="M410 498C418 492 430 494 434 502C438 510 430 516 421 514C412 512 404 506 410 498Z"
            fill="#cfdad6"
            stroke="#93a9a3"
            strokeWidth="1"
          />

          {/* tiny islands */}
          <path d="M292 236c8-6 22-2 20 8-2 9-18 10-22 2-2-4-1-7 2-10Z" fill="#e0e4d2" stroke="#a9b397" strokeWidth="1" />
          <path d="M306 486c10-5 24 0 22 10-2 9-20 10-24 1-2-4 0-8 2-11Z" fill="#e0e4d2" stroke="#a9b397" strokeWidth="1" />
          <circle cx="332" cy="286" r="3" fill="#e0e4d2" stroke="#a9b397" strokeWidth="0.8" />
          <circle cx="318" cy="300" r="2" fill="#e0e4d2" stroke="#a9b397" strokeWidth="0.8" />

          {/* shipping hatch in the channel */}
          <path d="M300 380c34-24 72-48 108-64l14 24c-36 14-74 36-108 60Z" fill="url(#atlas-hatch)" />

          {/* route */}
          <path
            d="M78 452C112 430 142 412 176 408S230 432 240 450S312 382 344 344S410 286 448 246"
            fill="none"
            stroke="#a7462a"
            strokeWidth="2.4"
            strokeDasharray="7 6"
            strokeLinecap="round"
          />

          {/* plane near the end */}
          <g transform="translate(418 268) rotate(-34)">
            <path d="M0 7L26 0L16 20L11 10Z" fill="#25221c" />
            <path d="M0 7L26 0" stroke="#f7f1e2" strokeWidth="1" />
            <path d="M-16 14L-4 9" stroke="#a7462a" strokeWidth="1.4" strokeDasharray="3 3" />
          </g>

          {/* pins */}
          <g>
            <circle cx="78" cy="452" r="9" fill="#a7462a" stroke="#f7f1e2" strokeWidth="2.5" />
            <circle cx="78" cy="452" r="3" fill="#f7f1e2" />
            <path d="M78 461v9" stroke="#25221c" strokeWidth="1" />
            <g transform="translate(56 480)">
              <rect width="58" height="18" fill="#fbf6e9" stroke="#25221c" strokeWidth="1" />
              <text className="map-mono" x="6" y="12" fontSize="6.5" fill="#25221c">IDEA</text>
            </g>
          </g>

          <g>
            <circle cx="176" cy="408" r="9" fill="#a7462a" stroke="#f7f1e2" strokeWidth="2.5" />
            <circle cx="176" cy="408" r="3" fill="#f7f1e2" />
            <path d="M176 399v-9" stroke="#25221c" strokeWidth="1" />
            <g transform="translate(150 368)">
              <rect width="66" height="18" fill="#fbf6e9" stroke="#25221c" strokeWidth="1" />
              <text className="map-mono" x="6" y="12" fontSize="6.5" fill="#25221c">SCRIPT</text>
            </g>
          </g>

          <g>
            <circle cx="240" cy="450" r="9" fill="#a7462a" stroke="#f7f1e2" strokeWidth="2.5" />
            <circle cx="240" cy="450" r="3" fill="#f7f1e2" />
            <path d="M240 459v9" stroke="#25221c" strokeWidth="1" />
            <g transform="translate(218 478)">
              <rect width="56" height="18" fill="#fbf6e9" stroke="#25221c" strokeWidth="1" />
              <text className="map-mono" x="6" y="12" fontSize="6.5" fill="#25221c">VOICE</text>
            </g>
          </g>

          <g>
            <circle cx="344" cy="344" r="9" fill="#a7462a" stroke="#f7f1e2" strokeWidth="2.5" />
            <circle cx="344" cy="344" r="3" fill="#f7f1e2" />
            <path d="M344 335v-9" stroke="#25221c" strokeWidth="1" />
            <g transform="translate(312 304)">
              <rect width="64" height="18" fill="#fbf6e9" stroke="#25221c" strokeWidth="1" />
              <text className="map-mono" x="6" y="12" fontSize="6.5" fill="#25221c">RENDER</text>
            </g>
          </g>

          <g>
            <circle cx="448" cy="246" r="9" fill="#2d534a" stroke="#f7f1e2" strokeWidth="2.5" />
            <circle cx="448" cy="246" r="3" fill="#f7f1e2" />
            <path d="M448 237v-9" stroke="#25221c" strokeWidth="1" />
            <g transform="translate(376 214)">
              <rect width="66" height="18" fill="#fbf6e9" stroke="#25221c" strokeWidth="1" />
              <text className="map-mono" x="6" y="12" fontSize="6.5" fill="#25221c">UPLOAD</text>
            </g>
          </g>

          {/* hand annotation */}
          <text className="map-hand" x="292" y="392" fontSize="9" fill="#a7462a" transform="rotate(-14 292 392)">
            one line in
          </text>

          {/* stamp */}
          <g transform="rotate(-8 446 422)">
            <rect x="386" y="396" width="120" height="52" fill="none" stroke="#a7462a" strokeWidth="2" />
            <rect x="390" y="400" width="112" height="44" fill="none" stroke="#a7462a" strokeWidth="0.9" />
            <text className="map-mono" x="446" y="419" fontSize="11" fill="#a7462a" textAnchor="middle" letterSpacing="1.6">
              APPROVED
            </text>
            <text className="map-mono" x="446" y="433" fontSize="6" fill="#a7462a" textAnchor="middle" letterSpacing="1.2">
              FOR UPLOAD
            </text>
          </g>

          {/* legend */}
          <g>
            <rect x="330" y="520" width="204" height="64" fill="#f7f1e2" fillOpacity="0.86" stroke="#c8b99d" />
            <line x1="342" y1="537" x2="380" y2="537" stroke="#a7462a" strokeWidth="2" strokeDasharray="5 4" />
            <text className="map-mono" x="388" y="540" fontSize="6" fill="#4f4a3f" letterSpacing="1">
              AUTOMATED ROUTE
            </text>
            <circle cx="346" cy="558" r="5" fill="#a7462a" stroke="#f7f1e2" strokeWidth="1.5" />
            <text className="map-mono" x="388" y="561" fontSize="6" fill="#4f4a3f" letterSpacing="1">
              YOUR APPROVAL
            </text>
            <text className="map-mono" x="342" y="576" fontSize="5.6" fill="#7b7260" letterSpacing="0.8">
              NO EDITING · NO WEBCAM
            </text>
          </g>

          {/* scale */}
          <g>
            <rect x="40" y="574" width="20" height="5" fill="#25221c" />
            <rect x="60" y="574" width="20" height="5" fill="none" stroke="#25221c" strokeWidth="1" />
            <rect x="80" y="574" width="20" height="5" fill="#25221c" />
            <text className="map-mono" x="40" y="590" fontSize="5.5" fill="#4f4a3f">0</text>
            <text className="map-mono" x="96" y="590" fontSize="5.5" fill="#4f4a3f" letterSpacing="0.6">
              EPISODES
            </text>
          </g>

          {/* compass */}
          <g transform="translate(470 82)">
            <circle r="27" fill="#f7f1e2" fillOpacity="0.7" stroke="#25221c" strokeWidth="1.1" />
            <circle r="21" fill="none" stroke="#25221c" strokeWidth="0.7" opacity="0.5" />
            <path d="M0 -24L5 -4 0 0-5-4Z" fill="#25221c" />
            <path d="M0 24L4 5 0 0-4 5Z" fill="#25221c" opacity="0.55" />
            <path d="M-24 0L-4-4 0 0-4 4Z" fill="#25221c" opacity="0.55" />
            <path d="M24 0L4-3 0 0 4 3Z" fill="#25221c" opacity="0.55" />
            <circle r="2.2" fill="#a7462a" />
            <text className="map-mono" x="0" y="-31" fontSize="6" fill="#4f4a3f" textAnchor="middle">N</text>
          </g>
        </g>

        {/* title block */}
        <g>
          <text className="map-mono" x="40" y="56" fontSize="13" fontWeight="600" fill="#25221c" letterSpacing="2.2">
            THE CHANNEL ATLAS
          </text>
          <text className="map-mono" x="40" y="72" fontSize="6" fill="#7b7260" letterSpacing="1.6">
            SHEET 01 / AUTO ROUTE / EST. 2026
          </text>
          <line x1="40" y1="82" x2="262" y2="82" stroke="#25221c" strokeWidth="1" />
          <line x1="40" y1="85" x2="188" y2="85" stroke="#c8b99d" strokeWidth="1" />
        </g>

        {/* edge ticks + coordinate note */}
        <g stroke="#a99b81" strokeWidth="0.8">
          {[70, 130, 190, 250, 310, 370, 430, 490, 550].map((y) => (
            <line key={`l-${y}`} x1="26" y1={y} x2="32" y2={y} />
          ))}
          {[70, 130, 190, 250, 310, 370, 430, 490, 550].map((y) => (
            <line key={`r-${y}`} x1="528" y1={y} x2="534" y2={y} />
          ))}
          {[70, 130, 190, 250, 310, 370, 430, 490].map((x) => (
            <line key={`t-${x}`} x1={x} y1="26" x2={x} y2="32" />
          ))}
        </g>
        <text
          className="map-mono"
          x="20"
          y="360"
          fontSize="5.6"
          fill="#7b7260"
          transform="rotate(-90 20 360)"
          letterSpacing="1.2"
        >
          18°31′N · 73°51′E
        </text>

        {/* tape */}
        <rect x="222" y="1" width="116" height="20" fill="#dfd1b2" fillOpacity="0.88" transform="rotate(-2 280 11)" />
        <rect x="222" y="1" width="116" height="20" fill="none" stroke="#c8b99d" strokeWidth="0.7" strokeDasharray="4 4" transform="rotate(-2 280 11)" />

        {/* folded corner */}
        <path d="M550 610v-24l-24 24Z" fill="#e1d6be" stroke="#c8b99d" strokeWidth="1" />
      </svg>
    </div>
  );
}
