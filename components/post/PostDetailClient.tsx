"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PostItem } from "@/lib/post-api";
import PostDeleteButton from "@/components/post/PostDeleteButton";

type Props = {
  post: PostItem;
  id: string;
};

type Category = PostItem["category"];

export default function PostDetailClient({ post, id }: Props) {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [category, setCategory] = useState<Category>(post.category);
  const [tagsInput, setTagsInput] = useState(post.tags.join(", "));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formattedDate = new Date(post.createdAt).toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!trimmedTitle || !trimmedBody) {
      setError("제목과 내용을 입력해주세요.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/post/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
          body: trimmedBody,
          category,
          tags,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error || "수정에 실패했습니다.");
        setIsSaving(false);
        return;
      }

      setIsSaving(false);
      setIsEditing(false);
      router.refresh();
    } catch {
      setError("알 수 없는 오류가 발생했습니다.");
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setTitle(post.title);
    setBody(post.body);
    setCategory(post.category);
    setTagsInput(post.tags.join(", "));
    setError(null);
    setIsEditing(false);
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col px-6 py-4">
      <div className="mb-4 flex items-center justify-between">
        {isEditing ? (
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full max-w-xl rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500"
          />
        ) : (
          <h1 className="text-xl font-semibold text-zinc-900">{post.title}</h1>
        )}
        <div className="flex items-center gap-2">
          {isEditing ? (
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-500"
            >
              <option value="NOTICE">NOTICE</option>
              <option value="QNA">QNA</option>
              <option value="FREE">FREE</option>
            </select>
          ) : (
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
              {post.category}
            </span>
          )}
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                disabled={isSaving}
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isSaving}
              >
                {isSaving ? "저장 중..." : "저장"}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              수정
            </button>
          )}
          <PostDeleteButton id={id} />
        </div>
      </div>
      <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <span>작성자: {post.userId}</span>
          <span>작성일: {formattedDate}</span>
        </div>
        {isEditing ? (
          <input
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
            placeholder="태그를 콤마(,)로 구분해서 입력하세요."
            className="w-60 rounded-md border border-zinc-300 px-2 py-1 text-[11px] text-zinc-700 outline-none focus:border-zinc-500"
          />
        ) : (
          post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] text-blue-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )
        )}
      </div>
      {error && (
        <p className="mb-2 text-xs text-red-600">
          {error}
        </p>
      )}
      {isEditing ? (
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="flex-1 resize-none rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-zinc-800 outline-none focus:border-zinc-500"
        />
      ) : (
        <div className="flex-1 overflow-auto rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-zinc-800">
          {post.body}
        </div>
      )}
    </div>
  );
}

