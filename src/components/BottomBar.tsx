import {
  ImGithub,
  ImLinkedin,
  ImArrowLeft2,
  ImArrowRight2,
  ImCodepen,
} from "react-icons/im";
import { CgMail } from "react-icons/cg";


interface BottomBarProps {
  onNext: () => void;
  onPrev: () => void;
  currentSection: number;
  totalSections: number;
  // True while the camera flies between slides: buttons show as disabled
  isMoving?: boolean;
}

function NavigateButtons({
  onNext,
  onPrev,
  currentSection,
  totalSections,
  isMoving = false,
}: BottomBarProps) {
  return (
    <div className="flex-center gap-2 lg:gap-8">
      <button
        onClick={onPrev}
        disabled={isMoving || currentSection === 0}
        aria-busy={isMoving}
        className="nav-button"
        aria-label="Previous section"
      >
        <ImArrowLeft2 />
      </button>
      <div className="select-none pointer-events-none hidden sm:block display-text-color drop-shadow-2xl font-semibold text-base lg:text-lg font-serif">
        {currentSection + 1} / {totalSections}
      </div>
      <button
        onClick={onNext}
        disabled={isMoving || currentSection === totalSections - 1}
        aria-busy={isMoving}
        className="nav-button"
        aria-label="Next section"
      >
        <ImArrowRight2 />
      </button>
    </div>
  );
}

// Navigation buttons component
export function BottomBar({
  onNext,
  onPrev,
  currentSection,
  totalSections,
  isMoving,
}: BottomBarProps) {
  return (
    <div
      className="absolute bottom-0 left-0 bar-container
    flex-between-center z-10
    bg-pink-100/50 dark:bg-zinc-900/40 lg:bg-transparent lg:dark:bg-transparent"
    >
      <div className="display-text-color bar-component-container">
        <a
          href="https://github.com/Puppychan/graduation-invitation"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ImCodepen className="display-icon" />
        </a>
        <a href="mailto:nhungmaitran1412@gmail.com">
          <CgMail className="display-icon" />
        </a>
      </div>
      <NavigateButtons
        onNext={onNext}
        onPrev={onPrev}
        currentSection={currentSection}
        totalSections={totalSections}
        isMoving={isMoving}
      />
      <div className="display-text-color bar-component-container">
        <a
          href="https://github.com/Puppychan"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ImGithub className="display-icon" />
        </a>
        <a
          href="https://www.linkedin.com/in/nhungtr/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ImLinkedin className="display-icon" />
        </a>
      </div>
    </div>
  );
}
