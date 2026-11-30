import { Center, Float, Text3D, useTexture } from "@react-three/drei";
import { memo, Suspense, useMemo, useRef } from "react";
import { Mesh } from "three";
import { useMediaQuery } from "react-responsive";
import { SCREEN_SIZES } from "../../utils/screen-size-constants";
import { useAspectFit } from "../../utils/screen-fit";
import { samePropsByValue } from "../../utils/memo-props";

interface GumTextProps {
  position: [number, number, number];
  size?: number;
  text: string;
  rotation?: [number, number, number];
  color?: string;
}

function GumText({
  position,
  text,
  rotation = [0, 0, 0],
  size = 3,
  color = "mistyrose",
}: GumTextProps) {
  const ref = useRef<Mesh>(null);
  const matcapTexture = useTexture("/textures/CB5E3B_FABC7A_EF965E_F4A46C.png");

  const { fit } = useAspectFit();
  const isSmall = useMediaQuery({ maxWidth: SCREEN_SIZES.SMALL });
  const isMobile = useMediaQuery({
    minWidth: SCREEN_SIZES.SMALL,
    maxWidth: SCREEN_SIZES.MOBILE,
  });
  const isTablet = useMediaQuery({
    minWidth: SCREEN_SIZES.MOBILE,
    maxWidth: SCREEN_SIZES.TABLET,
  });

  // Width-based shrink, times the camera back-off so lettering keeps its size
  const responsiveSize = useMemo(() => {
    let factor = 1;
    if (isSmall) factor = 0.3;
    else if (isMobile) factor = 0.5;
    else if (isTablet) factor = 0.7;
    return size * factor * fit;
  }, [fit, isMobile, isSmall, isTablet, size]);

  if (!matcapTexture) return null;

  return (
    <Center position={position} rotation={rotation}>
      {/* <Physics gravity={[0, 10, 0]}> */}
      <Float speed={1}>
        <Suspense fallback={null}>
        <Text3D
          position={[0, 0, -10]}
          ref={ref}
          size={responsiveSize}
          //   size={[-w / 5, -h * 2, 3]}
          font={"/fonts/gt.json"}
          curveSegments={24}
          //   brevelSegments={1}
          bevelEnabled
          bevelSize={0.08}
          bevelThickness={0.03}
          height={1}
          lineHeight={0.9}
          letterSpacing={0.3}
        >
          {text}
          <meshMatcapMaterial color={color} matcap={matcapTexture} />
        </Text3D>
        </Suspense>
      </Float>
      {/* </Physics> */}
    </Center>
  );
}

export default memo(GumText, samePropsByValue);
