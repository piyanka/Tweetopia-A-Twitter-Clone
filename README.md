# Tweetopia — Social Platform & Real-Time Search Client

A modern, full-stack X/Twitter-inspired web client built with **Next.js 15 (App Router)**, **TypeScript**, **GraphQL Codegen**, **TanStack React Query**, and **Tailwind CSS** — featuring real-time full-text & `@username` autocomplete search powered by **Elasticsearch 8**.

![Next.js](https://img.shields.io/badge/Next.js-15.1-000000?style=flat-square&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-Codegen-E10098?style=flat-square&logo=graphql&logoColor=white)
![React Query](https://img.shields.io/badge/TanStack_Query-v5-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Elasticsearch](https://img.shields.io/badge/Search-Elasticsearch_8-005571?style=flat-square&logo=elasticsearch&logoColor=white)

> **Companion Repository:** [Tweetopia Backend (Node.js, Apollo GraphQL, Neon PostgreSQL, Elasticsearch, Redis)](https://github.com/piyanka/Tweetopia-A-Twitter-Clone-Backend)

---

## Product Preview

### 1. Home Feed, Media Composer & Instant Typeahead (`⌘K`)
![Tweetopia Home Feed](./public/screenshots/home.jpg)

### 2. Dedicated `/explore` Elasticsearch Search Engine
![Tweetopia Explore Search Page](./public/screenshots/explore.jpg)

---

## Key Engineering Highlights

- **Real-Time Elasticsearch UX (`/explore` & Live Sidebar Typeahead)**
  - **300ms Debounced Search (`useDebounce`):** Eliminates redundant network requests on fast keystrokes while keeping typeahead results responsive.
  - **Multi-Tab Search Filtering:** Query across **Top (`ALL`)**, **Tweets (`TWEETS`)**, **People (`USERS`)**, and **Comments (`COMMENTS`)**, synced directly with URL query parameters (`?q=...&tab=...`).
  - **XSS-Safe Match Highlighting:** Parses `<mark>` tokens returned by Elasticsearch into styled React elements without `dangerouslySetInnerHTML`.
  - **Keyboard-First Navigation:** Global `⌘K` / `Ctrl+K` shortcut focuses the instant search bar from anywhere in the app.

- **End-to-End GraphQL Type Safety**
  - Uses `@graphql-codegen` (`codegen.ts`) watching the live Apollo GraphQL schema to auto-generate typed queries, mutations, enums (`SearchTab`), and payload inputs in `gql/`.

- **Direct Cloud Media Uploads (S3 Presigned URLs)**
  - Requests short-lived presigned `PUT` URLs from GraphQL and uploads images directly from the browser to **Neon Object Storage** (`public_read` S3-compatible bucket) with zero server memory buffering.

- **Social Graph & Threaded Conversations**
  - Expandable inline tweet replies (`useCreateComment`), profile pages with follower/following counts, hover-to-unfollow state transitions, and 2-hop *"Who to follow"* recommendations.

- **Authenticated Route & Query Guards**
  - Google OAuth 2.0 (`@react-oauth/google`) paired with dynamic JWT bearer headers in `graphql-request` and auth-gated search views.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, Turbopack) |
| **Language** | TypeScript 5 |
| **Data Fetching & Cache** | TanStack React Query v5 + `graphql-request` |
| **Schema Type Generation** | GraphQL Code Generator (`@graphql-codegen/cli`) |
| **Authentication** | Google Identity Services (`@react-oauth/google`) + JWT |
| **Styling** | Tailwind CSS (Custom Obsidian Dark Design System) |

---

## Project Structure

```text
Tweetopia-A-Twitter-Clone/
├── app/
│   ├── explore/page.tsx          # Full Elasticsearch search page (Top, Tweets, People, Comments)
│   ├── profile/[id]/page.tsx     # Dynamic user profile, follow/unfollow & user posts
│   ├── layout.tsx                # Root providers (React Query, Google OAuth, Toasts)
│   └── page.tsx                  # Home feed & 280-char media tweet composer
├── components/
│   ├── FeedCard/index.tsx        # Tweet card with expandable inline threaded replies
│   ├── Layout/TwitterLayout.tsx  # Responsive 3-column shell + mobile bottom nav
│   ├── SearchBar.tsx             # Debounced right-sidebar typeahead dropdown + ⌘K shortcut
│   └── GoogleAuth.tsx            # Google OAuth sign-in handler & cache invalidation
├── graphql/
│   ├── mutation/                 # createTweet, createComment, followUser, unfollowUser
│   └── query/                    # searchContent, getAllTweets, getCurrentUser, getUserById
├── hooks/                        # useSearch, useDebounce, useCreateComment, useCreateTweet, useCurrentUser
├── clients/api.ts                # GraphQLClient with dynamic JWT Authorization header
└── gql/                          # Auto-generated GraphQL schema & TypeScript types
```

---

## Getting Started Locally

### Prerequisites
- **Node.js** `v20+`
- Running instance of the **[Tweetopia Backend](https://github.com/piyanka/Tweetopia-A-Twitter-Clone-Backend)** on `http://localhost:8000/graphql`

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/piyanka/Tweetopia-A-Twitter-Clone.git
cd Tweetopia-A-Twitter-Clone
npm install
```

### 2. Start the Development Server
Make sure the backend server is running on port `8000` (so GraphQL Codegen can introspect the schema), then run:

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser:
- Sign in with Google in the right sidebar
- Post tweets with text/images and add replies
- Press **`⌘K`** (or visit **[http://localhost:3000/explore](http://localhost:3000/explore)**) to test `@username` autocomplete, typo-tolerant fuzzy search, and highlighted results

### 3. Production Build Check
```bash
npm run build
```

---

## Author

**Priyanka Kumari** — [GitHub (@piyanka)](https://github.com/piyanka)
