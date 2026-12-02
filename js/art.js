/* ==========================================================================
   art.js  –  all illustrations are drawn with SVG code (no image files!)
   --------------------------------------------------------------------------
   Why? Photos can break, load slowly or have copyright problems. SVG is tiny,
   sharp on every screen, and we can recolour it for each hotel with JS.
   SYLLABUS: Unit 3 → template literals, loops, arrays (map / join)
   ========================================================================== */
window.RW = window.RW || {};

RW.art = (() => {
  'use strict';
  const { PALETTE } = RW.data;

  // ---- 1. PEACOCK (mor) – fan of feathers + body ---------------------------
  // Each feather is a stalk + a coloured "eye". We rotate the same shape
  // around one point to make the fan. Angles are generated with a loop.
  const feather = (angle, length, delay, tone) => {
    const eyeY = 290 - length;
    return `
    <g transform="rotate(${angle} 200 290)"><g class="feather" style="animation-delay:${delay}s">
      <path d="M200 290 L200 ${eyeY + 20}" stroke="${tone}" stroke-width="2.5" fill="none"/>
      <ellipse cx="200" cy="${eyeY + 34}" rx="10" ry="40" fill="${tone}" opacity=".35"/>
      <ellipse cx="200" cy="${eyeY}" rx="19" ry="27" fill="#0f8a6d"/>
      <ellipse cx="200" cy="${eyeY}" rx="14" ry="21" fill="#d9a521"/>
      <ellipse cx="200" cy="${eyeY}" rx="11" ry="17" fill="#0b4a8f"/>
      <ellipse cx="200" cy="${eyeY + 1}" rx="6.5" ry="10" fill="#18b5c6"/>
      <ellipse cx="200" cy="${eyeY + 2}" rx="2.8" ry="5" fill="#0a1f44"/>
    </g></g>`;
  };

  const peacock = () => {
    const back  = [-78, -62, -46, -30, -14, 0, 14, 30, 46, 62, 78]
      .map((a, i) => feather(a, 215 - Math.abs(a) * 0.45, (i % 4) * 0.35, '#0a7a62')).join('');
    const front = [-70, -54, -38, -22, -6, 8, 24, 40, 56, 70]
      .map((a, i) => feather(a, 165 - Math.abs(a) * 0.3, (i % 3) * 0.4, '#0b6aa0')).join('');
    return `
    <svg class="peacock-svg" viewBox="-40 0 480 330" role="img" aria-label="A peacock with its feathers spread like a fan">
      <defs>
        <linearGradient id="pbody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#18b5c6"/><stop offset=".55" stop-color="#0b4a8f"/><stop offset="1" stop-color="#082c5c"/>
        </linearGradient>
      </defs>
      <g class="fan">${back}${front}</g>
      <!-- body, neck and head -->
      <path d="M170 322 C165 270 178 232 192 205 C196 190 192 178 192 166 L208 166 C208 178 204 190 208 205 C222 232 235 270 230 322 Z" fill="url(#pbody)"/>
      <path d="M190 300 Q200 250 210 300" fill="none" stroke="#18b5c6" stroke-width="2" opacity=".5"/>
      <circle cx="200" cy="158" r="14" fill="#0b4a8f"/>
      <path d="M200 144 L200 122 M193 146 L186 126 M207 146 L214 126" stroke="#0b4a8f" stroke-width="2"/>
      <circle cx="200" cy="121" r="3.5" fill="#d9a521"/><circle cx="186" cy="125" r="3.5" fill="#d9a521"/><circle cx="214" cy="125" r="3.5" fill="#d9a521"/>
      <path d="M196 163 L200 174 L204 163 Z" fill="#f5b942"/>
      <circle cx="194" cy="155" r="2.4" fill="#fff"/><circle cx="206" cy="155" r="2.4" fill="#fff"/>
      <circle cx="194" cy="155" r="1.1" fill="#000"/><circle cx="206" cy="155" r="1.1" fill="#000"/>
      <path d="M192 175 Q200 186 208 175" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>
    </svg>`;
  };

  // Mini peacock-feather icon for the logo
  const featherIcon = () => `
    <svg class="logo-feather" viewBox="0 0 40 56" aria-hidden="true">
      <path d="M20 54 C20 40 19 30 20 20" stroke="#0a7a62" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="20" cy="20" rx="14" ry="19" fill="#0f8a6d"/>
      <ellipse cx="20" cy="20" rx="10.5" ry="15" fill="#d9a521"/>
      <ellipse cx="20" cy="20" rx="8" ry="12" fill="#0b4a8f"/>
      <ellipse cx="20" cy="21" rx="4.5" ry="7" fill="#18b5c6"/>
      <ellipse cx="20" cy="22" rx="2" ry="3.6" fill="#0a1f44"/>
    </svg>`;

  // ---- 2. ELEPHANT (haathi) with a decorated blanket (jhool) ---------------
  const elephant = (color = '#8b6f5a', cloth = '#7b1e3a', trim = '#d9a521') => `
    <svg class="elephant-svg" viewBox="0 0 220 150" aria-hidden="true">
      <!-- tail and far legs -->
      <path d="M38 70 Q22 82 28 108" stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="60" y="102" width="18" height="40" rx="7" fill="${color}" opacity=".8"/>
      <rect x="120" y="102" width="18" height="40" rx="7" fill="${color}" opacity=".8"/>
      <!-- body -->
      <ellipse cx="105" cy="82" rx="66" ry="42" fill="${color}"/>
      <!-- near legs -->
      <rect x="48" y="104" width="20" height="38" rx="8" fill="${color}"/>
      <rect x="132" y="104" width="20" height="38" rx="8" fill="${color}"/>
      <rect x="48" y="133" width="20" height="5" rx="2" fill="${trim}"/><rect x="132" y="133" width="20" height="5" rx="2" fill="${trim}"/>
      <!-- howdah (canopy seat) -->
      <path d="M75 48 L135 48 L128 34 L82 34 Z" fill="${cloth}"/>
      <path d="M88 34 Q105 8 122 34 Z" fill="${trim}"/>
      <circle cx="105" cy="10" r="3" fill="${trim}"/>
      <!-- jhool blanket -->
      <path d="M55 56 Q105 40 155 56 L160 100 L50 100 Z" fill="${cloth}"/>
      <path d="M55 56 Q105 40 155 56" fill="none" stroke="${trim}" stroke-width="3"/>
      <path d="M50 100 L160 100" stroke="${trim}" stroke-width="3"/>
      <path d="M62 100 l8 -12 l8 12 M82 100 l8 -12 l8 12 M102 100 l8 -12 l8 12 M122 100 l8 -12 l8 12 M142 100 l8 -12 l8 12" stroke="${trim}" stroke-width="2" fill="none"/>
      <circle cx="105" cy="74" r="7" fill="${trim}"/><circle cx="105" cy="74" r="3" fill="${cloth}"/>
      <!-- head, ear, trunk, tusk -->
      <circle cx="165" cy="62" r="29" fill="${color}"/>
      <ellipse cx="148" cy="68" rx="15" ry="22" fill="${color}" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
      <path d="M180 74 C204 84 206 112 190 124 C184 128 178 122 184 116 C194 106 188 96 176 90" fill="${color}"/>
      <path d="M176 84 q16 6 22 -4" stroke="#fff6dc" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M150 42 Q168 30 188 44 L184 52 Q168 42 152 52 Z" fill="${cloth}"/>
      <circle cx="173" cy="56" r="3" fill="#111"/>
    </svg>`;

  // ---- 3. RANGOLI / MANDALA (rotates slowly with CSS) ----------------------
  const mandala = (c1 = '#d9a521', c2 = '#e8730c', c3 = '#7b1e3a') => {
    const ring = (n, rx, ry, dist, fill) => Array.from({ length: n }, (_, i) =>
      `<ellipse cx="100" cy="${100 - dist}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${(360 / n) * i} 100 100)"/>`).join('');
    return `
    <svg class="mandala" viewBox="0 0 200 200" aria-hidden="true">
      ${ring(16, 6, 18, 82, c3)}
      ${ring(12, 9, 24, 62, c2)}
      ${ring(8, 10, 22, 38, c1)}
      <circle cx="100" cy="100" r="22" fill="${c3}"/>
      <circle cx="100" cy="100" r="15" fill="${c1}"/>
      <circle cx="100" cy="100" r="7" fill="${c2}"/>
    </svg>`;
  };

  // ---- 4. DIYA (oil lamp) --------------------------------------------------
  const diya = () => `
    <svg class="diya" viewBox="0 0 40 48" aria-hidden="true">
      <path class="flame" d="M20 2 C26 12 28 18 20 26 C12 18 14 12 20 2 Z" fill="#ffb02e"/>
      <path class="flame" d="M20 10 C23 16 24 19 20 23 C16 19 17 16 20 10 Z" fill="#fff3b0"/>
      <path d="M4 28 Q20 46 36 28 Z" fill="#c2410c"/>
      <path d="M4 28 H36" stroke="#d9a521" stroke-width="3"/>
    </svg>`;

  // ---- 5. SCENE – the picture on hotel / destination cards -----------------
  // Draws sky, scenery and (usually) a palace with a dome and arched windows.
  const scene = (item, idSuffix = '') => {
    const p = PALETTE[item.pal] || PALETTE.pink;
    const gid = `sky-${item.scene}-${item.id}${idSuffix}`;
    let back = '';      // scenery behind the building
    let front = '';     // scenery in front
    let building = true;

    switch (item.scene) {
      case 'lake':
        front = `<rect y="188" width="400" height="72" fill="#1f7a8c"/>
          ${[196, 208, 220, 234, 248].map((y, i) => `<path d="M${10 + i * 14} ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bfe9ef" stroke-width="1.6" fill="none" opacity=".7"/>`).join('')}`;
        back = `<path d="M0 170 L60 120 L110 160 L170 110 L230 160 L300 118 L360 160 L400 140 V190 H0 Z" fill="#5b3a5a" opacity=".55"/>`;
        break;
      case 'desert':
        back = `<path d="M0 190 Q80 120 170 175 T400 150 V260 H0 Z" fill="#e7a647"/>`;
        front = `<path d="M0 228 Q110 180 220 225 T400 205 V260 H0 Z" fill="#cf8a2e"/>
                 <path d="M0 246 Q130 215 260 244 T400 238 V260 H0 Z" fill="#b9741f"/>`;
        break;
      case 'hill':
        back = `<path d="M0 190 L70 95 L120 150 L190 70 L260 150 L320 100 L400 185 V260 H0 Z" fill="#6d73c2"/>
                <path d="M70 95 L52 120 L70 112 L88 124 Z M190 70 L166 104 L190 94 L214 108 Z M320 100 L300 126 L320 118 L338 130 Z" fill="#fff"/>
                <path d="M0 215 L40 170 L80 215 Z M320 215 L360 165 L400 215 Z M20 215 L60 160 L100 215 Z" fill="#14532d"/>`;
        break;
      case 'ghat':
        back = `<path d="M0 150 H400 V260 H0 Z" fill="#e9a66a" opacity=".35"/>`;
        front = `<rect y="190" width="400" height="70" fill="#2b6f85"/>
                 ${[0, 1, 2, 3].map(i => `<rect x="${i * 9}" y="${160 + i * 8}" width="${400 - i * 18}" height="8" fill="#c97b4a" opacity="${0.9 - i * 0.1}"/>`).join('')}
                 <path d="M60 240 q15 -10 30 0 q-15 8 -30 0 Z M300 232 q15 -10 30 0 q-15 8 -30 0 Z" fill="#7b1e3a"/>`;
        break;
      case 'beach':
        front = `<rect y="200" width="400" height="60" fill="#0e90b3"/>
                 <path d="M0 200 Q100 188 200 200 T400 200 V214 H0 Z" fill="#f6dfa3"/>
                 <path d="M330 200 Q336 150 350 110" stroke="#5b3a1e" stroke-width="5" fill="none"/>
                 ${[-50, -20, 10, 40, 70].map(a => `<path d="M350 110 q${a} -30 ${a * 1.2} 0" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}`;
        break;
      case 'backwater': {
        building = false;
        const palm = (x, h) => `<path d="M${x} 200 Q${x + 6} ${200 - h / 2} ${x + 2} ${200 - h}" stroke="#5b3a1e" stroke-width="5" fill="none"/>
          ${[-60, -30, 0, 30, 60].map(a => `<path d="M${x + 2} ${200 - h} q${a} -24 ${a * 1.3} 6" stroke="#15803d" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}`;
        back = `<path d="M0 170 Q100 140 200 170 T400 160 V200 H0 Z" fill="#15803d" opacity=".7"/>${palm(40, 100)}${palm(350, 120)}${palm(380, 80)}`;
        front = `<rect y="196" width="400" height="64" fill="#0f766e"/>
          ${[206, 220, 236].map((y, i) => `<path d="M${i * 20} ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#a7f3d0" stroke-width="1.5" fill="none" opacity=".6"/>`).join('')}
          <path d="M105 190 Q200 222 300 190 L286 172 L120 172 Z" fill="#7b1e3a"/>
          <path d="M122 172 Q205 98 284 172 Z" fill="#c8a24a"/>
          <path d="M140 172 Q205 118 268 172" fill="none" stroke="#7a5a1a" stroke-width="2"/>
          <path d="M205 100 V82 M205 82 l16 6 -16 6" stroke="#d9a521" stroke-width="2.5" fill="#d9a521"/>
          ${[150, 180, 210, 240].map(x => `<circle cx="${x}" cy="182" r="4" fill="#ffd36b"/>`).join('')}`;
        break;
      }
      default:
        // far-away fort silhouette on the horizon
        back = `<path d="M0 175 V150 h20 v-14 h16 v14 h22 v-24 h18 v24 h30 v-18 h14 v18 h40 V150 h30 v-30 h20 v30 h40 v-14 h16 v14 h40 v-26 h16 v26 h40 v-18 h20 V175 Z" fill="#3b1f4a" opacity=".35"/>`;
    }

    let palace = '';
    if (building) {
      // arched windows in two rows
      const arch = (x, y, w, h) => `<path d="M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h} Z" fill="${p.trim}" opacity=".85"/>`;
      const windows = [112, 140, 168, 232, 260, 288].map(x => arch(x - 7, 168, 14, 28)).join('');
      const chhatri = (x) => `
        <rect x="${x - 12}" y="116" width="3" height="34" fill="${p.trim}"/><rect x="${x + 9}" y="116" width="3" height="34" fill="${p.trim}"/>
        <rect x="${x - 15}" y="112" width="30" height="5" fill="${p.trim}"/>
        <path d="M${x - 14} 112 Q${x} 86 ${x + 14} 112 Z" fill="${p.dome}"/><path d="M${x} 92 V82" stroke="${p.dome}" stroke-width="2"/>`;
      palace = `
        <rect x="84" y="148" width="232" height="72" fill="${p.wall}"/>
        <rect x="84" y="148" width="232" height="6" fill="${p.trim}"/>
        <rect x="170" y="96" width="60" height="56" fill="${p.wall}"/>
        <rect x="166" y="92" width="68" height="7" fill="${p.trim}"/>
        <path d="M172 92 Q200 40 228 92 Z" fill="${p.dome}"/>
        <path d="M200 52 V36 M200 36 l12 5 -12 5" stroke="${p.dome}" stroke-width="2.4" fill="${p.dome}"/>
        ${arch(192, 104, 16, 32)}
        ${chhatri(108)}${chhatri(292)}
        ${windows}
        ${arch(188, 178, 24, 42)}
        <rect x="70" y="218" width="260" height="8" fill="${p.trim}"/>
        <path d="M60 226 H340 V260 H60 Z" fill="#00000022"/>`;
    }

    return `
    <svg class="scene" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of ${RW.utils.escapeHTML(item.name)}">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${p.sky2}"/><stop offset="1" stop-color="${p.sky1}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="url(#${gid})"/>
      <circle cx="${item.id % 2 ? 320 : 82}" cy="58" r="26" fill="#fff3c4" opacity=".92"/>
      <circle cx="${item.id % 2 ? 320 : 82}" cy="58" r="40" fill="#fff3c4" opacity=".18"/>
      ${back}
      <rect y="220" width="400" height="40" fill="${item.scene === 'lake' || item.scene === 'ghat' || item.scene === 'backwater' || item.scene === 'beach' ? 'transparent' : '#00000030'}"/>
      ${palace}
      ${front}
    </svg>`;
  };

  // Fills a repeated "parade" of elephants for the hero banner
  const parade = (count = 8) => {
    const colours = [['#8b6f5a', '#7b1e3a'], ['#7c6a5a', '#0a6c74'], ['#94776a', '#c2410c'], ['#85705f', '#4c1d95']];
    return Array.from({ length: count }, (_, i) => `<div class="parade-item">${elephant(colours[i % colours.length][0], colours[i % colours.length][1])}</div>`).join('');
  };

  return { peacock, featherIcon, elephant, mandala, diya, scene, parade };
})();
