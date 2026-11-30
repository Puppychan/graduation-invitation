import { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useAspectFit } from "../../utils/screen-fit";
import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ComponentRef } from "react";
import * as THREE from "three";
import WelcomeSection from "../../sections/WelcomeSection";
import SubtitleSection from "../../sections/SubtitleSection";
import SchoolSection from "../../sections/SchoolSection";
import InvitationSection from "../../sections/InvitationSection";

interface SceneProps {
  setCurrentSection: (section: number) => void;
  currentSection: number;
  isClickedNavButton: -1 | 0 | 1;
  setIsClickedNavButton: (value: -1 | 0 | 1) => void;
  sectionPositions: THREE.Vector3[];
  sectionOffsets: THREE.Vector3[];
  // Fires true when the camera starts flying to another slide, false on arrival
  onMovingChange?: (moving: boolean) => void;
}

// The user may rotate freely (360° around the slide) but can only zoom a
// little in / out around each slide's own viewing distance.
const ZOOM_IN = 0.6; // closest: 60% of the slide's own distance
const ZOOM_OUT = 1.25; // furthest: 125% of it
const MIN_POLAR = THREE.MathUtils.degToRad(10); // keep clear of the poles so
const MAX_POLAR = THREE.MathUtils.degToRad(170); // the camera never flips

// Smooth, gentle zoom: small wheel steps that ease in and out.
const DOLLY_SPEED = 0.35;
const SMOOTH_TIME = 0.35;
const DRAG_SMOOTH_TIME = 0.2;

// Slide-to-slide flight: fixed length so the UI can lock for exactly as long.
const FLIGHT_SECONDS = 1.6;
const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

interface Flight {
  startedAt: number;
  index: number;
  baseDistance: number;
  fromPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toPos: THREE.Vector3;
  toTarget: THREE.Vector3;
}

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
    controls.minDistance = Math.max(1, distance * ZOOM_IN);
    controls.maxDistance = distance * ZOOM_OUT;
  }
}

