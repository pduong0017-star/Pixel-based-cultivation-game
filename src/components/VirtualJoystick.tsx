import React, { useCallback, useRef, useState } from 'react';
import { mapPointerDeltaToLocal } from '../game/rules';

interface VirtualJoystickProps {
  onChange: (dx: number, dy: number) => void;
  rotatedLandscape?: boolean;
}

const OUTER_RADIUS = 50;
const MAX_KNOB_DIST = 34;

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onChange,
  rotatedLandscape = false,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const local = mapPointerDeltaToLocal(clientX - cx, clientY - cy, rotatedLandscape);
      const dx = local.x;
      const dy = local.y;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(MAX_KNOB_DIST, dist);
      const ang = Math.atan2(dy, dx);
      const kx = dist > 2 ? Math.cos(ang) * clamped : 0;
      const ky = dist > 2 ? Math.sin(ang) * clamped : 0;
      setKnob({ x: kx, y: ky });
      onChange(kx / MAX_KNOB_DIST, ky / MAX_KNOB_DIST);
    },
    [onChange, rotatedLandscape]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    setActive(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onChange(0, 0);
  };

  return (
    <div
      ref={baseRef}
      data-testid="virtual-joystick"
      aria-label="Cần điều khiển 8 hướng"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={`touch-btn pointer-events-auto relative flex items-center justify-center rounded-full select-none ${
        active
          ? 'bg-[#081524]/75 border-2 border-teal-300/80'
          : 'bg-[#07101d]/62 border-2 border-teal-300/40'
      }`}
      style={{
        width: OUTER_RADIUS * 2,
        height: OUTER_RADIUS * 2,
      }}
    >
      {/* Subtle 8-direction compass notches */}
      <div className="pointer-events-none absolute inset-2 rounded-full border border-amber-300/20" />
      <span className="pointer-events-none absolute top-1.5 text-[8px] text-teal-200/50">▲</span>
      <span className="pointer-events-none absolute bottom-1.5 text-[8px] text-teal-200/50">▼</span>
      <span className="pointer-events-none absolute left-2 text-[8px] text-teal-200/50">◀</span>
      <span className="pointer-events-none absolute right-2 text-[8px] text-teal-200/50">▶</span>

      {/* Analog Thumb Knob */}
      <div
        className={`pointer-events-none rounded-full w-10 h-10 border-2 ${
          active
            ? 'bg-teal-400/50 border-amber-200'
            : 'bg-teal-500/30 border-teal-200/75'
        }`}
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  );
};
