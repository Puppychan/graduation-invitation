import { IoMdInformationCircleOutline } from "react-icons/io";
import AnimatedThemeToggle from "./AnimatedThemeToggle";
import InstructionModal from "./InstructionModal";

interface TopBarProps {
  instructionsOpen: boolean;
  setInstructionsOpen: (open: boolean) => void;
}

export default function TopBar({ instructionsOpen, setInstructionsOpen }: TopBarProps) {
  return (
    <div
      className="bar-container absolute top-0 left-0
      flex-between-center"
    >
      <button onClick={() => setInstructionsOpen(true)} className="gummy hover:opacity-70">
        <IoMdInformationCircleOutline className="display-text-color display-icon" />
      </button>

      <AnimatedThemeToggle />
      <InstructionModal
        isOpen={instructionsOpen}
        onClose={() => setInstructionsOpen(false)}
      />
    </div>
  );
}
