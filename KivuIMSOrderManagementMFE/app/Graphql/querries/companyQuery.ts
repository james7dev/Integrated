/** Basic company info (name, currency) — available to all authenticated users. */
export const getCompanyBasicInfoQuery = `
  query GetCompanyBasicInfo {
    getCompanyBasicInfo {
      code
      company {
        name
        currencyCode
      }
    }
  }
`;
