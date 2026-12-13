import { graphql } from "@/gql";

export const searchContentQuery = graphql(`#graphql
    query SearchContent($query: String!, $tab: SearchTab, $limit: Int, $offset: Int) {
        search(query: $query, tab: $tab, limit: $limit, offset: $offset) {
            users {
                id
                username
                firstName
                lastName
                profileImageURL
            }
            tweets {
                id
                content
                highlightedContent
                imageURL
                authorId
                authorUsername
                authorName
                authorAvatar
                createdAt
            }
            comments {
                id
                content
                highlightedContent
                tweetId
                authorId
                authorUsername
                authorName
                authorAvatar
                createdAt
            }
        }
    }
`);
