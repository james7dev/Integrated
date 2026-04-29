export const createCustomerMutation = `
  mutation CreateCustomer($input: CreateCustomerInput!) {
    createCustomer(input: $input) {
      code
      customer {
        id
        companyId
        name
        type
        phone
        email
        tin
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

export const listCustomersQuery = `
 query GetCustomersList($input: ListCustomersInput!) {
      listCustomers(input: $input) {
        code
        customers {
            id
            companyId
            name
            type
            phone
            email
            tin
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
