/**
 * 3D Clay Miniature Scene Definitions & Animated Side-Wing Overlays
 * Themes: tavern (經典酒館), galaxy (宇宙銀河), cyberpunk (賽博龐克), colosseum (羅馬競技場)
 * Features: 3D clay miniature art + live animations (燈光亮滅變化、旗幟飄揚、流星滑過、火光搖曳、霓虹閃爍)
 */
window.BadmintonScenes = (() => {
  const SCENES = [
    { id: 'tavern', name: '經典酒館', icon: '🍺' },
    { id: 'galaxy', name: '宇宙銀河', icon: '🌌' },
    { id: 'cyberpunk', name: '賽博龐克', icon: '⚡' },
    { id: 'colosseum', name: '羅馬競技場', icon: '🏛️' },
  ];

  function buildWavingFlagSVG(variant, side) {
    const isRoman = variant === 'roman';
    const gradId = `flagGrad_${variant}_${side}`;
    const c1 = isRoman ? '#c92a2a' : '#7b3f1d';
    const c2 = isRoman ? '#7d1515' : '#4a2310';
    const trim = isRoman ? '#ffd770' : '#f0c462';
    const emblem = isRoman ? '⚔' : '🏸';
    const flip = side === 'right' ? 'transform="scale(-1,1) translate(-92,0)"' : '';

    return `
      <div class="fx-flag-3d ${variant}-flag side-${side}" aria-hidden="true">
        <svg viewBox="0 0 92 68" class="fx-flag-svg">
          <defs>
            <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </linearGradient>
          </defs>
          <g ${flip}>
            <!-- 3D Rounded Pole -->
            <rect x="6" y="4" width="6" height="60" rx="3" fill="#cfa052" stroke="#664112" stroke-width="1.2"/>
            <circle cx="9" cy="5" r="4.5" fill="#ffe599" stroke="#805315" stroke-width="1.2"/>
            <!-- Fluttering Cloth Body -->
            <g class="fx-flag-cloth">
              <path d="M12 12 Q36 6 58 14 T86 11 L74 28 L86 45 Q60 49 36 42 T12 46 Z"
                fill="url(#${gradId})" stroke="${trim}" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M16 17 Q38 12 58 18" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="2.5" stroke-linecap="round"/>
              <text x="43" y="34" text-anchor="middle" fill="#fff2c2" font-size="16">${emblem}</text>
            </g>
          </g>
        </svg>
      </div>
    `;
  }

  const ART = {
    tavern: {
      left: `
        <div class="wing-3d-stage scene-tavern side-left">
          ${buildWavingFlagSVG('tavern', 'left')}
          <div class="wing-3d-model-wrap anim-float-3d">
            <img src="assets/scenes/tavern-left.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow warm" style="top:29%;left:50%;"></div>
          </div>
          <span class="fx-ember warm" style="left:28%;bottom:24%;animation-delay:0s;"></span>
          <span class="fx-ember warm" style="left:66%;bottom:30%;animation-delay:1.2s;"></span>
          <span class="fx-ember warm" style="left:46%;bottom:18%;animation-delay:2.4s;"></span>
          <span class="fx-ember warm" style="left:58%;bottom:42%;animation-delay:0.7s;"></span>
        </div>
      `,
      right: `
        <div class="wing-3d-stage scene-tavern side-right">
          ${buildWavingFlagSVG('tavern', 'right')}
          <div class="wing-3d-model-wrap anim-float-3d-alt">
            <img src="assets/scenes/tavern-right.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow warm" style="top:24%;left:52%;"></div>
            <div class="fx-lamp-glow amber-gem" style="top:60%;left:50%;"></div>
          </div>
          <span class="fx-ember warm" style="left:36%;bottom:26%;animation-delay:0.5s;"></span>
          <span class="fx-ember warm" style="left:70%;bottom:20%;animation-delay:1.7s;"></span>
          <span class="fx-ember warm" style="left:52%;bottom:36%;animation-delay:2.8s;"></span>
        </div>
      `,
    },

    galaxy: {
      left: `
        <div class="wing-3d-stage scene-galaxy side-left">
          <div class="wing-3d-model-wrap anim-orbit-3d">
            <img src="assets/scenes/galaxy-left.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow cosmic" style="top:46%;left:48%;"></div>
          </div>
          <!-- Shooting Stars (流星滑過) -->
          <span class="fx-meteor" style="top:10%;left:-10%;animation-delay:0.4s;animation-duration:4.4s;"></span>
          <span class="fx-meteor cyan" style="top:44%;left:-15%;animation-delay:2.7s;animation-duration:5.2s;"></span>
          <span class="fx-meteor pink" style="top:72%;left:-10%;animation-delay:5.1s;animation-duration:4.8s;"></span>
          <!-- Twinkling Stars (星光亮滅) -->
          <span class="fx-twinkle-star" style="top:16%;left:76%;animation-delay:0s;">✦</span>
          <span class="fx-twinkle-star" style="top:32%;left:18%;animation-delay:1.1s;">✦</span>
          <span class="fx-twinkle-star" style="top:82%;left:72%;animation-delay:2.1s;">✦</span>
        </div>
      `,
      right: `
        <div class="wing-3d-stage scene-galaxy side-right">
          <div class="wing-3d-model-wrap anim-orbit-3d-alt">
            <img src="assets/scenes/galaxy-right.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow moon" style="top:24%;left:52%;"></div>
          </div>
          <!-- Shooting Stars (流星滑過) -->
          <span class="fx-meteor cyan" style="top:14%;left:-12%;animation-delay:1.3s;animation-duration:4.6s;"></span>
          <span class="fx-meteor" style="top:54%;left:-15%;animation-delay:3.8s;animation-duration:5.4s;"></span>
          <span class="fx-meteor pink" style="top:78%;left:-8%;animation-delay:6.2s;animation-duration:4.9s;"></span>
          <!-- Twinkling Stars -->
          <span class="fx-twinkle-star" style="top:20%;left:22%;animation-delay:0.6s;">✦</span>
          <span class="fx-twinkle-star" style="top:64%;left:80%;animation-delay:1.7s;">✦</span>
          <span class="fx-twinkle-star" style="top:86%;left:26%;animation-delay:2.6s;">✦</span>
        </div>
      `,
    },

    cyberpunk: {
      left: `
        <div class="wing-3d-stage scene-cyberpunk side-left">
          <div class="wing-3d-model-wrap anim-float-3d">
            <img src="assets/scenes/cyberpunk-left.jpg" class="wing-3d-img" alt="" draggable="false" />
            <!-- Neon Blinking Light Blooms (霓虹燈光亮滅變化) -->
            <div class="fx-lamp-glow neon-pink" style="top:31%;left:37%;"></div>
            <div class="fx-lamp-glow neon-cyan" style="top:52%;left:58%;"></div>
          </div>
          <div class="fx-cyber-scan"></div>
          <span class="fx-cyber-dot cyan" style="left:28%;bottom:18%;animation-delay:0s;"></span>
          <span class="fx-cyber-dot pink" style="left:66%;bottom:24%;animation-delay:1.1s;"></span>
          <span class="fx-cyber-dot yellow" style="left:48%;bottom:14%;animation-delay:2.2s;"></span>
        </div>
      `,
      right: `
        <div class="wing-3d-stage scene-cyberpunk side-right">
          <div class="wing-3d-model-wrap anim-float-3d-alt">
            <img src="assets/scenes/cyberpunk-right.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow neon-cyan" style="top:26%;left:50%;"></div>
            <div class="fx-lamp-glow neon-pink" style="top:58%;left:52%;"></div>
          </div>
          <div class="fx-cyber-scan" style="animation-delay:1.8s;"></div>
          <span class="fx-cyber-dot pink" style="left:32%;bottom:20%;animation-delay:0.4s;"></span>
          <span class="fx-cyber-dot cyan" style="left:70%;bottom:28%;animation-delay:1.5s;"></span>
          <span class="fx-cyber-dot yellow" style="left:50%;bottom:16%;animation-delay:2.5s;"></span>
        </div>
      `,
    },

    colosseum: {
      left: `
        <div class="wing-3d-stage scene-colosseum side-left">
          ${buildWavingFlagSVG('roman', 'left')}
          <div class="wing-3d-model-wrap anim-float-3d">
            <img src="assets/scenes/colosseum-left.jpg" class="wing-3d-img" alt="" draggable="false" />
            <!-- Blazing Torchlight Pulse (火光亮滅搖曳) -->
            <div class="fx-lamp-glow fire" style="top:29%;left:50%;"></div>
          </div>
          <span class="fx-ember fire" style="left:46%;top:32%;animation-delay:0s;"></span>
          <span class="fx-ember fire" style="left:56%;top:30%;animation-delay:0.8s;"></span>
          <span class="fx-ember fire" style="left:40%;top:34%;animation-delay:1.6s;"></span>
          <span class="fx-ember fire" style="left:52%;top:28%;animation-delay:2.3s;"></span>
        </div>
      `,
      right: `
        <div class="wing-3d-stage scene-colosseum side-right">
          ${buildWavingFlagSVG('roman', 'right')}
          <div class="wing-3d-model-wrap anim-float-3d-alt">
            <img src="assets/scenes/colosseum-right.jpg" class="wing-3d-img" alt="" draggable="false" />
            <div class="fx-lamp-glow fire" style="top:27%;left:50%;"></div>
            <div class="fx-lamp-glow warm" style="top:64%;left:50%;"></div>
          </div>
          <span class="fx-ember fire" style="left:48%;top:30%;animation-delay:0.4s;"></span>
          <span class="fx-ember fire" style="left:58%;top:28%;animation-delay:1.2s;"></span>
          <span class="fx-ember fire" style="left:42%;top:32%;animation-delay:2.0s;"></span>
        </div>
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
