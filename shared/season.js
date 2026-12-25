export const SEASONS = { xuan: 'Xuân', ha: 'Hạ', thu: 'Thu', dong: 'Đông' };
export const WEATHERS = { sun: 'Nắng đẹp', cloud: 'Nhiều mây', rain: 'Mưa rào', storm: 'Mưa giông', wind: 'Lộng gió', snow: 'Tuyết rơi', fog: 'Sương mù' };
export const PHASES = { dawn: 'Bình minh', day: 'Ban ngày', dusk: 'Hoàng hôn', night: 'Buổi tối' };
export const EVENTS = { tet: 'Tết đến rồi!', trungthu: 'Trung thu', halloween: 'Halloween', noel: 'Giáng sinh' };

export function lunar(d) {
  const p = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d);
  const get = (t) => parseInt(p.find((x) => x.type === t)?.value ?? '0', 10);
  return { month: get('month'), day: get('day') };
}
export function eventOf(d) {
  const m = d.getMonth() + 1, day = d.getDate(), l = lunar(d);
  if ((l.month === 12 && l.day >= 23) || (l.month === 1 && l.day <= 10)) return 'tet';
  if (l.month === 8 && l.day >= 10 && l.day <= 16) return 'trungthu';
  if (m === 10 && day >= 25) return 'halloween';
  if (m === 12 && day >= 15 && day <= 26) return 'noel';
  return null;
}
export function seasonOf(d) {
  if (eventOf(d) === 'tet') return 'xuan';
  const m = d.getMonth() + 1;
  return m >= 3 && m <= 5 ? 'xuan' : m >= 6 && m <= 8 ? 'ha' : m >= 9 && m <= 11 ? 'thu' : 'dong';
}
export function phaseOf(d) {
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= 5 && h < 7 ? 'dawn' : h >= 7 && h < 17 ? 'day' : h >= 17 && h < 18.7 ? 'dusk' : 'night';
}
/** Thời tiết mô phỏng: đổi mỗi 3 giờ, cùng một buổi thì luôn giống nhau. */
export function simulatedWeather(d) {
  const table = { xuan: ['sun', 'cloud', 'rain', 'fog', 'sun', 'wind'], ha: ['sun', 'sun', 'storm', 'rain', 'cloud', 'sun'], thu: ['sun', 'wind', 'wind', 'cloud', 'sun', 'rain'], dong: ['snow', 'fog', 'cloud', 'snow', 'sun', 'snow'] };
  const list = table[seasonOf(d)];
  const k = Math.floor(d.getTime() / (3 * 3600e3));
  return list[Math.abs((Math.imul(k, 2654435761) >>> 13)) % list.length];
}
