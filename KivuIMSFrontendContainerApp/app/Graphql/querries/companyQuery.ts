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

export const getCompanyDetailsQuery = `
  query GetCompanyDetails {
    getCompanyDetails {
      code
      company {
        name
        businessType
        currencyCode
        registrationNumber
        description
        address {
          country
          province
          district
          sector
          cell
          village
          streetAddress
        }
      }
    }
  }
`;

export const updateCompanyQuery = `
  mutation UpdateCompany($input: UpdateCompanyInput!) {
    updateCompany(input: $input) {
      code
      company {
        name
        businessType
        currencyCode
        registrationNumber
        description
        address {
          country
          province
          district
          sector
          cell
          village
          streetAddress
        }
      }
    }
  }
`;
