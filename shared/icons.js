// Bộ hình vẽ cho nút (docs/09-nut-bam.md). Vẽ tay bằng SVG, khung 48 x 48, viền mực cùng nét với hình trong game.
const INK = '#2b2118', S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, f = '#fff', x = '') => `<path d="${d}" fill="${f}" ${S} ${x}/>`, c = (x, y, r, f = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S}/>`;
/** Nét rỗng: viền mực dày ở dưới, nét màu ở trên. */
const cham = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#ff5a4a"/>`;
const l = (d, f = '#fff', w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const spin = (n, f, x = 24, y = 24) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n} ${x} ${y})">${f}</g>`).join('');
const star = (x, y, r, f = '#ffd640', r2 = r * 0.5) => p('M' + Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r2 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z', f);
const CLOUD = 'M13 33 A8 8 0 0 1 13 18 A11 11 0 0 1 33 14 A9.5 9.5 0 0 1 36 33Z';
const hat = (x, y, w, f = '#f4d58a', band = '#c98a2c') => p(`M${x - w} ${y} Q${x} ${y + w * 0.42} ${x + w} ${y} L${x + w * 0.1} ${y - w * 0.86} Q${x} ${y - w} ${x - w * 0.1} ${y - w * 0.86}Z`, f) + `<path d="M${x - w * 0.58} ${y - w * 0.32} Q${x} ${y - w * 0.02} ${x + w * 0.58} ${y - w * 0.32}" fill="none" stroke="${band}" stroke-width="2.4" stroke-linecap="round"/>`;
const sun = (f) => spin(8, p('M24 3 L28 11 L20 11Z', '#ff9f2e')) + c(24, 24, 10.5, f);

const ART = {
  // giờ trong ngày
  day: () => sun('#ffd640'),
  dawn: () => `<g transform="translate(0 7)">${[-72, -36, 0, 36, 72].map((a) => `<g transform="rotate(${a} 24 27)">${p('M24 5 L28 13 L20 13Z', '#ff9f2e')}</g>`).join('')}${p('M12 27 A12 12 0 0 1 36 27Z', '#ffd640')}${l('M5 31 H43', '#ff8fa8', 3.5)}</g>`,
  dusk: () => p('M10 27 A14 14 0 0 1 38 27Z', '#ff7a3c') + l('M5 30 H43', '#ffc65c', 3.5) + l('M13 39 H35', '#ffc65c', 3.5),
  night: () => p('M28 5 A19 19 0 1 0 43 32 A16 16 0 0 1 28 5Z', '#ffe58a') + star(37, 13, 7, '#fff'),
  // mùa
  xuan: () => spin(5, p('M24 23 C14 17 16 5 24 7 C32 5 34 17 24 23Z', '#ff9dbd')) + c(24, 24, 4.5, '#ffd640'),
  ha: () => p('M4 17 H44 A20 20 0 0 1 4 17Z', '#3fae4a') + p('M9 17 H39 A15 15 0 0 1 9 17Z', '#ff5a4a') + [[18, 22], [24, 26], [30, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.7" ry="2.5" fill="${INK}"/>`).join(''),
  thu: () => p('M24 4 L29 12 L37 10 L35 19 L43 23 L34 28 L35 36 L26 33 L24 44 L22 33 L13 36 L14 28 L5 23 L13 19 L11 10 L19 12Z', '#ff9a2e') + `<path d="M24 14 V32 M24 26 L17 20 M24 26 L31 20" fill="none" stroke="#b8551c" stroke-width="2.4" stroke-linecap="round"/>`,
  dong: () => l('M24 5 V43 M7.5 14.5 L40.5 33.5 M40.5 14.5 L7.5 33.5 M19 8 L24 13 L29 8 M19 40 L24 35 L29 40', '#dff4ff', 3.4),
  // lễ
  tet: () => p('M11 5 H37 V43 H11Z', '#e8352a') + p('M11 5 H37 L24 20Z', '#ff6a4a') + c(24, 25, 6, '#ffd640'),
  trungthu: () => star(24, 24, 20, '#ff5a4a', 9) + c(24, 25, 5.5, '#ffd640'),
  halloween: () => p('M22 13 Q21 6 27 4 L29 8 Q26 9 27 13Z', '#4b9e46') + p('M24 13 C6 8 2 24 7 34 C11 43 19 41 24 41 C29 41 37 43 41 34 C46 24 42 8 24 13Z', '#ff8a24') + `<path d="M13 22 L20 25 L13 28Z M35 22 L28 25 L35 28Z M13 33 L18 31 L21 34 L24 31 L27 34 L30 31 L35 33 Q24 41 13 33Z" fill="${INK}"/>`,
  noel: () => p('M20 38 H28 V45 H20Z', '#9a5a30') + p('M24 9 L40 39 H8Z', '#3fa550') + c(20, 32, 2.6, '#ff5a4a') + c(28, 27, 2.6, '#6fd0ff') + star(24, 9, 7),
  // thời tiết
  sun: () => sun('#ffd640'),
  cloud: () => `<g transform="translate(5 -5) scale(.9)">${sun('#ffd640')}</g><g transform="translate(-1 7)">${p(CLOUD)}</g>`,
  rain: () => `<g transform="translate(0 -5)">${p(CLOUD, '#dcebf7')}</g>` + l('M15 34 L12 42 M25 34 L22 42 M35 34 L32 42', '#4db4ff', 3),
  storm: () => `<g transform="translate(0 -5)">${p(CLOUD, '#a9b5cf')}</g>` + p('M27 22 L15 35 H22 L19 46 L33 31 H25Z', '#ffd640'),
  wind: () => l('M5 17 H28 A6 6 0 1 0 22 11 M5 26 H37 A6.5 6.5 0 1 1 31 33 M5 35 H19', '#c4f0ff', 3.6),
  snow: () => `<g transform="translate(0 -6)">${p(CLOUD, '#e8f4fb')}</g>` + c(13, 37, 3.6) + c(24, 41, 3.6) + c(35, 37, 3.6),
  fog: () => l('M9 13 H34 M14 22 H42 M6 31 H33 M16 40 H39', '#dbe6ee', 3.8),
  // việc
  soundOn: () => p('M5 18 H13 L25 8 V40 L13 30 H5Z') + l('M31 18 Q35 24 31 30 M37 12 Q45 24 37 36', '#ffd640', 3.4),
  soundOff: () => p('M5 18 H13 L25 8 V40 L13 30 H5Z') + l('M32 19 L42 29 M42 19 L32 29', '#ff6a5a', 3.6),
  full: () => l('M7 17 V7 H17 M31 7 H41 V17 M41 31 V41 H31 M17 41 H7 V31', '#fff', 4),
  shrink: () => l('M17 7 V17 H7 M31 7 V17 H41 M31 41 V31 H41 M17 41 V31 H7', '#fff', 4),
  cog: () => spin(8, p('M20 2.500 H28 L30 13 H18Z', '#dfe7ee')) + c(24, 24, 14, '#dfe7ee') + c(24, 24, 5.5, '#ffd640'),
  note: () => l('M18 35 V12 L39 7 V30', '#fff', 4) + `<ellipse cx="13.500" cy="36" rx="7" ry="5.500" fill="#ffd640" ${S}/><ellipse cx="34.500" cy="31" rx="7" ry="5.500" fill="#ffd640" ${S}/>`,
  disc: () => c(24, 24, 19, '#4a3f58') + `<circle cx="24" cy="24" r="12.500" fill="none" stroke="#8d7fa3" stroke-width="2"/>` + c(24, 24, 7, '#ff6a4a') + c(24, 24, 1.6),
  prev: () => p('M38 8 V40 L16 24Z') + p('M9 9 H15 V39 H9Z'),
  next: () => p('M10 8 V40 L32 24Z') + p('M33 9 H39 V39 H33Z'),
  minus: () => p('M8 19 H40 V29 H8Z'),
  plus: () => p('M19 8 H29 V19 H40 V29 H29 V40 H19 V29 H8 V19 H19Z'),
  pause: () => p('M11 8 H20 V40 H11Z M28 8 H37 V40 H28Z'),
  play: () => p('M13 7 Q13 4 16 6 L40 22 Q43 24 40 26 L16 42 Q13 44 13 41Z'),
  retry: () => l('M37 16 A15.5 15.5 0 1 0 39.5 27', '#fff', 4.6) + p('M42 6 V20 H28Z'),
  home: () => p('M9 23 V41 H39 V23Z', '#ffe9c2') + p('M20 41 V29 H28 V41Z', '#c8743a') + p('M24 5 L45 24 L40 28 L24 14 L8 28 L3 24Z', '#ff6a4a'),
  swap: () => l('M7 17 H33', '#fff', 4.6) + p('M30 7 L43 17 L30 27Z') + l('M41 33 H15', '#fff', 4.6) + p('M18 23 L5 33 L18 43Z'),
  back: () => l('M17 9 L7 19 L17 29 M8 19 H30 A9.5 9.5 0 0 1 30 38 H18', '#fff', 4.6),
  check: () => l('M8 25 L19 36 L40 12', '#fff', 6),
  fix: () => p('M30 5 A12 12 0 0 0 19 21 L5 35 A5.5 5.5 0 0 0 13 43 L27 29 A12 12 0 0 0 42 16 L34 21 L27 14Z', '#e6edf2'),
  motion: () => `<g transform="rotate(-14 24 24)">${p('M16 6 H32 Q34 6 34 8 V40 Q34 42 32 42 H16 Q14 42 14 40 V8 Q14 6 16 6Z', '#3d4a66')}${p('M18.5 11 H29.5 V34 H18.5Z', '#8fe0ff')}</g>` + l('M6 13 Q2 21 6 29 M42 19 Q46 27 42 35', '#ffd640', 3),
  pad: () => p('M14 13 H34 Q43 13 45 27 Q47 40 40 40 Q36 40 31 32 H17 Q12 40 8 40 Q1 40 3 27 Q5 13 14 13Z', '#e6edf2') + l('M11 22.500 H19 M15 18.500 V26.500', '#ff6a4a', 2.6) + c(31, 25, 2.8, '#ffd640') + c(37, 20, 2.8, '#7be05a'),
  center: () => c(24, 24, 15) + c(24, 24, 7.5, '#ff6a4a') + l('M24 3 V11 M24 37 V45 M3 24 H11 M37 24 H45', '#fff', 2.6),
  flag: () => p('M9 5 H14 V44 H9Z', '#c8743a') + p('M14 7 H42 V29 H14Z') + `<path d="M15.500 8.500 H22.500 V14.500 H15.500Z M29.500 8.500 H36 V14.500 H29.500Z M22.500 14.500 H29.500 V21 H22.500Z M36 14.500 H40.500 V21 H36Z M15.500 21 H22.500 V27.500 H15.500Z M29.500 21 H36 V27.500 H29.500Z" fill="${INK}"/>`,
  map: () => p('M5 11 L17 6 L31 11 L43 6 V37 L31 42 L17 37 L5 42Z', '#ffeec2') + p('M17 6 L31 11 V42 L17 37Z', '#bfe39a') + p('M24 13 A7 7 0 0 1 31 20 C31 25 24 31 24 31 C24 31 17 25 17 20 A7 7 0 0 1 24 13Z', '#ff5a4a') + `<circle cx="24" cy="20" r="2.4" fill="#fff"/>`,
  trung: () => p('M24 4 C35 4 43 15 43 26 A19 18 0 0 1 5 26 C5 15 13 4 24 4Z', '#ff6a4a') + p('M15 21 L20 15 L26 17 L32 15 L35 23 L32 31 L25 33 L17 30Z', '#fff3d9') + c(21, 24, 1.6, INK) + c(29, 24, 1.6, INK),
  vandong: () => l('M24 24 L11 7 M24 24 L37 7', '#ffd640', 6) + p('M18 22 H30 L29 33 L33 45 H27 L24 36 L21 45 H15 L19 33Z', '#ff6a4a') + c(24, 14, 6.5, '#ffd3a8') + c(10, 6, 4, '#4db4ff') + c(38, 6, 4, '#ff5a4a'),
  users: () => c(16, 17, 7, '#ffd3a8') + p('M4 41 Q4 27 16 27 Q28 27 28 41Z', '#ff6a4a') + c(33, 20, 6, '#ffd3a8') + p('M23 41 Q23 29 33 29 Q44 29 44 41Z', '#4db4ff'),
  enter: () => p('M20 5 H42 V43 H20Z', '#ffd98a') + p('M20 5 L34 11 V43 L20 43Z', '#c8743a') + p('M3 19 H12 V12 L24 24 L12 36 V29 H3Z', '#7be05a'),
  jump: () => p('M24 4 L39 20 H31 V31 H17 V20 H9Z', '#fff') + l('M10 41 Q24 34 38 41', '#ffd640', 3.6),
  throw: () => hat(28, 27, 17) + l('M4 13 H12 M3 24 H8 M5 38 H17', '#fff', 3),
  dash: () => p('M23 8 L43 24 L23 40 V31 H15 V17 H23Z') + l('M4 17 H8 M3 24 H8 M4 31 H8', '#ffd640', 3.4),
  // chế độ Nón Bay
  tudo: () => `<g transform="translate(24 32) scale(1.02)">${hat(0, 0, 19)}</g>` + p('M13 16 L10 4 L18 9 L24 2 L30 9 L38 4 L35 16Z', '#ffd640'),
  phe: () => l('M13 44 L31 6 M35 44 L17 6', '#c98a4a', 2.6) + p('M17 6 Q9 2 2 9 Q6 14 4 21 Q12 16 23 19Z', '#4db4ff') + p('M31 6 Q39 2 46 9 Q42 14 44 21 Q36 16 25 19Z', '#ff5a4a'),
  trong: () => p('M7 17 V33 A17 8 0 0 0 41 33 V17Z', '#d8402e') + `<ellipse cx="24" cy="17" rx="17" ry="8" fill="#fff1d2" ${S}/>` + `<path d="M8 25 L15 36 L21 27 L27 37 L33 27 L40 34" fill="none" stroke="#ffd640" stroke-width="2.6" stroke-linejoin="round"/>` + l('M10 4 L21 14 M38 4 L27 14', '#e9b36a', 2.8),
  // ba game ở sảnh
  'em-be-xoai': () => p('M25 12 C12 8 4 20 7 31 C10 42 24 46 33 40 C43 33 44 17 35 13 C32 11 28 12 25 12Z', '#ffb52e') + `<path d="M35 15 C42 20 41 32 33 38 C38 30 38 21 33 15Z" fill="#ff7a4a"/>` + p('M26 12 C25 6 30 2 40 4 C38 11 32 13 26 12Z', '#6cc24a') + `<g fill="${INK}"><ellipse cx="17" cy="26" rx="2.3" ry="3.2"/><ellipse cx="28" cy="26" rx="2.3" ry="3.2"/></g><path d="M18.500 32 Q22.500 37 26.500 32Z" fill="#c8321f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  'non-bay': () => l('M5 21 Q3 9 15 5 M43 38 Q37 45 26 45', '#c4f0ff', 2.6) + `<g transform="rotate(-13 24 26)">${p('M2.500 31 Q24 43 45.500 31 L27 9.500 Q24 6.500 21 9.500Z', '#f7d98c')}<path d="M36 20 L45.500 31 Q35 37 24 37 Q33 32 36 20Z" fill="#e0a848"/><path d="M8 25 Q24 33 40 25 M13.500 19 Q24 25 34.500 19 M18.500 13.500 Q24 17 29.500 13.500" fill="none" stroke="#b9792a" stroke-width="1.7" stroke-linecap="round"/><path d="M2.500 31 Q24 43 45.500 31 L27 9.500 Q24 6.500 21 9.500Z" fill="none" ${S}/>${p('M30 36 Q35 40 33 46 L28 43 L25 46 Q24 40 27 37Z', '#ff5a4a')}</g>` + star(41, 9, 6),
  ao: () => p('M17 6 L31 6 L44 15 L38 25 L34 22 V43 H14 V22 L10 25 L4 15Z', '#ffd640') + p('M17 6 L24 18 L31 6 L28 5 H20Z', '#ff5a4a') + p('M14 29 H34 V35 H14Z', '#ff5a4a'),
  // quyển kinh thỉnh được: sách cổ đóng chỉ, gáy đỏ, nhãn trắng có bông sen, thay cho chữ "kinh thư"
  kinh: () => `<g transform="rotate(-7 24 24)">` + p('M13 9 H39 Q43 9 43 13 V41 Q43 45 39 45 H13Z', '#fff3d9') + `<path d="M39.500 13 V41.500 M36 43 H14" fill="none" stroke="#d8b880" stroke-width="1.6"/>` + p('M9 4 H35 Q39 4 39 8 V37 Q39 41 35 41 H9Z', '#ffbe2e') + `<path d="M17 6.500 H34 Q36.500 6.500 36.500 9 V14" fill="none" stroke="#ffe9a0" stroke-width="2.2" stroke-linecap="round"/>` + p('M9 4 H15 V41 H9 Q5 41 5 37 V8 Q5 4 9 4Z', '#e23f2c') + `<path d="M5.500 12 H15 M5.500 19 H15 M5.500 26 H15 M5.500 33 H15" stroke="#fff3d9" stroke-width="1.9" stroke-linecap="round"/>` + `<rect x="19" y="11" width="16" height="22" rx="2.500" fill="#fff8e6" stroke="${INK}" stroke-width="2.2"/>` + `<g fill="#ff8fb0" stroke="#b8325a" stroke-width="1.3" stroke-linejoin="round"><path d="M27 27 Q19.500 26 20.800 19.500 Q25 21 27 27Z M27 27 Q34.500 26 33.200 19.500 Q29 21 27 27Z"/><path d="M27 27.500 Q22 22 27 15 Q32 22 27 27.500Z"/></g></g>`,
  sach: () => p('M24 12 C18 7 10 7 5 9 V39 C11 37 18 37 24 42 C30 37 37 37 43 39 V9 C38 7 30 7 24 12Z', '#fff3d9') + l('M24 12 V41', '#d89a4a', 2.4) + l('M10 17 H19 M10 23 H19 M10 29 H18 M29 17 H38 M29 23 H38 M30 29 H38', '#d89a4a', 1.8),
  xucxac: () => p('M10 12 L34 7 Q38 6 39 10 L43 33 Q44 37 40 38 L16 43 Q12 44 11 40 L6 17 Q6 13 10 12Z', '#fff6e2') + cham(17, 18) + cham(33, 15) + cham(25, 25) + cham(18, 35) + cham(34, 31),
  gio: () => c(24, 26, 18, '#ffd640') + c(24, 26, 13, '#fff') + p('M20 3 H28 V9 H20Z', '#ffb52e') + l('M24 26 V17 M24 26 L31 29', INK, 3),
  may: () => p('M9 14 H39 Q42 14 42 17 V36 Q42 40 38 40 H10 Q6 40 6 36 V17 Q6 14 9 14Z', '#8fd0ff') + l('M24 13 V7', INK, 3) + c(24, 6, 3, '#ff5a4a') + c(17, 25, 3.4, INK) + c(31, 25, 3.4, INK) + l('M17 33 H31', INK, 3),
  cup: () => l('M13 11 Q4 11 6 19 Q8 26 16 26 M35 11 Q44 11 42 19 Q40 26 32 26', '#ffb52e', 3.4) + p('M12 6 H36 Q37 27 24 31 Q11 27 12 6Z', '#ffd640') + p('M21 30 H27 V37 H21Z', '#ffb52e') + p('M14 37 H34 V43 H14Z', '#c8743a') + star(24, 17, 7.5, '#fff'),
  gift: () => p('M8 22 H40 L36 43 H12Z', '#ffd98a') + p('M5 16 H43 V24 H5Z', '#ff5a4a') + l('M12 30 H36 M13.500 36 H34.500', '#d89a4a', 1.6) + p('M24 16 C14 17 10 6 17 5 C22 5 24 11 24 16 C24 11 26 5 31 5 C38 6 34 17 24 16Z', '#ffd640'),
  drift: () => l('M8 42 C12 24 22 14 41 12', '#fff', 5) + p('M35 4 L46 12 L35 20Z') + star(12, 14, 7, '#ff7ab0') + star(35, 34, 8.5, '#ffd640'),
  'xich-lo': () => p('M7 26 Q6 10 22 8 Q30 8 32 17 L27 19 L28 30 H9Z', '#ff5a4a') + p('M9 24 H29 L31 34 H11Z', '#ffd98a') + l('M31 30 L41 27', '#c98a4a', 2.6) + [[13, 36], [36, 36]].map(([x, y]) => c(x, y, 8.5, '#e6edf2') + spin(4, `<path d="M${x} ${y - 7} V${y + 7}" stroke="${INK}" stroke-width="1.6"/>`, x, y) + c(x, y, 2.6, '#ffd640')).join(''),
};
/** Hình của một nút. Tên lạ thì trả về chuỗi rỗng để nút vẫn có chữ. */
export const icon = (name) => (ART[name] ? `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ART[name]()}</svg>` : '');
/** Hàng nón nhiều màu, mỗi nón là một bạn chơi. Nón trắng là máy. */
export const people = (n, colors, bots = 0) => `<svg class="ico wide" viewBox="0 0 ${20 + n * 22} 48" aria-hidden="true">${Array.from({ length: n }, (_, i) => i >= n - bots ? hat(21 + i * 22, 32, 17, '#fff6e2', '#c9b48c') : hat(21 + i * 22, 32, 17, colors[i % colors.length], '#fff')).join('')}</svg>`;

const RIB = { 1: ['#ffd23f', '#fff0a8', '#e09a12', '#ee4b33'], 2: ['#d3dfea', '#ffffff', '#93a8bb', '#2f9be6'], 3: ['#e8965a', '#ffd3ae', '#b8622a', '#43b649'] };
/** Huy chương vàng, bạc, đồng cho hạng 1 đến 3, từ hạng 4 là thẻ số. */
export function medal(n) {
  const r = RIB[n], ink = '#2b2118', num = (y, s) => `<text x="50" y="${y}" text-anchor="middle" font-family="Baloo" font-weight="800" font-size="${s}" fill="#fff" stroke="${ink}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">${n}</text>`;
  if (!r) return `<svg class="medal" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="33" fill="#6b5847" stroke="${ink}" stroke-width="6"/><path d="M27 42a26 26 0 0 1 46 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>${num(66, 46)}</svg>`;
  const edge = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.2832, q = i % 2 ? 37 : 43; return `${(50 + Math.sin(a) * q).toFixed(1)},${(43 - Math.cos(a) * q).toFixed(1)}`; }).join(' ');
  return `<svg class="medal" viewBox="0 0 100 100" aria-hidden="true"><path d="M27 60 16 97l17-7 8 10 9-30zM73 60l11 37-17-7-8 10-9-30z" fill="${r[3]}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><polygon points="${edge}" fill="${r[2]}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="43" r="30" fill="${r[0]}"/><path d="M26 38a26 26 0 0 1 48 0" fill="none" stroke="${r[1]}" stroke-width="7" stroke-linecap="round"/>${num(59, 46)}</svg>`;
}
export const crown = `<svg class="crown" viewBox="0 0 100 70" aria-hidden="true"><path d="M10 62 6 18l24 18L50 6l20 30 24-18-4 44z" fill="#ffc93a" stroke="#2b2118" stroke-width="6" stroke-linejoin="round"/><circle cx="50" cy="44" r="7" fill="#ee4b33" stroke="#2b2118" stroke-width="3.5"/><path d="M18 54h64" stroke="#fff0a8" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`;
