import { graphql } from "@/gql";

export const getAllTweetsQuery = graphql(`
    #graphql

    query GetAllTweets {
        getAllTweets {
            id
            content
            imageURL
            createdAt
            author{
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
    
`);

export const getSignedURLForTweetQuery = graphql(`
    query GetSignedURL($imageName: String!, $imageType: String!) {
  getSignedURLForTweet(imageName: $imageName, imageType: $imageType)
}
`);