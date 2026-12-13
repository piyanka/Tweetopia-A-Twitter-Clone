import { graphqlClient } from "@/clients/api";
import { CreateCommentData } from "@/gql/graphql";
import { createCommentMutation } from "@/graphql/mutation/comment";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useCreateComment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateCommentData) =>
            graphqlClient.request(createCommentMutation, { payload }),
        onMutate: () => toast.loading("Posting reply...", { id: "comment-toast" }),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["all-tweets"] });
            await queryClient.invalidateQueries({ queryKey: ["user-profile"] });
            toast.success("Reply posted!", { id: "comment-toast" });
        },
        onError: (error: unknown) => {
            const err = error as { response?: { errors?: { message?: string }[] } };
            const message =
                err?.response?.errors?.[0]?.message || "Please sign in to reply";
            toast.error(message, { id: "comment-toast" });
        },
    });
};
