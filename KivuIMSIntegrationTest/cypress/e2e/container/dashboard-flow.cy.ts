import { ROUTES } from "../../support/commands";
import { PORTAL_USER_KEYS } from "../../support/portalUsers";
import { SELECTORS } from "../../support/selectors";

PORTAL_USER_KEYS.forEach((userKey) => {
  describe(`Dashboard & Portal Default Routing Flow (${userKey})`, () => {
    beforeEach(() => {
      cy.loginAs(userKey);
      cy.visitMfe(ROUTES.portal);
      cy.waitForAppReady();
    });

    it("evaluates portal shell behavior and dashboard mounting capabilities correctly per role", () => {
      // Admins should land explicitly on the Analytics Dashboard
      if (userKey === "admin" || userKey === "storeAdmin") {
        cy.contains("h4", "Dashboard", { timeout: 15000 }).should("be.visible");
        
        // Drive through all 9 core analytics widgets/accordions safely
        const expectedWidgets = [
          "Subscription",
          "Stores",
          "Employees",
          "Suppliers",
          "Customers",
          "Products",
          "Categories",
          "Sales & inventory",
          "Product items by state"
        ];

        expectedWidgets.forEach((widget) => {
           cy.get('.MuiAccordionSummary-root')
             .contains(widget, { matchCase: false })
             .scrollIntoView()
             .should('be.visible')
             .then(($el) => {
               if (!$el.hasClass('Mui-expanded')) {
                 cy.wrap($el).click();
               }
             });
        });
      } 
      // Clerks and Analysts lack analytics clearance. Test that the dashboard refuses to mount.
      else {
         // Assert that the dashboard UI is completely inaccessible to these roles
         cy.contains("h4", "Dashboard").should('not.exist');
      }
    });
  });
});
