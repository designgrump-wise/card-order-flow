// Selected Base Surfaces Mobile components compiled from 6f69bf639d825713b8ada90d6599bd70b8ff4a22.
// See SOURCES.md for the source files and standalone adapters.
import { ArrowLeft, Cross, IconButton, useLanguage } from '../ui.js'
const {useLayoutEffect,useEffect,useContext,useRef,useCallback,useState,createContext,Fragment:_Fragment} = React
const {createPortal} = ReactDOM
const _jsx = (type, props, key) => React.createElement(type, key === undefined ? props : {...props, key})
const _jsxs = _jsx
export const OWN_DRAG = '.mobile-nav, .ios-glass-btn, .lg-glass, input, textarea, select, [contenteditable="true"], [data-own-drag]';
export const PRESS_CANCEL_EVENT = 'ix-press-cancel';
export const PRESS_SLOP = 6;
export const PINNED_MARGIN = 70;
const SLOP = PRESS_SLOP;
export function isPinned(el) {
  for (; el && el !== document.body; el = el.parentElement) {
    const p = getComputedStyle(el).position;
    if (p === 'fixed' || p === 'sticky') return true;
  }
  return false;
}
export function installPressCancel() {
  const root = document.documentElement;
  let id = null;
  let x0 = 0;
  let y0 = 0;
  let pinned = null;
  let control = null;
  let inScroller = false;
  let scrolled = false;
  let cancelled = false;
  let moved = false;
  const set = on => {
    cancelled = on;
    root.classList.toggle('ix-press-cancel', on);
    if (on) document.dispatchEvent(new Event(PRESS_CANCEL_EVENT));
  };
  const swallowNextClick = () => {
    const swallow = ev => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    document.addEventListener('click', swallow, {
      capture: true,
      once: true
    });
    window.setTimeout(() => {
      document.removeEventListener('click', swallow, {
        capture: true
      });
      set(false);
    }, 0);
  };
  document.addEventListener('pointerdown', e => {
    id = null;
    set(false);
    if (e.pointerType !== 'touch' && e.button !== 0) return;
    const t = e.target;
    if (!t || t.closest(OWN_DRAG)) return;
    pinned = null;
    control = null;
    if (isPinned(t)) {
      control = t.closest('button, a, [role="button"]');
      pinned = (control !== null && control !== void 0 ? control : t).getBoundingClientRect();
      inScroller = false;
      for (let el = (_control$parentElemen = (_control = control) === null || _control === void 0 ? void 0 : _control.parentElement) !== null && _control$parentElemen !== void 0 ? _control$parentElemen : null; el && el !== document.body; el = el.parentElement) {
        var _control$parentElemen, _control;
        const ox = getComputedStyle(el).overflowX;
        if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1) {
          inScroller = true;
          break;
        }
      }
    } else if (e.pointerType === 'touch') return; // a finger in a scroll view: the browser cancels
    id = e.pointerId;
    x0 = e.clientX;
    y0 = e.clientY;
    moved = false;
    scrolled = false;
  }, {
    capture: true,
    passive: true
  });
  document.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    const dy = e.clientY - y0;
    if (pinned) {
      if (scrolled) return;
      if (inScroller && Math.abs(dx) > SLOP && Math.abs(dx) > Math.abs(dy)) {
        scrolled = true;
        set(true);
        return;
      }
      const r = pinned;
      const out = e.clientX < r.left - PINNED_MARGIN || e.clientX > r.right + PINNED_MARGIN || e.clientY < r.top - PINNED_MARGIN || e.clientY > r.bottom + PINNED_MARGIN;
      if (out !== cancelled) set(out); // a UIControl re-highlights when the finger comes back
      return;
    }
    if (!moved && Math.hypot(dx, dy) > SLOP) {
      moved = true;
      set(true);
    }
  }, {
    capture: true,
    passive: true
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    if (cancelled || e.type === 'pointercancel') {
      if (cancelled) swallowNextClick();
      return;
    }
    const r = pinned;
    if (control && r && Math.hypot(e.clientX - x0, e.clientY - y0) > SLOP && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) {
      const c = control;
      control = null;
      if (!c.disabled) c.click();
      swallowNextClick();
    }
  };
  document.addEventListener('pointerup', end, {
    capture: true,
    passive: true
  });
  document.addEventListener('pointercancel', end, {
    capture: true,
    passive: true
  });
}
const CLICK_AFTER_UP_MS = 400; // not motion: click-swallow window after pointerup
let disarmSwallow = null;
function swallowNextClick(pointerType) {
  var _disarmSwallow;
  (_disarmSwallow = disarmSwallow) === null || _disarmSwallow === void 0 || _disarmSwallow();
  const compat = pointerType === 'mouse' ? [] : ['mousedown', 'mouseup'];
  const stop = e => {
    e.preventDefault();
    e.stopPropagation();
  };
  const eat = e => {
    stop(e);
    disarm();
  };
  const disarm = () => {
    window.removeEventListener('click', eat, true);
    compat.forEach(t => window.removeEventListener(t, stop, true));
    window.removeEventListener('pointerdown', disarm, true);
    clearTimeout(timer);
    if (disarmSwallow === disarm) disarmSwallow = null;
  };
  const timer = setTimeout(disarm, CLICK_AFTER_UP_MS);
  window.addEventListener('click', eat, true);
  compat.forEach(t => window.addEventListener(t, stop, true));
  window.addEventListener('pointerdown', disarm, true);
  disarmSwallow = disarm;
}
export function useFireOnRelease(onClick, enabled = true) {
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;
  const firedAt = useRef(0);
  const onPointerDown = useCallback(e => {
    if (!enabled || e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget;
    const id = e.pointerId;
    const done = () => {
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', cancel, true);
    };
    const up = ev => {
      var _onClickRef$current;
      if (ev.pointerId !== id) return;
      done();
      if (el.disabled) return;
      firedAt.current = ev.timeStamp || performance.now();
      swallowNextClick(ev.pointerType);
      (_onClickRef$current = onClickRef.current) === null || _onClickRef$current === void 0 || _onClickRef$current.call(onClickRef);
    };
    const cancel = ev => {
      if (ev.pointerId === id) done();
    };
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', cancel, true);
  }, [enabled]);
  const handleClick = useCallback(e => {
    var _onClickRef$current2;
    if (enabled && firedAt.current && e.timeStamp - firedAt.current < CLICK_AFTER_UP_MS) {
      firedAt.current = 0;
      return;
    }
    (_onClickRef$current2 = onClickRef.current) === null || _onClickRef$current2 === void 0 || _onClickRef$current2.call(onClickRef);
  }, [enabled]);
  return {
    onPointerDown,
    onClick: handleClick
  };
}
export const GLASS_SPRING = {
  omega: 24.2,
  zeta: 0.6
};
export function springAt(t, {
  omega,
  zeta
} = GLASS_SPRING) {
  if (zeta >= 1) return 1 - Math.exp(-omega * t) * (1 + omega * t); // critically damped (the underdamped form divides by 0)
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + zeta * omega / wd * Math.sin(wd * t));
}
export const GLASS_SPRING_MS = Math.round(Math.log(200) / (GLASS_SPRING.zeta * GLASS_SPRING.omega) * 1000);
function springEase(spring, ms) {
  const n = Math.max(12, Math.round(ms / 8));
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push((i === n ? 1 : springAt(i / n * ms / 1000, spring)).toFixed(4));
  return `linear(${pts.join(', ')})`;
}
export const GLASS_SPRING_EASE = springEase(GLASS_SPRING, GLASS_SPRING_MS);
export const glassSpringTransition = prop => `${prop} ${GLASS_SPRING_MS}ms ${GLASS_SPRING_EASE}`;
export const GLASS_GLIDE_SPRING = {
  omega: 19.6,
  zeta: 1
};
const GLASS_GLIDE_MS = 440; // the critical spring is within 0.2% of rest by +440 ms
export const glassGlideTransition = prop => `${prop} ${GLASS_GLIDE_MS}ms ${springEase(GLASS_GLIDE_SPRING, GLASS_GLIDE_MS)}`;
export const TAB_PRESS_SPRING = {
  omega: 27.6,
  zeta: 0.62
};
export const TAB_RELEASE_SPRING = {
  omega: 20.4,
  zeta: 0.58
};
export const TAB_PRESS_SCALE = 1.043;
export const springTransition = (prop, spring) => `${prop} ${settleMs(spring)}ms ${springEase(spring, settleMs(spring))}`;
export const settleMs = ({
  omega,
  zeta
}) => Math.round(Math.log(200) / (zeta * omega) * 1000);
export const GLASS_APPEAR_SPRING = {
  omega: 18.4,
  zeta: 0.72
};
export const GLASS_APPEAR_SCALE = 0.2;
export const GLASS_APPEAR_CONTENT = {
  delayMs: 68,
  durationMs: 330
};
export const GLASS_NEIGHBOUR_SPRING = {
  omega: 10.5,
  zeta: 0.74
};
const PRESS_GROW_PT = 16.5;
const PULL_STIFFNESS = 0.08 * 3600;
const PULL_DAMPING = -Math.log(0.78) * 60;
const MAX_PULL = 4;
const SETTLE_THRESHOLD = 0.04;
const VELOCITY_THRESHOLD = 0.4;
const legacyStiffness = k => k * 3600;
const legacyDamping = d => -Math.log(d) * 60;
export function useLiquidGlass(options) {
  const optsRef = useRef(options);
  optsRef.current = options;
  const ref = useRef(null);
  const [isPressed, setIsPressed] = useState(false);
  const s = useRef({
    down: false,
    sx: 0,
    sy: 0,
    cx: 0,
    cy: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    pressed: 0,
    vPressed: 0,
    grow: 0,
    last: 0,
    raf: 0
  });
  const tick = useCallback(now => {
    const st = s.current;
    const el = ref.current;
    if (!el) return;
    const o = optsRef.current;
    let dt = Math.min(0.064, st.last ? (now - st.last) / 1000 : 1 / 60);
    st.last = now;
    const pk = (o === null || o === void 0 ? void 0 : o.pressSpring) != null ? legacyStiffness(o.pressSpring) : GLASS_SPRING.omega ** 2;
    const pc = (o === null || o === void 0 ? void 0 : o.pressDamp) != null ? legacyDamping(o.pressDamp) : 2 * GLASS_SPRING.zeta * GLASS_SPRING.omega;
    while (dt > 0) {
      const h = Math.min(dt, 0.004);
      dt -= h;
      st.vx += ((st.tx - st.cx) * PULL_STIFFNESS - st.vx * PULL_DAMPING) * h;
      st.vy += ((st.ty - st.cy) * PULL_STIFFNESS - st.vy * PULL_DAMPING) * h;
      st.cx += st.vx * h;
      st.cy += st.vy * h;
      const tP = st.down ? 1 : 0;
      st.vPressed += ((tP - st.pressed) * pk - st.vPressed * pc) * h;
      st.pressed += st.vPressed * h;
    }
    const absX = Math.abs(st.cx);
    const absY = Math.abs(st.cy);
    const normalizedPull = Math.sqrt(st.cx * st.cx + st.cy * st.cy) / MAX_PULL;
    const stretchAmount = normalizedPull * 0.09;
    const ratioX = absX / (absX + absY + 0.001);
    const ratioY = absY / (absX + absY + 0.001);
    const sx = 1 + stretchAmount * ratioX - stretchAmount * ratioY * 0.35;
    const sy = 1 + stretchAmount * ratioY - stretchAmount * ratioX * 0.35;
    const ps = 1 + st.pressed * st.grow;
    const originX = st.cx > 1 ? '20%' : st.cx < -1 ? '80%' : '50%';
    const originY = st.cy > 1 ? '20%' : st.cy < -1 ? '80%' : '50%';
    el.style.transformOrigin = `${originX} ${originY}`;
    el.style.transform = `translate(${st.cx * 0.45}px, ${st.cy * 0.45}px) scale(${sx * ps}, ${sy * ps})`;
    const settled = !st.down && absX < SETTLE_THRESHOLD && absY < SETTLE_THRESHOLD && Math.abs(st.vx) < VELOCITY_THRESHOLD && Math.abs(st.vy) < VELOCITY_THRESHOLD && Math.abs(st.pressed) < 0.002 && Math.abs(st.vPressed) < 0.05;
    if (!settled) {
      st.raf = requestAnimationFrame(tick);
    } else {
      st.cx = st.cy = st.vx = st.vy = 0;
      st.pressed = 0;
      st.vPressed = 0;
      st.last = 0;
      el.style.transform = 'translate(0px, 0px) scale(1, 1)';
      el.style.transformOrigin = '50% 50%';
    }
  }, []);
  const markPress = (el, x, y) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    el.style.setProperty('--press-x', `${(x - r.left) / r.width * 100}%`);
    el.style.setProperty('--press-y', `${(y - r.top) / r.height * 100}%`);
  };
  const follow = useCallback((x, y) => {
    var _optsRef$current;
    const st = s.current;
    if (!st.down) return;
    if (ref.current) markPress(ref.current, x, y);
    const rx = x - st.sx;
    const ry = y - st.sy;
    st.tx = ((_optsRef$current = optsRef.current) === null || _optsRef$current === void 0 ? void 0 : _optsRef$current.axis) === 'vertical' ? 0 : Math.max(-MAX_PULL, Math.min(MAX_PULL, rx));
    st.ty = Math.max(-MAX_PULL, Math.min(MAX_PULL, ry));
  }, []);
  const release = useCallback(() => {
    const st = s.current;
    st.down = false;
    st.tx = 0;
    st.ty = 0;
    setIsPressed(false);
  }, []);
  const onPointerDown = useCallback(e => {
    var _surface$offsetWidth, _surface$offsetHeight, _optsRef$current2;
    const el = ref.current;
    if (!el) return;
    markPress(el, e.clientX, e.clientY);
    const st = s.current;
    const surface = el.querySelector(':scope > .ios-glass-btn__surface');
    const size = Math.max((_surface$offsetWidth = surface === null || surface === void 0 ? void 0 : surface.offsetWidth) !== null && _surface$offsetWidth !== void 0 ? _surface$offsetWidth : el.offsetWidth, (_surface$offsetHeight = surface === null || surface === void 0 ? void 0 : surface.offsetHeight) !== null && _surface$offsetHeight !== void 0 ? _surface$offsetHeight : el.offsetHeight);
    const fixed = (_optsRef$current2 = optsRef.current) === null || _optsRef$current2 === void 0 ? void 0 : _optsRef$current2.pressScale;
    st.grow = fixed != null ? fixed : size > 0 ? PRESS_GROW_PT / size : 0;
    st.down = true;
    st.sx = e.clientX;
    st.sy = e.clientY;
    st.tx = 0;
    st.ty = 0;
    setIsPressed(true);
    cancelAnimationFrame(st.raf);
    st.last = 0;
    st.raf = requestAnimationFrame(tick);
    const pinned = isPinned(el);
    const box = el.getBoundingClientRect();
    const mouse = e.pointerType === 'mouse';
    const farAway = (x, y) => {
      if (pinned) {
        return x < box.left - PINNED_MARGIN || x > box.right + PINNED_MARGIN || y < box.top - PINNED_MARGIN || y > box.bottom + PINNED_MARGIN;
      }
      return mouse && Math.hypot(x - st.sx, y - st.sy) > PRESS_SLOP;
    };
    let letGo = false;
    const move = ev => {
      const away = farAway(ev.clientX, ev.clientY);
      if (away && !letGo) {
        letGo = true;
        st.down = false;
        st.tx = 0;
        st.ty = 0;
        setIsPressed(false);
        cancelAnimationFrame(st.raf);
        st.last = 0;
        st.raf = requestAnimationFrame(tick);
        return;
      }
      if (letGo) {
        if (away || !pinned) return;
        letGo = false;
        st.down = true;
        setIsPressed(true);
        cancelAnimationFrame(st.raf);
        st.last = 0;
        st.raf = requestAnimationFrame(tick);
      }
      follow(ev.clientX, ev.clientY);
    };
    const up = () => {
      release();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }, [tick, follow, release]);
  const onPointerMove = useCallback(_e => {}, []);
  const onPointerUp = useCallback(_e => release(), [release]);
  useEffect(() => {
    return () => cancelAnimationFrame(s.current.raf);
  }, []);
  return {
    ref,
    isPressed,
    onPointerDown,
    onPointerMove,
    onPointerUp
  };
}
export function useInlineTitle(active, rootRef, headingRef, resetKey) {
  const [headingVisible, setHeadingVisible] = useState(true);
  useEffect(() => {
    if (!active || !headingRef.current || !rootRef.current) return;
    const observer = new IntersectionObserver(([entry]) => setHeadingVisible(entry.isIntersecting), {
      root: rootRef.current,
      threshold: 0
    });
    observer.observe(headingRef.current);
    return () => observer.disconnect();
  }, [active, rootRef, headingRef, resetKey]);
  return headingVisible;
}
const counts = new Map();
export function setRootFlag(name, on) {
  var _counts$get;
  const n = Math.max(0, ((_counts$get = counts.get(name)) !== null && _counts$get !== void 0 ? _counts$get : 0) + (on ? 1 : -1));
  counts.set(name, n);
  const root = document.documentElement;
  const attr = `data-${name}`;
  if (n > 0) {
    if (!root.hasAttribute(attr)) root.setAttribute(attr, '');
  } else root.removeAttribute(attr);
}
export function useRootFlag(name, on = true) {
  useLayoutEffect(() => {
    if (!on) return undefined;
    setRootFlag(name, true);
    return () => setRootFlag(name, false);
  }, [name, on]);
}
export const FIRST_DRAG_SPRINGS_BACK = false; // Connor, 27 Oct: off
const DISMISS_VELOCITY = {
  sheet: 0.3,
  page: 0.3
}; // px/ms
const VELOCITY_WINDOW = 80; // ms of pointer samples the release velocity is read from
const START_SLOP = 8;
const TOP_OFFSET_PAD = 16; // BottomSheet.swift:461-463: topOffset = safe top + padding
const PAGE_DIM_EXPONENT = 1.25;
const idle = () => ({
  pointerId: -1,
  startX: 0,
  startY: 0,
  samples: [],
  dy: 0,
  tracking: false,
  dragging: false,
  dim: '',
  restTop: 0,
  height: 0
});
function scrolledBetween(target, sheet) {
  for (let el = target; el; el = el.parentElement) {
    if (el.scrollTop > 0) return true;
    if (el === sheet) break;
  }
  return false;
}
export function useSheetDrag({
  sheetRef,
  backdrop,
  dimBy = 'color',
  kind,
  onDismiss,
  enabled = true
}) {
  const drag = useRef(idle());
  const dragged = useRef(false); // a drag has happened since this present
  const reset = useCallback(() => {
    dragged.current = false;
    drag.current = idle();
    const el = sheetRef.current;
    el === null || el === void 0 || el.style.removeProperty('transform');
    el === null || el === void 0 || el.style.removeProperty('transition');
    const b = backdrop();
    b === null || b === void 0 || b.style.removeProperty('background-color');
    b === null || b === void 0 || b.style.removeProperty('opacity');
    b === null || b === void 0 || b.style.removeProperty('transition');
  }, [sheetRef, backdrop]);
  const onPointerDown = useCallback(e => {
    var _sheetRef$current;
    if (!enabled) return;
    const target = e.target;
    if (!((_sheetRef$current = sheetRef.current) !== null && _sheetRef$current !== void 0 && _sheetRef$current.contains(target))) return;
    if (target.closest('input, textarea, select, [data-no-swipe], .ios-glass-btn')) return;
    drag.current = {
      ...idle(),
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      samples: [{
        y: e.clientY,
        t: e.timeStamp
      }],
      tracking: true
    };
  }, [enabled, sheetRef]);
  const onPointerMove = useCallback(e => {
    const d = drag.current;
    const el = sheetRef.current;
    if (!d.tracking || e.pointerId !== d.pointerId || !el) return;
    const dy = e.clientY - d.startY;
    const dx = e.clientX - d.startX;
    if (!d.dragging) {
      if (!(dy > START_SLOP && dy > Math.abs(dx) * 1.5)) return;
      if (scrolledBetween(e.target, el)) {
        d.tracking = false;
        return;
      }
      d.dragging = true;
      el.setPointerCapture(e.pointerId);
      el.style.transition = 'none';
      d.restTop = el.getBoundingClientRect().top;
      d.height = el.offsetHeight;
      const b = backdrop();
      if (b) {
        d.dim = dimBy === 'opacity' ? getComputedStyle(b).opacity : getComputedStyle(b).backgroundColor;
        b.style.transition = 'none';
      }
    }
    d.samples.push({
      y: e.clientY,
      t: e.timeStamp
    });
    if (d.samples.length > 12) d.samples.shift();
    d.dy = Math.max(0, dy);
    el.style.transform = `translateY(${d.dy}px)`;
    const b = backdrop();
    if (!b) return;
    let k;
    if (kind === 'page') {
      k = Math.pow(Math.max(0, 1 - d.dy / Math.max(1, d.height)), PAGE_DIM_EXPONENT);
    } else {
      const safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-top')) || 0;
      k = Math.max(0, 1 - d.dy / (window.innerHeight - safeTop - TOP_OFFSET_PAD));
    }
    if (dimBy === 'opacity') {
      b.style.opacity = String((parseFloat(d.dim) || 0) * k);
    } else {
      const m = d.dim.match(/rgba?\(([^,]+),([^,]+),([^,)]+)(?:,([^)]+))?\)/);
      if (m) b.style.backgroundColor = `rgba(${m[1]},${m[2]},${m[3]},${(m[4] === undefined ? 1 : parseFloat(m[4])) * k})`;
    }
  }, [sheetRef, backdrop, dimBy, kind]);
  const onPointerUp = useCallback(e => {
    var _d$samples$find;
    const d = drag.current;
    if (e.pointerId !== d.pointerId) return;
    const wasDragging = d.dragging;
    d.tracking = false;
    d.dragging = false;
    const el = sheetRef.current;
    if (!wasDragging || !el) return;
    const last = d.samples[d.samples.length - 1];
    const first = (_d$samples$find = d.samples.find(p => last.t - p.t <= VELOCITY_WINDOW)) !== null && _d$samples$find !== void 0 ? _d$samples$find : last;
    const velocity = e.timeStamp - last.t > 60 || last.t <= first.t ? 0 : (last.y - first.y) / (last.t - first.t);
    const travel = window.innerHeight - d.restTop;
    const firstDrag = kind === 'sheet' && FIRST_DRAG_SPRINGS_BACK && !dragged.current;
    dragged.current = true;
    const dismiss = !firstDrag && (Math.abs(velocity) > DISMISS_VELOCITY[kind] ? velocity > 0 : d.dy > travel / 2);
    el.style.transition = '';
    el.style.transform = dismiss ? kind === 'page' ? 'translateY(100%)' : 'translateY(calc(100% + var(--sheet-bottom-gap, 0px)))' : '';
    const b = backdrop();
    if (b) {
      b.style.transition = dismiss && kind === 'page' ? `${dimBy === 'opacity' ? 'opacity' : 'background-color'} 0.5s var(--sheet-page-spring)` : '';
      if (dimBy === 'opacity') b.style.opacity = dismiss ? '0' : '';else b.style.backgroundColor = dismiss ? 'rgba(0, 0, 0, 0)' : '';
    }
    d.dy = 0;
    if (dismiss) onDismiss();
  }, [sheetRef, backdrop, dimBy, kind, onDismiss]);
  return {
    reset,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp
    }
  };
}
export const SuccessWaiting = createContext(false);
const LEAVE_MS = 380;
export const LeavingLayerContext = createContext(false);
const INERT = {
  'aria-hidden': true,
  ref: el => {
    if (el) el.setAttribute('inert', '');
  }
};
export function StepStack({
  stepKey,
  motion,
  className,
  success,
  children
}) {
  const [seen, setSeen] = useState(stepKey);
  const [leaving, setLeaving] = useState(null);
  const onSuccess = !!success && stepKey === success.stepKey;
  const content = onSuccess ? _jsx(SuccessWaiting.Provider, {
    value: false,
    children: success.node
  }) : children;
  const last = useRef({
    key: stepKey,
    node: content
  });
  if (seen !== stepKey) {
    setSeen(stepKey);
    setLeaving(motion === 'none' ? null : {
      key: last.current.key,
      node: last.current.node,
      motion
    });
  }
  useEffect(() => {
    last.current = {
      key: stepKey,
      node: content
    };
  });
  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(() => setLeaving(null), LEAVE_MS);
    return () => clearTimeout(id);
  }, [leaving]);
  const arriving = leaving ? ` step-stack__layer--in-${leaving.motion}` : '';
  return _jsxs("div", {
    className: `step-stack${className ? ` ${className}` : ''}`,
    children: [leaving && _jsx("div", {
      className: `step-stack__layer step-stack__layer--leaving step-stack__layer--out-${leaving.motion}`,
      ...INERT,
      children: _jsx(LeavingLayerContext.Provider, {
        value: true,
        children: leaving.node
      })
    }, `out-${leaving.key}`), _jsx("div", {
      className: `step-stack__layer step-stack__layer--current${arriving}`,
      ref: el => {
        if (el) el.removeAttribute('inert');
      },
      "aria-hidden": undefined,
      children: content
    }, `cur-${stepKey}`), success && !onSuccess &&
    _jsx("div", {
      className: "step-stack__layer step-stack__layer--waiting",
      ...INERT,
      children: _jsx(SuccessWaiting.Provider, {
        value: true,
        children: success.node
      })
    }, `cur-${success.stepKey}`)]
  });
}
function classes(shape, {
  dark,
  primary,
  className
}, pressed) {
  return `ios-glass-btn ios-glass-btn--${shape}${dark ? ' ios-glass-btn--dark' : ''}${primary ? ' ios-glass-btn--primary' : ''}${className ? ` ${className}` : ''}${pressed ? ' ios-glass-btn--pressed' : ''}`;
}
export function GlassSurface() {
  return _jsxs("div", {
    className: "ios-glass-btn__surface",
    "aria-hidden": "true",
    children: [_jsx("div", {
      className: "ios-glass-btn__surface-burn"
    }), _jsx("div", {
      className: "ios-glass-btn__surface-darken"
    })]
  });
}
function Layers() {
  return _jsxs(_Fragment, {
    children: [_jsx(GlassSurface, {}), _jsx("div", {
      className: "ios-glass-btn__flash"
    })]
  });
}
export function GlassCircle(props) {
  const glass = useLiquidGlass();
  return _jsxs("button", {
    ref: glass.ref,
    className: classes('circle', props, glass.isPressed),
    style: props.style,
    onClick: props.onClick,
    disabled: props.disabled,
    "aria-label": props.ariaLabel,
    onPointerDown: e => {
      if (props.isolatePointer) e.stopPropagation();
      glass.onPointerDown(e);
    },
    onPointerMove: glass.onPointerMove,
    onPointerUp: glass.onPointerUp,
    onPointerCancel: glass.onPointerUp,
    children: [_jsx(Layers, {}), props.children, _jsx("div", {
      className: "ios-glass-btn__wash"
    })]
  });
}
export function BackGlyph({
  size = 24
}) {
  return _jsx(ArrowLeft, {
    size: size
  });
}
export function GlassBack(props) {
  var _props$ariaLabel;
  const {
    t
  } = useLanguage();
  return _jsx(GlassCircle, {
    ...props,
    ariaLabel: (_props$ariaLabel = props.ariaLabel) !== null && _props$ariaLabel !== void 0 ? _props$ariaLabel : t('topBar.goBack'),
    children: _jsx("span", {
      className: "ios-glass-btn__icon",
      children: _jsx(BackGlyph, {})
    })
  });
}
export function CloseGlyph({
  size = 24
}) {
  return _jsx(Cross, {
    size: size
  });
}
export function GlassClose(props) {
  var _props$ariaLabel2;
  const {
    t
  } = useLanguage();
  return _jsx(GlassCircle, {
    ...props,
    ariaLabel: (_props$ariaLabel2 = props.ariaLabel) !== null && _props$ariaLabel2 !== void 0 ? _props$ariaLabel2 : t('topBar.close'),
    children: _jsx("span", {
      className: "ios-glass-btn__icon",
      children: _jsx(CloseGlyph, {})
    })
  });
}
export function GlassCloseBar({
  barClass,
  ...props
}) {
  return _jsx("div", {
    className: `${barClass} glass-bar`,
    children: _jsx(GlassClose, {
      ...props
    })
  });
}
export function GlassLabelPill({
  icon,
  label,
  ...rest
}) {
  return _jsxs(GlassPill, {
    ...rest,
    children: [icon && _jsx("span", {
      className: "ios-glass-btn__icon",
      children: icon
    }), _jsx("span", {
      className: "ios-glass-btn__label",
      children: label
    })]
  });
}
export function GlassPill(props) {
  const glass = useLiquidGlass();
  const press = useFireOnRelease(props.onClick, !props.disabled);
  return _jsxs("button", {
    ref: glass.ref,
    className: classes('pill', props, glass.isPressed),
    style: props.style,
    onClick: press.onClick,
    disabled: props.disabled,
    "aria-label": props.ariaLabel,
    onPointerDown: e => {
      if (props.isolatePointer) e.stopPropagation();
      glass.onPointerDown(e);
      press.onPointerDown(e);
    },
    onPointerMove: glass.onPointerMove,
    onPointerUp: glass.onPointerUp,
    onPointerCancel: glass.onPointerUp,
    children: [_jsx(Layers, {}), props.children, _jsx("div", {
      className: "ios-glass-btn__wash"
    })]
  });
}
export function FlowHeader({
  onClose,
  onBack,
  trailing,
  forceClose,
  darkClose,
  hideLeading,
  fade = true,
  title,
  titleVisible
}) {
  const {
    t
  } = useLanguage();
  const showBack = !forceClose && !!onBack;
  return _jsxs("header", {
    className: `flow-header${fade ? '' : ' flow-header--no-fade'}`,
    children: [_jsx("div", {
      className: "ios-top-bar__fade flow-header__fade"
    }), _jsxs("div", {
      className: "flow-header__bar",
      children: [hideLeading ? null : showBack ? _jsx(GlassBack, {
        onClick: onBack,
        ariaLabel: t('topBar.goBack')
      }) : _jsx(GlassClose, {
        dark: darkClose,
        onClick: onClose,
        ariaLabel: t('topBar.close')
      }), _jsx("div", {
        className: "flow-header__spacer"
      }), title && _jsx("span", {
        className: `flow-header__title np-text-title-body${titleVisible ? ' flow-header__title--visible' : ''}`,
        "aria-hidden": !titleVisible,
        children: title
      }), trailing && _jsx("div", {
        className: "flow-header__trailing",
        children: trailing
      })]
    })]
  });
}
const mounted = [];
const publish = () => {
  const top = mounted[mounted.length - 1];
  const root = document.documentElement;
  if (top) root.style.setProperty('--flow-footer-h', `${top.offsetHeight}px`);else root.style.removeProperty('--flow-footer-h');
  if (top && !top.hasAttribute('data-snackbar-over')) root.setAttribute('data-flow-footer', '');else root.removeAttribute('data-flow-footer');
};
export function FooterBar({
  children,
  className,
  snackbarOver,
  sheet
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    mounted.push(el);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => {
      ro.disconnect();
      mounted.splice(mounted.indexOf(el), 1);
      publish();
    };
  }, []);
  return _jsx("footer", {
    ref: ref,
    className: `footer-bar${sheet ? ' footer-bar--sheet' : ''}${className ? ` ${className}` : ''}`,
    "data-snackbar-over": snackbarOver ? '' : undefined,
    children: children
  });
}
export function FooterPage({
  children,
  footer,
  bar,
  className,
  scrollClassName
}) {
  return _jsxs("div", {
    className: `footer-page${bar ? ' footer-page--bar' : ''}${className ? ` ${className}` : ''}`,
    children: [_jsx("div", {
      className: `footer-page__scroll${scrollClassName ? ` ${scrollClassName}` : ''}`,
      children: children
    }), footer && _jsx(FooterBar, {
      children: footer
    })]
  });
}
export function SheetClose({
  onClick,
  back,
  compact,
  isolatePointer,
  ariaLabel,
  children
}) {
  const {
    t
  } = useLanguage();
  const Icon = back ? BackGlyph : CloseGlyph;
  if (compact) {
    return _jsx(IconButton, {
      size: 32,
      priority: "tertiary",
      "aria-label": ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : t(back ? 'topBar.goBack' : 'topBar.close'),
      onClick: onClick,
      children: _jsx(Icon, {})
    });
  }
  return _jsx(GlassCircle, {
    className: compact ? 'ios-glass-btn--sheet-compact' : undefined,
    ariaLabel: ariaLabel !== null && ariaLabel !== void 0 ? ariaLabel : t(back ? 'topBar.goBack' : 'topBar.close'),
    onClick: onClick,
    isolatePointer: isolatePointer,
    children: children !== null && children !== void 0 ? children : _jsx("span", {
      className: "ios-glass-btn__icon",
      children: _jsx(Icon, {
        size: compact ? 16 : 24
      })
    })
  });
}
export function BottomSheet({
  open: openProp,
  onClose,
  title,
  subtitle,
  className,
  variant = 'sheet',
  motion = variant,
  onBack,
  inlineTitle,
  closeRow,
  foot = 'rounded',
  scrim = 'sheet',
  children
}) {
  const leaving = useContext(LeavingLayerContext);
  const open = openProp && !leaving;
  const sheetRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const backdrop = useCallback(() => {
    var _sheetRef$current$par, _sheetRef$current2;
    return (_sheetRef$current$par = (_sheetRef$current2 = sheetRef.current) === null || _sheetRef$current2 === void 0 ? void 0 : _sheetRef$current2.parentElement) !== null && _sheetRef$current$par !== void 0 ? _sheetRef$current$par : null;
  }, []);
  const drag = useSheetDrag({
    sheetRef,
    backdrop,
    kind: motion,
    onDismiss: onClose
  });
  const shown = useRef({
    title,
    subtitle,
    onBack,
    children
  });
  if (open) shown.current = {
    title,
    subtitle,
    onBack,
    children
  };
  const view = open ? {
    title,
    subtitle,
    onBack,
    children
  } : shown.current;
  const headingRef = useRef(null);
  useRootFlag('sheet-open', animating); // while the backdrop shows (--visible): MobileNav.css drops the action bar under it
  useEffect(() => {
    if (open) {
      drag.reset();
      const field = document.activeElement;
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.blur();
      setVisible(true);
      document.body.style.overflow = 'hidden';
    } else if (visible) {
      setAnimating(false);
      const el = sheetRef.current;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        setVisible(false);
        document.body.style.overflow = '';
      };
      const onEnd = e => {
        if (e.target === el && e.propertyName === 'transform') finish();
      };
      el === null || el === void 0 || el.addEventListener('transitionend', onEnd);
      const timer = setTimeout(finish, (motion === 'page' ? 500 : 450) + 250);
      return () => {
        el === null || el === void 0 || el.removeEventListener('transitionend', onEnd);
        clearTimeout(timer);
        document.body.style.overflow = '';
      };
    }
  }, [open]);
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!open || !visible || !el) return;
    void el.offsetHeight;
    setAnimating(true);
  }, [open, visible]);
  useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (variant === 'page' && onBack) onBack();else onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, variant, onBack, onClose]);
  const shownOpen = animating && open;
  const showInlineTitle = !!inlineTitle && variant === 'page' && !!view.title;
  const titleVisible = useInlineTitle(showInlineTitle && visible, sheetRef, headingRef, view.title);
  if (!visible) return null;
  return createPortal(_jsx("div", {
    className: `wise-bottom-sheet__backdrop${shownOpen ? ' wise-bottom-sheet__backdrop--visible' : ''}${variant === 'page' ? ' wise-bottom-sheet__backdrop--page' : ''}${motion === 'page' ? ' wise-bottom-sheet__backdrop--page-motion' : ''}${scrim === 'flow' ? ' wise-bottom-sheet__backdrop--flow' : ''}`,
    onMouseDown: onClose,
    children: _jsxs("div", {
      ref: sheetRef,
      className: `wise-bottom-sheet${variant === 'page' ? ' wise-bottom-sheet--page' : ''}${variant === 'page' && !view.title && !view.subtitle ? ' wise-bottom-sheet--bar' : ''}${closeRow && variant !== 'page' ? ' wise-bottom-sheet--close-row' : ''}${motion === 'page' ? ' wise-bottom-sheet--page-motion' : ''}${variant === 'page' && foot === 'flush' ? ' wise-bottom-sheet--flush' : ''}${showInlineTitle && !titleVisible ? ' wise-bottom-sheet--scrolled' : ''}${shownOpen ? ' wise-bottom-sheet--open' : ''}${open ? '' : ' wise-bottom-sheet--closing'}${className ? ` ${className}` : ''}`,
      onMouseDown: e => e.stopPropagation(),
      ...drag.handlers,
      role: "dialog",
      "aria-label": view.title,
      children: [_jsxs("div", {
        className: "wise-bottom-sheet__close",
        "data-no-swipe": true,
        children: [_jsx(SheetClose, {
          onClick: variant === 'page' && view.onBack ? view.onBack : onClose,
          back: variant === 'page' && !!view.onBack,
          compact: variant !== 'page'
        }), showInlineTitle && _jsx("span", {
          className: `np-text-title-body wise-bottom-sheet__inline-title${titleVisible ? '' : ' wise-bottom-sheet__inline-title--visible'}`,
          children: view.title
        })]
      }), (view.title || view.subtitle) && _jsxs("div", {
        className: "wise-bottom-sheet__header",
        children: [view.title && _jsx("h3", {
          ref: headingRef,
          className: variant === 'page' ? 'np-text-title-screen' : 'np-text-title-subsection',
          children: view.title
        }), view.subtitle && _jsx("p", {
          className: "np-text-body-large",
          style: {
            margin: 0,
            color: 'var(--color-content-secondary)'
          },
          children: view.subtitle
        })]
      }), _jsx("div", {
        className: "wise-bottom-sheet__content",
        children: view.children
      })]
    })
  }), document.getElementById("overlays"));
}
const MEDIUM_BY_LARGE = {};
export function mediumCardImage(image) {
  var _MEDIUM_BY_LARGE$imag;
  return (_MEDIUM_BY_LARGE$imag = MEDIUM_BY_LARGE[image]) !== null && _MEDIUM_BY_LARGE$imag !== void 0 ? _MEDIUM_BY_LARGE$imag : image;
}
export function CardThumbnail({
  image,
  wide = false,
  className
}) {
  return _jsx("img", {
    className: `card-thumb${wide ? ' card-thumb--wide' : ''}${className ? ` ${className}` : ''}`,
    src: mediumCardImage(image),
    alt: "",
    draggable: false
  });
}

