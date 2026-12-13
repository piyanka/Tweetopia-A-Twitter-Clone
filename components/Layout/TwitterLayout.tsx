"use client";

import React, { useMemo } from "react";
import {
    FaBell,
    FaBookmark,
    FaEarlybirds,
    FaEnvelope,
    FaFeatherAlt,
    FaHome,
    FaSearch,
    FaUser,
} from "react-icons/fa";
import { FiLogOut } from "react-icons/fi";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { useCurrentUser } from "@/hooks/user";
import GoogleAuth from "../GoogleAuth";
import SearchBar from "../SearchBar";

interface TwitterlayoutProps {
    children: React.ReactNode;
}

interface TweetopiaSidebarButton {
    title: string;
    icon: React.ReactNode;
    link: string;
    badge?: string;
}

const Twitterlayout: React.FC<TwitterlayoutProps> = (props) => {
    const { user } = useCurrentUser();
    const pathname = usePathname();
    const router = useRouter();
    const queryClient = useQueryClient();

    const sidebarMenuItems: TweetopiaSidebarButton[] = useMemo(
        () => [
            {
                title: "Home",
                icon: <FaHome />,
                link: "/",
            },
            {
                title: "Explore",
                icon: <FaSearch />,
                link: "/explore",
                badge: "Search",
            },
            {
                title: "Notifications",
                icon: <FaBell />,
                link: "/",
            },
            {
                title: "Messages",
                icon: <FaEnvelope />,
                link: "/",
            },
            {
                title: "Bookmarks",
                icon: <FaBookmark />,
                link: "/",
            },
            {
                title: "Profile",
                icon: <FaUser />,
                link: user?.id ? `/profile/${user.id}` : "/",
            },
        ],
        [user?.id]
    );

    const handleLogout = async () => {
        window.localStorage.removeItem("__twitter_token");
        queryClient.setQueryData(["current-user"], { getCurrentUser: null });
        await queryClient.invalidateQueries({ queryKey: ["current-user"] });
        toast.success("Signed out");
        router.push("/");
    };

    const handlePostButtonClick = () => {
        if (pathname !== "/") {
            router.push("/");
            return;
        }
        const composer = document.getElementById("tweet-composer");
        composer?.focus();
    };

    return (
        <div className="min-h-screen bg-black text-[#e7e9ea]">
            <div className="max-w-[1265px] mx-auto flex justify-center min-h-screen">
                {/* Left Navigation Sidebar */}
                <aside className="hidden sm:flex flex-col justify-between w-[80px] xl:w-[265px] px-2 xl:px-4 py-3 sticky top-0 h-screen select-none shrink-0">
                    <div className="space-y-2">
                        {/* Logo */}
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3 p-3 rounded-full hover:bg-[#16181c] transition-colors"
                        >
                            <FaEarlybirds className="text-3xl text-[#1d9bf0]" />
                            <span className="hidden xl:inline text-xl font-extrabold tracking-tight">
                                Tweetopia
                            </span>
                        </Link>

                        {/* Nav Links */}
                        <nav className="mt-2">
                            <ul className="space-y-1">
                                {sidebarMenuItems.map((item) => {
                                    const isActive =
                                        (item.title === "Home" && pathname === "/") ||
                                        (item.title === "Explore" && pathname === "/explore") ||
                                        (item.title === "Profile" &&
                                            pathname.startsWith("/profile"));

                                    return (
                                        <li key={item.title}>
                                            <Link
                                                href={item.link}
                                                className={`flex items-center justify-center xl:justify-start gap-4 px-3.5 py-3 rounded-full hover:bg-[#16181c] transition-colors w-fit xl:w-full ${
                                                    isActive
                                                        ? "font-bold text-white"
                                                        : "font-normal text-[#e7e9ea]"
                                                }`}
                                            >
                                                <span
                                                    className={`text-[22px] ${
                                                        isActive ? "text-[#1d9bf0]" : ""
                                                    }`}
                                                >
                                                    {item.icon}
                                                </span>
                                                <span className="hidden xl:inline text-[19px]">
                                                    {item.title}
                                                </span>
                                                {item.badge && (
                                                    <span className="hidden xl:inline-block ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#1d9bf0]/15 text-[#1d9bf0]">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </nav>

                        {/* Post CTA */}
                        <div className="pt-3">
                            <button
                                type="button"
                                onClick={handlePostButtonClick}
                                className="w-12 h-12 xl:w-full xl:h-12 bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white font-bold rounded-full flex items-center justify-center gap-2 shadow-lg shadow-[#1d9bf0]/20 transition-all cursor-pointer"
                            >
                                <FaFeatherAlt className="xl:hidden text-lg" />
                                <span className="hidden xl:inline text-[16px]">Post</span>
                            </button>
                        </div>
                    </div>

                    {/* Current User Pill */}
                    {user && (
                        <div className="flex items-center justify-between gap-2.5 p-2.5 rounded-full hover:bg-[#16181c] transition-colors">
                            <Link
                                href={`/profile/${user.id}`}
                                className="flex items-center gap-3 min-w-0"
                            >
                                {user.profileImageURL ? (
                                    <Image
                                        className="rounded-full object-cover shrink-0"
                                        src={user.profileImageURL}
                                        alt="user-image"
                                        height={40}
                                        width={40}
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-white shrink-0">
                                        {user.firstName?.[0]?.toUpperCase()}
                                    </div>
                                )}
                                <div className="hidden xl:block min-w-0">
                                    <p className="text-sm font-bold text-[#e7e9ea] truncate">
                                        {user.firstName} {user.lastName}
                                    </p>
                                    {user.username && (
                                        <p className="text-xs text-[#71767b] truncate">
                                            @{user.username}
                                        </p>
                                    )}
                                </div>
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                title="Sign out"
                                className="hidden xl:flex p-2 rounded-full text-[#71767b] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                                <FiLogOut className="text-base" />
                            </button>
                        </div>
                    )}
                </aside>

                {/* Center Feed / Page Content */}
                <main className="w-full max-w-[600px] border-x border-[#2f3336] min-h-screen pb-16 sm:pb-0">
                    {props.children}
                </main>

                {/* Right Sidebar */}
                <aside className="hidden lg:flex flex-col gap-4 w-[350px] pl-7 pr-3 py-3 sticky top-0 h-screen overflow-y-auto scrollbar-hide shrink-0">
                    <SearchBar />

                    {!user ? (
                        <div className="p-5 bg-[#16181c] border border-[#2f3336] rounded-2xl">
                            <h2 className="text-xl font-extrabold text-[#e7e9ea]">
                                New to Tweetopia?
                            </h2>
                            <p className="text-sm text-[#71767b] mt-1 mb-4">
                                Sign in with Google to post tweets, reply to conversations, and get indexed in real time.
                            </p>
                            <GoogleAuth />
                        </div>
                    ) : (
                        <div className="bg-[#16181c] border border-[#2f3336] rounded-2xl overflow-hidden">
                            <h2 className="px-4 pt-3.5 pb-2 text-lg font-extrabold text-[#e7e9ea]">
                                Who to follow
                            </h2>
                            {user.recommendedUsers && user.recommendedUsers.length > 0 ? (
                                <div className="divide-y divide-[#2f3336]">
                                    {user.recommendedUsers.map((el) =>
                                        el ? (
                                            <div
                                                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white/[0.03] transition-colors"
                                                key={el.id}
                                            >
                                                <Link
                                                    href={`/profile/${el.id}`}
                                                    className="flex items-center gap-3 min-w-0"
                                                >
                                                    {el.profileImageURL ? (
                                                        <Image
                                                            src={el.profileImageURL}
                                                            alt="user-image"
                                                            className="rounded-full object-cover shrink-0"
                                                            width={42}
                                                            height={42}
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1d9bf0] to-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                                                            {el.firstName?.[0]?.toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-bold text-[#e7e9ea] hover:underline truncate">
                                                            {el.firstName} {el.lastName}
                                                        </div>
                                                        {el.username && (
                                                            <div className="text-xs text-[#71767b] truncate">
                                                                @{el.username}
                                                            </div>
                                                        )}
                                                    </div>
                                                </Link>
                                                <Link
                                                    href={`/profile/${el.id}`}
                                                    className="bg-[#eff3f4] hover:bg-[#d7dbdc] text-black font-bold text-xs px-4 py-1.5 rounded-full shrink-0 transition-colors"
                                                >
                                                    View
                                                </Link>
                                            </div>
                                        ) : null
                                    )}
                                </div>
                            ) : (
                                <p className="px-4 pb-4 text-sm text-[#71767b]">
                                    Follow people you find in{" "}
                                    <Link
                                        href="/explore?tab=USERS"
                                        className="text-[#1d9bf0] hover:underline"
                                    >
                                        Explore
                                    </Link>{" "}
                                    to unlock personalized recommendations.
                                </p>
                            )}
                        </div>
                    )}

                    {/* Quick Search Tips Card */}
                    <div className="bg-[#16181c] border border-[#2f3336] rounded-2xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-extrabold text-[#e7e9ea]">
                                Elasticsearch Tips
                            </h3>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                                Live
                            </span>
                        </div>
                        <ul className="text-xs text-[#71767b] space-y-1.5 leading-relaxed">
                            <li>
                                &bull; Type <span className="text-[#e7e9ea]">@handle</span> for instant edge-ngram user autocomplete.
                            </li>
                            <li>
                                &bull; Typos are handled automatically with{" "}
                                <span className="text-[#e7e9ea]">AUTO fuzziness</span>.
                            </li>
                            <li>
                                &bull; Filter across{" "}
                                <Link
                                    href="/explore"
                                    className="text-[#1d9bf0] hover:underline"
                                >
                                    Top, Tweets, People &amp; Comments
                                </Link>
                                .
                            </li>
                        </ul>
                    </div>
                </aside>
            </div>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-black/90 backdrop-blur-md border-t border-[#2f3336] flex justify-around items-center py-3">
                <Link
                    href="/"
                    className={`p-2 text-xl ${
                        pathname === "/" ? "text-[#1d9bf0]" : "text-[#71767b]"
                    }`}
                >
                    <FaHome />
                </Link>
                <Link
                    href="/explore"
                    className={`p-2 text-xl ${
                        pathname === "/explore" ? "text-[#1d9bf0]" : "text-[#71767b]"
                    }`}
                >
                    <FaSearch />
                </Link>
                <Link
                    href={user?.id ? `/profile/${user.id}` : "/"}
                    className={`p-2 text-xl ${
                        pathname.startsWith("/profile")
                            ? "text-[#1d9bf0]"
                            : "text-[#71767b]"
                    }`}
                >
                    <FaUser />
                </Link>
            </nav>
        </div>
    );
};

export default Twitterlayout;
