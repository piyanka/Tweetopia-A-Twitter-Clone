"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    FaBolt,
    FaComments,
    FaLock,
    FaMagic,
    FaRegComment,
    FaSearch,
    FaTimes,
    FaUserCheck,
} from "react-icons/fa";
import Twitterlayout from "@/components/Layout/TwitterLayout";
import GoogleAuth from "@/components/GoogleAuth";
import { renderHighlightedText } from "@/components/SearchBar";
import { SearchTab } from "@/gql/graphql";
import { useSearch } from "@/hooks/search";
import { useCurrentUser } from "@/hooks/user";

const TABS: { label: string; value: SearchTab }[] = [
    { label: "Top", value: SearchTab.All },
    { label: "Tweets", value: SearchTab.Tweets },
    { label: "People", value: SearchTab.Users },
    { label: "Comments", value: SearchTab.Comments },
];

function formatDate(iso?: string | null) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function ExploreContent() {
    const { user, isLoading: isUserLoading } = useCurrentUser();
    const searchParams = useSearchParams();
    const router = useRouter();

    const initialQuery = searchParams.get("q") ?? "";
    const initialTabParam = searchParams.get("tab") as SearchTab | null;
    const initialTab =
        initialTabParam && Object.values(SearchTab).includes(initialTabParam)
            ? initialTabParam
            : SearchTab.All;

    const [query, setQuery] = useState(initialQuery);
    const [activeTab, setActiveTab] = useState<SearchTab>(initialTab);

    useEffect(() => {
        setQuery(initialQuery);
    }, [initialQuery]);

    useEffect(() => {
        if (initialTabParam && Object.values(SearchTab).includes(initialTabParam)) {
            setActiveTab(initialTabParam);
        }
    }, [initialTabParam]);

    const { results, isFetching, debouncedQuery } = useSearch(
        query,
        activeTab,
        20,
        0
    );

    const syncUrl = (nextQuery: string, nextTab: SearchTab) => {
        const params = new URLSearchParams();
        if (nextQuery.trim()) params.set("q", nextQuery.trim());
        if (nextTab !== SearchTab.All) params.set("tab", nextTab);
        const qs = params.toString();
        router.replace(qs ? `/explore?${qs}` : "/explore");
    };

    const handleTabChange = (tab: SearchTab) => {
        setActiveTab(tab);
        syncUrl(query, tab);
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        syncUrl(query, activeTab);
    };

    const users = results?.users ?? [];
    const tweets = results?.tweets ?? [];
    const comments = results?.comments ?? [];
    const totalCount = users.length + tweets.length + comments.length;
    const hasAnyResults = totalCount > 0;

    const getTabBadgeCount = (tab: SearchTab): number | null => {
        if (!results || activeTab !== SearchTab.All) return null;
        if (tab === SearchTab.Tweets) return tweets.length;
        if (tab === SearchTab.Users) return users.length;
        if (tab === SearchTab.Comments) return comments.length;
        return null;
    };

    if (isUserLoading) {
        return (
            <div className="p-10 text-center text-[#71767b] text-sm">
                Checking authentication...
            </div>
        );
    }

    if (!user) {
        return (
            <div>
                <header className="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-[#2f3336] px-4 py-3.5">
                    <h1 className="text-xl font-extrabold tracking-tight text-[#e7e9ea]">
                        Explore
                    </h1>
                </header>
                <div className="px-6 py-16 text-center max-w-sm mx-auto space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#1d9bf0]/15 text-[#1d9bf0] flex items-center justify-center mx-auto">
                        <FaLock className="text-xl" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-[#e7e9ea]">
                        Sign in to Search
                    </h2>
                    <p className="text-sm text-[#71767b] leading-relaxed">
                        Please sign in with Google to search tweets, @usernames, and comments on Tweetopia.
                    </p>
                    <div className="pt-2">
                        <GoogleAuth />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Sticky Search Bar + Filter Tabs */}
            <div className="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-[#2f3336]">
                <form onSubmit={handleSearchSubmit} className="px-4 pt-3 pb-2">
                    <div className="group flex items-center bg-[#16181c] border border-transparent focus-within:bg-black focus-within:border-[#1d9bf0] focus-within:ring-1 focus-within:ring-[#1d9bf0] rounded-full px-4 py-2.5 transition-all">
                        <FaSearch className="text-[#71767b] group-focus-within:text-[#1d9bf0] text-sm shrink-0 transition-colors" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search tweets, @usernames, or comments..."
                            autoFocus
                            className="w-full bg-transparent px-3 text-[15px] text-[#e7e9ea] placeholder-[#71767b] focus:outline-none"
                        />
                        {isFetching && (
                            <span className="w-4 h-4 border-2 border-[#1d9bf0] border-t-transparent rounded-full animate-spin mr-2 shrink-0" />
                        )}
                        {query && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    syncUrl("", activeTab);
                                }}
                                className="w-5 h-5 rounded-full bg-[#1d9bf0] text-black flex items-center justify-center hover:bg-[#1a8cd8] cursor-pointer shrink-0 transition-colors"
                                aria-label="Clear search"
                            >
                                <FaTimes className="text-[10px]" />
                            </button>
                        )}
                    </div>
                </form>

                {/* Filter Tabs */}
                <div className="grid grid-cols-4 text-center text-sm font-semibold">
                    {TABS.map((tab) => {
                        const isActive = activeTab === tab.value;
                        const badgeCount = getTabBadgeCount(tab.value);
                        return (
                            <button
                                key={tab.value}
                                type="button"
                                onClick={() => handleTabChange(tab.value)}
                                className={`py-3.5 hover:bg-white/[0.04] transition-colors cursor-pointer relative flex items-center justify-center gap-1.5 ${
                                    isActive
                                        ? "text-[#e7e9ea] font-bold"
                                        : "text-[#71767b] font-medium"
                                }`}
                            >
                                <span>{tab.label}</span>
                                {badgeCount !== null && badgeCount > 0 && (
                                    <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-[#16181c] border border-[#2f3336] text-[#71767b] tabular-nums">
                                        {badgeCount}
                                    </span>
                                )}
                                {isActive && (
                                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-[#1d9bf0] rounded-full" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Results Body */}
            <div>
                {!query.trim() ? (
                    <div className="px-6 py-12 space-y-8">
                        <div className="text-center max-w-md mx-auto">
                            <div className="w-14 h-14 rounded-2xl bg-[#1d9bf0]/15 text-[#1d9bf0] flex items-center justify-center mx-auto mb-4">
                                <FaSearch className="text-2xl" />
                            </div>
                            <h2 className="text-2xl font-extrabold text-[#e7e9ea]">
                                Explore Tweetopia
                            </h2>
                            <p className="text-sm text-[#71767b] mt-1.5 leading-relaxed">
                                Real-time full-text search across tweets, @usernames, and comments powered by Elasticsearch.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="p-4 rounded-2xl bg-[#16181c] border border-[#2f3336]">
                                <FaUserCheck className="text-[#1d9bf0] text-lg mb-2" />
                                <h3 className="text-sm font-bold text-[#e7e9ea]">
                                    @Handle Autocomplete
                                </h3>
                                <p className="text-xs text-[#71767b] mt-1 leading-relaxed">
                                    Type 2+ letters of any username or name for edge-ngram prefix matching.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#16181c] border border-[#2f3336]">
                                <FaMagic className="text-[#1d9bf0] text-lg mb-2" />
                                <h3 className="text-sm font-bold text-[#e7e9ea]">
                                    Typo Tolerant
                                </h3>
                                <p className="text-xs text-[#71767b] mt-1 leading-relaxed">
                                    Misspellings still find matching people, tweets, and replies via AUTO fuzziness.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#16181c] border border-[#2f3336]">
                                <FaComments className="text-[#1d9bf0] text-lg mb-2" />
                                <h3 className="text-sm font-bold text-[#e7e9ea]">
                                    Tweets &amp; Replies
                                </h3>
                                <p className="text-xs text-[#71767b] mt-1 leading-relaxed">
                                    Multi-search queries all 3 indices in one round-trip with highlighted matches.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : isFetching && !results ? (
                    <div className="divide-y divide-[#2f3336]">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="p-4 flex gap-3 animate-pulse">
                                <div className="w-11 h-11 rounded-full bg-[#16181c] shrink-0" />
                                <div className="flex-1 space-y-2.5 py-1">
                                    <div className="h-3.5 bg-[#16181c] rounded w-1/3" />
                                    <div className="h-3.5 bg-[#16181c] rounded w-4/5" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : debouncedQuery && !hasAnyResults && !isFetching ? (
                    <div className="px-8 py-16 text-center">
                        <h3 className="text-xl font-extrabold text-[#e7e9ea]">
                            No results for &ldquo;{debouncedQuery}&rdquo;
                        </h3>
                        <p className="text-sm text-[#71767b] mt-1.5 max-w-sm mx-auto">
                            Try searching for a different keyword, @username, or switch tabs above.
                        </p>
                    </div>
                ) : (
                    <div>
                        {/* People Section */}
                        {(activeTab === SearchTab.All ||
                            activeTab === SearchTab.Users) &&
                            users.length > 0 && (
                                <section className="border-b border-[#2f3336]">
                                    {activeTab === SearchTab.All && (
                                        <div className="flex items-center justify-between px-4 pt-4 pb-2">
                                            <h3 className="text-lg font-extrabold text-[#e7e9ea]">
                                                People
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleTabChange(SearchTab.Users)
                                                }
                                                className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
                                            >
                                                View all
                                            </button>
                                        </div>
                                    )}
                                    {users.map((u) => (
                                        <div
                                            key={u.id}
                                            className="flex items-center justify-between px-4 py-3.5 hover:bg-white/[0.02] transition-colors border-b border-[#2f3336] last:border-b-0"
                                        >
                                            <Link
                                                href={`/profile/${u.id}`}
                                                className="flex items-center gap-3 min-w-0"
                                            >
                                                {u.profileImageURL ? (
                                                    <Image
                                                        src={u.profileImageURL}
                                                        alt={u.username}
                                                        width={46}
                                                        height={46}
                                                        className="rounded-full object-cover shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-white shrink-0">
                                                        {u.firstName?.[0]?.toUpperCase()}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="font-bold text-[#e7e9ea] hover:underline truncate">
                                                        {u.firstName} {u.lastName}
                                                    </p>
                                                    <p className="text-sm text-[#71767b] truncate">
                                                        @{u.username}
                                                    </p>
                                                </div>
                                            </Link>
                                            <Link
                                                href={`/profile/${u.id}`}
                                                className="bg-[#eff3f4] hover:bg-[#d7dbdc] text-black font-bold text-xs px-4 py-1.5 rounded-full transition-colors shrink-0"
                                            >
                                                View profile
                                            </Link>
                                        </div>
                                    ))}
                                </section>
                            )}

                        {/* Tweets Section */}
                        {(activeTab === SearchTab.All ||
                            activeTab === SearchTab.Tweets) &&
                            tweets.length > 0 && (
                                <section className="border-b border-[#2f3336]">
                                    {activeTab === SearchTab.All && (
                                        <div className="flex items-center justify-between px-4 pt-4 pb-2">
                                            <h3 className="text-lg font-extrabold text-[#e7e9ea]">
                                                Tweets
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleTabChange(SearchTab.Tweets)
                                                }
                                                className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
                                            >
                                                View all
                                            </button>
                                        </div>
                                    )}
                                    {tweets.map((t) => (
                                        <article
                                            key={t.id}
                                            className="px-4 py-4 border-b border-[#2f3336] last:border-b-0 hover:bg-white/[0.02] transition-colors"
                                        >
                                            <div className="flex gap-3 items-start">
                                                <Link
                                                    href={`/profile/${t.authorId}`}
                                                    className="shrink-0"
                                                >
                                                    {t.authorAvatar ? (
                                                        <Image
                                                            src={t.authorAvatar}
                                                            alt={t.authorUsername}
                                                            width={44}
                                                            height={44}
                                                            className="rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-white">
                                                            {t.authorName?.[0]?.toUpperCase()}
                                                        </div>
                                                    )}
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap text-[15px]">
                                                        <Link
                                                            href={`/profile/${t.authorId}`}
                                                            className="font-bold text-[#e7e9ea] hover:underline"
                                                        >
                                                            {t.authorName}
                                                        </Link>
                                                        <Link
                                                            href={`/profile/${t.authorId}`}
                                                            className="text-sm text-[#71767b]"
                                                        >
                                                            @{t.authorUsername}
                                                        </Link>
                                                        {t.createdAt && (
                                                            <span className="text-xs text-[#71767b]">
                                                                &middot;{" "}
                                                                {formatDate(t.createdAt)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="mt-1 text-[15px] text-[#e7e9ea] leading-relaxed whitespace-pre-wrap break-words">
                                                        {renderHighlightedText(
                                                            t.highlightedContent || t.content
                                                        )}
                                                    </p>
                                                    {t.imageURL && (
                                                        <Image
                                                            src={t.imageURL}
                                                            alt="tweet-media"
                                                            width={480}
                                                            height={360}
                                                            className="mt-3 rounded-2xl border border-[#2f3336] max-h-96 w-auto object-cover"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </section>
                            )}

                        {/* Comments Section */}
                        {(activeTab === SearchTab.All ||
                            activeTab === SearchTab.Comments) &&
                            comments.length > 0 && (
                                <section>
                                    {activeTab === SearchTab.All && (
                                        <div className="flex items-center justify-between px-4 pt-4 pb-2">
                                            <h3 className="text-lg font-extrabold text-[#e7e9ea]">
                                                Comments
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleTabChange(SearchTab.Comments)
                                                }
                                                className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
                                            >
                                                View all
                                            </button>
                                        </div>
                                    )}
                                    {comments.map((c) => (
                                        <article
                                            key={c.id}
                                            className="px-4 py-4 border-b border-[#2f3336] hover:bg-white/[0.02] transition-colors"
                                        >
                                            <div className="flex gap-3 items-start">
                                                <Link
                                                    href={`/profile/${c.authorId}`}
                                                    className="shrink-0"
                                                >
                                                    {c.authorAvatar ? (
                                                        <Image
                                                            src={c.authorAvatar}
                                                            alt={c.authorUsername}
                                                            width={40}
                                                            height={40}
                                                            className="rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-sm text-white">
                                                            {c.authorName?.[0]?.toUpperCase()}
                                                        </div>
                                                    )}
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap text-[15px]">
                                                        <Link
                                                            href={`/profile/${c.authorId}`}
                                                            className="font-bold text-[#e7e9ea] hover:underline"
                                                        >
                                                            {c.authorName}
                                                        </Link>
                                                        <Link
                                                            href={`/profile/${c.authorId}`}
                                                            className="text-sm text-[#71767b]"
                                                        >
                                                            @{c.authorUsername}
                                                        </Link>
                                                        {c.createdAt && (
                                                            <span className="text-xs text-[#71767b]">
                                                                &middot;{" "}
                                                                {formatDate(c.createdAt)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-[#1d9bf0] mt-0.5">
                                                        <FaRegComment className="text-[11px]" />
                                                        Replying to a tweet
                                                    </span>
                                                    <p className="mt-1 text-[15px] text-[#e7e9ea] leading-relaxed whitespace-pre-wrap break-words">
                                                        {renderHighlightedText(
                                                            c.highlightedContent || c.content
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </section>
                            )}

                        {/* Subtle Footer Status */}
                        {debouncedQuery && hasAnyResults && (
                            <div className="px-4 py-5 text-center text-xs text-[#71767b] flex items-center justify-center gap-1.5">
                                <FaBolt className="text-[#1d9bf0]" />
                                Showing {totalCount}{" "}
                                {totalCount === 1 ? "match" : "matches"} from Elasticsearch
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ExplorePage() {
    return (
        <Twitterlayout>
            <Suspense
                fallback={
                    <div className="p-10 text-center text-[#71767b] text-sm">
                        Loading Explore...
                    </div>
                }
            >
                <ExploreContent />
            </Suspense>
        </Twitterlayout>
    );
}
