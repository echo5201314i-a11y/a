import { useRef, useState } from 'react';

interface VirtualJoystickProps {
  onSteerChange: (value: number) => void;
  accentColor: string;
}

const MAX_RADIUS = 38;

export function VirtualJoystick({ onSteerChange, accentColor }: VirtualJoystickProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnobOffset({ x: dx, y: dy * 0.45 });
    onSteerChange(dx / MAX_RADIUS);
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onSteerChange(0);
  };

  return (
    <div
      ref={padRef}
      role="group"
      aria-label="转向虚拟摇杆"
      onPointerDown={(e) => {
        if (pointerIdRef.current !== null) return;
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        setActive(true);
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        updateFromClientPos(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (pointerIdRef.current !== e.pointerId) return;
        resetStick();
      }}
      className="pointer-events-auto relative flex h-[108px] w-[108px] sm:h-[118px] sm:w-[118px] cursor-grab active:cursor-grabbing touch-none items-center justify-center rounded-full border-2 border-white/30 bg-slate-950/55 shadow-[0_8px_24px_rgba(2,6,23,0.45)]"
    >
      {/* Subtle left/right directional chevrons */}
      <span className="pointer-events-none absolute left-2.5 text-sm font-bold text-white/55" aria-hidden="true">
        ‹
      </span>
      <span className="pointer-events-none absolute right-2.5 text-sm font-bold text-white/55" aria-hidden="true">
        ›
      </span>
      {/* Inner deadzone ring */}
      <div className="pointer-events-none absolute h-12 w-12 rounded-full border border-white/15" />
      {/* Draggable knob */}
      <div
        className="pointer-events-none h-12 w-12 rounded-full border-2 border-white/80 shadow-[0_4px_12px_rgba(2,6,23,0.5)] transition-transform duration-75"
        style={{
          backgroundColor: active ? accentColor : 'rgba(248, 250, 252, 0.9)',
          transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
        }}
      />
    </div>
  );
}
