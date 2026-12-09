/**
 * Badminton skill tiers, Hearthstone rarity mappings, presets, and card portrait art.
 */
window.BadmintonData = (() => {
  const LEVEL_MIN = 1;
  const LEVEL_MAX = 18;

  const PRESETS = {
    beginner: { label: '歡樂新手團', min: 1, max: 5, desc: '1–5 級｜輕鬆拉球、新手友善' },
    intermediate: { label: '中階主力團', min: 5, max: 10, desc: '5–10 級｜基本輪轉、穩定對拉' },
    advanced: { label: '高階激戰團', min: 9, max: 15, desc: '9–15 級｜強殺防守、節奏飛快' },
    mixed: { label: '全等級混打', min: 3, max: 14, desc: '3–14 級｜強弱搭配、以球會友' },
  };

  const DEFAULT_NAMES = [
    '阿明', '小芸', '大華', '凱文', '米亞', '阿豪',
    '小涵', '子軒', '佩珊', '冠宇', '家豪', '宜庭',
    '柏翰', '雅婷', '承恩', '思妤', '哲瑋', '品妍',
    '宇翔', '怡君', '宥辰', '欣怡', '俊傑', '佳穎',
    '建宏', '詩涵', '志強', '婉婷', '宗翰', '心瑜',
    '韋廷', '語彤', '政宏', '郁晴', '聖傑', '宥希',
  ];

  // Portrait palettes & SVG icon paths for Hearthstone oval medallions
  const PORTRAIT_THEMES = [
    { bg1: '#1d4e89', bg2: '#0b2545', accent: '#7bdff2', symbol: 'shuttle' },
    { bg1: '#8b2635', bg2: '#3d0c11', accent: '#ffba49', symbol: 'flame' },
    { bg1: '#2d6a4f', bg2: '#081c15', accent: '#95d5b2', symbol: 'wind' },
    { bg1: '#5a189a', bg2: '#240046', accent: '#e0aaff', symbol: 'bolt' },
    { bg1: '#9c6644', bg2: '#3d2516', accent: '#ffd166', symbol: 'racket' },
    { bg1: '#006d77', bg2: '#023047', accent: '#83c5be', symbol: 'crown' },
    { bg1: '#ae2012', bg2: '#4a0d08', accent: '#ee9b00', symbol: 'wing' },
    { bg1: '#3a5a40', bg2: '#1b2d1f', accent: '#dad7cd', symbol: 'star' },
  ];

  function getTierInfo(level) {
    const lv = Math.max(LEVEL_MIN, Math.min(LEVEL_MAX, Number(level) || 1));
    if (lv >= 13) {
      return {
        rarity: 'legendary',
        tierName: '傳說高手',
        shortTier: '傳說',
        gemColor: '#ff9f1c',
      };
    }
    if (lv >= 9) {
      return {
        rarity: 'epic',
        tierName: '高階強者',
        shortTier: '高階',
        gemColor: '#c77dff',
      };
    }
    if (lv >= 5) {
      return {
        rarity: 'rare',
        tierName: '中階主力',
        shortTier: '中階',
        gemColor: '#4cc9f0',
      };
    }
    return {
      rarity: 'common',
      tierName: '新手初階',
      shortTier: '初階',
      gemColor: '#d8dee9',
    };
  }

  function getAvatarSVG(avatarIndex, name) {
    const theme = PORTRAIT_THEMES[avatarIndex % PORTRAIT_THEMES.length];
    const initial = (name || '球').trim().slice(0, 1);

    let iconMarkup = '';
    switch (theme.symbol) {
      case 'shuttle':
        iconMarkup = `
          <g transform="translate(50 42) rotate(-25)">
            <path d="M-16,-18 L16,-18 L9,6 L-9,6 Z" fill="${theme.accent}" opacity="0.28" stroke="${theme.accent}" stroke-width="2"/>
            <line x1="-8" y1="-18" x2="-4" y2="6" stroke="${theme.accent}" stroke-width="1.5" opacity="0.7"/>
            <line x1="0" y1="-18" x2="0" y2="6" stroke="${theme.accent}" stroke-width="1.5" opacity="0.7"/>
            <line x1="8" y1="-18" x2="4" y2="6" stroke="${theme.accent}" stroke-width="1.5" opacity="0.7"/>
            <path d="M-9,6 C-9,18 9,18 9,6 Z" fill="#fff7e6" stroke="${theme.accent}" stroke-width="1.8"/>
          </g>`;
        break;
      case 'flame':
        iconMarkup = `
          <path d="M50 18 C62 32 68 44 64 58 C61 68 55 72 50 74 C42 72 34 65 35 53 C36 44 43 38 44 30 C47 34 50 38 50 38 C52 31 52 24 50 18 Z"
            fill="${theme.accent}" opacity="0.3" stroke="${theme.accent}" stroke-width="2"/>`;
        break;
      case 'wind':
        iconMarkup = `
          <g stroke="${theme.accent}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.55">
            <path d="M24 38 Q42 28 58 36 T74 32"/>
            <path d="M22 50 Q44 42 64 50 T76 46"/>
            <path d="M28 62 Q48 56 66 64"/>
          </g>`;
        break;
      case 'bolt':
        iconMarkup = `
          <polygon points="54,18 33,48 48,48 44,74 67,42 52,42"
            fill="${theme.accent}" opacity="0.32" stroke="${theme.accent}" stroke-width="2"/>`;
        break;
      case 'racket':
        iconMarkup = `
          <g transform="translate(50 46) rotate(35)" opacity="0.55">
            <ellipse cx="0" cy="-12" rx="14" ry="18" fill="none" stroke="${theme.accent}" stroke-width="2.5"/>
            <line x1="-8" y1="-26" x2="-8" y2="2" stroke="${theme.accent}" stroke-width="1"/>
            <line x1="0" y1="-30" x2="0" y2="6" stroke="${theme.accent}" stroke-width="1"/>
            <line x1="8" y1="-26" x2="8" y2="2" stroke="${theme.accent}" stroke-width="1"/>
            <line x1="-13" y1="-12" x2="13" y2="-12" stroke="${theme.accent}" stroke-width="1"/>
            <line x1="0" y1="6" x2="0" y2="28" stroke="${theme.accent}" stroke-width="3.5" stroke-linecap="round"/>
          </g>`;
        break;
      case 'crown':
        iconMarkup = `
          <path d="M26 58 L31 32 L44 44 L50 26 L56 44 L69 32 L74 58 Z"
            fill="${theme.accent}" opacity="0.3" stroke="${theme.accent}" stroke-width="2" stroke-linejoin="round"/>`;
        break;
      case 'wing':
        iconMarkup = `
          <path d="M24 58 C26 36 44 24 74 24 C66 36 62 42 70 42 C58 50 52 54 60 56 C46 62 34 62 24 58 Z"
            fill="${theme.accent}" opacity="0.3" stroke="${theme.accent}" stroke-width="2"/>`;
        break;
      default:
        iconMarkup = `
          <polygon points="50,18 57,38 78,38 61,50 67,70 50,58 33,70 39,50 22,38 43,38"
            fill="${theme.accent}" opacity="0.3" stroke="${theme.accent}" stroke-width="2"/>`;
        break;
    }

    const gradId = `g_${avatarIndex}_${Math.floor(Math.random() * 10000)}`;
    return `
      <svg viewBox="0 0 100 100" class="portrait-svg" aria-hidden="true">
        <defs>
          <radialGradient id="${gradId}" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stop-color="${theme.bg1}"/>
            <stop offset="100%" stop-color="${theme.bg2}"/>
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#${gradId})"/>
        <circle cx="50" cy="48" r="38" fill="none" stroke="${theme.accent}" stroke-opacity="0.22" stroke-width="1.5"/>
        ${iconMarkup}
        <text x="50" y="61" text-anchor="middle" fill="#fffaf0" font-size="34" font-weight="800"
          font-family="'Noto Sans TC', sans-serif" style="text-shadow: 0 3px 8px rgba(0,0,0,0.85);">${initial}</text>
      </svg>
    `;
  }

  return {
    LEVEL_MIN,
    LEVEL_MAX,
    PRESETS,
    DEFAULT_NAMES,
    getTierInfo,
    getAvatarSVG,
  };
})();
