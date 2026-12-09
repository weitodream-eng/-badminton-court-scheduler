/**
 * Individual 3D Clay-Style Props & Organic Random Scatter Engine
 * Scatters standalone 3D-shaded props naturally across left & right blank areas
 * with live animations: 燈光亮滅變化、旗幟飄揚、流星滑過、火光搖曳、霓虹閃爍
 */
window.BadmintonScenes = (() => {
  const SCENES = [
    { id: 'tavern', name: '經典酒館', icon: '🍺' },
    { id: 'galaxy', name: '宇宙銀河', icon: '🌌' },
    { id: 'cyberpunk', name: '賽博龐克', icon: '⚡' },
    { id: 'colosseum', name: '羅馬競技場', icon: '🏛️' },
  ];

  let uidSeq = 1;
  const uid = (prefix) => `${prefix}_${uidSeq++}`;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // =========================================================================
  // INDIVIDUAL 3D CLAY PROPS (Soft matte-gloss 3D gradients + specular + AO)
  // =========================================================================

  function propTavernLantern() {
    const gBrass = uid('br');
    const gGlass = uid('gl');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow warm" style="top:56%;left:50%;"></div>
        <svg viewBox="0 0 90 104" class="prop-svg">
          <defs>
            <linearGradient id="${gBrass}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffe08c"/>
              <stop offset="50%" stop-color="#b97f2d"/>
              <stop offset="100%" stop-color="#583412"/>
            </linearGradient>
            <radialGradient id="${gGlass}" cx="45%" cy="45%" r="55%">
              <stop offset="0%" stop-color="#fffce0"/>
              <stop offset="55%" stop-color="#ffcf5c"/>
              <stop offset="100%" stop-color="#d46b14"/>
            </radialGradient>
          </defs>
          <!-- Hook -->
          <path d="M45 6 C53 6 53 16 45 18 L45 25" fill="none" stroke="#857468" stroke-width="5" stroke-linecap="round"/>
          <!-- Cap -->
          <ellipse cx="45" cy="30" rx="18" ry="8" fill="url(#${gBrass})"/>
          <path d="M22 36 Q45 22 68 36 L64 42 L26 42 Z" fill="url(#${gBrass})" stroke="#4c2c10" stroke-width="1.5"/>
          <!-- Glowing Lamp Body -->
          <rect x="27" y="42" width="36" height="38" rx="10" fill="url(#${gGlass})" class="anim-lamp-core"/>
          <!-- Clay Frame Bars -->
          <rect x="25" y="40" width="40" height="42" rx="10" fill="none" stroke="#5c3818" stroke-width="4.5"/>
          <line x1="45" y1="41" x2="45" y2="81" stroke="#5c3818" stroke-width="3"/>
          <!-- Specular Highlight -->
          <ellipse cx="36" cy="54" rx="4" ry="9" fill="rgba(255,255,255,0.52)"/>
          <!-- Base -->
          <rect x="28" y="81" width="34" height="10" rx="5" fill="url(#${gBrass})" stroke="#4c2c10" stroke-width="1.4"/>
        </svg>
      </div>
    `;
  }

  function propClayFlag(variant, side) {
    const isRoman = variant === 'roman';
    const gFlag = uid('fl');
    const gPole = uid('pl');
    const c1 = isRoman ? '#e03e3e' : '#9c5227';
    const c2 = isRoman ? '#7a1212' : '#4a210d';
    const trim = isRoman ? '#ffe082' : '#f3c765';
    const icon = isRoman ? '⚔' : '🏸';
    const flip = side === 'right' ? 'transform="scale(-1,1) translate(-100,0)"' : '';
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 100 76" class="prop-svg">
          <defs>
            <linearGradient id="${gFlag}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </linearGradient>
            <linearGradient id="${gPole}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ffe7a3"/>
              <stop offset="55%" stop-color="#c48b31"/>
              <stop offset="100%" stop-color="#6b4211"/>
            </linearGradient>
          </defs>
          <g ${flip}>
            <rect x="10" y="8" width="8" height="62" rx="4" fill="url(#${gPole})"/>
            <circle cx="14" cy="9" r="6" fill="url(#${gPole})"/>
            <circle cx="12.5" cy="7.5" r="2" fill="rgba(255,255,255,0.65)"/>
            <g class="fx-flag-cloth">
              <path d="M18 16 Q42 9 64 18 T92 15 L80 34 L92 52 Q66 57 42 49 T18 53 Z"
                fill="url(#${gFlag})" stroke="${trim}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M23 22 Q45 16 66 23" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="3" stroke-linecap="round"/>
              <text x="49" y="40" text-anchor="middle" fill="#fff5cc" font-size="18">${icon}</text>
            </g>
          </g>
        </svg>
      </div>
    `;
  }

  function propClayMushroom() {
    const gCap = uid('mc');
    const gStem = uid('ms');
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 84 80" class="prop-svg">
          <defs>
            <radialGradient id="${gCap}" cx="36%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#ff8a5b"/>
              <stop offset="55%" stop-color="#d94e24"/>
              <stop offset="100%" stop-color="#7c210b"/>
            </radialGradient>
            <radialGradient id="${gStem}" cx="35%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#fff4db"/>
              <stop offset="65%" stop-color="#dfbf90"/>
              <stop offset="100%" stop-color="#9e7b4f"/>
            </radialGradient>
          </defs>
          <ellipse cx="42" cy="70" rx="22" ry="6" fill="rgba(0,0,0,0.32)"/>
          <path d="M28 44 L56 44 C59 56 58 68 42 68 C26 68 25 56 28 44 Z" fill="url(#${gStem})"/>
          <circle cx="37" cy="56" r="2.2" fill="#2d1a0f"/>
          <circle cx="47" cy="56" r="2.2" fill="#2d1a0f"/>
          <path d="M12 44 C12 20 26 10 42 10 C58 10 72 20 72 44 C72 51 58 52 42 52 C26 52 12 51 12 44 Z" fill="url(#${gCap})"/>
          <!-- Puffy Clay Spots -->
          <ellipse cx="30" cy="27" rx="7" ry="6" fill="#fff5e4" opacity="0.95"/>
          <ellipse cx="53" cy="24" rx="5.5" ry="4.8" fill="#fff5e4" opacity="0.92"/>
          <ellipse cx="58" cy="38" rx="6" ry="4.5" fill="#fff5e4" opacity="0.88"/>
          <ellipse cx="22" cy="39" rx="4.5" ry="3.6" fill="#fff5e4" opacity="0.85"/>
          <!-- Specular Clay Sheen -->
          <ellipse cx="35" cy="18" rx="9" ry="3.5" fill="rgba(255,255,255,0.32)"/>
        </svg>
      </div>
    `;
  }

  function propClayShuttlecock(palette = 'warm') {
    const gCork = uid('ck');
    const gFeather = uid('ft');
    const f1 = palette === 'cyber' ? '#a5f3fc' : palette === 'cosmic' ? '#e9d5ff' : '#ffffff';
    const f2 = palette === 'cyber' ? '#f472b6' : palette === 'cosmic' ? '#7dd3fc' : '#d8cab4';
    const c1 = palette === 'cyber' ? '#67e8f9' : '#ffe8c2';
    const c2 = palette === 'cyber' ? '#1d4ed8' : '#b87b44';
    return `
      <div class="prop-inner">
        ${palette === 'cyber' ? '<div class="fx-lamp-glow neon-cyan" style="top:50%;left:50%;width:72px;height:72px;margin:-36px 0 0 -36px;"></div>' : ''}
        <svg viewBox="0 0 88 88" class="prop-svg">
          <defs>
            <radialGradient id="${gCork}" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </radialGradient>
            <linearGradient id="${gFeather}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${f1}"/>
              <stop offset="100%" stop-color="${f2}"/>
            </linearGradient>
          </defs>
          <g transform="translate(44 44) rotate(-28)">
            <!-- Rounded Clay Feathers -->
            <path d="M-19 -28 C-14 -34 -6 -34 -4 -24 L-2 8 L-12 8 Z" fill="url(#${gFeather})" stroke="rgba(40,25,15,0.22)" stroke-width="1.2"/>
            <path d="M-8 -31 C-2 -36 2 -36 8 -31 L6 8 L-6 8 Z" fill="url(#${gFeather})" stroke="rgba(40,25,15,0.22)" stroke-width="1.2"/>
            <path d="M4 -24 C6 -34 14 -34 19 -28 L12 8 L2 8 Z" fill="url(#${gFeather})" stroke="rgba(40,25,15,0.22)" stroke-width="1.2"/>
            <!-- Ribbon Band -->
            <rect x="-12" y="2" width="24" height="6" rx="3" fill="${palette === 'cyber' ? '#ff2a9d' : '#c98434'}"/>
            <!-- Puffy Cork Base -->
            <path d="M-12 8 C-13 24 13 24 12 8 Z" fill="url(#${gCork})"/>
            <ellipse cx="-4" cy="14" rx="3.5" ry="2.2" fill="rgba(255,255,255,0.55)"/>
          </g>
        </svg>
      </div>
    `;
  }

  function propClayBarrel() {
    const gWood = uid('wd');
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 84 90" class="prop-svg">
          <defs>
            <linearGradient id="${gWood}" x1="0%" y1="0%" x2="100%" y2="10%">
              <stop offset="0%" stop-color="#d49354"/>
              <stop offset="45%" stop-color="#9e5d28"/>
              <stop offset="100%" stop-color="#4e290d"/>
            </linearGradient>
          </defs>
          <path d="M22 14 Q42 8 62 14 C72 34 72 56 62 76 Q42 82 22 76 C12 56 12 34 22 14 Z" fill="url(#${gWood})" stroke="#3b1d08" stroke-width="2"/>
          <ellipse cx="42" cy="14" rx="20" ry="6" fill="#e5ad70" stroke="#4e290d" stroke-width="1.5"/>
          <path d="M16 30 Q42 36 68 30" fill="none" stroke="#5b5f69" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M16 60 Q42 66 68 60" fill="none" stroke="#5b5f69" stroke-width="6.5" stroke-linecap="round"/>
          <circle cx="30" cy="32" r="2.2" fill="#d0d7e2"/>
          <circle cx="54" cy="32" r="2.2" fill="#d0d7e2"/>
          <circle cx="30" cy="62" r="2.2" fill="#d0d7e2"/>
          <circle cx="54" cy="62" r="2.2" fill="#d0d7e2"/>
          <path d="M28 20 Q23 45 28 70" fill="none" stroke="rgba(255,230,190,0.28)" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </div>
    `;
  }

  function propClayShield() {
    const gSh = uid('sh');
    const gGem = uid('gm');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow amber-gem" style="top:46%;left:50%;"></div>
        <svg viewBox="0 0 84 92" class="prop-svg">
          <defs>
            <linearGradient id="${gSh}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#c98948"/>
              <stop offset="55%" stop-color="#7c471e"/>
              <stop offset="100%" stop-color="#3c1f0a"/>
            </linearGradient>
            <radialGradient id="${gGem}" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stop-color="#fff8c4"/>
              <stop offset="55%" stop-color="#ffb638"/>
              <stop offset="100%" stop-color="#b84b00"/>
            </radialGradient>
          </defs>
          <path d="M42 8 L72 20 L66 56 C62 72 52 80 42 86 C32 80 22 72 18 56 L12 20 Z"
            fill="url(#${gSh})" stroke="#f2c96b" stroke-width="4.5" stroke-linejoin="round"/>
          <circle cx="42" cy="44" r="14" fill="url(#${gGem})" stroke="#ffe9a6" stroke-width="2.5" class="anim-lamp-core"/>
          <ellipse cx="38" cy="39" rx="4" ry="2.5" fill="rgba(255,255,255,0.68)"/>
        </svg>
      </div>
    `;
  }

  // --- GALAXY 3D CLAY PROPS ---
  function propClaySaturn() {
    const gPl = uid('pl');
    const gRg = uid('rg');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow cosmic" style="top:50%;left:50%;width:96px;height:96px;margin:-48px 0 0 -48px;"></div>
        <svg viewBox="0 0 112 88" class="prop-svg">
          <defs>
            <radialGradient id="${gPl}" cx="34%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#c4f1ff"/>
              <stop offset="48%" stop-color="#7dd3fc"/>
              <stop offset="100%" stop-color="#4338ca"/>
            </radialGradient>
            <linearGradient id="${gRg}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#e9d5ff"/>
              <stop offset="50%" stop-color="#c084fc"/>
              <stop offset="100%" stop-color="#67e8f9"/>
            </linearGradient>
          </defs>
          <ellipse cx="56" cy="44" rx="48" ry="15" transform="rotate(-18 56 44)" fill="none" stroke="url(#${gRg})" stroke-width="8" opacity="0.55"/>
          <circle cx="56" cy="44" r="26" fill="url(#${gPl})"/>
          <path d="M33 38 Q56 49 80 35" fill="none" stroke="rgba(221,214,254,0.65)" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="47" cy="31" rx="7" ry="4" fill="rgba(255,255,255,0.45)"/>
          <path d="M12 58 A48 15 -18 0 0 100 30" fill="none" stroke="url(#${gRg})" stroke-width="8.5" stroke-linecap="round"/>
        </svg>
      </div>
    `;
  }

  function propClayMoon() {
    const gMn = uid('mn');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow moon" style="top:50%;left:50%;"></div>
        <svg viewBox="0 0 84 84" class="prop-svg">
          <defs>
            <radialGradient id="${gMn}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#fffbe0"/>
              <stop offset="55%" stop-color="#fde047"/>
              <stop offset="100%" stop-color="#d97706"/>
            </radialGradient>
          </defs>
          <path d="M52 14 C28 14 14 30 16 50 C18 68 38 76 56 68 C40 66 34 52 38 38 C41 27 48 19 52 14 Z"
            fill="url(#${gMn})" stroke="#fff6b8" stroke-width="1.5"/>
          <circle cx="30" cy="48" r="4" fill="rgba(217,119,6,0.28)"/>
          <circle cx="38" cy="60" r="2.8" fill="rgba(217,119,6,0.24)"/>
        </svg>
      </div>
    `;
  }

  function propClayStar(color = 'gold') {
    const gSt = uid('st');
    const c1 = color === 'pink' ? '#fdf4ff' : '#fffce0';
    const c2 = color === 'pink' ? '#e879f9' : '#facc15';
    const c3 = color === 'pink' ? '#9333ea' : '#ca8a04';
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 64 64" class="prop-svg anim-twinkle-prop">
          <defs>
            <radialGradient id="${gSt}" cx="36%" cy="30%" r="68%">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="60%" stop-color="${c2}"/>
              <stop offset="100%" stop-color="${c3}"/>
            </radialGradient>
          </defs>
          <path d="M32 7 L39 22 L56 24 L43 35 L47 52 L32 43 L17 52 L21 35 L8 24 L25 22 Z"
            fill="url(#${gSt})" stroke="${c1}" stroke-width="2" stroke-linejoin="round"/>
          <ellipse cx="29" cy="23" rx="4" ry="2.2" fill="rgba(255,255,255,0.65)"/>
        </svg>
      </div>
    `;
  }

  function propClayCrystal(theme = 'galaxy') {
    const gCr = uid('cr');
    const c1 = theme === 'cyber' ? '#a5f3fc' : '#f5d0fe';
    const c2 = theme === 'cyber' ? '#ff2a9d' : '#8b5cf6';
    const c3 = theme === 'cyber' ? '#3b0764' : '#312e81';
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow ${theme === 'cyber' ? 'neon-pink' : 'cosmic'}" style="top:50%;left:50%;width:84px;height:84px;margin:-42px 0 0 -42px;"></div>
        <svg viewBox="0 0 74 90" class="prop-svg">
          <defs>
            <linearGradient id="${gCr}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="50%" stop-color="${c2}"/>
              <stop offset="100%" stop-color="${c3}"/>
            </linearGradient>
          </defs>
          <polygon points="37,8 60,34 52,78 22,78 14,34" fill="url(#${gCr})" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="37,8 46,36 37,78 26,36" fill="rgba(255,255,255,0.22)"/>
        </svg>
      </div>
    `;
  }

  // --- CYBERPUNK 3D CLAY PROPS ---
  function propCyberLamp() {
    const gPost = uid('cp');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow neon-pink" style="top:28%;left:50%;"></div>
        <div class="fx-lamp-glow neon-cyan" style="top:56%;left:50%;width:74px;height:74px;margin:-37px 0 0 -37px;"></div>
        <svg viewBox="0 0 80 108" class="prop-svg">
          <defs>
            <linearGradient id="${gPost}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#6c6b8e"/>
              <stop offset="55%" stop-color="#373652"/>
              <stop offset="100%" stop-color="#191829"/>
            </linearGradient>
          </defs>
          <rect x="33" y="42" width="14" height="56" rx="7" fill="url(#${gPost})"/>
          <ellipse cx="40" cy="96" rx="22" ry="7" fill="url(#${gPost})"/>
          <!-- Lamp Head -->
          <rect x="22" y="14" width="36" height="30" rx="10" fill="#ff55c4" stroke="#464366" stroke-width="4" class="anim-neon-core"/>
          <ellipse cx="34" cy="24" rx="5" ry="7" fill="#a5f3fc" opacity="0.85"/>
          <path d="M18 16 Q40 4 62 16 Z" fill="url(#${gPost})"/>
          <!-- Neon Coiled Rings -->
          <ellipse cx="40" cy="58" rx="18" ry="5" fill="none" stroke="#00f5ff" stroke-width="4" class="anim-neon-core"/>
          <ellipse cx="40" cy="72" rx="16" ry="4.5" fill="none" stroke="#ff2a9d" stroke-width="4" class="anim-neon-core"/>
        </svg>
      </div>
    `;
  }

  function propCyberArcade() {
    const gCab = uid('cb');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow neon-cyan" style="top:42%;left:50%;width:82px;height:82px;margin:-41px 0 0 -41px;"></div>
        <svg viewBox="0 0 84 96" class="prop-svg">
          <defs>
            <linearGradient id="${gCab}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4e587a"/>
              <stop offset="100%" stop-color="#1b2038"/>
            </linearGradient>
          </defs>
          <rect x="16" y="12" width="52" height="76" rx="12" fill="url(#${gCab})" stroke="#00f5ff" stroke-width="3"/>
          <!-- Marquee -->
          <rect x="24" y="18" width="36" height="10" rx="4" fill="#00f5ff" class="anim-neon-core"/>
          <!-- CRT Screen -->
          <rect x="22" y="32" width="40" height="28" rx="6" fill="#120c28" stroke="#ff2a9d" stroke-width="2.5"/>
          <circle cx="42" cy="46" r="7" fill="none" stroke="#00f5ff" stroke-width="2" class="anim-neon-core"/>
          <line x1="28" y1="46" x2="56" y2="46" stroke="#ff2a9d" stroke-width="1.5"/>
          <!-- Controls -->
          <circle cx="31" cy="71" r="4" fill="#ff2a9d"/>
          <circle cx="47" cy="71" r="3" fill="#fcee0a"/>
          <circle cx="56" cy="71" r="3" fill="#00f5ff"/>
        </svg>
      </div>
    `;
  }

  function propCyberDrone() {
    const gDr = uid('dr');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow neon-cyan" style="top:52%;left:50%;width:76px;height:76px;margin:-38px 0 0 -38px;"></div>
        <svg viewBox="0 0 88 76" class="prop-svg">
          <defs>
            <radialGradient id="${gDr}" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#6b729c"/>
              <stop offset="55%" stop-color="#313552"/>
              <stop offset="100%" stop-color="#141628"/>
            </radialGradient>
          </defs>
          <!-- Side Thruster Wings -->
          <rect x="6" y="30" width="16" height="16" rx="6" fill="#ff2a9d" opacity="0.88"/>
          <rect x="66" y="30" width="16" height="16" rx="6" fill="#ff2a9d" opacity="0.88"/>
          <!-- Main Clay Sphere -->
          <circle cx="44" cy="38" r="24" fill="url(#${gDr})" stroke="#7c85b8" stroke-width="2"/>
          <!-- Glowing Eye Lens -->
          <circle cx="44" cy="38" r="11" fill="#0d1b30" stroke="#00f5ff" stroke-width="3"/>
          <circle cx="44" cy="38" r="5.5" fill="#67e8f9" class="anim-neon-core"/>
          <circle cx="41" cy="35" r="2" fill="#fff"/>
        </svg>
      </div>
    `;
  }

  // --- COLOSSEUM 3D CLAY PROPS ---
  function propRomanBrazier() {
    const gBrz = uid('bz');
    const gFlm = uid('fm');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow fire" style="top:34%;left:50%;"></div>
        <svg viewBox="0 0 88 94" class="prop-svg">
          <defs>
            <linearGradient id="${gBrz}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#e3ad62"/>
              <stop offset="55%" stop-color="#8c5320"/>
              <stop offset="100%" stop-color="#3f2109"/>
            </linearGradient>
            <radialGradient id="${gFlm}" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stop-color="#fff9b8"/>
              <stop offset="45%" stop-color="#ffb02e"/>
              <stop offset="100%" stop-color="#e64514"/>
            </radialGradient>
          </defs>
          <!-- Sculpted 3D Clay Flame -->
          <path d="M44 10 C56 26 64 40 58 54 C54 60 34 60 30 54 C24 40 32 26 44 10 Z" fill="url(#${gFlm})" class="anim-flame-wiggle"/>
          <path d="M44 26 C51 36 52 46 44 54 C36 46 37 36 44 26 Z" fill="#fff6b8" class="anim-flame-wiggle"/>
          <!-- Bronze Bowl -->
          <path d="M16 52 Q44 46 72 52 L60 72 Q44 76 28 72 Z" fill="url(#${gBrz})" stroke="#f2c972" stroke-width="2"/>
          <rect x="36" y="72" width="16" height="14" rx="5" fill="url(#${gBrz})"/>
        </svg>
      </div>
    `;
  }

  function propRomanPillar() {
    const gMb = uid('mb');
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 76 96" class="prop-svg">
          <defs>
            <linearGradient id="${gMb}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#d4be98"/>
              <stop offset="38%" stop-color="#fff4de"/>
              <stop offset="100%" stop-color="#9e825a"/>
            </linearGradient>
          </defs>
          <rect x="14" y="10" width="48" height="14" rx="6" fill="url(#${gMb})" stroke="#8c6e46" stroke-width="1.5"/>
          <rect x="21" y="24" width="34" height="52" rx="4" fill="url(#${gMb})" stroke="#8c6e46" stroke-width="1.5"/>
          <line x1="30" y1="28" x2="30" y2="72" stroke="rgba(128,96,54,0.38)" stroke-width="3" stroke-linecap="round"/>
          <line x1="38" y1="28" x2="38" y2="72" stroke="rgba(128,96,54,0.38)" stroke-width="3" stroke-linecap="round"/>
          <line x1="46" y1="28" x2="46" y2="72" stroke="rgba(128,96,54,0.38)" stroke-width="3" stroke-linecap="round"/>
          <rect x="14" y="74" width="48" height="14" rx="6" fill="url(#${gMb})" stroke="#8c6e46" stroke-width="1.5"/>
        </svg>
      </div>
    `;
  }

  function propRomanLaurel() {
    const gGd = uid('gd');
    return `
      <div class="prop-inner">
        <div class="fx-lamp-glow warm" style="top:50%;left:50%;width:80px;height:80px;margin:-40px 0 0 -40px;"></div>
        <svg viewBox="0 0 88 88" class="prop-svg">
          <defs>
            <radialGradient id="${gGd}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#fff2a6"/>
              <stop offset="55%" stop-color="#e5a933"/>
              <stop offset="100%" stop-color="#8f540c"/>
            </radialGradient>
          </defs>
          <circle cx="44" cy="44" r="30" fill="rgba(138,24,24,0.88)" stroke="url(#${gGd})" stroke-width="7"/>
          <path d="M24 58 C17 44 20 26 34 19" fill="none" stroke="#ffe68a" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M64 58 C71 44 68 26 54 19" fill="none" stroke="#ffe68a" stroke-width="4.5" stroke-linecap="round"/>
          <text x="44" y="53" text-anchor="middle" fill="#fff2b3" font-size="24">🏆</text>
        </svg>
      </div>
    `;
  }

  function propRomanArch() {
    const gStn = uid('sn');
    return `
      <div class="prop-inner">
        <svg viewBox="0 0 88 82" class="prop-svg">
          <defs>
            <linearGradient id="${gStn}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f7e6c4"/>
              <stop offset="55%" stop-color="#cba97a"/>
              <stop offset="100%" stop-color="#87663e"/>
            </linearGradient>
          </defs>
          <path d="M12 72 L12 28 C12 16 24 10 44 10 C64 10 76 16 76 28 L76 72 L56 72 L56 46 C56 38 51 33 44 33 C37 33 32 38 32 46 L32 72 Z"
            fill="url(#${gStn})" stroke="#735531" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="22" cy="70" rx="8" ry="5" fill="#5da656"/>
          <ellipse cx="66" cy="70" rx="8" ry="5" fill="#5da656"/>
        </svg>
      </div>
    `;
  }

  // =========================================================================
  // SCATTER ENGINE: Randomizes non-overlapping organic positions per side!
  // =========================================================================
  function buildScatteredWing(sceneId, side, propBuilders, ambientMarkup) {
    // 4 well-spaced vertical bands so random scatter never collides or clumps awkwardly
    const bands = side === 'left'
      ? [
          { yMin: 4, yMax: 16 },
          { yMin: 27, yMax: 41 },
          { yMin: 52, yMax: 65 },
          { yMin: 74, yMax: 84 },
        ]
      : [
          { yMin: 6, yMax: 18 },
          { yMin: 29, yMax: 43 },
          { yMin: 54, yMax: 67 },
          { yMin: 75, yMax: 85 },
        ];

    const shuffledProps = shuffle(propBuilders).slice(0, bands.length);

    const propsHtml = shuffledProps
      .map((builder, idx) => {
        const band = bands[idx];
        const topPct = rand(band.yMin, band.yMax).toFixed(1);
        const leftPct = rand(6, 36).toFixed(1);
        const rotDeg = rand(-11, 11).toFixed(1);
        const scale = rand(0.84, 1.08).toFixed(2);
        const delay = rand(0, 3.2).toFixed(2);
        const dur = rand(4.6, 7.2).toFixed(2);
        const floatCls = idx % 2 === 0 ? 'anim-prop-float' : 'anim-prop-float-alt';

        return `
          <div class="wing-prop ${floatCls}"
            style="top:${topPct}%;left:${leftPct}%;--prop-rot:${rotDeg}deg;--prop-scale:${scale};animation-delay:${delay}s;animation-duration:${dur}s;">
            ${builder(side)}
          </div>
        `;
      })
      .join('');

    return `
      <div class="wing-scatter-stage scene-${sceneId} side-${side}">
        ${ambientMarkup}
        ${propsHtml}
      </div>
    `;
  }

  function getSceneArt(sceneId) {
    if (sceneId === 'galaxy') {
      const leftAmbient = `
        <span class="fx-meteor" style="top:12%;left:-10%;animation-delay:0.4s;animation-duration:4.5s;"></span>
        <span class="fx-meteor cyan" style="top:48%;left:-15%;animation-delay:2.6s;animation-duration:5.2s;"></span>
        <span class="fx-meteor pink" style="top:76%;left:-10%;animation-delay:4.9s;animation-duration:4.7s;"></span>
        <span class="fx-twinkle-star" style="top:22%;left:74%;animation-delay:0.2s;">✦</span>
        <span class="fx-twinkle-star" style="top:66%;left:14%;animation-delay:1.5s;">✦</span>
      `;
      const rightAmbient = `
        <span class="fx-meteor cyan" style="top:16%;left:-12%;animation-delay:1.4s;animation-duration:4.8s;"></span>
        <span class="fx-meteor" style="top:56%;left:-14%;animation-delay:3.7s;animation-duration:5.4s;"></span>
        <span class="fx-twinkle-star" style="top:26%;left:20%;animation-delay:0.8s;">✦</span>
        <span class="fx-twinkle-star" style="top:78%;left:74%;animation-delay:2.1s;">✦</span>
      `;
      return {
        left: buildScatteredWing('galaxy', 'left', [
          () => propClaySaturn(),
          () => propClayShuttlecock('cosmic'),
          () => propClayStar('gold'),
          () => propClayCrystal('galaxy'),
        ], leftAmbient),
        right: buildScatteredWing('galaxy', 'right', [
          () => propClayMoon(),
          () => propClayStar('pink'),
          () => propClaySaturn(),
          () => propClayShuttlecock('cosmic'),
        ], rightAmbient),
      };
    }

    if (sceneId === 'cyberpunk') {
      const leftAmbient = `
        <div class="fx-cyber-scan"></div>
        <span class="fx-cyber-dot cyan" style="left:24%;bottom:16%;animation-delay:0s;"></span>
        <span class="fx-cyber-dot pink" style="left:68%;bottom:28%;animation-delay:1.2s;"></span>
        <span class="fx-cyber-dot yellow" style="left:46%;bottom:44%;animation-delay:2.1s;"></span>
      `;
      const rightAmbient = `
        <div class="fx-cyber-scan" style="animation-delay:1.9s;"></div>
        <span class="fx-cyber-dot pink" style="left:30%;bottom:20%;animation-delay:0.5s;"></span>
        <span class="fx-cyber-dot cyan" style="left:72%;bottom:34%;animation-delay:1.6s;"></span>
        <span class="fx-cyber-dot yellow" style="left:52%;bottom:12%;animation-delay:2.5s;"></span>
      `;
      return {
        left: buildScatteredWing('cyberpunk', 'left', [
          () => propCyberLamp(),
          () => propClayShuttlecock('cyber'),
          () => propCyberArcade(),
          () => propClayCrystal('cyber'),
        ], leftAmbient),
        right: buildScatteredWing('cyberpunk', 'right', [
          () => propCyberDrone(),
          () => propCyberLamp(),
          () => propClayCrystal('cyber'),
          () => propClayShuttlecock('cyber'),
        ], rightAmbient),
      };
    }

    if (sceneId === 'colosseum') {
      const leftAmbient = `
        <span class="fx-ember fire" style="left:38%;bottom:22%;animation-delay:0s;"></span>
        <span class="fx-ember fire" style="left:62%;bottom:42%;animation-delay:0.9s;"></span>
        <span class="fx-ember fire" style="left:26%;bottom:60%;animation-delay:1.8s;"></span>
        <span class="fx-ember fire" style="left:54%;bottom:14%;animation-delay:2.5s;"></span>
      `;
      const rightAmbient = `
        <span class="fx-ember fire" style="left:44%;bottom:28%;animation-delay:0.4s;"></span>
        <span class="fx-ember fire" style="left:68%;bottom:52%;animation-delay:1.3s;"></span>
        <span class="fx-ember fire" style="left:30%;bottom:18%;animation-delay:2.1s;"></span>
      `;
      return {
        left: buildScatteredWing('colosseum', 'left', [
          (s) => propClayFlag('roman', s),
          () => propRomanBrazier(),
          () => propRomanPillar(),
          () => propRomanArch(),
        ], leftAmbient),
        right: buildScatteredWing('colosseum', 'right', [
          (s) => propClayFlag('roman', s),
          () => propRomanBrazier(),
          () => propRomanLaurel(),
          () => propRomanPillar(),
        ], rightAmbient),
      };
    }

    // Default: tavern (經典酒館)
    const leftAmbient = `
      <span class="fx-ember warm" style="left:28%;bottom:20%;animation-delay:0s;"></span>
      <span class="fx-ember warm" style="left:66%;bottom:44%;animation-delay:1.1s;"></span>
      <span class="fx-ember warm" style="left:44%;bottom:64%;animation-delay:2.2s;"></span>
    `;
    const rightAmbient = `
      <span class="fx-ember warm" style="left:36%;bottom:24%;animation-delay:0.5s;"></span>
      <span class="fx-ember warm" style="left:70%;bottom:50%;animation-delay:1.6s;"></span>
      <span class="fx-ember warm" style="left:48%;bottom:14%;animation-delay:2.6s;"></span>
    `;
    return {
      left: buildScatteredWing('tavern', 'left', [
        () => propTavernLantern(),
        (s) => propClayFlag('tavern', s),
        () => propClayShuttlecock('warm'),
        () => propClayMushroom(),
      ], leftAmbient),
      right: buildScatteredWing('tavern', 'right', [
        () => propTavernLantern(),
        () => propClayShield(),
        () => propClayBarrel(),
        () => propClayMushroom(),
      ], rightAmbient),
    };
  }

  return {
    SCENES,
    getSceneArt,
  };
})();
