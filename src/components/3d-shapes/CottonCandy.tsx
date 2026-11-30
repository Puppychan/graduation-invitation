import { Cloud, Float } from "@react-three/drei";
import { memo, useState } from "react";

interface CottonCandyProps {
  position?: [number, number, number];
  color?: string;
  scale?: number;
}

// Module-level so the reference never changes (drei re-lays-out the cloud
// whenever `bounds` changes identity).
const CLOUD_BOUNDS: [number, number, number] = [1, 1, 1];

// Cotton Candy Cloud component
function CottonCandy({
  position = [0, 0, 0],
  color = "#ffaadd",
  scale = 1,
}: CottonCandyProps) {
  // drei's <Cloud> defaults `seed` to Math.random() on *every render* and
  // re-shuffles its puffs whenever the seed changes. Pick one seed per cloud
  // and keep it, so re-renders never re-generate the cloud shape.
  const [seed] = useState(() => Math.random());

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.2}>
      <group position={position} scale={scale}>
        <Cloud
          seed={seed}
          segments={10}
          bounds={CLOUD_BOUNDS}
          volume={6}
          color={color}
          opacity={0.8}
          fade={10}
          speed={0.1}
        />
      </group>
    </Float>
  );
}

// Callers pass fresh `position` arrays each render; compare by value.
export default memo(
  CottonCandy,
  (prev, next) =>
    prev.color === next.color &&
    prev.scale === next.scale &&
    (prev.position === next.position ||
      (!!prev.position &&
        !!next.position &&
        prev.position.every((v, i) => v === next.position![i])))
);
