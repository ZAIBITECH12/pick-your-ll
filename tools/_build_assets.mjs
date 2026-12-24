import fs from 'node:fs';

function ensure(dir) { fs.mkdirSync(dir, { recursive: true }); }

const BG_HEAD = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">`;
const gold = '#D4A24C';
const paleGold = '#F0D58A';
const burgundy = '#5A0F1E';
const burgundyDark = '#3A0912';
const black = '#0B0A0C';
const charcoal = '#171316';

function bgBase(id, inner, defsExtra = '') {
  return `${BG_HEAD}
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${black}"/><stop offset="0.55" stop-color="${burgundyDark}"/><stop offset="1" stop-color="${black}"/></linearGradient>
  <radialGradient id="glow" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="${paleGold}" stop-opacity="0.55"/><stop offset="0.45" stop-color="${burgundy}" stop-opacity="0.35"/><stop offset="1" stop-color="${black}" stop-opacity="0"/></radialGradient>
  <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A060E"/><stop offset="0.5" stop-color="${burgundy}"/><stop offset="1" stop-color="#2A060E"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A0911"/><stop offset="1" stop-color="#08070A"/></linearGradient>
  ${defsExtra}
</defs>
<rect width="1080" height="1920" fill="url(#bg)"/>
<g id="${id}">
${inner}
</g>
<rect x="28" y="28" width="1024" height="1864" rx="30" fill="none" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<rect x="44" y="44" width="992" height="1832" rx="22" fill="none" stroke="${gold}" stroke-opacity="0.2" stroke-width="2"/>
</svg>`;
}

function curtainPanel(x, w, y, h, flip = false) {
  const id = `c${x}_${w}`;
  return `<g>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#curtain)"/>
  <path d="M${x + w * 0.15} ${y} Q${x + w * 0.35} ${y + h * 0.5} ${x + w * 0.2} ${y + h}" fill="none" stroke="${gold}" stroke-opacity="0.35" stroke-width="4"/>
  <path d="M${x + w * 0.55} ${y} Q${x + w * 0.42} ${y + h * 0.55} ${x + w * 0.6} ${y + h}" fill="none" stroke="${gold}" stroke-opacity="0.25" stroke-width="3"/>
  <path d="M${x + w * 0.82} ${y} Q${x + w * 0.95} ${y + h * 0.5} ${x + w * 0.8} ${y + h}" fill="none" stroke="${gold}" stroke-opacity="0.2" stroke-width="3"/>
  </g>`;
}

const backgrounds = {};

backgrounds.bg_theatre_exterior = bgBase('bg_theatre_exterior', `
<rect y="1180" width="1080" height="740" fill="#070609"/>
<ellipse cx="540" cy="690" rx="440" ry="430" fill="url(#glow)"/>
<rect x="210" y="420" width="660" height="760" fill="#0D0A0D" stroke="${gold}" stroke-opacity="0.55" stroke-width="5"/>
<path d="M210 420 L540 250 L870 420 Z" fill="#140C10" stroke="${gold}" stroke-opacity="0.6" stroke-width="5"/>
<path d="M390 250 L540 120 L690 250" fill="none" stroke="${gold}" stroke-width="5" stroke-opacity="0.7"/>
<circle cx="540" cy="330" r="34" fill="none" stroke="${paleGold}" stroke-width="6"/>
<path d="M500 326 Q520 306 540 326 Q560 306 580 326 Q560 348 540 334 Q520 348 500 326 Z" fill="${burgundy}" stroke="${paleGold}" stroke-width="4"/>
<rect x="300" y="470" width="480" height="96" rx="12" fill="#2B0912" stroke="${paleGold}" stroke-width="5"/>
<g fill="${paleGold}">
  <circle cx="330" cy="518" r="11"/><circle cx="390" cy="518" r="11"/><circle cx="450" cy="518" r="11"/><circle cx="510" cy="518" r="11"/><circle cx="570" cy="518" r="11"/><circle cx="630" cy="518" r="11"/><circle cx="690" cy="518" r="11"/><circle cx="750" cy="518" r="11"/>
</g>
<g fill="#09070A" stroke="${gold}" stroke-opacity="0.5" stroke-width="4">
  <rect x="280" y="610" width="90" height="450"/><rect x="410" y="610" width="90" height="450"/><rect x="580" y="610" width="90" height="450"/><rect x="710" y="610" width="90" height="450"/>
</g>
<path d="M495 610 L495 1060 M585 610 L585 1060 M495 830 Q540 770 585 830 L585 1060 L495 1060 Z" fill="#2B0912" stroke="${paleGold}" stroke-width="5"/>
<g fill="${gold}" fill-opacity="0.24">
  <rect x="120" y="1200" width="840" height="22"/><rect x="160" y="1250" width="760" height="18"/><rect x="200" y="1296" width="680" height="14"/>
</g>
<g fill="${paleGold}" fill-opacity="0.5"><ellipse cx="360" cy="1420" rx="120" ry="10"/><ellipse cx="720" cy="1480" rx="150" ry="12"/></g>
<g fill="none" stroke="${gold}" stroke-opacity="0.35" stroke-width="3"><circle cx="140" cy="860" r="46"/><circle cx="940" cy="860" r="46"/><path d="M110 860 Q140 830 170 860 Q140 890 110 860 M910 860 Q940 830 970 860 Q940 890 910 860"/></g>
`);

