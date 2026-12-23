type Attrs = Record<string, string | number | boolean | ((e: Event) => void) | undefined | null>;
type Child = Node | string | null | undefined | false;

/** Tiny element builder. `on*` attributes become event listeners. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (k === 'html') el.innerHTML = String(v);
    else if (k === 'style') el.setAttribute('style', String(v));
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

export function svg(path: string): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
}

export const ICONS = {
  pause: svg('<path d="M8 5v14M16 5v14"/>'),
  undo: svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  level: svg('<path d="M3 12h18"/><path d="M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),
};

/** Small filled signs used in running text and chips */
const SIGNS = {
  feather: '<path d="M20 3C11 3 5 8 5 15l-2 6 2-.5L7 17c8 0 13-5 13-14z"/><path d="M7 17 16 7" class="cut"/>',
  bird: '<path d="M12 2c1.2 1.2 1.6 3 1.6 5C17 8 20.500 10 23 13.500 19.500 12.800 17 13 14.500 14l-.4 2.500L15.500 21 12 19.500 8.500 21l1.400-4.500L9.500 14C7 13 4.500 12.800 1 13.500 3.500 10 7 8 10.400 7c0-2 .4-3.800 1.600-5z"/>',
  star: '<path d="m12 2 3 6.800 7.300.7-5.500 4.900 1.600 7.300L12 17.900l-6.400 3.800 1.600-7.300L1.700 9.500 9 8.800z"/>',
  hand: '<path d="M8 13V4.500a2 2 0 0 1 4 0V10l5.500 1.200A3 3 0 0 1 20 14.100V17c0 3-2 5-5 5h-2c-2 0-3.300-.8-4.400-2.300L4.800 14.500a1.700 1.700 0 0 1 2.600-2.100z"/>',
};
export function icon(name: keyof typeof SIGNS): HTMLElement {
  return h('span', { class: `sign sign-${name}`, html: svg(SIGNS[name]) });
}

export function iconButton(icon: string, label: string, onClick: () => void, extra = ''): HTMLButtonElement {
  const b = h('button', { class: `icon-btn ${extra}`, 'aria-label': label, html: icon });
  b.addEventListener('click', onClick);
  return b;
}

export function toggle(on: boolean, onChange: (v: boolean) => void, locked = false): HTMLButtonElement {
  const b = h('button', { class: `toggle${on ? ' on' : ''}${locked ? ' locked' : ''}`, role: 'switch', 'aria-checked': String(on) });
  b.addEventListener('click', () => {
    if (locked) return;
    const v = !b.classList.contains('on');
    b.classList.toggle('on', v);
    b.setAttribute('aria-checked', String(v));
    onChange(v);
  });
  return b;
}

export function segmented<T extends string>(options: [T, string][], value: T, onChange: (v: T) => void): HTMLElement {
  const wrap = h('div', { class: 'segmented', role: 'radiogroup' });
  for (const [v, label] of options) {
    const b = h('button', { class: v === value ? 'on' : '', role: 'radio' }, label);
    b.addEventListener('click', () => {
      wrap.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      onChange(v);
    });
    wrap.append(b);
  }
  return wrap;
}

export function toast(text: string, ms = 1800): void {
  const t = h('div', { class: 'toast' }, text);
  document.getElementById('ui')!.append(t);
  window.setTimeout(() => t.remove(), ms);
}
