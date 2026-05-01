import React from "react";
import { render, act } from "@testing-library/react";
import { AlertBannerProvider } from "../AlertBannerProvider";
import { AlertBannerContext } from "../../context/AlertBannerContext";
import { ALERT_BANNER_CODE, ALERT_BANNER_CODE_SEVERITY } from "../../enums";
import { AlertBannerContextType } from "../../types";

describe("AlertBannerProvider", () => {
  it("should provide alert context with default undefined alert", () => {
    let contextValue!: AlertBannerContextType;
    const TestComponent = () => {
      contextValue = React.useContext(AlertBannerContext);
      return <div>Test</div>;
    };

    render(
      <AlertBannerProvider>
        <TestComponent />
      </AlertBannerProvider>
    );

    expect(contextValue.alert).toBeUndefined();
    expect(typeof contextValue.setAlert).toBe("function");
    expect(typeof contextValue.resetAlert).toBe("function");
  });

  it("should allow setting an alert", () => {
    let contextValue!: AlertBannerContextType;
    const TestComponent = () => {
      contextValue = React.useContext(AlertBannerContext);
      return <div>Test</div>;
    };

    render(
      <AlertBannerProvider>
        <TestComponent />
      </AlertBannerProvider>
    );

    const testAlert = {
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
    };

    act(() => {
      contextValue.setAlert(testAlert);
    });

    expect(contextValue.alert).toEqual(testAlert);
  });

  it("should allow resetting an alert", () => {
    let contextValue!: AlertBannerContextType;
    const TestComponent = () => {
      contextValue = React.useContext(AlertBannerContext);
      return <div>Test</div>;
    };

    render(
      <AlertBannerProvider>
        <TestComponent />
      </AlertBannerProvider>
    );

    const testAlert = {
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
    };

    act(() => {
      contextValue.setAlert(testAlert);
    });

    expect(contextValue.alert).toEqual(testAlert);

    act(() => {
      contextValue.resetAlert();
    });

    expect(contextValue.alert).toBeUndefined();
  });

  it("should update context value when alert changes", () => {
    let contextValue!: AlertBannerContextType;
    const TestComponent = () => {
      contextValue = React.useContext(AlertBannerContext);
      return <div>Test</div>;
    };

    render(
      <AlertBannerProvider>
        <TestComponent />
      </AlertBannerProvider>
    );

    const alert1 = {
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
      code: ALERT_BANNER_CODE.INTERNAL_SERVER_ERROR
    };

    const alert2 = {
      severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
      code: ALERT_BANNER_CODE.REGISTRATION_SUCCESS
    };

    act(() => {
      contextValue.setAlert(alert1);
    });

    expect(contextValue.alert).toEqual(alert1);

    act(() => {
      contextValue.setAlert(alert2);
    });

    expect(contextValue.alert).toEqual(alert2);
  });
});
