// 신규 놀이: AI는 어떻게 배울까? (카메라 없이 하는 놀이 8가지)
// 각 놀이의 play(box, ctx)는 화면을 그리고, 끝나면 ctx.done(별 개수, 알림말)을 부른다.
// ctx: { lv 단계, cnt 문제 수, ok() 아직 이 화면인지, say, ding, yay, dots, done }
const K = '#2a1d4e';
const S = (b, v = '0 0 200 200') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const bare = t => t.replace(/<\/?svg[^>]*>/g, '');
const eye = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`;
const at = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
const starP = 'M100 14l25 54 59 7-44 40 12 59-52-30-52 30 12-59-44-40 59-7z';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[rnd(0, a.length - 1)];
const mixup = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(f => setTimeout(f, ms));
const $ = (s, r) => r.querySelector(s);

// ---------- 그림 ----------
// AI 친구: 이 놀이들에 함께 나오는 로봇
const bot = (mood = 'ok') => S(`<path d="M100 34V14" stroke="${K}" stroke-width="7"/><circle cx="100" cy="12" r="9" fill="#ff7f5c" stroke="${K}" stroke-width="5"/><path d="M18 104v30M182 104v30" stroke="${K}" stroke-width="13"/><ellipse cx="100" cy="112" rx="78" ry="74" fill="#c9bdf6" stroke="${K}" stroke-width="7"/><rect x="48" y="78" width="104" height="70" rx="33" fill="#fff" stroke="${K}" stroke-width="6"/>${mood == 'think' ? `<path d="M68 104h16M116 104h16" stroke="${K}" stroke-width="8"/><path d="M92 128h16" stroke="${K}" stroke-width="6"/>` : `${eye(78, 106, 9)}${eye(122, 106, 9)}<path d="${mood == 'oops' ? 'M88 134q12-10 24 0' : 'M86 126q14 13 28 0'}" stroke="${K}" stroke-width="6"/>`}`);
const FRUIT = {
  apple: c => S(`<path d="M100 62C60 34 20 66 28 116c8 48 44 74 72 58 28 16 64-10 72-58 8-50-32-82-72-54z" fill="${c}" stroke="${K}" stroke-width="7"/><path d="M100 62q0-26 12-40" stroke="${K}" stroke-width="8"/><path d="M52 92q-8 14-4 32" stroke="#fff" stroke-width="8"/>`),
  banana: (c, spot) => S(`<path d="M40 32q-8 96 56 134 44 24 86-4 10-10-4-14-50 4-78-34-22-32-26-84-4-12-20-10-12 2-14 12z" fill="${c}" stroke="${K}" stroke-width="7"/><path d="M42 26l24-8" stroke="${K}" stroke-width="10"/>${spot ? `<path d="M66 92l6 12M98 138l12 8M140 160l12 0" stroke="#8a5a2b" stroke-width="7"/>` : ''}`)
};
const THINGS = [
  ['사과', FRUIT.apple('#f0384b')], ['바나나', FRUIT.banana('#ffd937')],
  ['물고기', S(`<path d="M146 100l44-40v80z" fill="#ff7f5c" stroke="${K}" stroke-width="7"/><ellipse cx="88" cy="100" rx="74" ry="50" fill="#55bdff" stroke="${K}" stroke-width="7"/>${eye(48, 90, 9)}`)],
  ['집', S(`<rect x="42" y="88" width="116" height="94" fill="#fff" stroke="${K}" stroke-width="7"/><path d="M18 96L100 22l82 74z" fill="#ff7f5c" stroke="${K}" stroke-width="7"/><path d="M84 182v-48h32v48" fill="#55bdff" stroke="${K}" stroke-width="7"/>`)],
  ['나무', S(`<path d="M88 120h24v66H88z" fill="#a56a3e" stroke="${K}" stroke-width="7"/><path d="M100 14c34 0 48 24 44 44 26 8 28 52-4 66H60c-32-14-30-58-4-66-4-20 10-44 44-44z" fill="#4fbf7d" stroke="${K}" stroke-width="7"/>`)],
  ['자동차', S(`<path d="M50 96l18-42h62l26 42" fill="#c9ecff" stroke="${K}" stroke-width="7"/><rect x="14" y="94" width="172" height="52" rx="20" fill="#ff7f5c" stroke="${K}" stroke-width="7"/><circle cx="56" cy="148" r="21" fill="#fff" stroke="${K}" stroke-width="11"/><circle cx="146" cy="148" r="21" fill="#fff" stroke="${K}" stroke-width="11"/>`)],
  ['우산', S(`<path d="M100 28v126q0 24 22 24 18 0 18-18" stroke="${K}" stroke-width="10"/><path d="M14 108q8-80 86-82 78 2 86 82-22-20-43 0-22-20-43 0-22-20-43 0-22-20-43 0z" fill="#ffa3cd" stroke="${K}" stroke-width="7"/>`)],
  ['토끼', S(`<path d="M74 84Q44 8 68 10q22 4 22 66M126 84q30-76 6-74-22 4-22 66" fill="#fff" stroke="${K}" stroke-width="7"/><circle cx="100" cy="124" r="60" fill="#fff" stroke="${K}" stroke-width="7"/>${eye(78, 116, 8)}${eye(122, 116, 8)}<path d="M90 142q10 10 20 0" stroke="${K}" stroke-width="6"/>`)]
];
const COL = { red: '#ff7566', blue: '#5cbcf7', yellow: '#ffd23f' };
// 모으기 놀이의 꼬마 친구: 색, 모양, 크기가 서로 다르다
const kid = (c, sh, big) => {
  const b = { round: '<circle cx="100" cy="100" r="78" ', square: '<rect x="26" y="26" width="148" height="148" rx="22" ', tri: '<path d="M100 18L186 172H14z" ' }[sh];
  const y = sh == 'tri' ? 126 : 96;
  return S(at(big ? 0 : 48, big ? 0 : 84, big ? 1 : .52, `${b}fill="${COL[c]}" stroke="${K}" stroke-width="${big ? 7 : 11}"/>${eye(82, y, 9)}${eye(118, y, 9)}<path d="M88 ${y + 20}q12 10 24 0" stroke="${K}" stroke-width="6"/>`));
};
const shape = (k, c) => S(({ round: `<circle cx="100" cy="100" r="74" `, square: `<rect x="30" y="30" width="140" height="140" rx="18" `, tri: `<path d="M100 26L180 168H20z" `, star: `<path d="${starP}" ` })[k] + `fill="${c}" stroke="${K}" stroke-width="8"/>`);
const puppy = p => {
  const head = `<path d="M54 60Q22 66 30 112q22 4 34-22M146 60q32 6 24 52-22 4-34-22" fill="#a56a3e" stroke="${K}" stroke-width="7"/><ellipse cx="100" cy="82" rx="54" ry="48" fill="#ffe0b5" stroke="${K}" stroke-width="7"/>${eye(80, 76, 8)}${eye(120, 76, 8)}<ellipse cx="100" cy="94" rx="10" ry="7" fill="${K}"/><path d="M84 108q16 14 32 0" stroke="${K}" stroke-width="6"/>`;
  if (p == 'sit') return S(`<path d="M150 190q34-10 26-44" stroke="${K}" stroke-width="13"/><path d="M58 200q-10-84 42-84t42 84z" fill="#ffe0b5" stroke="${K}" stroke-width="7"/><path d="M84 200v-34M116 200v-34" stroke="${K}" stroke-width="7"/>${head}`, '0 0 200 206');
  if (p == 'jump') return S(`${at(0, -6, .94, `<path d="M62 130q-34 14-40 40M138 130q34 14 40 40M82 160l-14 28M118 160l14 28" stroke="${K}" stroke-width="22"/><path d="M62 130q-34 14-40 40M138 130q34 14 40 40M82 160l-14 28M118 160l14 28" stroke="#ffe0b5" stroke-width="10"/><ellipse cx="100" cy="136" rx="40" ry="34" fill="#ffe0b5" stroke="${K}" stroke-width="7"/>${head}`)}<path d="M50 200h26M88 200h26M126 200h26" stroke="${K}" stroke-width="7"/>`, '0 0 200 206');
  return S(`<path d="M24 150A84 62 0 0 0 176 150" stroke="#ff7f5c" stroke-width="9"/><path d="M176 150l6 24M176 150l-24 8" stroke="#ff7f5c" stroke-width="9"/><g transform="rotate(-16 100 100)"><path d="M66 166l-6 28M134 166l6 28" stroke="${K}" stroke-width="18"/><ellipse cx="100" cy="142" rx="46" ry="32" fill="#ffe0b5" stroke="${K}" stroke-width="7"/>${head}</g>`, '0 0 200 206');
};

// ---------- 함께 쓰는 화면 조각 ----------
const frame = (box, inner) => box.innerHTML = `<div class="ai"><h2 class="aq" aria-live="polite"></h2><button class="hear" type="button">다시 듣기</button>${inner}</div>`;
const asker = (box, x) => { let last = ''; $('.hear', box).onclick = () => x.say(last); return (t, v) => { last = v || t; $('.aq', box).textContent = t; x.say(last); }; };
const cards = (el, list, cb) => { el.innerHTML = list.map((c, i) => `<button type="button" data-i="${i}" aria-label="${c.n}">${c.p || ''}${c.t ? `<span>${c.t}</span>` : ''}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) cb(list[b.dataset.i], b); }; };
const shake = b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };

export const AI = {
  // ---------- 1. 가르치기: 가장 닮은 카드를 찾는 진짜 분류기 (최근접 이웃) ----------
  teach: {
    t: 'AI 가르치기', tag: '정답 보고 배우기', c: '--p2', intro: '과일 카드를 바구니에 담아 AI에게 가르쳐요. 그다음 AI가 혼자 잘 맞히는지 봐요.',
    pic: S(at(0, 24, .9, bare(bot())) + at(176, 10, .5, bare(FRUIT.apple('#f0384b'))) + at(182, 112, .5, bare(FRUIT.banana('#ffd937'))), '0 0 290 210'),
    how: ['AI는 여러분이 가르친 카드 가운데 가장 닮은 카드를 찾아서 대답했어요. 초록 사과를 본 적이 없으면 초록 바나나와 헷갈려요. 여러 가지를 보여 줘야 똑똑해져요.', '일부러 거꾸로 가르치면 AI는 어떻게 대답할까요?'],
    async play(box, x) {
      const A = 'apple', B = 'banana', NM = { apple: '사과', banana: '바나나' };
      const f = (k, c, spot) => ({ k, c, p: FRUIT[k](c, spot), v: [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).concat(k == A ? 0 : .5) });
      const memo = [];
      frame(box, `<div class="two"><div class="show"></div><div class="mind"><div class="bot">${bot()}</div><p class="think"></p></div></div><div class="cards pair"></div><div class="shelf"><section><h3>사과 바구니</h3><div data-b="apple"></div></section><section><h3>바나나 바구니</h3><div data-b="banana"></div></section></div>`);
      const ask = asker(box, x), show = $('.show', box), think = t => $('.think', box).textContent = t, mood = m => $('.bot', box).innerHTML = bot(m), pair = $('.pair', box);
      const learn = (q, k) => { memo.push({ ...q, said: k }); $(`[data-b=${k}]`, box).insertAdjacentHTML('beforeend', q.p); };
      const choose = list => new Promise(ok => cards(pair, list, c => { pair.onclick = null; ok(c.k); }));
      const guess = q => memo.map(m => ({ m, d: Math.hypot(...m.v.map((a, i) => a - q.v[i])) })).sort((a, b) => a.d - b.d)[0].m;
      const lesson = mixup([f(A, '#f0384b'), f(B, '#ffd937'), f(A, '#d92b3f'), f(B, '#8cc846')]);
      x.dots(0, x.cnt);
      for (const [i, q] of lesson.entries()) {
        show.innerHTML = q.p; think(`배운 카드 ${i}장`); ask(i ? '이건 어디에 담을까요?' : 'AI에게 가르쳐 줘요. 어디에 담을까요?');
        const k = await choose([{ k: A, n: '사과', t: '사과' }, { k: B, n: '바나나', t: '바나나' }]); if (!x.ok()) return;
        learn(q, k); x.ding([660]);
      }
      const exam = [f(A, '#e8354a'), f(A, '#7cc04a'), f(A, '#86c552'), f(B, '#f7cf3a', 1), f(A, '#9bd05e')].slice(0, x.cnt); let good = 0;
      for (const [i, q] of exam.entries()) {
        show.innerHTML = q.p; mood('think'); think('음, 무엇과 닮았지?'); pair.innerHTML = ''; ask('이제 AI가 맞혀 볼 차례예요!'); await wait(1500); if (!x.ok()) return;
        const g = guess(q); mood(); $('.think', box).innerHTML = `<span>${g.said == A ? '사과' : '바나나'}!</span><small>이 카드와 닮았어요</small>${g.p}`;
        ask(`AI가 "${NM[g.said]}"라고 했어요. 맞았나요?`);
        for (;;) {
          const r = await choose([{ k: true, n: '맞았어요', t: '맞았어요' }, { k: false, n: '틀렸어요', t: '틀렸어요' }]); if (!x.ok()) return;
          if (r == (g.said == q.k)) break; x.ding([220]); ask('그림을 다시 잘 봐요. AI의 말이 맞았나요?');
        }
        good++; x.dots(good, x.cnt); x.yay();
        if (g.said != q.k) { mood('oops'); think('아하! 알려 줘서 고마워요.'); ask(`"이것도 ${NM[q.k]}야" 하고 가르쳐 줬어요.`); learn(q, q.k); await wait(2600); } else await wait(1300);
        if (!x.ok()) return;
      }
      x.done(good, `카드 ${memo.length}장으로 AI를 가르쳤어요.`);
    }
  },
  // ---------- 2. 네모 칸으로 보기 ----------
  blur: {
    t: '흐린 그림 맞히기', tag: '정답 보고 배우기', c: '--p1', intro: '컴퓨터는 그림을 작은 네모 칸으로 봐요. 흐린 그림을 보고 무엇인지 맞혀요.',
    pic: S(['.rrrr.', 'rrwrrr', 'rrrrrr', 'rrrrrr', '.rrrr.'].flatMap((r, y) => [...r].map((c, i) => c == '.' ? '' : `<rect x="${14 + i * 29}" y="${40 + y * 29}" width="29" height="29" fill="${c == 'w' ? '#ffb3b8' : (i + y) % 3 ? '#f0384b' : '#d92b3f'}" stroke="${K}" stroke-width="4"/>`)).join('') + `<path d="M101 40V14h29v26" fill="#4fd1a1" stroke="${K}" stroke-width="4"/>`),
    how: ['컴퓨터는 그림을 작은 네모 칸(픽셀)으로 나누고, 칸마다 색을 숫자로 바꿔서 봐요. 칸이 많을수록 자세히 볼 수 있어요.', '멀리 떨어져서 흐린 그림을 보면 더 잘 보일까요?'],
    async play(box, x) {
      frame(box, `<div class="two"><canvas class="px" width="384" height="384" role="img" aria-label="흐린 그림"></canvas><div class="col"><div class="cards quad"></div><div class="row"><button type="button" class="more">더 또렷하게 보기</button></div><p class="info"></p></div></div>`);
      const ask = asker(box, x), c = $('.px', box), g = c.getContext('2d'), info = t => $('.info', box).textContent = t; let good = 0; x.dots(0, x.cnt);
      const load = p => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p.replace('<svg ', '<svg width="256" height="256" ')); });
      for (const q of mixup(THINGS).slice(0, x.cnt)) {
        const im = await load(q[1]); if (!x.ok()) return;
        const sizes = x.lv == 2 ? [6, 9, 14, 24, 96] : [8, 12, 20, 40, 96]; let k = 0;
        const paint = () => { const n = sizes[k], o = document.createElement('canvas'); o.width = o.height = 256; const p = o.getContext('2d'); p.drawImage(im, 8, 8, 240, 240);
          if (x.lv == 2 && k < 4) { p.globalCompositeOperation = 'source-in'; p.fillStyle = K; p.fillRect(0, 0, 256, 256); p.globalCompositeOperation = 'source-over'; } // 도전: 그림자
          const d = p.getImageData(0, 0, 256, 256).data; g.fillStyle = '#fff'; g.fillRect(0, 0, 384, 384);
          const w = 384 / n; for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { let s = [0, 0, 0, 0]; const a = X * 256 / n | 0, b = Y * 256 / n | 0, e = Math.max(a + 1, (X + 1) * 256 / n | 0), h = Math.max(b + 1, (Y + 1) * 256 / n | 0); for (let v = b; v < h; v++) for (let u = a; u < e; u++) { const i = (v * 256 + u) * 4, t = d[i + 3]; s[0] += d[i] * t; s[1] += d[i + 1] * t; s[2] += d[i + 2] * t; s[3] += t; } const all = (e - a) * (h - b) * 255, bg = 255 * (all - s[3]); g.fillStyle = `rgb(${s.slice(0, 3).map(t => Math.round((t + bg) / all))})`; g.fillRect(Math.floor(X * w), Math.floor(Y * w), Math.ceil(w), Math.ceil(w)); }
          info(`지금은 한 줄에 ${n}칸으로 보고 있어요.`); $('.more', box).disabled = k >= sizes.length - 1; };
        paint(); ask(x.lv == 2 ? '그림자만 보여요. 무엇일까요?' : '흐릿해요. 무엇일까요?'); $('.more', box).onclick = () => { k++; paint(); x.ding([520]); };
        const opts = mixup([q, ...mixup(THINGS.filter(t => t != q)).slice(0, 3)]).map(t => ({ n: t[0], p: t[1], t: t[0], q: t }));
        const seen = await new Promise(ok => cards($('.quad', box), opts, (o, b) => { if (o.q == q) { $('.quad', box).onclick = null; ok(sizes[k]); } else { b.disabled = true; shake(b); x.ding([220]); if (k < sizes.length - 1) { k++; paint(); } ask('아니에요. 조금 더 또렷하게 볼까요?'); } }));
        if (!x.ok()) return; k = sizes.length - 1; paint(); $('.more', box).disabled = true; info(`한 줄에 ${seen}칸만 보고 맞혔어요!`); good++; x.dots(good, x.cnt); x.yay(); await wait(1900); if (!x.ok()) return;
      }
      x.done(good, `흐린 그림 ${good}개를 맞혔어요.`);
    }
  },
  // ---------- 3. 소리를 그림으로 ----------
  sound: {
    t: '소리 그림 맞히기', tag: '정답 보고 배우기', c: '--p4', intro: 'AI는 소리를 그림으로 바꿔서 봐요. 소리를 듣고 어떤 그림인지 찾아요.',
    pic: S([36, 74, 120, 160, 110, 66, 128, 84, 40].map((h, i) => `<path d="M${20 + i * 20} ${100 - h / 2}V${100 + h / 2}" stroke="${K}" stroke-width="15"/><path d="M${20 + i * 20} ${100 - h / 2}V${100 + h / 2}" stroke="${['#ff7f5c', '#ffcf33', '#55bdff'][i % 3]}" stroke-width="7"/>`).join('')),
    how: ['AI는 소리를 높낮이와 길이가 보이는 그림으로 바꿔서 알아봐요. 높은 소리는 위쪽에, 낮은 소리는 아래쪽에 그려져요. 말하기 놀이도 이렇게 알아들어요.', '내 목소리로 높은 소리와 낮은 소리를 내면 그림이 어떻게 달라질까요?'],
    async play(box, x) {
      // [시작, 끝, 처음 높이, 나중 높이] 초와 헤르츠. 소리와 그림을 같은 자료로 만든다
      const SND = [['아기 새', [[0, .12, 1500, 1900], [.25, .37, 1500, 1900], [.5, .62, 1500, 1900], [.75, .87, 1500, 1900]]], ['뱃고동', [[0, 1.3, 170, 170]]], ['사이렌', [[0, .35, 500, 1100], [.35, .7, 1100, 500], [.7, 1.05, 500, 1100], [1.05, 1.4, 1100, 500]]],
        ['똑똑 노크', [[0, .07, 240, 200], [.3, .37, 240, 200], [.6, .67, 240, 200]]], ['올라가는 미끄럼틀', [[0, 1.2, 250, 1700]]], ['내려가는 미끄럼틀', [[0, 1.2, 1700, 250]]], ['높고 긴 휘파람', [[0, 1.2, 1500, 1500]]], ['낮은 소리 다음 높은 소리', [[0, .5, 300, 300], [.7, 1.2, 1300, 1300]]]];
      const y = h => 170 - 140 * Math.log(h / 150) / Math.log(2000 / 150), X = t => 26 + t * 176;
      const draw = s => S(`<rect x="6" y="6" width="288" height="188" rx="22" fill="#fff"/><path d="M22 58h256M22 106h256M22 154h256" stroke="#e8e2f4" stroke-width="3"/>` + s.map(([a, b, p, q]) => `<path d="M${X(a)} ${y(p)}L${X(b)} ${y(q)}" stroke="${K}" stroke-width="16"/><path d="M${X(a)} ${y(p)}L${X(b)} ${y(q)}" stroke="#ff7f5c" stroke-width="8"/>`).join(''), '0 0 300 200');
      let ac; const play = s => { try { ac ??= new AudioContext(); ac.resume(); const t0 = ac.currentTime + .05; for (const [a, b, p, q] of s) { const o = ac.createOscillator(), g = ac.createGain(); o.type = p < 400 && b - a > .2 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(p, t0 + a); o.frequency.linearRampToValueAtTime(q, t0 + b); g.gain.setValueAtTime(0, t0 + a); g.gain.linearRampToValueAtTime(.22, t0 + a + .02); g.gain.setValueAtTime(.22, t0 + b - .02); g.gain.linearRampToValueAtTime(0, t0 + b); o.connect(g).connect(ac.destination); o.start(t0 + a); o.stop(t0 + b + .02); } } catch (e) { console.warn(e); } };
      frame(box, `<button type="button" class="go listen">소리 듣기</button><p class="info">위쪽은 높은 소리, 아래쪽은 낮은 소리예요.</p><div class="cards snd"></div>`);
      const ask = asker(box, x); let good = 0; x.dots(0, x.cnt);
      for (const q of mixup(x.lv == 2 ? SND : SND.slice(0, 5)).slice(0, x.cnt)) {
        ask('소리를 듣고, 알맞은 소리 그림을 골라요.'); $('.listen', box).onclick = () => play(q[1]);
        const opts = mixup([q, ...mixup(SND.filter(s => s != q)).slice(0, x.lv == 2 ? 3 : 2)]).map((s, i) => ({ n: `소리 그림 ${i + 1}`, p: draw(s[1]), s }));
        await new Promise(ok => cards($('.snd', box), opts, (o, b) => { if (o.s == q) { $('.snd', box).onclick = null; b.classList.add('yes'); ok(); } else { b.disabled = true; shake(b); play(o.s[1]); ask('그 그림은 이런 소리예요. 다시 찾아볼까요?'); } }));
        if (!x.ok()) return; good++; x.dots(good, x.cnt); x.yay(); ask(`맞아요! 이 소리는 ${q[0]}!`); await wait(2200); if (!x.ok()) return;
      }
      ac?.close(); x.done(good, `소리 그림 ${good}개를 찾았어요.`);
    }
  },
  // ---------- 4. 비슷한 것끼리 모으기 ----------
  group: {
    t: '끼리끼리 모으기', tag: '비슷한 것끼리 묶기', c: '--p5', intro: 'AI가 꼬마 친구들을 끼리끼리 모아요. 무엇을 보고 모았는지 알아맞혀요.',
    pic: S(at(0, 60, .62, bare(kid('red', 'round', 1))) + at(82, 0, .62, bare(kid('blue', 'square', 1))) + at(164, 60, .62, bare(kid('yellow', 'tri', 1))), '0 0 290 190'),
    how: ['이번에는 아무도 정답을 알려 주지 않았어요. AI는 비슷한 점을 찾아서 스스로 모아요. 사진첩에서 비슷한 사진을 모아 주는 것도 이런 방법이에요.', '우리 반 친구들을 끼리끼리 모은다면 무엇을 보고 모을까요?'],
    async play(box, x) {
      const V = { color: ['red', 'blue', 'yellow'], shape: ['round', 'square', 'tri'], size: [true, false] }, NM = { color: '색깔', shape: '모양', size: '크기' };
      frame(box, `<div class="yard"></div><div class="cards three"></div>`); const ask = asker(box, x), yard = $('.yard', box), pickEl = $('.three', box); let good = 0; x.dots(0, x.cnt);
      let order = []; while (order.length < x.cnt) order.push(...mixup(['color', 'shape', 'size']));
      for (const key of order.slice(0, x.cnt)) {
        const n = x.lv == 2 ? 9 : 6; let L;
        do L = [...Array(n)].map((_, i) => { const o = { color: pick(V.color), shape: pick(V.shape), size: pick(V.size) }; o[key] = V[key][i % (key != 'size' && x.lv == 1 ? 2 : V[key].length)]; return o; });
        // 다른 기준으로 모아도 똑같이 나뉘면 답이 두 개가 되므로 다시 뽑는다
        while (Object.keys(V).some(k => k != key && V[key].every(v => { const g = L.filter(o => o[key] === v); return new Set(g.map(o => o[k])).size < 2; })) || new Set(L.map(o => o.color + o.shape + o.size)).size < n - 2);
        yard.className = 'yard'; yard.innerHTML = `<div class="ring">${mixup(L).map(o => kid(o.color, o.shape, o.size)).join('')}</div>`; ask('꼬마 친구들이 섞여 있어요.');
        await new Promise(ok => cards(pickEl, [{ n: 'AI야, 모아 봐!', t: 'AI야, 모아 봐!' }], ok)); if (!x.ok()) return;
        const gs = V[key].map(v => L.filter(o => o[key] === v)).filter(g => g.length); yard.classList.add('split'); yard.innerHTML = gs.map(g => `<div class="ring">${g.map(o => kid(o.color, o.shape, o.size)).join('')}</div>`).join(''); x.ding([520, 660]);
        ask('AI는 무엇을 보고 모았을까요?');
        await new Promise(ok => cards(pickEl, Object.keys(NM).map(k => ({ k, n: NM[k], t: NM[k] })), (o, b) => { if (o.k == key) { pickEl.onclick = null; b.classList.add('yes'); ok(); } else { b.disabled = true; shake(b); x.ding([220]); ask(`한 모둠 안에 다른 ${NM[o.k]}도 있어요. 다시 볼까요?`); } }));
        if (!x.ok()) return; good++; x.dots(good, x.cnt); x.yay(); ask(`맞아요! ${NM[key]}${key == 'color' ? '이' : key == 'shape' ? '이' : '가'} 같은 친구끼리 모았어요.`); await wait(2300); if (!x.ok()) return;
      }
      x.done(good, `AI의 비밀 기준을 ${good}번 찾았어요.`);
    }
  },
  // ---------- 5. 무늬 잇기 ----------
  pattern: {
    t: '무늬 잇기', tag: '무늬 찾기', c: '--p3', intro: '모양이 되풀이되는 무늬를 찾아요. 빈칸에 올 모양을 골라요.',
    pic: S(at(0, 40, .5, bare(shape('round', '#ff7566'))) + at(94, 40, .5, bare(shape('tri', '#ffd23f'))) + at(188, 40, .5, bare(shape('round', '#ff7566'))) + `<rect x="290" y="48" width="84" height="84" rx="16" fill="#fff" stroke="${K}" stroke-width="6" stroke-dasharray="12 12"/>`, '0 10 384 160'),
    how: ['AI는 앞에 나온 것들을 보고 되풀이되는 무늬를 찾아서 다음에 올 것을 짐작해요. 내일 날씨를 짐작할 때도 지난 날씨의 무늬를 살펴봐요.', '무늬를 딱 하나만 보여 줘도 다음을 맞힐 수 있을까요?'],
    async play(box, x) {
      frame(box, `<div class="line"></div><div class="cards three"></div>`); const ask = asker(box, x); let good = 0; x.dots(0, x.cnt);
      const R = x.lv == 2 ? ['ABC', 'AAB', 'ABB', 'AABB', 'ABCB'] : ['AB', 'AAB', 'ABB', 'ABC', 'AB'];
      for (const rule of mixup(R).slice(0, x.cnt)) {
        const T = mixup([['round', '#ff7566', '동그라미'], ['square', '#5cbcf7', '네모'], ['tri', '#ffd23f', '세모'], ['star', '#c58bf2', '별']]), len = Math.max(6, rule.length * 2 + 1), seq = [...Array(len)].map((_, i) => T['ABC'.indexOf(rule[i % rule.length])]);
        const hole = x.lv == 2 ? rnd(rule.length, len - 1) : len - 1, ans = seq[hole];
        const line = full => $('.line', box).innerHTML = seq.map((s, i) => i == hole && !full ? '<i>?</i>' : `<span class="${i == hole ? 'yes' : ''}">${shape(s[0], s[1])}</span>`).join('');
        line(); ask('빈칸에는 무엇이 올까요?', '무늬를 소리 내어 읽어 봐요. 빈칸에는 무엇이 올까요?');
        await new Promise(ok => cards($('.three', box), mixup([ans, ...T.filter(t => t != ans).slice(0, 2)]).map(t => ({ n: t[2], p: shape(t[0], t[1]), t: t[2], k: t[0] })), (o, b) => { if (o.k == ans[0]) { $('.three', box).onclick = null; ok(); } else { b.disabled = true; shake(b); x.ding([220]); ask('처음부터 소리 내어 읽어 볼까요?', seq.slice(0, hole).map(s => s[2]).join(', ')); } }));
        if (!x.ok()) return; line(1); good++; x.dots(good, x.cnt); x.yay(); await wait(1700); if (!x.ok()) return;
      }
      x.done(good, `무늬 ${good}개를 이었어요.`);
    }
  },
  // ---------- 6. 다음 말 고르기: 책에서 가장 많이 나온 말 ----------
  story: {
    t: '다음 말 맞히기', tag: '무늬 찾기', c: '--p6', intro: 'AI가 책을 읽었어요. 책에 많이 나온 말을 찾아서, AI가 할 다음 말을 맞혀요.',
    pic: S(`<path d="M100 52Q60 26 14 40v122q46-14 86 12 40-26 86-12V40q-46-14-86 12z" fill="#fff" stroke="${K}" stroke-width="7"/><path d="M100 52v122M34 68q24-4 46 6M34 96q24-4 46 6M34 124q24-4 46 6M120 74q22-10 46-6M120 102q22-10 46-6" stroke="${K}" stroke-width="6"/><rect x="118" y="116" width="52" height="28" rx="10" fill="#ffd23f" stroke="${K}" stroke-width="5"/>`),
    how: ['글을 쓰는 AI는 아주 많은 글을 읽고, 앞말 다음에 자주 나온 말을 골라 이어 가요. 많이 나온 말을 고른 것이라서 늘 맞는 말은 아니에요. 그래서 꼭 다시 살펴봐야 해요.', '책에 틀린 말이 많이 적혀 있으면 AI는 무슨 말을 할까요?'],
    async play(box, x) {
      const B = [['토끼가', ['당근을 먹어요', '잠을 자요', '깡충 뛰어요']], ['강아지가', ['공을 물어요', '꼬리를 흔들어요', '산책을 해요']], ['아기가', ['우유를 마셔요', '방긋 웃어요', '엉엉 울어요']], ['친구가', ['노래를 불러요', '그림을 그려요', '손을 흔들어요']], ['로봇이', ['춤을 춰요', '청소를 해요', '길을 찾아요']]];
      frame(box, `<div class="two"><div class="book"><h3>AI가 읽은 책</h3><ul></ul></div><div class="col"><div class="mind"><div class="bot">${bot()}</div><p class="think"></p></div><div class="cards words"></div></div></div>`); const ask = asker(box, x); let good = 0; x.dots(0, x.cnt);
      for (const [who, W] of mixup(B).slice(0, x.cnt)) {
        const w = mixup(W), num = x.lv == 2 ? pick([[4, 2, 1], [3, 2, 2], [4, 1, 2]]) : pick([[3, 1], [3, 1], [2, 1]]), use = w.slice(0, num.length);
        const lines = mixup(use.flatMap((t, i) => Array(num[i]).fill(t)));
        $('ul', box).innerHTML = lines.map(t => `<li data-w="${t}">${who} <b>${t}</b></li>`).join(''); $('.think', box).textContent = `${who} …`;
        ask(`AI는 "${who}" 다음에 무슨 말을 할까요?`, `책을 보고 세어 봐요. ${who}, 다음에 가장 많이 나온 말은 무엇일까요?`);
        await new Promise(ok => cards($('.words', box), mixup(use).map(t => ({ n: t, t })), (o, b) => { if (o.t == use[0]) { $('.words', box).onclick = null; b.classList.add('yes'); ok(); } else { b.disabled = true; shake(b); x.ding([220]); ask(`"${o.t}"는 ${lines.filter(l => l == o.t).length}번 나왔어요. 더 많이 나온 말을 찾아요.`); } }));
        if (!x.ok()) return; box.querySelectorAll('li').forEach(l => l.classList.toggle('yes', l.dataset.w == use[0])); $('.think', box).textContent = `${who} ${use[0]}!`; good++; x.dots(good, x.cnt); x.yay(); ask(`맞아요! ${num[0]}번이나 나왔어요.`, `${who} ${use[0]}! ${num[0]}번이나 나왔어요.`); await wait(2500); if (!x.ok()) return;
      }
      x.done(good, `AI의 다음 말을 ${good}번 맞혔어요.`);
    }
  },
  // ---------- 7. 로봇 길 찾기: 진짜 강화학습 (Q 학습) ----------
  robot: {
    t: '로봇 길 찾기', tag: '해 보며 배우기', c: '--p7', intro: '로봇은 길을 몰라요. 돌을 놓아 길을 만들고, 연습을 시켜서 별까지 가는 빠른 길을 찾게 해요.',
    pic: S(at(0, 18, .9, bare(bot())) + `<path d="M186 160h14M214 160h14" stroke="${K}" stroke-width="8"/>` + at(196, 30, .6, `<path d="${starP}" fill="#ffcf33" stroke="${K}" stroke-width="10"/>`), '0 0 320 205'),
    how: ['로봇은 처음에 아무렇게나 움직였어요. 별에 닿으면 칭찬 점수를 받고, 그 길을 기억했어요. 여러 번 해 볼수록 더 빠른 길을 골라요. 이렇게 해 보며 배우는 걸 강화 학습이라고 해요.', '돌을 더 많이 놓으면 연습을 몇 번이나 해야 할까요?'],
    async play(box, x) {
      const C = x.lv == 2 ? 6 : 5, R = 4, start = (R - 1) * C, goal = C - 1, need = x.lv == 2 ? 4 : 3, rock = new Set(), Q = [...Array(C * R)].map(() => [0, 0, 0, 0]), hist = [];
      const step = (s, a) => { const c = s % C, r = s / C | 0, n = [r > 0 ? s - C : s, c < C - 1 ? s + 1 : s, r < R - 1 ? s + C : s, c > 0 ? s - 1 : s][a]; return rock.has(n) ? s : n; };
      const best = () => { const d = Array(C * R).fill(-1); d[start] = 0; const q = [start]; while (q.length) { const s = q.shift(); for (let a = 0; a < 4; a++) { const n = step(s, a); if (d[n] < 0) { d[n] = d[s] + 1; q.push(n); } } } return d[goal]; };
      const top = s => { const m = Math.max(...Q[s]); return pick([0, 1, 2, 3].filter(a => Q[s][a] == m)); };
      const greedy = () => { const p = [start]; let s = start; while (s != goal && p.length < 30) { s = step(s, top(s)); p.push(s); } return s == goal ? p : null; };
      const episode = () => { const p = [start]; let s = start; while (s != goal && p.length < 60) { const a = Math.random() < .15 ? rnd(0, 3) : top(s), n = step(s, a), r = n == goal ? 10 : n == s ? -1 : -.2; Q[s][a] += .6 * (r + (n == goal ? 0 : .9 * Math.max(...Q[n])) - Q[s][a]); s = n; p.push(s); } return { p, ok: s == goal }; };
      frame(box, `<div class="two"><div class="grid" style="--n:${C}"></div><div class="col"><div class="tries"><h3>별까지 몇 걸음?</h3><div class="bars"></div></div><div class="cards pair"></div></div></div>`);
      const ask = asker(box, x), grid = $('.grid', box), ctl = $('.pair', box); x.dots(0, x.cnt);
      grid.innerHTML = Q.map((_, i) => `<button type="button" data-s="${i}"></button>`).join('');
      let me = start, placing = true;
      const draw = () => [...grid.children].forEach((b, i) => { const v = Math.max(...Q[i]), r = rock.has(i); b.className = r ? 'rock' : ''; b.style.background = r ? '' : v > .3 ? `rgba(255,207,51,${Math.min(.85, .15 + v / 13)})` : ''; b.disabled = !placing || i == start || i == goal;
        b.setAttribute('aria-label', i == me ? '로봇' : i == goal ? '별' : r ? '돌' : '빈칸'); b.innerHTML = i == me ? bot() : i == goal ? S(`<path d="${starP}" fill="#ffcf33" stroke="${K}" stroke-width="9"/>`) : r ? S(`<path d="M24 160q-6-70 46-96 50-24 86 20 30 40 18 76z" fill="#a9a3bd" stroke="${K}" stroke-width="8"/>`) : !placing && v > .3 ? S(`<g transform="rotate(${Q[i].indexOf(v) * 90} 100 100)"><path d="M100 146V60M66 92l34-34 34 34" stroke="${K}" stroke-width="13" opacity=".55"/></g>`) : ''; });
      const walk = async (p, ms) => { for (const s of p) { me = s; draw(); await wait(ms); if (!x.ok()) return; } };
      const bars = () => { const L = hist.slice(-8), m = Math.max(...L.map(h => h.n), 1); $('.bars', box).innerHTML = L.map((h, i) => `<div><span>${hist.length - L.length + i + 1}번째</span><i style="width:${Math.max(6, h.n / m * 100)}%" class="${h.ok ? '' : 'lost'}"></i><b>${h.ok ? h.n + '걸음' : '못 갔어요'}</b></div>`).join(''); };
      draw(); ask(`빈칸을 눌러 돌을 ${need}개 놓아요.`);
      await new Promise(ok => { grid.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const s = +b.dataset.s; if (rock.has(s)) rock.delete(s); else { rock.add(s); if (best() < 0) { rock.delete(s); shake(b); x.ding([220]); return ask('거기에 놓으면 길이 막혀요. 다른 칸에 놓아요.'); } } x.ding([440]); draw(); if (rock.size >= need) { grid.onclick = null; ok(); } else ask(`돌을 ${need - rock.size}개 더 놓아요.`); }; });
      if (!x.ok()) return; placing = false; draw(); const goalN = best(); let n = 0;
      ask('로봇은 길을 몰라요. 연습을 시켜요!');
      for (;;) {
        const k = await new Promise(ok => cards(ctl, [{ k: 1, n: '연습 1번', t: '연습 1번' }, ...(n < 3 ? [] : [{ k: 10, n: '연습 10번', t: '연습 10번' }])], o => { ctl.onclick = null; ctl.querySelectorAll('button').forEach(b => b.disabled = true); ok(o.k); })); if (!x.ok()) return;
        for (let i = 0; i < k; i++) { const e = episode(); hist.push({ n: e.p.length - 1, ok: e.ok }); n++; await walk(e.p, k > 1 ? 12 : Math.min(150, 3600 / e.p.length)); if (!x.ok()) return; bars(); x.dots(Math.min(x.cnt - 1, Math.floor(n / 8)), x.cnt); }
        me = start; draw(); const g = greedy(), h = g && greedy();
        if (n >= 5 && g && h && g.length - 1 == goalN && h.length - 1 == goalN) { ask('와! 이제 빠른 길을 알아요. 로봇, 출발!'); await wait(900); if (!x.ok()) return; await walk(g, 380); if (!x.ok()) return; x.dots(x.cnt, x.cnt); x.yay(); await wait(1500); if (!x.ok()) return; break; }
        const l = hist.at(-1); ask(l.ok ? `이번에는 ${l.n}걸음에 갔어요. 더 빨라질 수 있을까요?` : '이번에는 별을 못 찾았어요. 또 연습해요!');
      }
      x.done(x.cnt, `로봇이 ${n}번 연습해서 ${goalN}걸음에 가는 길을 찾았어요.`);
    }
  },
  // ---------- 8. 칭찬 훈련 ----------
  puppy: {
    t: '강아지 훈련', tag: '해 보며 배우기', c: '--p8', intro: '강아지에게 재주를 가르쳐요. 알맞은 재주를 했을 때만 간식을 줘요.',
    pic: puppy('sit'),
    how: ['간식을 받은 재주는 더 자주 하고, 못 받은 재주는 덜 하게 됐어요. AI도 잘했을 때 점수를 주면 그 행동을 더 많이 하면서 배워요.', '아무 때나 간식을 주면 강아지는 무엇을 배울까요?'],
    async play(box, x) {
      const T = [['sit', '앉아'], ['spin', '빙글 돌기'], ['jump', '점프']], w = { sit: 1, spin: 1, jump: 1 }, goal = pick(T), sum = () => T.reduce((a, [k]) => a + w[k], 0);
      frame(box, `<div class="two"><div class="show dog"></div><div class="col"><div class="tries"><h3>강아지 마음속</h3><div class="bars"></div></div><div class="cards pair"></div></div></div>`);
      const ask = asker(box, x), dog = $('.dog', box), ctl = $('.pair', box); x.dots(0, x.cnt);
      const bars = () => $('.bars', box).innerHTML = T.map(([k, n]) => `<div><span>${n}</span><i style="width:${Math.max(4, w[k] / sum() * 100)}%" class="${k == goal[0] ? '' : 'lost'}"></i></div>`).join(''); bars(); dog.innerHTML = puppy('sit');
      ask(`"${goal[1]}"를 가르쳐요!`, `${goal[1]}를 가르쳐요! ${goal[1]}를 하면 간식을 줘요.`); await wait(2200); if (!x.ok()) return;
      for (let n = 1; ; n++) {
        let r = Math.random() * sum(), t = T[0]; for (const q of T) { if ((r -= w[q[0]]) <= 0) { t = q; break; } }
        dog.innerHTML = puppy(t[0]); dog.classList.remove('hop'); void dog.offsetWidth; dog.classList.add('hop'); ask(`강아지가 "${t[1]}"를 했어요. 간식을 줄까요?`);
        const y = await new Promise(ok => cards(ctl, [{ k: 1, n: '간식 주기', t: '간식 주기' }, { k: 0, n: '안 줄래요', t: '안 줄래요' }], o => { ctl.onclick = null; ctl.querySelectorAll('button').forEach(b => b.disabled = true); ok(o.k); })); if (!x.ok()) return;
        w[t[0]] *= y ? 1.9 : .6; const s = sum(); T.forEach(([k]) => w[k] = Math.max(.04, w[k] / s)); bars(); x.ding(y ? [660, 880] : [330]);
        const p = w[goal[0]] / sum(); x.dots(Math.min(x.cnt - 1, Math.max(0, Math.floor((p - .33) / .52 * x.cnt))), x.cnt);
        if (p > .85) { dog.innerHTML = puppy(goal[0]); x.dots(x.cnt, x.cnt); x.yay(); ask(`이제 "${goal[1]}"를 아주 잘해요!`); await wait(2200); if (!x.ok()) return; return x.done(x.cnt, `${n}번 만에 강아지가 "${goal[1]}"를 배웠어요.`); }
        const bad = T.find(([k]) => k != goal[0] && w[k] / sum() > .7); if (bad) { ask(`어, "${bad[1]}"를 배우고 있어요. "${goal[1]}"를 할 때만 간식을 줘요.`); await wait(2600); } else await wait(700);
        if (!x.ok()) return;
      }
    }
  }
};

