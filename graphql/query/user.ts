import { graphql } from "../../gql";

export const verifyUserGoogleTokenQuery = graphql(`#graphql
    query VerifyUserGoogleToken($token: String!){
        verifyGoogleToken(token: $token)
    }
`);


export const getCurrentUserQuery = graphql(`
    query GetCurrentUser {
        getCurrentUser {
          id 
          username
          profileImageURL
          email
          firstName
          lastName
          recommendedUsers {
            id
            username
            firstName 
            lastName
            profileImageURL
          }
          followers {
            id 
            username
            firstName
            lastName
            profileImageURL
          }
          following {
            id
            username
            firstName
            lastName
            profileImageURL
          }
          tweets {
            id
            content
            createdAt
            author {
              id
              username
              firstName 
              lastName
              profileImageURL
            }
          }
        }
    }
`);

export const getUserByIdQuery = graphql(`
  #graphql
  query GetuserById($id: ID!){
    getUserById(id: $id){
      id
      username
      firstName
      lastName
      profileImageURL
      followers {
        id 
        username
        firstName
        lastName
        profileImageURL
      }
      following {
        id
        username
        firstName
        lastName
        profileImageURL
      }
      tweets {
        content
        id
        imageURL
        createdAt
        author {
          id
          username
          firstName
          lastName
          profileImageURL
        }
        comments {
          id
          content
          createdAt
          author {
            id
            username
            firstName
            lastName
            profileImageURL
          }
        }
      }
    
    }
  
  
  }
  
  
  
  `)