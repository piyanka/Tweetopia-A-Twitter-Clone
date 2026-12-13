"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BiImageAlt } from "react-icons/bi";
import { FaEarlybirds, FaSearch, FaTimes } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";

import { useCurrentUser } from "@/hooks/user";
import { useCreateTweet, useGetAllTweets } from "@/hooks/tweet";
import Twitterlayout from "@/components/Layout/TwitterLayout";
import FeedCard from "@/components/FeedCard";
import GoogleAuth from "@/components/GoogleAuth";
import { Tweet } from "@/gql/graphql";
import { graphqlClient } from "@/clients/api";
import { getSignedURLForTweetQuery } from "@/graphql/query/tweet";

const MAX_TWEET_LENGTH = 280;

export default function Home() {
  const { user } = useCurrentUser();
  const { tweets = [], isLoading } = useGetAllTweets();
  const [content, setContent] = useState("");
  const [imageURL, setImageURL] = useState("");

  const { mutateAsync, isPending } = useCreateTweet();

  const handleInputChangeFile = useCallback((input: HTMLInputElement) => {
    return async (event: Event) => {
      event.preventDefault();
      const file: File | null | undefined = input.files?.item(0);
      if (!file) return;

      try {
        const { getSignedURLForTweet } = await graphqlClient.request(
          getSignedURLForTweetQuery,
          {
            imageName: file.name,
            imageType: file.type,
          }
        );

        if (getSignedURLForTweet) {
          toast.loading("Uploading image...", { id: "upload-toast" });
          await axios.put(getSignedURLForTweet, file, {
            headers: {
              "Content-Type": file.type,
            },
          });
          toast.success("Image attached!", { id: "upload-toast" });
          const url = new URL(getSignedURLForTweet);
          setImageURL(`${url.origin}${url.pathname}`);
        }
      } catch {
        toast.error("Image upload failed", { id: "upload-toast" });
      }
    };
  }, []);

  const handleSelectImage = useCallback(() => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    const handlerFn = handleInputChangeFile(input);
    input.addEventListener("change", handlerFn);
    input.click();
  }, [handleInputChangeFile]);

  const handleCreateTweet = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > MAX_TWEET_LENGTH) return;

    await mutateAsync({
      content: trimmed,
      imageURL: imageURL || undefined,
    });
    setContent("");
    setImageURL("");
  }, [content, mutateAsync, imageURL]);

  const remainingChars = MAX_TWEET_LENGTH - content.length;

  return (
    <Twitterlayout>
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-[#2f3336] px-4 py-3.5 flex items-center justify-between">
        <h1 className="text-xl font-extrabold tracking-tight text-[#e7e9ea]">
          Home
        </h1>
        <Link
          href="/explore"
          className="lg:hidden p-2 rounded-full hover:bg-[#16181c] text-[#e7e9ea] transition-colors"
          aria-label="Search Tweetopia"
        >
          <FaSearch className="text-base" />
        </Link>
      </header>

      {/* Tweet Composer */}
      {user ? (
        <div className="border-b border-[#2f3336] px-4 py-3.5">
          <div className="flex gap-3 items-start">
            {user.profileImageURL ? (
              <Image
                className="rounded-full object-cover shrink-0 mt-0.5"
                src={user.profileImageURL}
                alt="user-image"
                height={44}
                width={44}
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-white shrink-0 mt-0.5">
                {user.firstName?.[0]?.toUpperCase()}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <textarea
                id="tweet-composer"
                className="w-full bg-transparent text-[19px] text-[#e7e9ea] placeholder-[#71767b] resize-none py-1.5 focus:outline-none leading-relaxed"
                placeholder="What is happening?!"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
              />

              {imageURL && (
                <div className="relative mt-2 inline-block">
                  <Image
                    src={imageURL}
                    alt="tweet-image"
                    width={420}
                    height={300}
                    className="rounded-2xl border border-[#2f3336] max-h-80 w-auto object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageURL("")}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Remove image"
                  >
                    <FaTimes className="text-xs" />
                  </button>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-[#2f3336] flex justify-between items-center">
                <button
                  type="button"
                  onClick={handleSelectImage}
                  title="Attach image"
                  className="p-2 -ml-2 rounded-full text-[#1d9bf0] hover:bg-[#1d9bf0]/10 transition-colors cursor-pointer"
                >
                  <BiImageAlt className="text-xl" />
                </button>

                <div className="flex items-center gap-3">
                  {content.length > 0 && (
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        remainingChars < 0
                          ? "text-red-500"
                          : remainingChars <= 20
                          ? "text-amber-400"
                          : "text-[#71767b]"
                      }`}
                    >
                      {remainingChars}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleCreateTweet}
                    disabled={
                      isPending || !content.trim() || remainingChars < 0
                    }
                    className="bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-sm py-2 px-5 rounded-full transition-colors cursor-pointer"
                  >
                    {isPending ? "Posting..." : "Post"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="lg:hidden border-b border-[#2f3336] p-5 bg-[#16181c]/60 text-center space-y-3">
          <p className="text-sm text-[#e7e9ea] font-semibold">
            Sign in with Google to post tweets and replies
          </p>
          <GoogleAuth />
        </div>
      )}

      {/* Feed List */}
      {isLoading ? (
        <div className="divide-y divide-[#2f3336]">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 flex gap-3 animate-pulse">
              <div className="w-11 h-11 rounded-full bg-[#16181c] shrink-0" />
              <div className="flex-1 space-y-2.5 py-1">
                <div className="h-3.5 bg-[#16181c] rounded w-1/3" />
                <div className="h-3.5 bg-[#16181c] rounded w-5/6" />
                <div className="h-3.5 bg-[#16181c] rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : tweets && tweets.length > 0 ? (
        <div>
          {tweets.map((tweet) =>
            tweet ? <FeedCard key={tweet.id} data={tweet as Tweet} /> : null
          )}
        </div>
      ) : (
        <div className="px-8 py-16 text-center">
          <div className="w-14 h-14 rounded-full bg-[#1d9bf0]/10 text-[#1d9bf0] flex items-center justify-center mx-auto mb-4">
            <FaEarlybirds className="text-2xl" />
          </div>
          <h2 className="text-xl font-extrabold text-[#e7e9ea]">
            Welcome to Tweetopia!
          </h2>
          <p className="text-sm text-[#71767b] mt-1.5 max-w-sm mx-auto leading-relaxed">
            Your feed is brand new. Post your first tweet above — it will automatically sync into Elasticsearch for instant search!
          </p>
        </div>
      )}
    </Twitterlayout>
  );
}
