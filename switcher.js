/* Переключатель версий концепта: «Текущая / Новая · Сравнить».
   Сохраняет место на странице: раздел + доля прокрутки внутри него (?at=<id|номер>&p=<0..1>). Клавиша V — другая версия. */
(() => {
  if (window.self !== window.top) return; /* внутри страницы сравнения плашка не нужна */
  const m = location.pathname.match(/^(.*\/)(current|next)\/(index\.html)?$/);
  if (!m) return;
  const base = m[1], ver = m[2];
  const VERS = { current: 'Текущая', next: 'Новая' };
  const secs = () => [...document.querySelectorAll('main > section')];
  const headH = () => { const t = document.querySelector('.top'); return t ? t.offsetHeight : 0; };

  /* где мы сейчас: раздел под шапкой и доля прокрутки внутри него */
  const anchor = () => {
    const line = headH() + 8, list = secs();
    let i = list.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; });
    if (i < 0) i = list.length && list[list.length - 1].getBoundingClientRect().bottom <= line ? list.length - 1 : 0;
    const s = list[i]; if (!s) return null;
    const r = s.getBoundingClientRect();
    return { at: s.id || String(i), p: Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3) };
  };
  const urlFor = v => {
    const q = new URLSearchParams(location.search); q.delete('at'); q.delete('p');
    const a = anchor(); if (a && scrollY > 4) { q.set('at', a.at); q.set('p', a.p); }
    const qs = q.toString();
    return base + v + '/' + (qs ? '?' + qs : '');
  };

  /* пришли с другой версии — прокручиваем к тому же месту */
  const q0 = new URLSearchParams(location.search), at = q0.get('at'), p = parseFloat(q0.get('p'));
  if (at !== null) {
    q0.delete('at'); q0.delete('p');
    history.replaceState(history.state, '', location.pathname + (q0.toString() ? '?' + q0 : '') + location.hash);
    const go = () => {
      const el = /^\d+$/.test(at) ? secs()[+at] : document.getElementById(at); if (!el) return;
      const y = scrollY + el.getBoundingClientRect().top + (isFinite(p) ? p : 0) * el.offsetHeight - headH() - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    };
    go();
    if (document.readyState === 'complete') setTimeout(go, 200); else addEventListener('load', () => { go(); setTimeout(go, 300); });
  }

  /* в полосе концепта — встроенный переключатель; плавающая плашка появляется после прокрутки */
  const bar = document.querySelector('.concept-bar');
  if (bar) {
    const span = document.createElement('span');
    span.className = 'vsw-inline';
    span.innerHTML = ' · Версия: ' + Object.entries(VERS).map(([k, t]) => k === ver ? `<b aria-current="page">${t}</b>` : `<a href="${base + k}/" data-v="${k}">${t}</a>`).join(' / ') + ` · <a href="${base}compare/" data-v="compare">Сравнить</a>`;
    bar.appendChild(span);
    span.addEventListener('click', e => { const a = e.target.closest('a[data-v]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); location.href = urlFor(a.dataset.v); });
  }

  const css = `
.vsw-inline b{color:#fff;font-weight:600}
.vsw-inline a{color:#DFA740;font-weight:600;text-decoration:underline;text-underline-offset:2px;display:inline-block;padding:2px 0}
.vsw{position:fixed;left:16px;bottom:16px;z-index:70;font:600 14px/1 "Geologica",system-ui,sans-serif;color:#fff;transition:opacity .25s,transform .25s}
.vsw.away{opacity:0;transform:translateY(12px);pointer-events:none;visibility:hidden}
.vsw-panel{display:flex;align-items:center;gap:4px;background:#0F1722;border-radius:999px;padding:5px;box-shadow:0 12px 30px -10px rgba(15,23,34,.55),0 0 0 1px rgba(255,255,255,.08)}
.vsw-l{color:#9AA7B4;font-weight:500;padding:0 6px 0 10px}
.vsw a{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;color:#D7DEE5;text-decoration:none;white-space:nowrap}
.vsw a:hover{background:#1B2533;color:#fff}
.vsw a[aria-current=page]{background:#DFA740;color:#0F1722}
.vsw .vsw-cmp{color:#DFA740}
.vsw-sep{width:1px;height:20px;background:#2C3846;margin:0 2px}
.vsw-t{display:none;width:48px;height:48px;border:0;border-radius:50%;background:#0F1722;color:#DFA740;font:700 17px/1 "Geologica",system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px -10px rgba(15,23,34,.55),0 0 0 1px rgba(255,255,255,.1)}
.vsw-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.vsw a:focus-visible,.vsw-t:focus-visible{outline:2px solid #DFA740;outline-offset:2px}
@media (max-width:1080px){
  .vsw{left:12px;bottom:calc(92px + env(safe-area-inset-bottom))}
  .vsw-t{display:grid;place-items:center}
  .vsw-panel{position:absolute;left:0;bottom:56px}
  .vsw:not(.open) .vsw-panel{display:none}
  .vsw-l{display:none}
}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('nav');
  box.className = 'vsw'; box.setAttribute('aria-label', 'Версии концепта');
  box.innerHTML = `<button class="vsw-t" type="button" aria-expanded="false" aria-controls="vswPanel"><span aria-hidden="true">V</span><span class="vsw-sr">Версии концепта</span></button>
<div class="vsw-panel" id="vswPanel"><span class="vsw-l">Версия</span>${Object.entries(VERS).map(([k, t]) => `<a href="${base + k}/" data-v="${k}"${k === ver ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<span class="vsw-sep" aria-hidden="true"></span><a class="vsw-cmp" href="${base}compare/" data-v="compare">Сравнить</a></div>`;
  const away = () => box.classList.toggle('away', scrollY < 500);
  away(); addEventListener('scroll', away, { passive: true });
  const mount = () => document.body.appendChild(box);
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);

  const tgl = box.querySelector('.vsw-t');
  const setOpen = o => { box.classList.toggle('open', o); tgl.setAttribute('aria-expanded', o); };
  tgl.addEventListener('click', () => setOpen(!box.classList.contains('open')));
  document.addEventListener('click', e => { if (!e.target.closest('.vsw')) setOpen(false); });
  box.addEventListener('click', e => {
    const a = e.target.closest('a[data-v]'); if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (a.dataset.v === ver) { setOpen(false); return; }
    location.href = a.dataset.v === 'compare' ? urlFor('compare') : urlFor(a.dataset.v);
  });
  addEventListener('keydown', e => {
    if (e.code !== 'KeyV' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    if (document.querySelector('dialog[open]')) return;
    location.href = urlFor(ver === 'next' ? 'current' : 'next');
  });
})();