backgrounds.bg_grand_lobby = bgBase('bg_grand_lobby', `
<rect width="1080" height="1920" fill="url(#bg)"/>
${curtainPanel(0, 250, 0, 1350)}
${curtainPanel(830, 250, 0, 1350)}
<ellipse cx="540" cy="640" rx="420" ry="500" fill="url(#glow)"/>
<path d="M210 1260 L210 620 Q540 160 870 620 L870 1260 Z" fill="#100B0F" stroke="${gold}" stroke-opacity="0.55" stroke-width="5"/>
<path d="M285 1260 L285 700 Q540 330 795 700 L795 1260" fill="none" stroke="${gold}" stroke-opacity="0.4" stroke-width="4"/>
<g stroke="${paleGold}" stroke-width="4" fill="none" stroke-opacity="0.85">
  <path d="M540 0 L540 250"/><path d="M380 240 Q540 420 700 240"/><path d="M420 310 Q540 460 660 310"/>
  <circle cx="540" cy="250" r="24" fill="${paleGold}"/><circle cx="430" cy="300" r="15" fill="${paleGold}"/><circle cx="650" cy="300" r="15" fill="${paleGold}"/><circle cx="500" cy="355" r="12" fill="${paleGold}"/><circle cx="580" cy="355" r="12" fill="${paleGold}"/>
</g>
<rect x="150" y="1160" width="780" height="190" rx="14" fill="#1B0D12" stroke="${gold}" stroke-width="5"/>
<rect x="180" y="1190" width="720" height="130" rx="8" fill="#0C090C" stroke="${gold}" stroke-opacity="0.4" stroke-width="3"/>
<g fill="${burgundy}" stroke="${paleGold}" stroke-width="4"><rect x="310" y="1120" width="120" height="50" rx="20"/><rect x="650" y="1120" width="120" height="50" rx="20"/></g>
<rect y="1350" width="1080" height="570" fill="url(#floor)"/>
<g stroke="${gold}" stroke-opacity="0.25" stroke-width="3"><path d="M0 1500 L1080 1500"/><path d="M0 1660 L1080 1660"/><path d="M540 1350 L540 1920"/><path d="M300 1350 L100 1920"/><path d="M780 1350 L980 1920"/></g>
<g fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="4"><circle cx="120" cy="430" r="40"/><circle cx="960" cy="430" r="40"/><path d="M90 430 Q120 400 150 430 Q120 460 90 430 M930 430 Q960 400 990 430 Q960 460 930 430"/></g>
`);

backgrounds.bg_rotunda_display = bgBase('bg_rotunda_display', `
${curtainPanel(0, 260, 0, 1250)}
${curtainPanel(820, 260, 0, 1250)}
<ellipse cx="540" cy="760" rx="470" ry="620" fill="url(#glow)"/>
<path d="M260 1500 L260 700 Q540 260 820 700 L820 1500 Z" fill="#0E0B0E" stroke="${gold}" stroke-opacity="0.45" stroke-width="5"/>
<g fill="none" stroke="${gold}" stroke-opacity="0.4" stroke-width="4"><circle cx="540" cy="430" r="150"/><circle cx="540" cy="430" r="110"/><path d="M440 430 Q540 330 640 430 Q540 530 440 430"/></g>
<rect y="1500" width="1080" height="420" fill="url(#floor)"/>
<ellipse cx="540" cy="1510" rx="310" ry="42" fill="#000" fill-opacity="0.55"/>
<path d="M360 1480 L390 920 L690 920 L720 1480 Z" fill="#150D11" stroke="${gold}" stroke-width="6"/>
<rect x="390" y="820" width="300" height="430" rx="6" fill="#0B0A0C" stroke="${paleGold}" stroke-width="8"/>
<rect x="414" y="846" width="252" height="378" rx="3" fill="#3A0912" fill-opacity="0.65" stroke="${gold}" stroke-opacity="0.55" stroke-width="3"/>
<path d="M414 846 L666 846 L666 930 L414 1000 Z" fill="${paleGold}" fill-opacity="0.18"/>
<rect x="480" y="940" width="120" height="170" rx="6" fill="#2A0710" stroke="${paleGold}" stroke-width="5"/>
<path d="M540 940 L540 1110" stroke="${paleGold}" stroke-width="4"/>
<path d="M495 1130 Q540 1170 585 1130" fill="none" stroke="${paleGold}" stroke-width="6"/>
<rect x="520" y="1235" width="40" height="150" fill="#0C090C" stroke="${gold}" stroke-opacity="0.6" stroke-width="4"/>
<ellipse cx="540" cy="1400" rx="120" ry="20" fill="#0B0A0C" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<g fill="${paleGold}"><circle cx="360" cy="920" r="9"/><circle cx="720" cy="920" r="9"/><circle cx="390" cy="760" r="7"/><circle cx="690" cy="760" r="7"/></g>
<g fill="none" stroke="${gold}" stroke-opacity="0.35" stroke-width="3"><path d="M110 1330 L110 620"/><path d="M970 1330 L970 620"/><circle cx="110" cy="600" r="32"/><circle cx="970" cy="600" r="32"/></g>
`);

