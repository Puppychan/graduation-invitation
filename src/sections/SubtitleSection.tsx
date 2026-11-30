import { memo } from "react";
import { Physics } from "@react-three/cannon";
import GumText from "../components/3d-shapes/GumText";
import CherryBlossomPetals from "../components/3d-shapes/CherryBlossomPetal";
import CottonCandy from "../components/3d-shapes/CottonCandy";
import { Sparkles } from "@react-three/drei";
import { Sakura } from "../components/3d-models/Sakura";
import { WoodenBench } from "../components/3d-models/WoodenBench";
import { Koala } from "../components/3d-models/Koala";
import { scaled } from "../utils/quality";

// Welcome Section
function SubtitleSection({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <spotLight
        position={[-2, -7, 10]}
        angle={0.15}
        penumbra={1}
        intensity={1}
      />

      <Physics gravity={[0, -0.2, 0]}>
        {/* Main 3D Text */}
        <GumText
          position={[4, -3, 0]}
          // rotation={[-Math.PI / 4, -0.3, -Math.PI / 2.5]} // [-1.25, 0, 1.57]
          size={0.7}
          text="GRADUATION"
          color="pink"
        />
        {/* Cherry blossom petals */}
        <CherryBlossomPetals count={scaled(50)} />

        {/* Cotton candy clouds */}
        {/* Top */}
        <CottonCandy position={[10, 8, -3]} color="#ffaadd" scale={1.2} />
        <CottonCandy position={[7, 10, -6]} color="#ffbbee" scale={2} />

        <Sakura position={[-6, -7, 10]} scale={[-0.5, 0.6, 0.6]} />
        <WoodenBench position={[-2, -7, 10]} scale={[1.5, 1.5, -1.5]} />
        <Koala position={[-2, -5.7, 10]} scale={0.2} rotation={[0, -0.9, 0]} />
      </Physics>
      <pointLight position={[-2, -7, 10]} intensity={2} color="#efa8a8" />

      {/* Sparkles for magical effect */}
      <Sparkles count={scaled(200)} scale={50} size={10} speed={0.3} color="#ffffff" />
    </group>
  );
}

// Sections only depend on their (stable) position, so skip re-renders when the
// current slide changes.
export default memo(SubtitleSection);
