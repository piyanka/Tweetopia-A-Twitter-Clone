"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { graphqlClient } from "@/clients/api";
import { SearchTab } from "@/gql/graphql";
import { searchContentQuery } from "@/graphql/query/search";
import { useCurrentUser } from "./user";

export function useDebounce<T>(value: T, delay = 300): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(timer);
    }, [value, delay]);

    return debouncedValue;
}

export const useSearch = (
    query: string,
    tab: SearchTab = SearchTab.All,
    limit = 10,
    offset = 0
) => {
    const { user } = useCurrentUser();
    const debouncedQuery = useDebounce(query, 300);
    const trimmedQuery = debouncedQuery.trim();

    const queryResult = useQuery({
        queryKey: ["search", trimmedQuery, tab, limit, offset],
        queryFn: () =>
            graphqlClient.request(searchContentQuery, {
                query: trimmedQuery,
                tab,
                limit,
                offset,
            }),
        enabled: Boolean(user?.id) && trimmedQuery.length > 0,
    });

    return {
        ...queryResult,
        results: queryResult.data?.search,
        debouncedQuery: trimmedQuery,
    };
};
