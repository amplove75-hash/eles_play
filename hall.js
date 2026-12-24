// 우리 반 명예의 전당. 학생 화면(index.html)과 선생님 방(teacher.html)이 함께 쓴다.
// 꼴찌가 드러나지 않게 부문마다 3등까지만 보여 주고, 반 전체가 모은 별을 함께 보여 준다.
const K = '#2a1d4e';
const star = 'M100 14l25 54 59 7-44 40 12 59-52-30-52 30 12-59-44-40 59-7z';
const badge = n => `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="${star}" fill="${['#ffcf33', '#cfd6e6', '#f0a873'][n - 1]}" stroke="${K}" stroke-width="8" stroke-linejoin="round"/><circle cx="82" cy="100" r="8" fill="${K}"/><circle cx="118" cy="100" r="8" fill="${K}"/><path d="M86 118q14 14 28 0" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; e.append(...k); return e; };

// 다시 들어온 학생은 새 기록으로 저장되므로 같은 별명끼리 합친다
export const tally = list => {
  const m = new Map();
  for (const x of list) {
    const k = String(x.nick || '').trim(); if (!k) continue;
    const o = m.get(k) || { nick: k, stars: 0, plays: 0 };
    o.stars += +x.stars || 0; o.plays += +x.plays || 0; m.set(k, o);
  }
  return [...m.values()];
};
// 점수가 같으면 같은 등수 (1, 1, 2 ...)
export const top3 = (all, key) => {
  const v = [...new Set(all.map(x => x[key]).filter(n => n > 0))].sort((a, b) => b - a).slice(0, 3);
  return v.map((n, i) => ({ rank: i + 1, n, names: all.filter(x => x[key] === n).map(x => x.nick).sort((a, b) => a.localeCompare(b, 'ko')) }));
};
const board = (title, rows, unit, me) => {
  const pod = el('div', 'pod');
  for (const r of rows) {
    const b = el('div', 'badge'); b.innerHTML = badge(r.rank);
    const names = el('div', 'names', ...r.names.slice(0, 6).map(n => el('b', n === me ? 'me' : '', n)));
    if (r.names.length > 6) names.append(el('span', '', `그리고 ${r.names.length - 6}명`));
    pod.append(el('div', `p r${r.rank}`, names, b, el('div', 'step', el('strong', '', `${r.rank}등`), el('span', '', `${r.n}${unit}`))));
  }
  return el('section', '', el('h2', '', title), rows.length ? pod : el('p', 'none', '아직 비어 있어요. 첫 주인공이 되어 봐요!'));
};
// me: 보고 있는 학생의 별명 (선생님 화면에서는 비워 둔다)
export const drawHall = (box, list, me) => {
  const all = tally(list), sum = all.reduce((a, x) => a + x.stars, 0);
  const my = all.find(x => x.nick === me);
  box.replaceChildren(el('p', 'sum', '우리 반이 함께 모은 별 ', el('strong', '', `${sum}개`)), ...(my ? [el('p', 'mine', '나는 ', el('b', '', my.nick), `, 별 ${my.stars}개, 놀이 ${my.plays}번`)] : []),
    el('div', 'boards', board('별 부자', top3(all, 'stars'), '개', me), board('도전왕', top3(all, 'plays'), '번', me)));
};
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.hall{display:grid;gap:22px;width:100%;max-width:1160px;margin:auto;text-align:center;color:${K}}
.hall .sum{font-size:clamp(20px,2.6vw,30px);font-weight:700;margin:0}.hall .sum strong{font-size:1.5em;margin-left:.2em}
.hall .boards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.hall section{background:#fff;border-radius:32px;padding:24px 20px 0;display:flex;flex-direction:column;gap:18px;overflow:hidden;min-height:340px}
.hall h2{font-size:clamp(24px,3vw,34px);margin:0}.hall .none{margin:auto;padding-bottom:24px;font-size:20px}
.hall .pod{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end}
.hall .p{display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:end}
.hall .p{grid-row:1}.hall .r1{grid-column:2}.hall .r2{grid-column:1}.hall .r3{grid-column:3}
.hall .names .me{background:${K};color:#fff;border-radius:99px;padding:2px 14px;justify-self:center}
.hall .mine{margin:0;font-size:clamp(18px,2.2vw,26px)}
.hall .names{display:grid;gap:2px;font-size:clamp(17px,1.9vw,24px);line-height:1.25;overflow-wrap:anywhere}.hall .names span{font-size:16px}
.hall .badge{width:min(100%,84px)}.hall .r1 .badge{width:min(100%,116px)}.hall .badge svg{display:block;width:100%}
.hall .step{width:100%;border-radius:18px 18px 0 0;padding:12px 4px;display:grid;font-size:18px;align-content:start}.hall .step strong{font-size:24px}
.hall .r1 .step{background:#ffdc6b;min-height:130px}.hall .r2 .step{background:#e4e8f2;min-height:98px}.hall .r3 .step{background:#fbdcc4;min-height:76px}
@media(max-width:760px){.hall .boards{grid-template-columns:minmax(0,1fr)}.hall section{min-height:280px}}` }));
