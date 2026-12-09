/**
 * Thematic Scene Definitions & Left/Right Landscape Side-Wing SVG Artwork
 * Themes: tavern (經典酒館), galaxy (宇宙銀河), cyberpunk (賽博龐克), colosseum (羅馬競技場)
 */
window.BadmintonScenes = (() => {
  const SCENES = [
    { id: 'tavern', name: '經典酒館', icon: '🍺' },
    { id: 'galaxy', name: '宇宙銀河', icon: '🌌' },
    { id: 'cyberpunk', name: '賽博龐克', icon: '⚡' },
    { id: 'colosseum', name: '羅馬競技場', icon: '🏛️' },
  ];

  const ART = {
    tavern: {
      left: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <radialGradient id="tavGlowL" cx="50%" cy="28%" r="48%">
              <stop offset="0%" stop-color="#ffcf6b" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#ff9922" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="64" cy="112" r="56" fill="url(#tavGlowL)" class="anim-flicker"/>
          <!-- Hanging iron chain & tavern lantern -->
          <line x1="64" y1="0" x2="64" y2="72" stroke="#8f6428" stroke-width="3" stroke-dasharray="6 4"/>
          <path d="M44 76 L84 76 L78 134 L50 134 Z" fill="rgba(255,196,77,0.18)" stroke="#d49e43" stroke-width="2.5"/>
          <rect x="40" y="70" width="48" height="8" rx="3" fill="#5e3a1f" stroke="#d49e43" stroke-width="1.5"/>
          <rect x="46" y="134" width="36" height="8" rx="3" fill="#5e3a1f" stroke="#d49e43" stroke-width="1.5"/>
          <ellipse cx="64" cy="108" rx="9" ry="15" fill="#ffe082" class="anim-flicker"/>
          <!-- Heraldic wooden shield with crossed rackets -->
          <g transform="translate(64 252)">
            <path d="M0 -52 L42 -36 L36 18 C32 42 16 56 0 64 C-16 56 -32 42 -36 18 L-42 -36 Z"
              fill="rgba(68,38,19,0.75)" stroke="#c9963b" stroke-width="2.5"/>
            <g transform="rotate(-32)" stroke="#f5d37d" stroke-width="2" fill="none">
              <ellipse cx="0" cy="-16" rx="10" ry="14"/>
              <line x1="0" y1="-2" x2="0" y2="28" stroke-width="3"/>
            </g>
            <g transform="rotate(32)" stroke="#f5d37d" stroke-width="2" fill="none">
              <ellipse cx="0" cy="-16" rx="10" ry="14"/>
              <line x1="0" y1="-2" x2="0" y2="28" stroke-width="3"/>
            </g>
          </g>
          <!-- Warm ember motes -->
          <circle cx="30" cy="190" r="2.5" fill="#ffd97d" class="anim-float-slow"/>
          <circle cx="96" cy="340" r="2" fill="#ffb84d" class="anim-float-med"/>
          <circle cx="48" cy="368" r="3" fill="#ffe49e" class="anim-float-slow"/>
        </svg>
      `,
      right: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <radialGradient id="tavGlowR" cx="50%" cy="28%" r="48%">
              <stop offset="0%" stop-color="#ffcf6b" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#ff9922" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="76" cy="112" r="56" fill="url(#tavGlowR)" class="anim-flicker"/>
          <line x1="76" y1="0" x2="76" y2="72" stroke="#8f6428" stroke-width="3" stroke-dasharray="6 4"/>
          <path d="M56 76 L96 76 L90 134 L62 134 Z" fill="rgba(255,196,77,0.18)" stroke="#d49e43" stroke-width="2.5"/>
          <rect x="52" y="70" width="48" height="8" rx="3" fill="#5e3a1f" stroke="#d49e43" stroke-width="1.5"/>
          <rect x="58" y="134" width="36" height="8" rx="3" fill="#5e3a1f" stroke="#d49e43" stroke-width="1.5"/>
          <ellipse cx="76" cy="108" rx="9" ry="15" fill="#ffe082" class="anim-flicker"/>
          <!-- Tavern Banner Scroll -->
          <g transform="translate(76 256)">
            <rect x="-32" y="-50" width="64" height="88" rx="6" fill="rgba(68,38,19,0.72)" stroke="#c9963b" stroke-width="2.2"/>
            <path d="M-32 38 L0 58 L32 38" fill="rgba(68,38,19,0.72)" stroke="#c9963b" stroke-width="2.2"/>
            <circle cx="0" cy="-12" r="18" fill="rgba(247,215,130,0.16)" stroke="#f7d782" stroke-width="1.8"/>
            <text x="0" y="-5" text-anchor="middle" fill="#f7d782" font-size="16" font-weight="900">羽</text>
            <line x1="-18" y1="18" x2="18" y2="18" stroke="#c9963b" stroke-width="1.5" opacity="0.7"/>
            <line x1="-12" y1="26" x2="12" y2="26" stroke="#c9963b" stroke-width="1.5" opacity="0.5"/>
          </g>
          <circle cx="105" cy="182" r="2.5" fill="#ffd97d" class="anim-float-med"/>
          <circle cx="42" cy="348" r="2.2" fill="#ffb84d" class="anim-float-slow"/>
        </svg>
      `,
    },

    galaxy: {
      left: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <radialGradient id="nebulaL" cx="45%" cy="35%" r="55%">
              <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.48"/>
              <stop offset="60%" stop-color="#06b6d4" stop-opacity="0.16"/>
              <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="planetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#7dd3fc"/>
              <stop offset="55%" stop-color="#6366f1"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </linearGradient>
          </defs>
          <ellipse cx="64" cy="145" rx="68" ry="96" fill="url(#nebulaL)"/>
          <!-- Ringed Planet -->
          <g transform="translate(64 128)" class="anim-float-slow">
            <ellipse cx="0" cy="0" rx="52" ry="14" transform="rotate(-22)" fill="none" stroke="#67e8f9" stroke-width="2.5" opacity="0.7"/>
            <circle cx="0" cy="0" r="28" fill="url(#planetGrad)" stroke="#a5f3fc" stroke-width="1.4"/>
            <path d="M-24 -6 Q0 8 25 -8" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
            <path d="M-47 14 A52 14 -22 0 0 47 -14" fill="none" stroke="#c084fc" stroke-width="3" opacity="0.85"/>
          </g>
          <!-- Constellation lines -->
          <g stroke="#67e8f9" stroke-width="1.2" opacity="0.5">
            <line x1="26" y1="255" x2="66" y2="286"/>
            <line x1="66" y1="286" x2="102" y2="262"/>
            <line x1="66" y1="286" x2="54" y2="342"/>
            <line x1="54" y1="342" x2="96" y2="365"/>
          </g>
          <circle cx="26" cy="255" r="3" fill="#e0f2fe" class="anim-twinkle"/>
          <circle cx="66" cy="286" r="4" fill="#67e8f9" class="anim-twinkle"/>
          <circle cx="102" cy="262" r="2.8" fill="#e879f9" class="anim-twinkle"/>
          <circle cx="54" cy="342" r="3.2" fill="#a5f3fc" class="anim-twinkle"/>
          <circle cx="96" cy="365" r="2.5" fill="#fff"/>
          <!-- Twinkling stars & shooting star -->
          <path d="M22 48 L25 56 L33 59 L25 62 L22 70 L19 62 L11 59 L19 56 Z" fill="#e0f2fe" class="anim-twinkle"/>
          <line x1="94" y1="36" x2="124" y2="54" stroke="#a5f3fc" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
          <circle cx="94" cy="36" r="2.5" fill="#fff"/>
        </svg>
      `,
      right: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <radialGradient id="nebulaR" cx="55%" cy="62%" r="55%">
              <stop offset="0%" stop-color="#ec4899" stop-opacity="0.34"/>
              <stop offset="55%" stop-color="#6366f1" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="76" cy="260" rx="64" ry="105" fill="url(#nebulaR)"/>
          <!-- Crescent Moon & Star Orbit -->
          <g transform="translate(78 106)" class="anim-float-med">
            <circle cx="0" cy="0" r="36" fill="none" stroke="rgba(167,139,250,0.4)" stroke-width="1.2" stroke-dasharray="4 5"/>
            <path d="M12 -24 A26 26 0 1 0 12 24 A20 20 0 1 1 12 -24 Z" fill="#fde68a" opacity="0.9"/>
            <circle cx="-32" cy="-16" r="3" fill="#67e8f9" class="anim-twinkle"/>
          </g>
          <!-- Spiral Galaxy Emblem -->
          <g transform="translate(74 268)" class="anim-spin-slow">
            <ellipse cx="0" cy="0" rx="44" ry="16" transform="rotate(30)" fill="none" stroke="#c084fc" stroke-width="2" opacity="0.65"/>
            <ellipse cx="0" cy="0" rx="34" ry="12" transform="rotate(-35)" fill="none" stroke="#38bdf8" stroke-width="1.8" opacity="0.65"/>
            <circle cx="0" cy="0" r="7" fill="#fff" opacity="0.9"/>
          </g>
          <!-- Starfield -->
          <path d="M108 188 L110 194 L116 196 L110 198 L108 204 L106 198 L100 196 L106 194 Z" fill="#f0abfc" class="anim-twinkle"/>
          <circle cx="38" cy="192" r="2.2" fill="#fff" class="anim-twinkle"/>
          <circle cx="98" cy="356" r="3" fill="#67e8f9" class="anim-twinkle"/>
          <circle cx="46" cy="378" r="2" fill="#e9d5ff"/>
        </svg>
      `,
    },

    cyberpunk: {
      left: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <!-- Vertical Neon Cyber Sign -->
          <rect x="26" y="34" width="44" height="172" rx="6" fill="rgba(10,12,28,0.82)" stroke="#00f5ff" stroke-width="2"/>
          <rect x="31" y="39" width="34" height="162" rx="4" fill="none" stroke="#ff2a9d" stroke-width="1" stroke-dasharray="6 4" opacity="0.7"/>
          <text x="48" y="72" text-anchor="middle" fill="#00f5ff" font-size="20" font-weight="900" class="anim-flicker">極</text>
          <text x="48" y="106" text-anchor="middle" fill="#00f5ff" font-size="20" font-weight="900">速</text>
          <text x="48" y="140" text-anchor="middle" fill="#ff2a9d" font-size="20" font-weight="900">羽</text>
          <text x="48" y="174" text-anchor="middle" fill="#ff2a9d" font-size="20" font-weight="900" class="anim-flicker">戰</text>
          <!-- Circuit Board Traces -->
          <g stroke="#00f5ff" stroke-width="2" fill="none" opacity="0.75">
            <polyline points="70,84 102,84 114,96 114,154"/>
            <polyline points="48,206 48,248 86,274 86,344"/>
            <polyline points="20,282 54,282 68,296 68,372"/>
          </g>
          <circle cx="114" cy="154" r="4" fill="#00f5ff" class="anim-twinkle"/>
          <circle cx="86" cy="344" r="4.5" fill="#ff2a9d" class="anim-twinkle"/>
          <circle cx="68" cy="372" r="3.5" fill="#fcee0a"/>
          <!-- Cyber Chevrons -->
          <g stroke="#ff2a9d" stroke-width="2.5" fill="none" opacity="0.8" transform="translate(26 320)">
            <polyline points="0,0 12,10 0,20"/>
            <polyline points="10,0 22,10 10,20"/>
          </g>
        </svg>
      `,
      right: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <!-- Hexagonal Cyber Radar HUD -->
          <g transform="translate(76 116)">
            <polygon points="0,-46 40,-23 40,23 0,46 -40,23 -40,-23" fill="rgba(16,10,34,0.75)" stroke="#ff2a9d" stroke-width="2"/>
            <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#00f5ff" stroke-width="1.5" stroke-dasharray="5 3"/>
            <circle cx="0" cy="0" r="10" fill="rgba(0,245,255,0.22)" stroke="#00f5ff" stroke-width="2" class="anim-twinkle"/>
            <line x1="-46" y1="0" x2="-22" y2="0" stroke="#fcee0a" stroke-width="2"/>
            <line x1="22" y1="0" x2="46" y2="0" stroke="#fcee0a" stroke-width="2"/>
          </g>
          <!-- Neon Equalizer Bars -->
          <g transform="translate(36 226)">
            <rect x="0" y="34" width="10" height="46" rx="2" fill="#00f5ff" opacity="0.8" class="anim-bar-1"/>
            <rect x="16" y="14" width="10" height="66" rx="2" fill="#ff2a9d" opacity="0.85" class="anim-bar-2"/>
            <rect x="32" y="26" width="10" height="54" rx="2" fill="#fcee0a" opacity="0.8" class="anim-bar-1"/>
            <rect x="48" y="6" width="10" height="74" rx="2" fill="#00f5ff" opacity="0.9" class="anim-bar-2"/>
            <rect x="64" y="22" width="10" height="58" rx="2" fill="#ff2a9d" opacity="0.8" class="anim-bar-1"/>
          </g>
          <!-- Cyber Data Tag & Traces -->
          <rect x="34" y="330" width="80" height="24" rx="4" fill="rgba(0,245,255,0.12)" stroke="#00f5ff" stroke-width="1.5"/>
          <text x="74" y="346" text-anchor="middle" fill="#00f5ff" font-size="10" font-weight="900" letter-spacing="1.5">NEON 2077</text>
          <polyline points="74,162 74,196 98,214" fill="none" stroke="#ff2a9d" stroke-width="1.8" opacity="0.7"/>
        </svg>
      `,
    },

    colosseum: {
      left: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <linearGradient id="marbleColL" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#c4ad86"/>
              <stop offset="40%" stop-color="#f3e5c8"/>
              <stop offset="100%" stop-color="#9e835a"/>
            </linearGradient>
            <radialGradient id="fireGlowL" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffae34" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#ff4d00" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <!-- Blazing Bronze Brazier -->
          <circle cx="64" cy="64" r="46" fill="url(#fireGlowL)" class="anim-flicker"/>
          <path d="M64 26 C76 44 82 58 76 72 C72 80 56 80 52 72 C46 58 52 44 64 26 Z" fill="#ff9f1c" class="anim-flicker"/>
          <path d="M64 42 C71 54 72 64 64 72 C56 64 57 54 64 42 Z" fill="#fff1a8"/>
          <path d="M38 74 L90 74 L78 92 L50 92 Z" fill="#7c4f21" stroke="#e2b354" stroke-width="2"/>
          <!-- Fluted Roman Marble Column -->
          <rect x="34" y="92" width="60" height="16" rx="3" fill="url(#marbleColL)" stroke="#8a6c40" stroke-width="1.5"/>
          <rect x="42" y="108" width="44" height="256" fill="url(#marbleColL)" stroke="#8a6c40" stroke-width="1.5"/>
          <line x1="53" y1="112" x2="53" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <line x1="64" y1="112" x2="64" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <line x1="75" y1="112" x2="75" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <rect x="34" y="364" width="60" height="18" rx="3" fill="url(#marbleColL)" stroke="#8a6c40" stroke-width="1.5"/>
          <!-- Imperial Crimson Banner Drape -->
          <path d="M44 136 L84 136 L84 224 L64 242 L44 224 Z" fill="#8f1d1d" stroke="#f0c35a" stroke-width="2"/>
          <text x="64" y="182" text-anchor="middle" fill="#ffe18c" font-size="13" font-weight="900" letter-spacing="1">SPQR</text>
          <text x="64" y="204" text-anchor="middle" fill="#ffd166" font-size="14">🏛️</text>
        </svg>
      `,
      right: `
        <svg viewBox="0 0 140 420" class="wing-svg" aria-hidden="true">
          <defs>
            <linearGradient id="marbleColR" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#9e835a"/>
              <stop offset="60%" stop-color="#f3e5c8"/>
              <stop offset="100%" stop-color="#c4ad86"/>
            </linearGradient>
            <radialGradient id="fireGlowR" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffae34" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#ff4d00" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <!-- Blazing Bronze Brazier -->
          <circle cx="76" cy="64" r="46" fill="url(#fireGlowR)" class="anim-flicker"/>
          <path d="M76 26 C88 44 94 58 88 72 C84 80 68 80 64 72 C58 58 64 44 76 26 Z" fill="#ff9f1c" class="anim-flicker"/>
          <path d="M76 42 C83 54 84 64 76 72 C68 64 69 54 76 42 Z" fill="#fff1a8"/>
          <path d="M50 74 L102 74 L90 92 L62 92 Z" fill="#7c4f21" stroke="#e2b354" stroke-width="2"/>
          <!-- Fluted Roman Marble Column -->
          <rect x="46" y="92" width="60" height="16" rx="3" fill="url(#marbleColR)" stroke="#8a6c40" stroke-width="1.5"/>
          <rect x="54" y="108" width="44" height="256" fill="url(#marbleColR)" stroke="#8a6c40" stroke-width="1.5"/>
          <line x1="65" y1="112" x2="65" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <line x1="76" y1="112" x2="76" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <line x1="87" y1="112" x2="87" y2="360" stroke="rgba(105,78,42,0.45)" stroke-width="2"/>
          <rect x="46" y="364" width="60" height="18" rx="3" fill="url(#marbleColR)" stroke="#8a6c40" stroke-width="1.5"/>
          <!-- Golden Laurel Wreath Emblem -->
          <g transform="translate(76 190)">
            <circle cx="0" cy="0" r="30" fill="rgba(143,29,29,0.88)" stroke="#f5cb62" stroke-width="2.5"/>
            <path d="M-16 14 C-22 2 -20 -14 -8 -20" fill="none" stroke="#ffe184" stroke-width="3" stroke-linecap="round"/>
            <path d="M16 14 C22 2 20 -14 8 -20" fill="none" stroke="#ffe184" stroke-width="3" stroke-linecap="round"/>
            <text x="0" y="7" text-anchor="middle" fill="#ffe699" font-size="18" font-weight="900">⚔</text>
          </g>
        </svg>
      `,
    },
  };

  function getSceneArt(sceneId) {
    return ART[sceneId] || ART.tavern;
  }

  return {
    SCENES,
    getSceneArt,
  };
})();
