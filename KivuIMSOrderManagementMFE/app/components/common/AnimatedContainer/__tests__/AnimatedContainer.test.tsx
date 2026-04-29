import React from "react";
import { render, screen } from "@testing-library/react";
import AnimatedContainer from "../../AnimatedContainer";

// Mock framer-motion to simplify testing
jest.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    )
  }
}));

describe("AnimatedContainer", () => {
  it("renders children correctly", () => {
    render(
      <AnimatedContainer>
        <div data-testid="child">Child Content</div>
      </AnimatedContainer>
    );
    expect(screen.getByTestId("child")).toBeInTheDocument();
    expect(screen.getByText("Child Content")).toBeInTheDocument();
  });

  it("renders without props", () => {
    render(<AnimatedContainer>Default Animation</AnimatedContainer>);
    expect(screen.getByText("Default Animation")).toBeInTheDocument();
  });

  it("renders with hoverEffect prop set to true", () => {
    render(
      <AnimatedContainer hoverEffect={true}>
        <div>With Hover Effect</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("With Hover Effect")).toBeInTheDocument();
  });

  it("renders with hoverEffect prop set to false", () => {
    render(
      <AnimatedContainer hoverEffect={false}>
        <div>Without Hover Effect</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("Without Hover Effect")).toBeInTheDocument();
  });

  it("renders with custom initial prop", () => {
    const customInitial = { opacity: 0, y: -20 };
    render(
      <AnimatedContainer initial={customInitial}>
        <div>Custom Initial</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("Custom Initial")).toBeInTheDocument();
  });

  it("renders with custom animate prop", () => {
    const customAnimate = { opacity: 1, scale: 1.5 };
    render(
      <AnimatedContainer animate={customAnimate}>
        <div>Custom Animate</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("Custom Animate")).toBeInTheDocument();
  });

  it("renders with custom transition prop", () => {
    const customTransition = { duration: 0.5 };
    render(
      <AnimatedContainer transition={customTransition}>
        <div>Custom Transition</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("Custom Transition")).toBeInTheDocument();
  });

  it("renders with all custom props", () => {
    const customInitial = { opacity: 0 };
    const customAnimate = { opacity: 1 };
    const customTransition = { duration: 2 };

    render(
      <AnimatedContainer
        hoverEffect={true}
        initial={customInitial}
        animate={customAnimate}
        transition={customTransition}
      >
        <div>Full Custom</div>
      </AnimatedContainer>
    );
    expect(screen.getByText("Full Custom")).toBeInTheDocument();
  });

  it("handles empty children", () => {
    const { container } = render(
      <AnimatedContainer>Empty Content</AnimatedContainer>
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders multiple children", () => {
    render(
      <AnimatedContainer>
        <span>Child 1</span>
        <span>Child 2</span>
      </AnimatedContainer>
    );
    expect(screen.getByText("Child 1")).toBeInTheDocument();
    expect(screen.getByText("Child 2")).toBeInTheDocument();
  });
});
