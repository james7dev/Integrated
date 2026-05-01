export const getCompanyStoresQuery = `
  query ListStores($input: ListStoresInput!) {
    listStores(input: $input) {
        code
        stores {
            id
            companyId
            name
            managerId
            status
            contactEmail
            contactPhone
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