document.head.append(Object.assign(document.createElement('style'), { textContent: `
.ai{flex:1;display:flex;flex-direction:column;align-items:center;gap:16px;width:100%;max-width:1160px;margin:auto}
.ai .aq{font-size:clamp(25px,3.4vw,40px);line-height:1.3;text-align:center;min-height:1.3em}.ai h3{font-size:20px}
.ai .hear{background:none;font-size:17px;font-weight:500;min-height:44px;padding:4px 14px;text-decoration:underline;text-underline-offset:5px;margin-top:-10px}
.ai .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;width:100%;align-items:center}.ai .col{display:grid;gap:14px}
.ai .cards{display:grid;gap:14px;width:100%;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));max-width:760px;margin:0 auto}
.ai .cards button{border-radius:26px;padding:14px;min-height:72px;font-size:24px;display:grid;place-items:center;gap:6px;border:4px solid transparent}
.ai .cards button:disabled{opacity:.4}.ai .cards svg{height:96px;max-width:100%}.ai .cards .yes{border-color:${K}}.ai .cards .no{animation:no .35s}
.ai .pair{grid-template-columns:repeat(2,minmax(0,1fr));max-width:560px}.ai .quad{grid-template-columns:repeat(2,minmax(0,1fr))}.ai .words{grid-template-columns:minmax(0,1fr)}.ai .words button{min-height:60px;padding:8px}
.ai .snd{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));max-width:1100px}.ai .snd button{padding:8px}.ai .snd svg{height:auto;width:100%;max-height:220px}
.ai .listen{font-size:28px;padding:16px 44px}.ai .info{font-size:18px;text-align:center}
.ai .show{background:#fff;border-radius:32px;display:grid;place-items:center;padding:18px;min-height:220px}.ai .show svg{height:min(28vh,220px);max-width:100%}
.ai .mind{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center}.ai .bot svg{height:min(18vh,140px)}
.ai .think{background:#fff;border-radius:26px;padding:16px 20px;font-size:24px;font-weight:700;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;min-height:64px}.ai .think small{font-size:16px;font-weight:500}.ai .think svg{height:52px;width:52px}
.ai .shelf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;width:100%;text-align:center}.ai .shelf section{background:#ffffff99;border-radius:24px;padding:10px}.ai .shelf div{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;min-height:52px}.ai .shelf svg{height:50px;width:50px}
.ai .px{width:min(100%,46vh,400px);aspect-ratio:1;border-radius:24px;justify-self:center;background:#fff}.ai .more{background:var(--ink);color:#fff}.ai .more:disabled{opacity:.3}
.ai .yard{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;width:100%}.ai .ring{flex:1 1 0;min-width:180px;max-width:760px;background:#fff;border-radius:32px;padding:16px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;min-height:150px}.ai .ring svg{height:84px;width:84px}.ai .split .ring{animation:pop1 .4s}@keyframes pop1{from{transform:scale(.8);opacity:0}}
.ai .three{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
.ai .line{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;background:#fff;border-radius:32px;padding:26px 20px;width:100%}.ai .line span,.ai .line i{width:clamp(54px,8.4vw,92px);aspect-ratio:1;border-radius:20px;display:grid;place-items:center}.ai .line i{border:5px dashed ${K};font-style:normal;font-weight:700;font-size:36px}.ai .line svg{width:100%}.ai .line .yes{background:#ffdc6b}
.ai .book{background:#fff;border-radius:28px;padding:20px;align-self:stretch}.ai .book ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.ai .book li{font-size:22px;padding:6px 12px;border-radius:12px;background:#f6f3fb}.ai .book li.yes{background:#ffdc6b}
.ai .grid{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px;width:100%}.ai .grid button{aspect-ratio:1;border-radius:18px;padding:4px;min-height:0;opacity:1;display:grid;place-items:center;color:${K}}.ai .grid button:enabled:hover{outline:4px solid ${K}}.ai .grid svg{width:100%;height:100%}
.ai .tries{background:#fff;border-radius:26px;padding:16px 20px}.ai .bars{display:grid;gap:6px;margin-top:8px;min-height:120px;align-content:start}.ai .bars div{display:grid;grid-template-columns:88px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:17px}.ai .bars i{height:18px;border-radius:99px;background:#ffcf33;border:2px solid ${K};transition:width .3s}.ai .bars .lost{background:#d9d3ea}
.ai .hop svg{animation:hop .45s}@keyframes hop{40%{transform:translateY(-16px)}}
@media(max-width:760px){.ai .two{grid-template-columns:minmax(0,1fr)}.ai .show{min-height:150px}.ai .show svg{height:130px}.ai .cards{gap:10px}.ai .quad svg{height:64px}.ai .bot svg{height:90px}.ai .ring{min-width:130px}.ai .ring svg{height:62px;width:62px}.ai .px{width:min(70vw,300px)}.ai .snd{grid-template-columns:repeat(2,minmax(0,1fr))}}` }));
