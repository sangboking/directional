import Link from "next/link";

import PostListClient from "@/components/post/PostListClient";

export default function PostPage() {
  return (
    <div className="flex h-[calc(100vh-56px)] flex-col px-6 py-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">게시글 목록</h1>

        <Link
          href="/post/create"
          className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          게시글 생성
        </Link>
      </div>

      <PostListClient />
    </div>
  );
}