backgrounds.bg_ballroom_masquerade = bgBase('bg_ballroom_masquerade', `
<rect width="1080" height="1920" fill="url(#bg)"/>
<ellipse cx="540" cy="620" rx="520" ry="540" fill="url(#glow)"/>
<g fill="#120C10" stroke="${gold}" stroke-opacity="0.45" stroke-width="4">
  <path d="M80 1100 L80 600 Q240 420 400 600 L400 1100 Z"/><path d="M400 1100 L400 560 Q540 340 680 560 L680 1100 Z"/><path d="M680 1100 L680 600 Q840 420 1000 600 L1000 1100 Z"/>
</g>
<g fill="none" stroke="${paleGold}" stroke-width="4" stroke-opacity="0.8">
  <path d="M120 0 Q540 440 960 0"/><path d="M250 0 Q540 350 830 0"/>
  <line x1="250" y1="215" x2="250" y2="330"/><line x1="400" y1="290" x2="400" y2="420"/><line x1="540" y1="330" x2="540" y2="470"/><line x1="680" y1="290" x2="680" y2="420"/><line x1="830" y1="215" x2="830" y2="330"/>
  <circle cx="250" cy="350" r="24" fill="${paleGold}"/><circle cx="400" cy="445" r="28" fill="${paleGold}"/><circle cx="540" cy="500" r="34" fill="${paleGold}"/><circle cx="680" cy="445" r="28" fill="${paleGold}"/><circle cx="830" cy="350" r="24" fill="${paleGold}"/>
</g>
<rect y="1150" width="1080" height="770" fill="url(#floor)"/>
<g stroke="${gold}" stroke-opacity="0.3" stroke-width="3">
  <path d="M0 1320 L1080 1320"/><path d="M0 1510 L1080 1510"/><path d="M0 1730 L1080 1730"/><path d="M540 1150 L540 1920"/><path d="M360 1150 L120 1920"/><path d="M720 1150 L960 1920"/><path d="M180 1150 L-70 1920"/><path d="M900 1150 L1150 1920"/>
</g>
<g fill="#070609" stroke="${gold}" stroke-opacity="0.65" stroke-width="4">
  <circle cx="370" cy="1290" r="34"/><path d="M330 1350 Q370 1320 410 1350 L450 1540 L290 1540 Z"/>
  <circle cx="690" cy="1320" r="32"/><path d="M650 1380 Q690 1350 730 1380 L790 1550 L610 1550 Z"/>
</g>
<path d="M330 1370 Q370 1400 410 1370" fill="none" stroke="${paleGold}" stroke-width="4"/>
<path d="M650 1400 Q690 1430 730 1400" fill="none" stroke="${paleGold}" stroke-width="4"/>
<g fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="4"><rect x="290" y="1375" width="80" height="52" rx="16"/><rect x="610" y="1405" width="80" height="52" rx="16"/></g>
<g fill="${burgundy}" stroke="${paleGold}" stroke-width="4">
  <path d="M480 620 Q540 560 600 620 Q540 690 480 620 Z"/><path d="M500 640 L470 720 M580 640 L610 720" fill="none"/>
</g>
`);

backgrounds.bg_green_room = bgBase('bg_green_room', `
<rect width="1080" height="1920" fill="url(#bg)"/>
<rect x="80" y="300" width="920" height="760" rx="18" fill="#120C10" stroke="${gold}" stroke-opacity="0.5" stroke-width="5"/>
<rect x="120" y="340" width="360" height="680" rx="8" fill="#0A080B" stroke="${gold}" stroke-opacity="0.35" stroke-width="4"/>
<g fill="none" stroke="${gold}" stroke-opacity="0.45" stroke-width="4"><circle cx="300" cy="560" r="150"/><circle cx="300" cy="560" r="118"/><circle cx="200" cy="440" r="26" fill="${paleGold}" fill-opacity="0.5"/><circle cx="400" cy="440" r="26" fill="${paleGold}" fill-opacity="0.5"/><circle cx="210" cy="660" r="22" fill="${paleGold}" fill-opacity="0.35"/><circle cx="390" cy="660" r="22" fill="${paleGold}" fill-opacity="0.35"/></g>
<rect x="540" y="420" width="380" height="320" rx="10" fill="#1A0E13" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<g fill="${paleGold}" fill-opacity="0.22"><rect x="580" y="470" width="140" height="70" rx="6"/><rect x="740" y="470" width="140" height="70" rx="6"/><rect x="580" y="560" width="300" height="18" rx="9"/><rect x="580" y="600" width="220" height="18" rx="9"/></g>
<rect x="160" y="1260" width="760" height="120" rx="14" fill="#1B0D12" stroke="${gold}" stroke-width="5"/>
<rect x="190" y="1380" width="34" height="300" fill="#0D090C" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/><rect x="856" y="1380" width="34" height="300" fill="#0D090C" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<rect x="90" y="1210" width="190" height="130" rx="26" fill="#22101A" stroke="${gold}" stroke-opacity="0.55" stroke-width="5"/><rect x="800" y="1210" width="190" height="130" rx="26" fill="#22101A" stroke="${gold}" stroke-opacity="0.55" stroke-width="5"/>
<g fill="${paleGold}" fill-opacity="0.5"><rect x="330" y="1298" width="90" height="40" rx="6"/><rect x="450" y="1298" width="150" height="40" rx="6"/><rect x="630" y="1298" width="80" height="40" rx="6"/></g>
<rect y="1680" width="1080" height="240" fill="url(#floor)"/>
<g fill="none" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"><path d="M540 0 L540 150"/><path d="M470 150 Q540 230 610 150"/><circle cx="540" cy="165" r="22" fill="${paleGold}" fill-opacity="0.75"/></g>
`);

backgrounds.bg_service_corridor = bgBase('bg_service_corridor', `
<rect width="1080" height="1920" fill="url(#bg)"/>
<path d="M0 0 L0 1920 L330 1920 L410 330 L670 330 L750 1920 L1080 1920 L1080 0 Z" fill="#0E0A0E"/>
<path d="M0 1920 L330 1920 L410 330 L670 330 L750 1920 L1080 1920" fill="none" stroke="${gold}" stroke-opacity="0.5" stroke-width="5"/>
<path d="M410 330 L670 330 L620 130 L460 130 Z" fill="#1A0E13" stroke="${gold}" stroke-opacity="0.6" stroke-width="4"/>
<path d="M460 130 L460 1920 M620 130 L620 1920" stroke="${gold}" stroke-opacity="0.25" stroke-width="3"/>
<g fill="#1B0D12" stroke="${gold}" stroke-opacity="0.6" stroke-width="5">
  <rect x="90" y="560" width="140" height="560" rx="8"/><rect x="850" y="560" width="140" height="560" rx="8"/>
</g>
<g fill="${paleGold}"><circle cx="210" cy="850" r="10"/><circle cx="870" cy="850" r="10"/></g>
<g fill="none" stroke="${paleGold}" stroke-width="4" stroke-opacity="0.8"><path d="M60 430 L60 500"/><path d="M1020 430 L1020 500"/><circle cx="60" cy="410" r="28" fill="${paleGold}" fill-opacity="0.65"/><circle cx="1020" cy="410" r="28" fill="${paleGold}" fill-opacity="0.65"/></g>
<path d="M450 1920 L470 1180 L610 1180 L630 1920 Z" fill="#3A0912" stroke="${paleGold}" stroke-opacity="0.5" stroke-width="4"/>
<g stroke="${gold}" stroke-opacity="0.25" stroke-width="3"><path d="M0 1500 L330 1500"/><path d="M750 1500 L1080 1500"/><path d="M0 1700 L310 1700"/><path d="M770 1700 L1080 1700"/></g>
<g fill="#09070A" stroke="${gold}" stroke-opacity="0.55" stroke-width="4"><path d="M500 330 L500 1100 L580 1100 L580 330 Z" fill="#120B0F"/></g>
<circle cx="540" cy="640" r="62" fill="none" stroke="${paleGold}" stroke-width="5"/><path d="M505 636 Q520 620 540 636 Q560 620 575 636 Q560 656 540 646 Q520 656 505 636 Z" fill="${burgundy}" stroke="${paleGold}" stroke-width="3"/>
`);

