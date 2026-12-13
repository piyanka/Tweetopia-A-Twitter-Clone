"use client";

import { CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { useCallback } from "react";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { verifyUserGoogleTokenQuery } from "@/graphql/query/user";
import { graphqlClient } from "../clients/api";

export default function GoogleAuth() {
  const queryClient = useQueryClient();

  const handleLoginWithGoogle = useCallback(
    async (cred: CredentialResponse) => {
      if (!cred.credential) {
        toast.error("Google token not found");
        return;
      }

      try {
        toast.loading("Signing you in...", { id: "auth-toast" });
        const { verifyGoogleToken } = await graphqlClient.request(
          verifyUserGoogleTokenQuery,
          { token: cred.credential }
        );

        if (verifyGoogleToken) {
          window.localStorage.setItem("__twitter_token", verifyGoogleToken);
          await queryClient.invalidateQueries({ queryKey: ["current-user"] });
          await queryClient.invalidateQueries({ queryKey: ["all-tweets"] });
          toast.success("Welcome to Tweetopia!", { id: "auth-toast" });
        }
      } catch {
        toast.error("Sign-in failed. Make sure backend is running.", {
          id: "auth-toast",
        });
      }
    },
    [queryClient]
  );

  return (
    <div className="flex justify-center" style={{ colorScheme: "light" }}>
      <GoogleLogin
        theme="filled_black"
        shape="pill"
        size="large"
        onSuccess={handleLoginWithGoogle}
        onError={() => toast.error("Google login failed")}
      />
    </div>
  );
}
