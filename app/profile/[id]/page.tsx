"use client";

import { use, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BsArrowLeftShort } from "react-icons/bs";
import Image from "next/image";
import toast from "react-hot-toast";

import FeedCard from "@/components/FeedCard";
import Twitterlayout from "@/components/Layout/TwitterLayout";
import { Tweet } from "@/gql/graphql";
import { graphqlClient } from "@/clients/api";
import { getUserByIdQuery } from "@/graphql/query/user";
import { followUserMutation, unfollowUserMutation } from "@/graphql/mutation/user";
import { useCurrentUser } from "@/hooks/user";

interface Props {
  params: Promise<{ id: string }>;
}

export default function UserProfilePage({ params }: Props) {
  const unwrappedParams = use(params);
  const userId = unwrappedParams.id;

  const { user: currentUser, isLoading } = useCurrentUser();
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    data: userInfo,
    isLoading: isUserLoading,
    error,
  } = useQuery({
    queryKey: ["user-profile", userId],
    queryFn: () => graphqlClient.request(getUserByIdQuery, { id: userId }),
    enabled: !!userId,
  });

  const profileUser = userInfo?.getUserById;

  const [isFollowPending, setIsFollowPending] = useState(false);

  const amIFollowing =
    profileUser?.followers?.some((el) => el?.id === currentUser?.id) ?? false;

  const handleFollowUser = async () => {
    if (!profileUser?.id || isFollowPending) return;
    try {
      setIsFollowPending(true);
      await graphqlClient.request(followUserMutation, { to: profileUser.id });
      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      await queryClient.invalidateQueries({ queryKey: ["user-profile", userId] });
      toast.success(`Following @${profileUser.username}`);
    } catch {
      toast.error("Could not follow user");
    } finally {
      setIsFollowPending(false);
    }
  };

  const handleUnfollowUser = async () => {
    if (!profileUser?.id || isFollowPending) return;
    try {
      setIsFollowPending(true);
      await graphqlClient.request(unfollowUserMutation, { to: profileUser.id });
      await queryClient.invalidateQueries({ queryKey: ["current-user"] });
      await queryClient.invalidateQueries({ queryKey: ["user-profile", userId] });
      toast.success(`Unfollowed @${profileUser.username}`);
    } catch {
      toast.error("Could not unfollow user");
    } finally {
      setIsFollowPending(false);
    }
  };

  if (isLoading || isUserLoading) {
    return (
      <Twitterlayout>
        <div className="p-6 space-y-4 animate-pulse">
          <div className="h-36 bg-[#16181c] rounded-2xl" />
          <div className="w-24 h-24 rounded-full bg-[#202327] -mt-14 ml-4 border-4 border-black" />
          <div className="h-5 bg-[#16181c] rounded w-44" />
          <div className="h-4 bg-[#16181c] rounded w-28" />
        </div>
      </Twitterlayout>
    );
  }

  if (error || !profileUser) {
    return notFound();
  }

  const tweetCount = profileUser.tweets?.length ?? 0;

  return (
    <Twitterlayout>
      <div>
        {/* Sticky Back Header */}
        <nav className="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-[#2f3336] flex items-center gap-5 py-2.5 px-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-1.5 rounded-full hover:bg-[#16181c] transition-colors cursor-pointer"
            aria-label="Go back"
          >
            <BsArrowLeftShort className="text-3xl text-[#e7e9ea]" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold text-[#e7e9ea] leading-tight truncate">
              {profileUser.firstName} {profileUser.lastName}
            </h1>
            <p className="text-xs text-[#71767b]">
              {tweetCount} {tweetCount === 1 ? "post" : "posts"}
            </p>
          </div>
        </nav>

        {/* Cover Banner */}
        <div className="h-36 sm:h-44 bg-gradient-to-r from-[#1d9bf0]/30 via-indigo-900/40 to-[#16181c]" />

        {/* Profile Info Header */}
        <div className="px-4 pb-4 border-b border-[#2f3336]">
          <div className="flex justify-between items-end -mt-14 sm:-mt-16 mb-3">
            {profileUser.profileImageURL ? (
              <Image
                src={profileUser.profileImageURL}
                alt="user-image"
                className="rounded-full border-4 border-black object-cover bg-black"
                width={116}
                height={116}
              />
            ) : (
              <div className="w-28 h-28 rounded-full border-4 border-black bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center text-4xl font-extrabold text-white">
                {profileUser.firstName?.[0]?.toUpperCase()}
              </div>
            )}

            {currentUser && currentUser.id !== profileUser.id && (
              <div className="mb-2">
                {amIFollowing ? (
                  <button
                    type="button"
                    disabled={isFollowPending}
                    onClick={handleUnfollowUser}
                    className="group border border-[#536471] hover:border-red-500/60 hover:bg-red-500/10 text-[#e7e9ea] hover:text-red-400 disabled:opacity-50 font-bold w-28 py-1.5 rounded-full text-sm transition-colors cursor-pointer"
                  >
                    <span className="group-hover:hidden">Following</span>
                    <span className="hidden group-hover:inline">Unfollow</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isFollowPending}
                    onClick={handleFollowUser}
                    className="bg-[#eff3f4] hover:bg-[#d7dbdc] disabled:opacity-50 text-black font-bold w-28 py-1.5 rounded-full text-sm transition-colors cursor-pointer"
                  >
                    Follow
                  </button>
                )}
              </div>
            )}
          </div>

          <h2 className="text-xl font-extrabold text-[#e7e9ea]">
            {profileUser.firstName} {profileUser.lastName}
          </h2>
          {profileUser.username && (
            <p className="text-sm text-[#71767b]">@{profileUser.username}</p>
          )}

          <div className="flex gap-5 mt-3 text-sm">
            <span className="text-[#71767b]">
              <strong className="text-[#e7e9ea] font-bold">
                {profileUser.following?.length ?? 0}
              </strong>{" "}
              Following
            </span>
            <span className="text-[#71767b]">
              <strong className="text-[#e7e9ea] font-bold">
                {profileUser.followers?.length ?? 0}
              </strong>{" "}
              Followers
            </span>
          </div>
        </div>

        {/* User Posts */}
        <div>
          {tweetCount > 0 ? (
            profileUser.tweets?.map((tweet) =>
              tweet ? <FeedCard data={tweet as Tweet} key={tweet.id} /> : null
            )
          ) : (
            <div className="p-12 text-center text-[#71767b] text-sm">
              @{profileUser.username || profileUser.firstName} hasn&apos;t posted any tweets yet.
            </div>
          )}
        </div>
      </div>
    </Twitterlayout>
  );
}
