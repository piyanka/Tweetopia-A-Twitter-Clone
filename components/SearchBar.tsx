"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaSearch, FaTimes } from "react-icons/fa";
import { SearchTab } from "@/gql/graphql";
import { useSearch } from "@/hooks/search";
import { useCurrentUser } from "@/hooks/user";

export function renderHighlightedText(text: string): React.ReactNode {
    const parts = text.split(/(<mark>.*?<\/mark>)/g);
    return parts.map((part, idx) => {
        if (part.startsWith("<mark>") && part.endsWith("</mark>")) {
            const inner = part.slice(6, -7);
            return (
                <mark
                    key={idx}
                    className="bg-[#1d9bf0]/20 text-[#1d9bf0] font-semibold rounded px-1"
                >
                    {inner}
                </mark>
            );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
}

const SearchBar: React.FC = () => {
    const { user } = useCurrentUser();
    const pathname = usePathname();
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    const { results, isFetching, debouncedQuery } = useSearch(
        query,
        SearchTab.All,
        4,
        0
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                inputRef.current?.focus();
                setIsOpen(true);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    if (!user || pathname === "/explore") {
        return null;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = query.trim();
        if (!trimmed) return;
        setIsOpen(false);
        router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
    };

    const totalHits =
        (results?.users.length ?? 0) +
        (results?.tweets.length ?? 0) +
        (results?.comments.length ?? 0);

    return (
        <div ref={containerRef} className="relative w-full">
            <form onSubmit={handleSubmit}>
                <div className="group flex items-center bg-[#16181c] border border-transparent focus-within:bg-black focus-within:border-[#1d9bf0] focus-within:ring-1 focus-within:ring-[#1d9bf0] rounded-full px-4 py-2.5 transition-all">
                    <FaSearch className="text-[#71767b] group-focus-within:text-[#1d9bf0] text-sm shrink-0 transition-colors" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onFocus={() => setIsOpen(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setIsOpen(true);
                        }}
                        placeholder="Search Tweetopia"
                        className="w-full bg-transparent px-3 text-[15px] text-[#e7e9ea] placeholder-[#71767b] focus:outline-none"
                    />
                    {query ? (
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                inputRef.current?.focus();
                            }}
                            className="w-5 h-5 rounded-full bg-[#1d9bf0] text-black flex items-center justify-center hover:bg-[#1a8cd8] cursor-pointer shrink-0 transition-colors"
                            aria-label="Clear search"
                        >
                            <FaTimes className="text-[10px]" />
                        </button>
                    ) : (
                        <kbd className="hidden xl:inline-block text-[11px] font-mono text-[#71767b] bg-[#202327] border border-[#2f3336] rounded px-1.5 py-0.5">
                            ⌘K
                        </kbd>
                    )}
                </div>
            </form>

            {isOpen && query.trim().length > 0 && (
                <div className="absolute z-50 mt-2 w-full bg-black border border-[#2f3336] rounded-2xl shadow-[0_8px_30px_rgba(255,255,255,0.08)] overflow-hidden max-h-[440px] overflow-y-auto">
                    {isFetching && !results ? (
                        <div className="p-5 flex items-center justify-center gap-2.5 text-sm text-[#71767b]">
                            <span className="w-4 h-4 border-2 border-[#1d9bf0] border-t-transparent rounded-full animate-spin" />
                            Searching Elasticsearch...
                        </div>
                    ) : debouncedQuery && totalHits === 0 && !isFetching ? (
                        <div className="p-5 text-sm text-[#71767b] text-center">
                            No instant matches for{" "}
                            <span className="text-[#e7e9ea] font-medium">
                                &ldquo;{debouncedQuery}&rdquo;
                            </span>
                        </div>
                    ) : (
                        <>
                            {/* Matching Users */}
                            {results?.users && results.users.length > 0 && (
                                <div className="border-b border-[#2f3336] py-1.5">
                                    <p className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#71767b]">
                                        People
                                    </p>
                                    {results.users.map((u) => (
                                        <Link
                                            key={u.id}
                                            href={`/profile/${u.id}`}
                                            onClick={() => setIsOpen(false)}
                                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#16181c] transition-colors"
                                        >
                                            {u.profileImageURL ? (
                                                <Image
                                                    src={u.profileImageURL}
                                                    alt={u.username}
                                                    width={38}
                                                    height={38}
                                                    className="rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                                                    {u.firstName?.[0]?.toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-[#e7e9ea] truncate">
                                                    {u.firstName} {u.lastName}
                                                </p>
                                                <p className="text-xs text-[#71767b] truncate">
                                                    @{u.username}
                                                </p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Matching Tweets */}
                            {results?.tweets && results.tweets.length > 0 && (
                                <div className="border-b border-[#2f3336] py-1.5">
                                    <p className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#71767b]">
                                        Tweets
                                    </p>
                                    {results.tweets.map((t) => (
                                        <Link
                                            key={t.id}
                                            href={`/explore?q=${encodeURIComponent(
                                                query.trim()
                                            )}&tab=TWEETS`}
                                            onClick={() => setIsOpen(false)}
                                            className="block px-4 py-2.5 hover:bg-[#16181c] transition-colors"
                                        >
                                            <p className="text-xs text-[#71767b]">
                                                <span className="font-semibold text-[#e7e9ea]">
                                                    {t.authorName}
                                                </span>{" "}
                                                @{t.authorUsername}
                                            </p>
                                            <p className="text-sm text-[#e7e9ea] line-clamp-2 mt-0.5">
                                                {renderHighlightedText(
                                                    t.highlightedContent || t.content
                                                )}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {/* Matching Comments */}
                            {results?.comments && results.comments.length > 0 && (
                                <div className="border-b border-[#2f3336] py-1.5">
                                    <p className="px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-[#71767b]">
                                        Comments
                                    </p>
                                    {results.comments.map((c) => (
                                        <Link
                                            key={c.id}
                                            href={`/explore?q=${encodeURIComponent(
                                                query.trim()
                                            )}&tab=COMMENTS`}
                                            onClick={() => setIsOpen(false)}
                                            className="block px-4 py-2.5 hover:bg-[#16181c] transition-colors"
                                        >
                                            <p className="text-xs text-[#71767b]">
                                                @{c.authorUsername} replied
                                            </p>
                                            <p className="text-sm text-[#e7e9ea] line-clamp-2 mt-0.5">
                                                {renderHighlightedText(
                                                    c.highlightedContent || c.content
                                                )}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setIsOpen(false);
                            router.push(`/explore?q=${encodeURIComponent(query.trim())}`);
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 text-sm text-[#1d9bf0] hover:bg-[#16181c] transition-colors cursor-pointer font-medium"
                    >
                        <span className="truncate">
                            Search all results for &ldquo;{query.trim()}&rdquo;
                        </span>
                        <span>&rarr;</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default SearchBar;
