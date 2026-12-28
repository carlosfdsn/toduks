import { useEffect, useRef } from 'react';

// Native touch events allow normal scrolling until the user deliberately holds a task.
export function useTouchReorder(callbacks) {
  const latest = useRef(callbacks);
  latest.current = callbacks;
  useEffect(() => {
    let gesture = null, hold = 0, frame = 0;
    const targetAt = (x, y) => {
      const row = document.elementFromPoint(x, y)?.closest('[data-task-id]');
      if (!row || row.dataset.taskGroup !== gesture?.group || row.dataset.taskId === gesture?.id) return null;
      const rect = row.getBoundingClientRect();
      return { id: row.dataset.taskId, position: y < rect.top + rect.height / 2 ? 'before' : 'after' };
    };
    const clear = () => {
      clearTimeout(hold);
      cancelAnimationFrame(frame);
      if (gesture?.active) latest.current.cancel();
      gesture = null;
    };
    const scroll = () => {
      if (!gesture?.active) return;
      const edge = 72;
      const dy = gesture.y < edge ? -Math.ceil((edge - gesture.y) / 5)
        : gesture.y > innerHeight - edge ? Math.ceil((gesture.y - innerHeight + edge) / 5) : 0;
      if (dy) { window.scrollBy(0, dy); latest.current.hover(targetAt(gesture.x, gesture.y)); }
      frame = requestAnimationFrame(scroll);
    };
    const start = (e) => {
      if (gesture || e.touches.length !== 1) { clear(); return; }
      const surface = e.target.closest?.('[data-reorder-surface]');
      const row = surface?.closest('[data-task-id][data-reorder-enabled="true"]');
      if (!row) return;
      const touch = e.changedTouches[0];
      gesture = { id: row.dataset.taskId, group: row.dataset.taskGroup, identifier: touch.identifier, x: touch.clientX, y: touch.clientY, active: false };
      hold = window.setTimeout(() => {
        if (!gesture) return;
        gesture.active = true;
        latest.current.start({ id: gesture.id, group: gesture.group });
        navigator.vibrate?.(20);
        frame = requestAnimationFrame(scroll);
      }, 600);
    };
    const move = (e) => {
      if (!gesture) return;
      const touch = Array.from(e.touches).find(t => t.identifier === gesture.identifier);
      if (!touch || e.touches.length !== 1) { clear(); return; }
      if (!gesture.active) {
        if (Math.hypot(touch.clientX - gesture.x, touch.clientY - gesture.y) > 10) clear();
        return;
      }
      if (e.cancelable) e.preventDefault();
      gesture.x = touch.clientX; gesture.y = touch.clientY;
      latest.current.hover(targetAt(gesture.x, gesture.y));
    };
    const end = (e) => {
      if (!gesture) return;
      const touch = Array.from(e.changedTouches).find(t => t.identifier === gesture.identifier);
      if (!touch) return;
      if (gesture.active) {
        if (e.cancelable) e.preventDefault();
        const target = targetAt(touch.clientX, touch.clientY);
        if (target) latest.current.drop(gesture.group, gesture.id, target.id, target.position);
      }
      clear();
    };
    const menu = (e) => { if (gesture && e.target.closest?.('[data-reorder-surface]')) e.preventDefault(); };
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchmove', move, { passive: false });
    document.addEventListener('touchend', end, { passive: false });
    document.addEventListener('touchcancel', clear);
    document.addEventListener('contextmenu', menu);
    window.addEventListener('blur', clear);
    return () => {
      clear();
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchmove', move);
      document.removeEventListener('touchend', end);
      document.removeEventListener('touchcancel', clear);
      document.removeEventListener('contextmenu', menu);
      window.removeEventListener('blur', clear);
    };
  }, []);
}