backgrounds.bg_lighting_booth = bgBase('bg_lighting_booth', `
<rect width="1080" height="1920" fill="url(#bg)"/>
<rect x="470" y="190" width="520" height="640" rx="12" fill="#0A080B" stroke="${gold}" stroke-opacity="0.6" stroke-width="6"/>
<rect x="500" y="220" width="460" height="580" rx="6" fill="url(#curtain)"/>
<path d="M500 220 L960 220 L960 340 L500 430 Z" fill="${paleGold}" fill-opacity="0.16"/>
<path d="M620 800 L540 220 M840 800 L900 220" stroke="${paleGold}" stroke-opacity="0.35" stroke-width="4"/>
<rect x="60" y="1010" width="960" height="410" rx="22" fill="#130C10" stroke="${gold}" stroke-width="6"/>
<rect x="100" y="1050" width="880" height="150" rx="10" fill="#0B080B" stroke="${gold}" stroke-opacity="0.4" stroke-width="4"/>
<g fill="${paleGold}" fill-opacity="0.8"><circle cx="170" cy="1125" r="24"/><circle cx="250" cy="1125" r="24"/><circle cx="330" cy="1125" r="24"/><circle cx="410" cy="1125" r="24"/><rect x="480" y="1100" width="200" height="50" rx="8" fill-opacity="0.45"/><rect x="720" y="1100" width="210" height="50" rx="8" fill-opacity="0.45"/></g>
<g stroke="${gold}" stroke-width="4" stroke-opacity="0.6"><path d="M130 1260 L130 1360"/><path d="M200 1260 L200 1360"/><path d="M270 1260 L270 1360"/><path d="M340 1260 L340 1360"/><path d="M410 1260 L410 1360"/></g>
<g fill="${burgundy}" stroke="${paleGold}" stroke-width="4"><rect x="120" y="1290" width="62" height="34" rx="8"/><rect x="190" y="1320" width="62" height="34" rx="8"/><rect x="260" y="1270" width="62" height="34" rx="8"/><rect x="330" y="1310" width="62" height="34" rx="8"/><rect x="400" y="1280" width="62" height="34" rx="8"/></g>
<g fill="#0B080B" stroke="${gold}" stroke-opacity="0.55" stroke-width="4"><rect x="520" y="1260" width="380" height="110" rx="10"/></g>
<g fill="${paleGold}" fill-opacity="0.3"><rect x="550" y="1290" width="90" height="14" rx="7"/><rect x="660" y="1290" width="140" height="14" rx="7"/><rect x="820" y="1290" width="50" height="14" rx="7"/><rect x="550" y="1326" width="200" height="14" rx="7"/></g>
<g fill="none" stroke="${gold}" stroke-width="5"><path d="M155 900 L155 850 Q155 820 185 820 Q215 820 215 850 L215 900" stroke-opacity="0.7"/><circle cx="185" cy="905" r="10" fill="${burgundy}"/></g>
<rect x="110" y="760" width="150" height="190" rx="10" fill="#0E0A0D" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<g fill="${paleGold}" fill-opacity="0.6"><circle cx="142" cy="802" r="7"/><circle cx="185" cy="802" r="7"/><circle cx="228" cy="802" r="7"/></g>
<rect y="1660" width="1080" height="260" fill="url(#floor)"/>
<g fill="none" stroke="${paleGold}" stroke-width="4" stroke-opacity="0.7"><circle cx="910" cy="520" r="40" fill="${paleGold}" fill-opacity="0.25"/></g>
`);

