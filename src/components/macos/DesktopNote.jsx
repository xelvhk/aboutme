import React, { useEffect, useRef } from "react";

const arrowOffsets = {
  ArrowLeft: [-12, 0],
  ArrowRight: [12, 0],
  ArrowUp: [0, -12],
  ArrowDown: [0, 12],
};

function readPosition(key) {
  try {
    const cached = JSON.parse(localStorage.getItem(key));
    if (Number.isFinite(cached?.x) && Number.isFinite(cached?.y)) return cached;
  } catch {
    // The note remains movable when storage is unavailable.
  }
  return { x: 0, y: 0 };
}

function placeNote(note, { x, y }) {
  const board = note.parentElement;
  const left = note.offsetLeft;
  const top = note.offsetTop;
  const position = {
    x: Math.max(-left, Math.min(x, board.clientWidth - left - note.offsetWidth)),
    y: Math.max(-top, Math.min(y, board.clientHeight - top - note.offsetHeight)),
  };
  note.style.setProperty("--note-x", `${position.x}px`);
  note.style.setProperty("--note-y", `${position.y}px`);
  return position;
}

export default function DesktopNote({ id, label, isRussian, children }) {
  const key = `xelvhk.desktopNote.v1.${id}`;
  const note = useRef(null);
  const position = useRef({ x: 0, y: 0 });
  const drag = useRef(null);

  useEffect(() => {
    const element = note.current;
    position.current = readPosition(key);
    const fit = () => placeNote(element, position.current);
    fit();

    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, [key]);

  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(position.current));
    } catch {
      // The note remains movable when storage is unavailable.
    }
  };

  const start = (event) => {
    if (event.button !== 0 || drag.current) return;
    const origin = placeNote(note.current, position.current);
    drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, origin };
    event.currentTarget.setPointerCapture(event.pointerId);
    note.current.classList.add("is-moving");
  };

  const move = (event) => {
    const active = drag.current;
    if (active?.pointerId !== event.pointerId) return;
    position.current = placeNote(note.current, {
      x: active.origin.x + event.clientX - active.x,
      y: active.origin.y + event.clientY - active.y,
    });
  };

  const stop = (event) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    note.current.classList.remove("is-moving");
    save();
  };

  const moveWithKeys = (event) => {
    const delta = arrowOffsets[event.key];
    if (drag.current || (!delta && event.key !== "Home")) return;
    event.preventDefault();
    const current = placeNote(note.current, position.current);
    position.current = placeNote(note.current, delta
      ? { x: current.x + delta[0], y: current.y + delta[1] }
      : { x: 0, y: 0 });
    save();
  };

  return (
    <li className="mac-board-note" ref={note}>
      <button
        type="button"
        className="mac-note-handle"
        aria-label={isRussian ? `Переместить: ${label}` : `Move: ${label}`}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
        title={isRussian ? "Перетащите заметку или используйте стрелки. Home возвращает её на место."
          : "Drag the note or use the arrow keys. Home resets its position."}
        onPointerDown={start}
        onPointerMove={move}
        onLostPointerCapture={stop}
        onKeyDown={moveWithKeys}
      >
        <span aria-hidden="true">⠿</span>
      </button>
      {children}
    </li>
  );
}
