import { CameraControls } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ComponentRef } from "react";
import * as THREE from "three";
import WelcomeSection from "../../sections/WelcomeSection";
import SubtitleSection from "../../sections/SubtitleSection";
import SchoolSection from "../../sections/SchoolSection";
import InvitationSection from "../../sections/InvitationSection";
import debounce from "lodash/debounce";

interface SceneProps {
  setCurrentSection: (section: number) => void;
  currentSection: number;
  isClickedNavButton: -1 | 0 | 1;
  setIsClickedNavButton: (value: -1 | 0 | 1) => void;
  sectionPositions: THREE.Vector3[];
  sectionOffsets: THREE.Vector3[];
}

// The user may rotate freely (360° around the slide) but can only zoom a
// little in / out around each slide's own viewing distance.
const ZOOM_RANGE = 11; // world units closer / further
const MIN_POLAR = THREE.MathUtils.degToRad(10); // keep clear of the poles so
const MAX_POLAR = THREE.MathUtils.degToRad(170); // the camera never flips

// Smooth, gentle zoom: small wheel steps that ease in and out.
const DOLLY_SPEED = 0.35;
const SMOOTH_TIME = 0.35;
const DRAG_SMOOTH_TIME = 0.2;

type Controls = NonNullable<ComponentRef<typeof CameraControls>>;

/** Limit zoom to a small window around `distance`; `null` removes the limits. */
function applyLimits(controls: Controls, distance: number | null) {
  // Rotation: unlimited horizontally, kept off the poles vertically
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = distance === null ? 0 : MIN_POLAR;
  controls.maxPolarAngle = distance === null ? Math.PI : MAX_POLAR;

  if (distance === null) {
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
  } else {
    controls.minDistance = Math.max(1, distance - ZOOM_RANGE);
    controls.maxDistance = distance + ZOOM_RANGE;
  }
}