backgrounds.bg_prompt_desk = bgBase('bg_prompt_desk', `
<rect width="1080" height="1920" fill="url(#bg)"/>
<ellipse cx="760" cy="760" rx="420" ry="460" fill="url(#glow)"/>
<rect x="70" y="230" width="520" height="560" rx="14" fill="#110B0F" stroke="${gold}" stroke-opacity="0.5" stroke-width="5"/>
<g fill="${burgundy}" stroke="${paleGold}" stroke-width="3" stroke-opacity="0.6"><rect x="110" y="280" width="120" height="170" rx="6"/><rect x="260" y="280" width="130" height="110" rx="6"/><rect x="420" y="280" width="120" height="200" rx="6"/><rect x="120" y="520" width="170" height="90" rx="6"/><rect x="340" y="540" width="200" height="120" rx="6"/></g>
<g fill="${paleGold}" fill-opacity="0.25"><rect x="132" y="310" width="76" height="12" rx="6"/><rect x="132" y="340" width="60" height="10" rx="5"/><rect x="282" y="310" width="86" height="12" rx="6"/><rect x="442" y="310" width="76" height="12" rx="6"/></g>
<path d="M770 700 L770 610 Q770 560 820 560 Q870 560 870 610 L870 700" fill="none" stroke="${gold}" stroke-width="7"/>
<path d="M760 700 L880 700 L940 800 L700 800 Z" fill="#2B0912" stroke="${paleGold}" stroke-width="5"/>
<ellipse cx="820" cy="810" rx="180" ry="30" fill="${paleGold}" fill-opacity="0.25"/>
<rect x="60" y="1010" width="960" height="110" rx="14" fill="#2A0A12" stroke="${gold}" stroke-width="6"/>
<rect x="90" y="1110" width="40" height="610" fill="#100A0D" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/><rect x="950" y="1110" width="40" height="610" fill="#100A0D" stroke="${gold}" stroke-opacity="0.5" stroke-width="4"/>
<rect x="180" y="900" width="470" height="150" rx="12" fill="#170D12" stroke="${paleGold}" stroke-width="6"/>
<rect x="210" y="930" width="410" height="86" rx="6" fill="#0B080B" stroke="${gold}" stroke-opacity="0.55" stroke-width="4"/>
<path d="M415 930 L415 1016" stroke="${gold}" stroke-width="4"/>
<path d="M398 975 Q415 990 432 975" fill="none" stroke="${paleGold}" stroke-width="5"/>
<g transform="rotate(-7 760 990)"><rect x="690" y="950" width="170" height="110" rx="6" fill="#E9D8B8" fill-opacity="0.85"/><g stroke="#5A0F1E" stroke-width="4"><path d="M712 978 L838 978"/><path d="M712 998 L820 998"/><path d="M712 1018 L846 1018"/><path d="M712 1038 L790 1038"/></g></g>
<g fill="${burgundy}" stroke="${paleGold}" stroke-width="4"><rect x="690" y="860" width="26" height="90" rx="5"/></g>
<path d="M900 950 Q930 970 900 990" fill="none" stroke="${paleGold}" stroke-width="5"/>
<path d="M840 890 L930 890 L930 960 L840 960 Z" fill="${burgundy}" stroke="${paleGold}" stroke-width="4"/>
<path d="M860 815 L860 870 Q885 890 910 870 L910 815" fill="none" stroke="${gold}" stroke-width="5"/>
<circle cx="885" cy="800" r="12" fill="${paleGold}"/>
<path d="M540 1190 Q570 1240 540 1300 Q510 1240 540 1190 Z" fill="${burgundy}" stroke="${paleGold}" stroke-width="4"/>
<g fill="${paleGold}" fill-opacity="0.35"><rect x="350" y="1720" width="380" height="18" rx="9"/></g>
`);

backgrounds.bg_main_stage = bgBase('bg_main_stage', `
${curtainPanel(0, 340, 0, 1300)}
${curtainPanel(740, 340, 0, 1300)}
<path d="M340 0 Q540 120 740 0 L740 210 Q540 330 340 210 Z" fill="url(#curtain)" stroke="${gold}" stroke-width="5" stroke-opacity="0.7"/>
<path d="M400 260 Q540 450 680 260" fill="none" stroke="${paleGold}" stroke-width="5"/>
<ellipse cx="540" cy="1140" rx="330" ry="130" fill="${paleGold}" fill-opacity="0.22"/>
<ellipse cx="540" cy="1160" rx="210" ry="70" fill="${paleGold}" fill-opacity="0.28"/>
<path d="M250 1430 L250 850 L290 850 L290 1430 Z M790 1430 L790 850 L830 850 L830 1430 Z" fill="#0B080B" stroke="${gold}" stroke-opacity="0.6" stroke-width="4"/>
<path d="M250 850 L250 780 Q540 650 830 780 L830 850 Z" fill="#100B0F" stroke="${gold}" stroke-width="5"/>
<path d="M300 850 Q540 730 780 850" fill="none" stroke="${paleGold}" stroke-opacity="0.6" stroke-width="4"/>
<g fill="${paleGold}"><circle cx="300" cy="820" r="10"/><circle cx="390" cy="790" r="10"/><circle cx="480" cy="775" r="10"/><circle cx="600" cy="775" r="10"/><circle cx="690" cy="790" r="10"/><circle cx="780" cy="820" r="10"/></g>
<rect y="1370" width="1080" height="550" fill="url(#floor)"/>
<g stroke="${gold}" stroke-opacity="0.22" stroke-width="3">
  <path d="M0 1500 L1080 1500"/><path d="M0 1650 L1080 1650"/><path d="M0 1810 L1080 1810"/><path d="M360 1370 L180 1920"/><path d="M720 1370 L900 1920"/><path d="M540 1370 L540 1920"/>
</g>
<g fill="none" stroke="${gold}" stroke-opacity="0.4" stroke-width="4"><circle cx="130" cy="500" r="44"/><circle cx="950" cy="500" r="44"/><path d="M100 500 Q130 470 160 500 Q130 530 100 500 M920 500 Q950 470 980 500 Q950 530 920 500"/></g>
`);

ensure('assets/backgrounds');
for (const [id, svg] of Object.entries(backgrounds)) {
  fs.writeFileSync(`assets/backgrounds/${id}.svg`, svg + '\n', 'utf8');
}

// ---------- Characters ----------
const EXPRESSIONS = ['neutral', 'warm', 'amused', 'surprised', 'concerned', 'guarded', 'vulnerable', 'blush'];
const charStyles = {
  wren: { body: '#17101A', trim: '#5A0F1E', accent: '#D4A24C', hair: 'short', label: 'Wren Okafor' },
  theo: { body: '#2B1018', trim: '#D4A24C', accent: '#F0D58A', hair: 'swept', label: 'Theo Calloway' },
  dahlia: { body: '#140C12', trim: '#7A1F35', accent: '#D4A24C', hair: 'bob', label: 'Dahlia Reyes' },
  milo: { body: '#24130F', trim: '#4A1420', accent: '#D4A24C', hair: 'curls', label: 'Milo Quintero' },
};

