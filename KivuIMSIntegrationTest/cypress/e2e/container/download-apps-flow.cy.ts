/**
 * Container: first-visit download sheet → /download-apps (Windows + Mac installer links).
 * Requires the deployment to expose real installer URLs (API and/or REACT_APP_DESKTOP_* env at build time).
 */
import { ROUTES, buildLocalizedPath } from "../../support/commands";
import { SELECTORS } from "../../support/selectors";

describe("Container: Download apps (first-visit modal → page)", () => {
  it("shows first-visit sheet, View more navigates to download-apps with Windows and Mac links", () => {
    cy.viewport(1280, 800);

    cy.visit(buildLocalizedPath(ROUTES.home));

    cy.window().then((w) => {
      try {
        w.localStorage.removeItem("kivu_ld");
        w.sessionStorage.removeItem("kivu_sd");
      } catch {
        /* ignore */
      }
    });

    cy.reload();

    cy.get("#first-visit-download-dialog-title", { timeout: 20000 }).should(
      "be.visible"
    );

    cy.get(SELECTORS.firstVisitDownload.viewMore)
      .should("be.visible")
      .click();

    cy.location("pathname", { timeout: 15000 }).should(
      "include",
      ROUTES.downloadApps
    );

    cy.get(SELECTORS.downloadApps.windowsLink, { timeout: 30000 })
      .should("be.visible")
      .should("have.attr", "href")
      .and("match", /^https?:\/\//);

    cy.get(SELECTORS.downloadApps.macLink, { timeout: 30000 })
      .should("have.length.at.least", 1)
      .first()
      .should("be.visible")
      .should("have.attr", "href")
      .and("match", /^https?:\/\//);
  });
});
