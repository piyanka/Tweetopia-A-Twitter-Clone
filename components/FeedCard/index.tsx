"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FaRegComment, FaRetweet, FaRegHeart, FaRegBookmark } from "react-icons/fa";
import { IoMdShareAlt } from "react-icons/io";
import { Tweet } from "@/gql/graphql";
import Link from "next/link";
import { useCreateComment } from "@/hooks/comment";
import { useCurrentUser } from "@/hooks/user";

interface FeedCardProps {
    data: Tweet;
}

const FeedCard: React.FC<FeedCardProps> = (props) => {
    const { data } = props;
    const { user } = useCurrentUser();
    const { mutateAsync: createComment, isPending } = useCreateComment();

    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState("");

    const commentCount = data.comments?.length ?? 0;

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

    return (
        <div className="border border-l-0 border-r-0 border-b-0 border-gray-800 p-5 mb-4 w-85">
            <div className="grid grid-cols-12 gap-3 items-start">
                {/* Profile Picture */}
                <div className="col-span-1 flex items-center justify-center">
                    {data.author?.profileImageURL && (
                        <Image
                            src={data.author.profileImageURL}
                            alt="user-image"
                            height={50}
                            width={50}
                            className="rounded-full"
                        />
                    )}
                </div>

                {/* Content Section */}
                <div className="col-span-11">
                    {/* User Info */}
                    <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="font-semibold hover:underline">
                            <Link href={`/profile/${data.author?.id}`}>
                                {data.author?.firstName} {data.author?.lastName}
                            </Link>
                        </h5>
                        {data.author?.username && (
                            <Link
                                href={`/profile/${data.author?.id}`}
                                className="text-slate-400 text-sm"
                            >
                                @{data.author.username}
                            </Link>
                        )}
                    </div>

                    {/* Tweet Content */}
                    <p className="mt-1 whitespace-pre-wrap">{data.content}</p>

                    {data.imageURL && (
                        <Image
                            src={data.imageURL}
                            alt="image"
                            width={400}
                            height={400}
                            className="mt-3 rounded-xl"
                        />
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-between mt-4 text-gray-500 text-sm">
                        {/* Reply */}
                        <button
                            type="button"
                            onClick={() => setShowComments((prev) => !prev)}
                            className={`flex items-center space-x-1 hover:text-blue-500 cursor-pointer transition-all ${
                                showComments ? "text-blue-500" : ""
                            }`}
                        >
                            <FaRegComment />
                            <span>{commentCount}</span>
                        </button>

                        {/* Repost */}
                        <button className="flex items-center space-x-1 hover:text-green-500 cursor-pointer transition-all">
                            <FaRetweet />
                            <span>30k</span>
                        </button>

                        {/* Like */}
                        <button className="flex items-center space-x-1 hover:text-red-500 cursor-pointer transition-all">
                            <FaRegHeart />
                            <span>1.1M</span>
                        </button>

                        {/* Views */}
                        <button className="flex items-center space-x-1 hover:text-gray-700 cursor-pointer transition-all">
                            <span>1.2K</span>
                        </button>

                        {/* Bookmark */}
                        <button
                            className="flex items-center hover:text-yellow-500 cursor-pointer transition-all"
                            aria-label="Open menu"
                        >
                            <FaRegBookmark />
                        </button>

                        {/* Share */}
                        <button
                            className="flex items-center hover:text-gray-700 cursor-pointer transition-all"
                            aria-label="Open menu"
                        >
                            <IoMdShareAlt />
                        </button>
                    </div>

                    {/* Expandable Comments Section */}
                    {showComments && (
                        <div className="mt-4 pt-3 border-t border-gray-800 space-y-3">
                            {user ? (
                                <form onSubmit={handleAddComment} className="flex gap-2 items-center">
                                    <input
                                        type="text"
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        placeholder="Post your reply..."
                                        className="flex-1 bg-slate-900 border border-gray-700 rounded-full px-4 py-1.5 text-sm focus:outline-none focus:border-[#1d9bf0]"
                                    />
                                    <button
                                        type="submit"
                                        disabled={isPending || !commentText.trim()}
                                        className="bg-[#1d9bf0] disabled:opacity-50 font-semibold text-xs py-1.5 px-4 rounded-full cursor-pointer"
                                    >
                                        Reply
                                    </button>
                                </form>
                            ) : (
                                <p className="text-xs text-slate-400">Sign in to post a reply.</p>
                            )}

                            {commentCount === 0 ? (
                                <p className="text-xs text-slate-500">No replies yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {data.comments?.map((comment) =>
                                        comment ? (
                                            <div
                                                key={comment.id}
                                                className="flex gap-2.5 items-start bg-slate-900/50 p-2.5 rounded-lg"
                                            >
                                                {comment.author?.profileImageURL && (
                                                    <Image
                                                        src={comment.author.profileImageURL}
                                                        alt="comment-author"
                                                        height={32}
                                                        width={32}
                                                        className="rounded-full"
                                                    />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <Link
                                                            href={`/profile/${comment.author?.id}`}
                                                            className="text-sm font-semibold hover:underline"
                                                        >
                                                            {comment.author?.firstName}{" "}
                                                            {comment.author?.lastName}
                                                        </Link>
                                                        {comment.author?.username && (
                                                            <span className="text-xs text-slate-400">
                                                                @{comment.author.username}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-200 mt-0.5 break-words">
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
        </div>
    );
};

export default FeedCard;