function faceFeatures(expr) {
  const eyeL = 262, eyeR = 338, eyeY = 258, mouthY = 322;
  switch (expr) {
    case 'neutral':
      return `<path d="M${eyeL - 16} ${eyeY} L${eyeL + 16} ${eyeY} M${eyeR - 16} ${eyeY} L${eyeR + 16} ${eyeY}" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M282 ${mouthY} L318 ${mouthY}" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
    case 'warm':
      return `<path d="M${eyeL - 16} ${eyeY} Q${eyeL} ${eyeY - 18} ${eyeL + 16} ${eyeY}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M${eyeR - 16} ${eyeY} Q${eyeR} ${eyeY - 18} ${eyeR + 16} ${eyeY}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M274 ${mouthY - 4} Q300 ${mouthY + 24} 326 ${mouthY - 4}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/>`;
    case 'amused':
      return `<path d="M${eyeL - 16} ${eyeY + 2} L${eyeL + 16} ${eyeY} M${eyeR - 16} ${eyeY} Q${eyeR} ${eyeY - 20} ${eyeR + 16} ${eyeY}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M276 ${mouthY} Q306 ${mouthY + 16} 332 ${mouthY - 10}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/>`;
    case 'surprised':
      return `<circle cx="${eyeL}" cy="${eyeY}" r="11" fill="#F6EBDD"/><circle cx="${eyeR}" cy="${eyeY}" r="11" fill="#F6EBDD"/><ellipse cx="300" cy="${mouthY + 6}" rx="11" ry="14" fill="none" stroke="#F6EBDD" stroke-width="6"/>`;
    case 'concerned':
      return `<path d="M${eyeL - 16} ${eyeY - 8} L${eyeL + 14} ${eyeY + 4} M${eyeR - 14} ${eyeY + 4} L${eyeR + 16} ${eyeY - 8}" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M278 ${mouthY + 8} Q300 ${mouthY - 8} 322 ${mouthY + 8}" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
    case 'guarded':
      return `<path d="M${eyeL - 18} ${eyeY - 6} L${eyeL + 16} ${eyeY} M${eyeR - 16} ${eyeY} L${eyeR + 18} ${eyeY - 6}" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M280 ${mouthY + 4} L320 ${mouthY + 4}" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/>`;
    case 'vulnerable':
      return `<path d="M${eyeL - 14} ${eyeY} Q${eyeL} ${eyeY - 12} ${eyeL + 14} ${eyeY}" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/><path d="M${eyeR - 14} ${eyeY} Q${eyeR} ${eyeY - 12} ${eyeR + 14} ${eyeY}" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/><path d="M282 ${mouthY + 8} Q300 ${mouthY - 4} 318 ${mouthY + 8}" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
    case 'blush':
      return `<path d="M${eyeL - 15} ${eyeY + 2} Q${eyeL} ${eyeY - 12} ${eyeL + 15} ${eyeY + 2}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M${eyeR - 15} ${eyeY + 2} Q${eyeR} ${eyeY - 12} ${eyeR + 15} ${eyeY + 2}" fill="none" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><ellipse cx="232" cy="300" rx="22" ry="11" fill="#D98B8B" fill-opacity="0.75"/><ellipse cx="368" cy="300" rx="22" ry="11" fill="#D98B8B" fill-opacity="0.75"/><path d="M282 ${mouthY} Q300 ${mouthY + 12} 318 ${mouthY}" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

function hairSvg(type) {
  switch (type) {
    case 'short':
      return `<path d="M208 240 Q200 128 300 112 Q400 124 392 246 Q380 180 300 172 Q228 178 208 240 Z" fill="#0B080B" stroke="#D4A24C" stroke-opacity="0.55" stroke-width="4"/>`;
    case 'swept':
      return `<path d="M204 246 Q194 130 278 112 Q380 90 404 212 Q370 166 314 166 Q250 160 228 220 Z" fill="#140B0A" stroke="#D4A24C" stroke-opacity="0.55" stroke-width="4"/><path d="M270 122 Q344 114 390 188" fill="none" stroke="#D4A24C" stroke-opacity="0.6" stroke-width="4"/>`;
    case 'bob':
      return `<path d="M198 302 Q178 134 300 110 Q422 134 402 302 L372 302 Q388 206 300 176 Q212 206 228 302 Z" fill="#0E0A0C" stroke="#D4A24C" stroke-opacity="0.55" stroke-width="4"/><path d="M208 244 L392 244" stroke="#D4A24C" stroke-opacity="0.25" stroke-width="4"/>`;
    case 'curls':
      return `<g fill="#160C0B" stroke="#D4A24C" stroke-opacity="0.5" stroke-width="4"><circle cx="232" cy="196" r="42"/><circle cx="280" cy="150" r="46"/><circle cx="340" cy="150" r="44"/><circle cx="382" cy="202" r="40"/><circle cx="210" cy="250" r="32"/><circle cx="396" cy="252" r="30"/></g>`;
    default:
      return '';
  }
}

function npcSvg(key, expr) {
  const st = charStyles[key];
  const extras = {
    wren: `<path d="M196 540 L300 640 L250 690 L150 600 Z" fill="#0B080B" stroke="${gold}" stroke-opacity="0.7" stroke-width="5"/><path d="M404 540 L300 640 L350 690 L450 600 Z" fill="#0B080B" stroke="${gold}" stroke-opacity="0.7" stroke-width="5"/><path d="M300 640 L300 800" stroke="${st.accent}" stroke-width="6"/><circle cx="396" cy="716" r="11" fill="${st.accent}"/>`,
    theo: `<path d="M190 538 L300 650 L250 704 L144 604 Z" fill="#3A1420" stroke="${paleGold}" stroke-width="5"/><path d="M410 538 L300 650 L350 704 L456 604 Z" fill="#3A1420" stroke="${paleGold}" stroke-width="5"/><circle cx="426" cy="720" r="12" fill="${paleGold}"/><path d="M300 650 L300 800" stroke="${paleGold}" stroke-width="5"/>`,
    dahlia: `<path d="M188 536 L300 652 L250 704 L140 600 Z" fill="#1A0E15" stroke="${gold}" stroke-width="5"/><path d="M412 536 L300 652 L350 704 L460 600 Z" fill="#1A0E15" stroke="${gold}" stroke-width="5"/><g fill="none" stroke="${paleGold}" stroke-width="6"><circle cx="262" cy="258" r="34"/><circle cx="338" cy="258" r="34"/><path d="M296 258 L304 258"/></g><rect x="390" y="636" width="66" height="92" rx="8" fill="#F0D58A" fill-opacity="0.85" stroke="${gold}" stroke-width="4"/><path d="M410 660 L438 660 M410 684 L430 684" stroke="#2B0912" stroke-width="5"/>`,
    milo: `<path d="M190 538 L300 650 L250 704 L144 604 Z" fill="#2C1911" stroke="${gold}" stroke-width="5"/><path d="M410 538 L300 650 L350 704 L456 604 Z" fill="#2C1911" stroke="${gold}" stroke-width="5"/><path d="M300 650 L300 800" stroke="${gold}" stroke-width="5"/><path d="M300 650 Q380 700 430 660" fill="none" stroke="${paleGold}" stroke-width="5"/><circle cx="430" cy="660" r="10" fill="${paleGold}"/><circle cx="276" cy="720" r="7" fill="${paleGold}"/><circle cx="276" cy="746" r="7" fill="${paleGold}"/>`,
  }[key];
  const clip = {
    wren: `<clipPath id="bodyClip"><path d="M110 800 L140 590 Q180 520 245 500 L355 500 Q420 520 460 590 L490 800 Z"/></clipPath>`,
    theo: `<clipPath id="bodyClip"><path d="M80 800 L124 590 Q180 512 250 496 L350 496 Q420 512 476 590 L520 800 Z"/></clipPath>`,
    dahlia: `<clipPath id="bodyClip"><path d="M110 800 L138 592 Q188 516 250 500 L350 500 Q412 516 462 592 L490 800 Z"/></clipPath>`,
    milo: `<clipPath id="bodyClip"><path d="M120 800 L146 590 Q192 522 250 502 L350 502 Q408 522 454 590 L480 800 Z"/></clipPath>`,
  }[key];
  const faceOnly = (key === 'dahlia') ? '' : faceFeatures(expr);
  const dahliaEyes = ['guarded', 'concerned', 'vulnerable'].includes(expr)
    ? `<path d="M236 256 L286 260 M314 260 L364 256" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M238 258 L284 258 M316 258 L362 258" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
  const dahliaMouth = {
    neutral: `<path d="M284 326 L316 326" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`,
    warm: `<path d="M278 320 Q300 344 322 320" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`,
    amused: `<path d="M280 326 Q306 336 328 314" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`,
    surprised: `<ellipse cx="300" cy="330" rx="10" ry="13" fill="none" stroke="#F6EBDD" stroke-width="6"/>`,
    concerned: `<path d="M282 334 Q300 320 318 334" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`,
    guarded: `<path d="M282 330 L318 330" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/>`,
    vulnerable: `<path d="M282 334 Q300 322 318 334" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`,
    blush: `<path d="M282 326 Q300 338 318 326" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/><ellipse cx="230" cy="300" rx="22" ry="10" fill="#D98B8B" fill-opacity="0.75"/><ellipse cx="370" cy="300" rx="22" ry="10" fill="#D98B8B" fill-opacity="0.75"/>`,
  }[expr];
  const dahliaUnease = ['guarded', 'concerned', 'vulnerable'].includes(expr) ? `<path d="M238 228 L284 240 M362 228 L316 240" stroke="#F6EBDD" stroke-width="5" stroke-linecap="round"/>` : `<path d="M238 232 Q262 222 286 232 M314 232 Q338 222 362 232" fill="none" stroke="#F6EBDD" stroke-width="5" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" role="img" aria-label="${st.label} ${expr}">
<defs>
  <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.body}"/><stop offset="1" stop-color="#070609"/></linearGradient>
  <radialGradient id="rim" cx="50%" cy="34%" r="58%"><stop offset="0" stop-color="${st.accent}" stop-opacity="0.28"/><stop offset="1" stop-color="${st.accent}" stop-opacity="0"/></radialGradient>
  ${clip}
</defs>
<ellipse cx="300" cy="420" rx="250" ry="360" fill="url(#rim)"/>
<path d="${key === 'theo' ? 'M80 800 L124 590 Q180 512 250 496 L350 496 Q420 512 476 590 L520 800 Z' : key === 'milo' ? 'M120 800 L146 590 Q192 522 250 502 L350 502 Q408 522 454 590 L480 800 Z' : key === 'dahlia' ? 'M110 800 L138 592 Q188 516 250 500 L350 500 Q412 516 462 592 L490 800 Z' : 'M110 800 L140 590 Q180 520 245 500 L355 500 Q420 520 460 590 L490 800 Z'}" fill="url(#body)" stroke="${gold}" stroke-width="7"/>
<g clip-path="url(#bodyClip)">
  <path d="M150 800 Q190 620 300 610 Q410 620 450 800 Z" fill="${st.trim}" fill-opacity="0.7"/>
  <path d="M300 610 L300 800" stroke="${st.accent}" stroke-width="5" stroke-opacity="0.7"/>
</g>
<path d="M258 470 L258 540 Q300 566 342 540 L342 470 Z" fill="${st.body}" stroke="${gold}" stroke-opacity="0.6" stroke-width="5"/>
<ellipse cx="300" cy="278" rx="106" ry="140" fill="${st.body}" stroke="${gold}" stroke-width="7"/>
<path d="M216 330 Q220 398 300 432 Q380 398 384 330" fill="none" stroke="${st.accent}" stroke-opacity="0.2" stroke-width="4"/>
${hairSvg(st.hair)}
${extras}
${faceOnly}
${key === 'dahlia' ? dahliaUnease + dahliaEyes + dahliaMouth : ''}
</svg>
`;
}

ensure('assets/characters');
for (const key of Object.keys(charStyles)) {
  for (const expr of EXPRESSIONS) {
    fs.writeFileSync(`assets/characters/${key}_${expr}.svg`, npcSvg(key, expr) + '\n', 'utf8');
  }
}

// Protagonist paper-doll outfit silhouettes
const outfitDefs = {
  outfit_debut: { coat: '#170F14', lapel: '#5A0F1E', trim: '#D4A24C', sash: '#3A0912' },
  outfit_celestes_coat: { coat: '#5A0F1E', lapel: '#7A1F35', trim: '#F0D58A', sash: '#2B0912' },
  outfit_gilded_masque: { coat: '#3A0912', lapel: '#5A0F1E', trim: '#F0D58A', sash: '#D4A24C', mask: true },
  outfit_bonus_starlight: { coat: '#1B2238', lapel: '#2A365A', trim: '#F0D58A', sash: '#0B0A0C' },
  outfit_bonus_velvet_rose: { coat: '#7A1F35', lapel: '#9A2E48', trim: '#F0D58A', sash: '#3A0912' },
};
function protagonistSvg(id, st) {
  const mask = st.mask ? `<path d="M214 246 Q300 214 386 246 Q386 296 300 312 Q214 296 214 246 Z" fill="${paleGold}" stroke="#3A0912" stroke-width="5"/><path d="M244 258 Q268 242 292 258 Q268 274 244 258 M308 258 Q332 242 356 258 Q332 274 308 258" fill="#2B0912"/>` : `<path d="M258 258 L282 258 M318 258 L342 258" stroke="#F6EBDD" stroke-width="7" stroke-linecap="round"/><path d="M282 322 Q300 336 318 322" fill="none" stroke="#F6EBDD" stroke-width="6" stroke-linecap="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" role="img" aria-label="Protagonist ${id}">
<defs>
  <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.coat}"/><stop offset="1" stop-color="#08070A"/></linearGradient>
  <radialGradient id="glow" cx="50%" cy="35%" r="60%"><stop offset="0" stop-color="${gold}" stop-opacity="0.3"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient>
  <clipPath id="coatClip"><path d="M96 800 L136 586 Q190 510 250 494 L350 494 Q410 510 464 586 L504 800 Z"/></clipPath>
</defs>
<ellipse cx="300" cy="420" rx="250" ry="360" fill="url(#glow)"/>
<path d="M96 800 L136 586 Q190 510 250 494 L350 494 Q410 510 464 586 L504 800 Z" fill="url(#coat)" stroke="${gold}" stroke-width="7"/>
<g clip-path="url(#coatClip)">
  <path d="M154 800 Q196 610 300 598 Q404 610 446 800 Z" fill="${st.lapel}" fill-opacity="0.85"/>
  <path d="M300 598 L300 800" stroke="${st.trim}" stroke-width="6"/>
  <path d="M200 800 Q240 660 300 640 Q360 660 400 800 Z" fill="${st.sash}" fill-opacity="0.55"/>
  <path d="M128 640 Q180 570 250 560" fill="none" stroke="${st.trim}" stroke-width="5" stroke-opacity="0.7"/>
  <path d="M472 640 Q420 570 350 560" fill="none" stroke="${st.trim}" stroke-width="5" stroke-opacity="0.7"/>
</g>
<path d="M256 470 L256 538 Q300 566 344 538 L344 470 Z" fill="#151016" stroke="${gold}" stroke-width="5"/>
<ellipse cx="300" cy="278" rx="106" ry="140" fill="#171016" stroke="${gold}" stroke-width="7"/>
<path d="M206 250 Q190 130 300 110 Q410 130 394 250 Q374 176 300 166 Q226 176 206 250 Z" fill="#0D0A0D" stroke="${gold}" stroke-opacity="0.6" stroke-width="5"/>
<path d="M226 168 Q300 128 374 170" fill="none" stroke="${st.trim}" stroke-width="5"/>
${mask}
<g fill="${st.trim}"><circle cx="198" cy="596" r="10"/><circle cx="402" cy="596" r="10"/><circle cx="300" cy="698" r="10"/></g>
<path d="M212 560 L300 660 L240 706" fill="none" stroke="${st.trim}" stroke-width="5"/>
<path d="M388 560 L300 660 L360 706" fill="none" stroke="${st.trim}" stroke-width="5"/>
</svg>
`;
}
for (const [id, st] of Object.entries(outfitDefs)) {
  fs.writeFileSync(`assets/characters/protagonist_${id}.svg`, protagonistSvg(id, st) + '\n', 'utf8');
}

// App icon
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A0912"/><stop offset="1" stop-color="#0B0A0C"/></linearGradient>
  <radialGradient id="g" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="#F0D58A" stop-opacity="0.35"/><stop offset="1" stop-color="#F0D58A" stop-opacity="0"/></radialGradient>
</defs>
<rect width="512" height="512" rx="108" fill="url(#bg)"/>
<rect x="28" y="28" width="456" height="456" rx="88" fill="none" stroke="#D4A24C" stroke-width="8"/>
<ellipse cx="256" cy="240" rx="210" ry="210" fill="url(#g)"/>
<path d="M126 240 Q256 150 386 240 Q386 330 256 366 Q126 330 126 240 Z" fill="#5A0F1E" stroke="#F0D58A" stroke-width="10"/>
<path d="M166 248 Q204 216 246 248 Q204 282 166 248 M266 248 Q308 216 346 248 Q308 282 266 248" fill="#0B0A0C" stroke="#F0D58A" stroke-width="6"/>
<path d="M128 372 Q256 452 384 372" fill="none" stroke="#D4A24C" stroke-width="10" stroke-linecap="round"/>
<path d="M160 404 Q256 468 352 404" fill="none" stroke="#F0D58A" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
<circle cx="256" cy="102" r="12" fill="#F0D58A"/>
</svg>
`;
fs.writeFileSync('icon.svg', icon, 'utf8');

const bgCount = fs.readdirSync('assets/backgrounds').filter((f) => f.endsWith('.svg')).length;
const charCount = fs.readdirSync('assets/characters').filter((f) => f.endsWith('.svg')).length;
console.log(`backgrounds=${bgCount} characterSvgs=${charCount} icon=icon.svg`);
