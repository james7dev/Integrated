export const getProfileQuery = `
  query GetProfile($input: GetProfileInput!) {
    getProfile(input: $input) {
        user {
            id
            firstName
            lastName
            email
            phone
            profileImage
            role
            companyId
            storeId
        }
        code
    }
  }
`;
