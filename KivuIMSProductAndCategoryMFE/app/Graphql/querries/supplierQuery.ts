/**
 * Supplier list query for product MFE (e.g. add product dropdown).
 * Aligns with container listAllSuppliers; optional storeId filters for company admin.
 */
export const getSupplierListQuery = `
  query ListAllSuppliers($storeId: String) {
    listAllSuppliers(storeId: $storeId) {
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

export const createSupplierMutation = `
  mutation CreateSupplier($input: CreateSupplierInput!) {
    createSupplier(input: $input) {
      code
      supplier {
        id
        storeId
        name
        email
        phone
        status
      }
    }
  }
`;
