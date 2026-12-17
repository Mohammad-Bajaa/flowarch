import { useRef } from "react";

export function ResizeHandle({
  label,
  width,
  onChange,
  reverse = false,
}: {
  label: string;
  width: number;
  onChange: (width: number) => void;
  reverse?: boolean;
}) {
  const initial = useRef({ x: 0, width });
  const clamp = (value: number) => Math.min(380, Math.max(220, value));
  return (
    <div
      className="resize-handle"
      role="separator"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={220}
      aria-valuemax={380}
      tabIndex={0}
      onPointerDown={(event) => {
        initial.current = { x: event.clientX, width };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          onChange(
            clamp(
              initial.current.width +
                (event.clientX - initial.current.x) * (reverse ? -1 : 1),
            ),
          );
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          onChange(
            clamp(
              width +
                (event.key === "ArrowRight" ? 10 : -10) * (reverse ? -1 : 1),
            ),
          );
        }
      }}
    />
  );
}
