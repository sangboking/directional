"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";

import type { PostItem, PostListRes } from "@/lib/post-api";
import PostTable from "@/components/post/PostTable";

const PAGE_LIMIT = 10;

async function fetchPostsPage(
  pageParam: string | null,
  search: string,
): Promise<PostListRes> {
  const searchParams = new URLSearchParams();

  searchParams.set("limit", String(PAGE_LIMIT));

  if (pageParam) {
    searchParams.set("nextCursor", pageParam);
  }

  if (search) {
    searchParams.set("search", search);
  }

  const response = await fetch(`/api/post?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch posts");
  }

  const data = (await response.json()) as PostListRes;

  return data;
}

export default function PostListClient() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
    error,
  } = useInfiniteQuery({
    queryKey: ["posts", PAGE_LIMIT, search],
    queryFn: ({ pageParam }) => fetchPostsPage(pageParam ?? null, search),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const posts: PostItem[] =
    data?.pages.flatMap((page) => page.items) ?? [];

  if (status === "pending") {
    return (
      <div className="flex h-1/2 max-h-[50vh] items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm text-zinc-500">
        게시글을 불러오는 중입니다.
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex h-1/2 max-h-[50vh] items-center justify-center rounded-xl border border-red-200 bg-red-50 text-sm text-red-600">
        {(error as Error).message || "게시글을 불러오지 못했습니다."}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput.trim());
        }}
      >
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="제목이나 본문 내용을 입력해서 검색하세요."
          className="w-64 rounded-md border border-zinc-300 px-3 py-1.5 text-xs text-zinc-800 outline-none focus:border-zinc-500"
        />
        <button
          type="submit"
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
        >
          검색
        </button>
        {search && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSearchInput("");
            }}
            className="rounded-md border border-zinc-200 px-2 py-1.5 text-[11px] text-zinc-500 hover:bg-zinc-50"
          >
            초기화
          </button>
        )}
      </form>
      <PostTable
        posts={posts}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        onReachEnd={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
      />
      {isFetchingNextPage && (
        <div className="px-1 text-[11px] text-zinc-500">
          다음 게시글을 불러오는 중입니다.
        </div>
      )}
    </div>
  );
}