export function CustomCameraControls({
  setCurrentSection,
  currentSection,
  isClickedNavButton,
  setIsClickedNavButton,
  sectionPositions,
  sectionOffsets,
}: SceneProps) {
  const controlsRef = useRef<Controls | null>(null);
  const zPosition = useRef(sectionOffsets[0].z);
  const isTransitioning = useRef(false);
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Navigate to a specific section with animation
  const navigateToSection = useCallback(
    (sectionIndex: number) => {
      if (!controlsRef.current || isTransitioning.current) return;

      console.log("Navigating to section", sectionIndex);
      isTransitioning.current = true;

      const targetPosition = sectionPositions[sectionIndex];

      // Clear any pending safety timer
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }

      const controls = controlsRef.current;
      const offset = sectionOffsets[sectionIndex];
      const cameraPos = targetPosition.clone().add(offset);

      // No user input and no limits while the camera flies to the next slide
      controls.enabled = false;
      applyLimits(controls, null);
      // Fly the short way round even after the user spun the scene several times
      controls.normalizeRotations();

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (transitionTimeoutRef.current) {
          clearTimeout(transitionTimeoutRef.current);
          transitionTimeoutRef.current = null;
        }
        if (controlsRef.current === controls) {
          controls.normalizeRotations();
          // Re-lock zoom to a small window around this slide
          applyLimits(controls, offset.length());
          controls.enabled = true;
        }
        setCurrentSection(sectionIndex);
        zPosition.current = cameraPos.z;
        isTransitioning.current = false;
        setIsClickedNavButton(0); // Reset button click state
        console.log("Animation complete, now at section:", sectionIndex);
      };

      // Resolves exactly when the camera has arrived
      controls
        .setLookAt(
          cameraPos.x,
          cameraPos.y,
          cameraPos.z,
          targetPosition.x,
          targetPosition.y,
          targetPosition.z,
          true // animate
        )
        .then(finish, finish);

      // Safety net so navigation can never get stuck
      transitionTimeoutRef.current = setTimeout(finish, 3000);
    },
    [sectionOffsets, sectionPositions, setCurrentSection, setIsClickedNavButton]
  );

  // Debounced transition function using lodash
  const debouncedNavigateToSection = useMemo(
    () =>
      debounce(navigateToSection, 1000, {
        leading: true,
        trailing: false,
      }),
    [navigateToSection]
  );

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (isTransitioning.current) return;

      if (
        event.key === "ArrowRight" &&
        currentSection < sectionPositions.length - 1
      ) {
        debouncedNavigateToSection(currentSection + 1);
      } else if (event.key === "ArrowLeft" && currentSection > 0) {
        debouncedNavigateToSection(currentSection - 1);
      }
    },
    [currentSection, debouncedNavigateToSection, sectionPositions.length]
  );

  // Clean up timeouts on unmount
  useEffect(() => {
    // Add keyboard event listeners
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);

      // Clear timeouts
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [handleKeyDown]);
  // Clean up timeouts on unmount
  // Handle navigation button trigger
  useEffect(() => {
    if (isClickedNavButton === 0) return;

    const nextIndex =
      isClickedNavButton === 1
        ? Math.min(sectionPositions.length - 1, currentSection + 1)
        : Math.max(0, currentSection - 1);

    debouncedNavigateToSection(nextIndex);
  }, [
    isClickedNavButton,
    currentSection,
    sectionPositions.length,
    debouncedNavigateToSection,
  ]);

  // drei re-creates the controls when the real camera replaces the default
  // one, so configure every instance as it appears (a mount-only effect would
  // miss the instance that is actually used).
  // Allowed: 360° rotate + limited zoom. Free drag / pan is disabled.
  const setControls = useCallback((controls: Controls | null) => {
    controlsRef.current = controls;
    if (!controls) return;

    // ACTION constants live on the underlying camera-controls class
    const ACTION = (controls.constructor as unknown as {
      ACTION: Record<string, number>;
    }).ACTION;
    const as = <T,>(v: number) => v as unknown as T;
    type MB = typeof controls.mouseButtons;
    type TC = typeof controls.touches;

    controls.mouseButtons.left = as<MB["left"]>(ACTION.ROTATE);
    controls.mouseButtons.middle = as<MB["middle"]>(ACTION.NONE);
    controls.mouseButtons.right = as<MB["right"]>(ACTION.NONE);
    controls.mouseButtons.wheel = as<MB["wheel"]>(ACTION.DOLLY);

    controls.touches.one = as<TC["one"]>(ACTION.TOUCH_ROTATE);
    controls.touches.two = as<TC["two"]>(ACTION.TOUCH_DOLLY); // pinch = zoom only
    controls.touches.three = as<TC["three"]>(ACTION.NONE);

    controls.dollyToCursor = false;

    // Keep the initial picture exactly as designed (same camera position and
    // view direction) but orbit around the first slide instead of the world
    // origin, which is ~130 units away and made small drags swing the scene.
    const cam = controls.getPosition(new THREE.Vector3());
    const dir = controls.getTarget(new THREE.Vector3()).sub(cam).normalize();
    const pivot = cam
      .clone()
      .add(dir.multiplyScalar(cam.distanceTo(sectionPositions[0])));
    controls.setLookAt(cam.x, cam.y, cam.z, pivot.x, pivot.y, pivot.z, false);

    // Smooth zoom/rotation, then limit zoom to a small window around that view
    controls.dollySpeed = DOLLY_SPEED;
    controls.smoothTime = SMOOTH_TIME;
    controls.draggingSmoothTime = DRAG_SMOOTH_TIME;
    applyLimits(controls, controls.distance);
  }, [sectionPositions]);

  return (
    <CameraControls
      ref={setControls}
      makeDefault
    />
  );
}

export default function Scene({
  setCurrentSection,
  currentSection,
  isClickedNavButton,
  setIsClickedNavButton,
  sectionPositions,
  sectionOffsets,
}: SceneProps) {
  // console.log("Rendering Scene", sectionOffsets[0], sectionOffsets[0].z, sectionOffsets[0].z + sectionOffsets[0].z);
  return (
    <>
      <CustomCameraControls
        setCurrentSection={setCurrentSection}
        currentSection={currentSection}
        isClickedNavButton={isClickedNavButton}
        setIsClickedNavButton={setIsClickedNavButton}
        sectionOffsets={sectionOffsets}
        sectionPositions={sectionPositions}
      />

      {/* Welcome Section (visible from far) */}
      <WelcomeSection
        position={sectionPositions[0].toArray() as [number, number, number]}
      />

      {/* Subtitle Section (visible when zooming in) */}
      <SubtitleSection
        position={sectionPositions[1].toArray() as [number, number, number]}
      />

      {/* Graduation Invitation (visible when zooming in more) */}
      <SchoolSection
        position={sectionPositions[2].toArray() as [number, number, number]}
      />

      <InvitationSection
        position={sectionPositions[3].toArray() as [number, number, number]}
      />
    </>
  );
}
