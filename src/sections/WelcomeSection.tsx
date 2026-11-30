import { Physics } from "@react-three/cannon";
import GumText from "../components/3d-shapes/GumText";
import CherryBlossomPetals from "../components/3d-shapes/CherryBlossomPetal";
import CandyCluster from "../components/3d-shapes/Candy";
import CottonCandy from "../components/3d-shapes/CottonCandy";
import { Sparkles } from "@react-three/drei";
import { memo, useMemo } from "react";
import { bubbleColors } from "../utils/color";
import { scaled } from "../utils/quality";
import JellyCandy from "../components/3d-shapes/JellyCandy";

// Welcome Section
function WelcomeSection({
  position,
}: {
  position: [number, number, number];
}) {
  // Create a bunch of bubbles for decoration
  const bubbles = useMemo(() => {
    const arr = Array.from({ length: scaled(30) }, () => {
      return {
        position: [
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 10,
          (Math.random() - 1) * 10,
        ] as [number, number, number],
        color: bubbleColors[Math.floor(Math.random() * bubbleColors.length)],
        size: Math.random() * 0.3 + 0.1,
        wobbleSpeed: Math.random() * 0.5 + 0.8,
        opacity: Math.random() * 0.5 + 0.3,
      };
    });
    return arr.map((jelly, index) => (
      <JellyCandy
        key={index}
        position={jelly.position as [number, number, number]}
        color={jelly.color}
        size={jelly.size}
        wobbleSpeed={jelly.wobbleSpeed}
        opacity={jelly.opacity}
      />
    ));
  }, []);
  return (
    <group position={position}>
      <spotLight
        position={[10, 10, position[2]]}
        angle={0.15}
        penumbra={1}
        intensity={1}
      />

      <Physics gravity={[0, -0.2, 0]}>
        {/* Bubbles */}
        {bubbles}
        {/* Main 3D Text */}
        <GumText position={[0, 2, 0]} size={2.5} text="APRIL 2025" />
        {/* <GumText position={[0, -2, 0]} text="DREAMS" /> */}

        {/* Cherry blossom petals */}
        <CherryBlossomPetals count={scaled(50)} />

        {/* Candy elements */}
        <CandyCluster count={scaled(20)} />

        {/* Cotton candy clouds */}
        {/* Left Side */}
        <CottonCandy position={[-10, -2, -3]} color="#ffccff" scale={2.5} />
        {/* Right Side */}
        <CottonCandy position={[10, -2, -3]} color="#ffccff" scale={2.5} />
        {/* Bottom */}
        <CottonCandy position={[0, -7, -10]} scale={1.5} color="#ffccff" />
        <CottonCandy position={[5, -7, -5]} scale={1.5} color="#ffccff" />
        <CottonCandy position={[0, -7, -10]} scale={1.5} color="#ffccff" />
        {/* Top */}
        <CottonCandy position={[-5, 5, -5]} color="#ffccee" scale={1.5} />
        <CottonCandy position={[5, 6, -3]} color="#ffaadd" scale={1.2} />
        <CottonCandy position={[0, 8, -6]} color="#ffbbee" scale={2} />
      </Physics>

      {/* Sparkles for magical effect */}
      <Sparkles count={scaled(100)} scale={20} size={10} speed={0.3} color="#ffffff" />
    </group>
  );
}

// Sections only depend on their (stable) position, so skip re-renders when the
// current slide changes.
export default memo(WelcomeSection);
