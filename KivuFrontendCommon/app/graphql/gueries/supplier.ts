export const getSupplierListQuery = `
  query ListAllSuppliers {
    listAllSuppliers {
      code
      suppliers {
        id
        storeId
        name
        email
        phone
        status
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
