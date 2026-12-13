"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
    FaHeart,
    FaRegBookmark,
    FaRegComment,
    FaRegHeart,
    FaRetweet,
} from "react-icons/fa";
import { IoMdShareAlt } from "react-icons/io";
import { Tweet } from "@/gql/graphql";
import Link from "next/link";
import toast from "react-hot-toast";
import { useCreateComment } from "@/hooks/comment";
import { useCurrentUser } from "@/hooks/user";

interface FeedCardProps {
    data: Tweet;
}

function formatRelativeTime(value?: string | null): string {
    if (!value) return "";
    const parsed = Number.isNaN(Number(value))
        ? new Date(value)
        : new Date(Number(value));
    if (Number.isNaN(parsed.getTime())) return "";

    const diffSec = Math.floor((Date.now() - parsed.getTime()) / 1000);
    if (diffSec < 60) return "now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d`;

    return parsed.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
    });
}

const FeedCard: React.FC<FeedCardProps> = (props) => {
    const { data } = props;
    const { user } = useCurrentUser();
    const { mutateAsync: createComment, isPending } = useCreateComment();

    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState("");
    const [liked, setLiked] = useState(false);

    const commentCount = data.comments?.length ?? 0;
    const timeLabel = formatRelativeTime(data.createdAt);

    const handleAddComment = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = commentText.trim();
        if (!trimmed) return;

        await createComment({
            content: trimmed,
            tweetId: data.id,
        });
        setCommentText("");
    };

    const handleShare = () => {
        if (typeof window !== "undefined" && data.author?.id) {
            navigator.clipboard?.writeText(
                `${window.location.origin}/profile/${data.author.id}`
            );
            toast.success("Profile link copied");
        }
    };

    return (
        <article className="border-b border-[#2f3336] px-4 py-3.5 hover:bg-white/[0.02] transition-colors">
            <div className="flex gap-3 items-start">
                {/* Author Avatar */}
                <Link href={`/profile/${data.author?.id}`} className="shrink-0">
                    {data.author?.profileImageURL ? (
                        <Image
                            src={data.author.profileImageURL}
                            alt="user-image"
                            height={44}
                            width={44}
                            className="rounded-full object-cover hover:opacity-90 transition-opacity"
                        />
                    ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-white">
                            {data.author?.firstName?.[0]?.toUpperCase() || "U"}
                        </div>
                    )}
                </Link>

                {/* Content Column */}
                <div className="flex-1 min-w-0">
                    {/* Author Header */}
                    <div className="flex items-center gap-1.5 flex-wrap text-[15px] leading-snug">
                        <Link
                            href={`/profile/${data.author?.id}`}
                            className="font-bold text-[#e7e9ea] hover:underline truncate"
                        >
                            {data.author?.firstName} {data.author?.lastName}
                        </Link>
                        {data.author?.username && (
                            <Link
                                href={`/profile/${data.author?.id}`}
                                className="text-[#71767b] truncate"
                            >
                                @{data.author.username}
                            </Link>
                        )}
                        {timeLabel && (
                            <span className="text-[#71767b] text-sm">
                                &middot; {timeLabel}
                            </span>
                        )}
                    </div>

                    {/* Tweet Body */}
                    <p className="mt-1 text-[15px] text-[#e7e9ea] leading-relaxed whitespace-pre-wrap break-words">
                        {data.content}
                    </p>

                    {data.imageURL && (
                        <div className="mt-3">
                            <Image
                                src={data.imageURL}
                                alt="tweet-media"
                                width={500}
                                height={380}
                                className="rounded-2xl border border-[#2f3336] max-h-96 w-auto object-cover"
                            />
                        </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center justify-between max-w-md mt-2.5 -ml-2 text-[#71767b] text-[13px]">
                        {/* Reply */}
                        <button
                            type="button"
                            onClick={() => setShowComments((prev) => !prev)}
                            className={`group flex items-center gap-1 cursor-pointer transition-colors ${
                                showComments
                                    ? "text-[#1d9bf0]"
                                    : "hover:text-[#1d9bf0]"
                            }`}
                        >
                            <span className="p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">
                                <FaRegComment className="text-[15px]" />
                            </span>
                            <span className="tabular-nums">{commentCount}</span>
                        </button>

                        {/* Repost */}
                        <button
                            type="button"
                            className="group flex items-center gap-1 hover:text-emerald-400 cursor-pointer transition-colors"
                        >
                            <span className="p-2 rounded-full group-hover:bg-emerald-500/10 transition-colors">
                                <FaRetweet className="text-[16px]" />
                            </span>
                        </button>

                        {/* Like */}
                        <button
                            type="button"
                            onClick={() => setLiked((prev) => !prev)}
                            className={`group flex items-center gap-1 cursor-pointer transition-colors ${
                                liked ? "text-pink-500" : "hover:text-pink-500"
                            }`}
                        >
                            <span className="p-2 rounded-full group-hover:bg-pink-500/10 transition-colors">
                                {liked ? (
                                    <FaHeart className="text-[15px]" />
                                ) : (
                                    <FaRegHeart className="text-[15px]" />
                                )}
                            </span>
                            {liked && <span className="tabular-nums">1</span>}
                        </button>

                        {/* Bookmark */}
                        <button
                            type="button"
                            className="group flex items-center hover:text-[#1d9bf0] cursor-pointer transition-colors"
                            aria-label="Bookmark"
                        >
                            <span className="p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">
                                <FaRegBookmark className="text-[14px]" />
                            </span>
                        </button>

                        {/* Share */}
                        <button
                            type="button"
                            onClick={handleShare}
                            className="group flex items-center hover:text-[#1d9bf0] cursor-pointer transition-colors"
                            aria-label="Share"
                        >
                            <span className="p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">
                                <IoMdShareAlt className="text-[16px]" />
                            </span>
                        </button>
                    </div>

                    {/* Threaded Replies Drawer */}
                    {showComments && (
                        <div className="mt-3 pt-3 border-t border-[#2f3336] space-y-3">
                            {user ? (
                                <form
                                    onSubmit={handleAddComment}
                                    className="flex gap-2.5 items-center"
                                >
                                    {user.profileImageURL ? (
                                        <Image
                                            src={user.profileImageURL}
                                            alt="you"
                                            width={32}
                                            height={32}
                                            className="rounded-full object-cover shrink-0"
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                            {user.firstName?.[0]?.toUpperCase()}
                                        </div>
                                    )}
                                    <input
                                        type="text"
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        placeholder="Post your reply"
                                        className="flex-1 bg-[#16181c] border border-[#2f3336] focus:border-[#1d9bf0] rounded-full px-4 py-2 text-sm text-[#e7e9ea] placeholder-[#71767b] focus:outline-none transition-colors"
                                    />
                                    <button
                                        type="submit"
                                        disabled={isPending || !commentText.trim()}
                                        className="bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white font-bold text-xs py-2 px-4 rounded-full cursor-pointer transition-colors"
                                    >
                                        {isPending ? "..." : "Reply"}
                                    </button>
                                </form>
                            ) : (
                                <p className="text-xs text-[#71767b]">
                                    Sign in to reply to this tweet.
                                </p>
                            )}

                            {commentCount === 0 ? (
                                <p className="text-xs text-[#71767b] pl-1">
                                    No replies yet — start the conversation!
                                </p>
                            ) : (
                                <div className="space-y-2.5">
                                    {data.comments?.map((comment) =>
                                        comment ? (
                                            <div
                                                key={comment.id}
                                                className="flex gap-2.5 items-start bg-[#16181c]/70 border border-[#2f3336]/70 p-3 rounded-2xl"
                                            >
                                                <Link
                                                    href={`/profile/${comment.author?.id}`}
                                                    className="shrink-0"
                                                >
                                                    {comment.author?.profileImageURL ? (
                                                        <Image
                                                            src={comment.author.profileImageURL}
                                                            alt="comment-author"
                                                            height={32}
                                                            width={32}
                                                            className="rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                                                            {comment.author?.firstName?.[0]?.toUpperCase()}
                                                        </div>
                                                    )}
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                                        <Link
                                                            href={`/profile/${comment.author?.id}`}
                                                            className="font-bold text-[#e7e9ea] hover:underline"
                                                        >
                                                            {comment.author?.firstName}{" "}
                                                            {comment.author?.lastName}
                                                        </Link>
                                                        {comment.author?.username && (
                                                            <span className="text-[#71767b]">
                                                                @{comment.author.username}
                                                            </span>
                                                        )}
                                                        {comment.createdAt && (
                                                            <span className="text-[#71767b]">
                                                                &middot;{" "}
                                                                {formatRelativeTime(
                                                                    comment.createdAt
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-[#e7e9ea] mt-1 break-words leading-snug">
                                                        {comment.content}
                                                    </p>
                                                </div>
                                            </div>
                                        ) : null
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
};

export default FeedCard;
