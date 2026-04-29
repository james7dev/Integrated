import React, { ReactNode, useCallback } from "react";
import { createPortal } from "react-dom";
import { Box, Container } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./styles/flyOver.css";

interface FlyoverProps {
  isOpen: boolean;
  closeMenu: () => void;
  children: ReactNode;
}

const Flyover: React.FC<FlyoverProps> = ({ isOpen, closeMenu, children }) => {
  const handleRootClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;

      // If the click happened inside the left panel, ignore it
      if (target.closest(".flyover-left")) return;

      // Otherwise, close
      closeMenu();
    },
    [closeMenu]
  );

  const content = (
    <div
      className={`flyover ${isOpen ? "open" : ""}`}
      onClick={handleRootClick}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      style={{ zIndex: 2147483647 }}
    >
      <Box className="overlay-content">
        {/* Left Side (your sidebar content) */}
        <Container className="flyover-left">{children}</Container>

        {/* Right Side Overlay (click to close) */}
        <Container className="flyover-right-side" onClick={closeMenu}>
          <CloseIcon fontSize="medium" />
        </Container>
      </Box>
    </div>
  );

  // Portal to document.body so the flyover always stacks above page content (including images)
  return createPortal(content, document.body);
};

export default Flyover;
