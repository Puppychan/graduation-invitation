import { memo, useMemo } from "react";

const STAR_COUNT = 100;

const StarryBackground = () => {
  // Generate once; random values in render would move every star on each
  // re-render (e.g. when the theme toggles).
  const stars = useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, () => ({
        size: Math.random() * 2 + 1,
        top: Math.random() * 100,
        left: Math.random() * 100,
      })),
    []
  );

  return (
    <div className="absolute inset-0 overflow-hidden z-0">
      {stars.map(({ size, top, left }, index) => (
        <div
          key={index}
          className="absolute bg-white rounded-full"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            top: `${top}%`,
            left: `${left}%`,
          }}
        />
      ))}
    </div>
  );
};

export default memo(StarryBackground);