export function CustomCameraControls({
  setCurrentSection,
  currentSection,
  isClickedNavButton,
  setIsClickedNavButton,
  sectionPositions,
  sectionOffsets,
  onMovingChange,
}: SceneProps) {
  const controlsRef = useRef<Controls | null>(null);
  const flightRef = useRef<Flight | null>(null);
  const baseDistance = useRef(0); // current slide's design distance, unfitted
  const { fit } = useAspectFit();
  const fitRef = useRef(fit);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);

  // Keep the slide framed for the current aspect (limits follow the distance)
  const refit = useCallback((animate: boolean) => {
    const controls = controlsRef.current;
    if (!controls || baseDistance.current === 0) return;
    const distance = baseDistance.current * fitRef.current;
    applyLimits(controls, distance);
    controls.dollyTo(distance, animate);
  }, []);

  // Arrive: re-lock zoom around the new slide and hand control back
  const finishFlight = useCallback(
    (flight: Flight) => {
      const controls = controlsRef.current;
      flightRef.current = null;
      if (controls) {
        controls.normalizeRotations();
        baseDistance.current = flight.baseDistance;
        refit(false);
        controls.enabled = true;
      }
      setCurrentSection(flight.index);
      setIsClickedNavButton(0);
      onMovingChange?.(false);
    },
    [onMovingChange, refit, setCurrentSection, setIsClickedNavButton]
  );

  // Start flying to a slide. Returns false if it can't start (busy / no-op).
  const navigateToSection = useCallback(
    (index: number) => {
      const controls = controlsRef.current;
      if (!controls || flightRef.current || index === currentSection) {
        return false;
      }

      const offset = sectionOffsets[index];
      const toTarget = sectionPositions[index].clone();
      const fittedOffset = offset.clone().multiplyScalar(fitRef.current);

      // No input and no limits while flying; keep the short way round
      controls.enabled = false;
      applyLimits(controls, null);
      controls.normalizeRotations();

      flightRef.current = {
        startedAt: performance.now(),
        index,
        baseDistance: offset.length(),
        fromPos: controls.getPosition(new THREE.Vector3()),
        fromTarget: controls.getTarget(new THREE.Vector3()),
        toPos: toTarget.clone().add(fittedOffset),
        toTarget,
      };
      onMovingChange?.(true);
      return true;
    },
    [currentSection, onMovingChange, sectionOffsets, sectionPositions]
  );

  // React to resize / rotation: r3f updates `size`, we re-frame the slide
  useEffect(() => {
    fitRef.current = fit;
    if (!flightRef.current) refit(true);
  }, [fit, refit]);

  // Drive the flight with an eased, wall-clock timed interpolation
  useFrame(() => {
    const flight = flightRef.current;
    const controls = controlsRef.current;
    if (!flight || !controls) return;

    const t = Math.min(
      1,
      (performance.now() - flight.startedAt) / 1000 / FLIGHT_SECONDS
    );
    const k = smootherstep(t);
    tmpPos.lerpVectors(flight.fromPos, flight.toPos, k);
    tmpTarget.lerpVectors(flight.fromTarget, flight.toTarget, k);
    controls.setLookAt(
      tmpPos.x,
      tmpPos.y,
      tmpPos.z,
      tmpTarget.x,
      tmpTarget.y,
      tmpTarget.z,
      false
    );
    if (t >= 1) finishFlight(flight);
  });

  // Keyboard navigation (ignored mid-flight by navigateToSection)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" && currentSection < sectionPositions.length - 1) {
        navigateToSection(currentSection + 1);
      } else if (event.key === "ArrowLeft" && currentSection > 0) {
        navigateToSection(currentSection - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentSection, navigateToSection, sectionPositions.length]);

  // Prev / next buttons
  useEffect(() => {
    if (isClickedNavButton === 0) return;
    const nextIndex = THREE.MathUtils.clamp(
      currentSection + isClickedNavButton,
      0,
      sectionPositions.length - 1
    );
    // Not started (busy or already there): clear the request so it can't replay
    if (!navigateToSection(nextIndex)) setIsClickedNavButton(0);
  }, [
    isClickedNavButton,
    currentSection,
    navigateToSection,
    sectionPositions.length,
    setIsClickedNavButton,
  ]);

  // drei re-creates the controls when the real camera replaces the default,
  // so configure each instance. Allowed: 360° rotate + limited zoom, no pan.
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

    // Same initial picture, but orbit the first slide instead of the distant
    // world origin (which made small drags swing the scene).
    const cam = controls.getPosition(new THREE.Vector3());
    const dir = controls.getTarget(new THREE.Vector3()).sub(cam).normalize();
    const pivot = cam
      .clone()
      .add(dir.multiplyScalar(cam.distanceTo(sectionPositions[0])));
    controls.setLookAt(cam.x, cam.y, cam.z, pivot.x, pivot.y, pivot.z, false);

    // Smooth zoom/rotation, then frame for this aspect with a small zoom window
    controls.dollySpeed = DOLLY_SPEED;
    controls.smoothTime = SMOOTH_TIME;
    controls.draggingSmoothTime = DRAG_SMOOTH_TIME;
    baseDistance.current = controls.distance;
    refit(false);
  }, [refit, sectionPositions]);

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
  onMovingChange,
}: SceneProps) {
  // Stable tuples so the memoised sections never see "new" props
  const positions = useMemo(
    () =>
      sectionPositions.map((p) => p.toArray() as [number, number, number]),
    [sectionPositions]
  );
  return (
    <>
      <CustomCameraControls
        setCurrentSection={setCurrentSection}
        currentSection={currentSection}
        isClickedNavButton={isClickedNavButton}
        setIsClickedNavButton={setIsClickedNavButton}
        sectionOffsets={sectionOffsets}
        sectionPositions={sectionPositions}
        onMovingChange={onMovingChange}
      />

      {/* Welcome Section (visible from far) */}
      <WelcomeSection
        position={positions[0]}
      />

      {/* Subtitle Section (visible when zooming in) */}
      <SubtitleSection
        position={positions[1]}
      />

      {/* Graduation Invitation (visible when zooming in more) */}
      <SchoolSection
        position={positions[2]}
      />

      <InvitationSection
        position={positions[3]}
      />
    </>
  );
}
