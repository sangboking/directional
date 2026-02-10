"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = "NOTICE" | "QNA" | "FREE";

const FORBIDDEN_WORDS = ["캄보디아", "프놈펜", "불법체류", "텔레그램"];

function findForbiddenWords(text: string) {
  return FORBIDDEN_WORDS.filter((word) => text.includes(word));
}

export default function PostCreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category>("NOTICE");
  const [tagsInput, setTagsInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !body.trim()) {
      setError("제목과 내용을 입력해 주세요.");
      return;
    }

    const combinedText = `${title} ${body} ${tagsInput}`;
    const forbidden = findForbiddenWords(combinedText);

    if (forbidden.length > 0) {
      setError(
        `금지어가 포함되어 있습니다: ${forbidden.join(", ")}`,
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const payload = {
      title: title.trim(),
      body: body.trim(),
      category,
      tags,
    };

    try {
      const response = await fetch("/api/post/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        setError("게시글 생성에 실패했습니다.");
        setIsSubmitting(false);
        return;
      }

      router.push("/post");
    } catch {
      setError("알 수 없는 오류가 발생했습니다.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col px-6 py-4">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">게시글 생성</h1>
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm"
      >
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-800">
            제목
          </label>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-blue-500 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-1"
            placeholder="게시글 제목을 입력하세요."
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-800">
            내용
          </label>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className="h-48 w-full resize-none rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-blue-500 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-1"
            placeholder="게시글 내용을 입력하세요."
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-zinc-800">
              카테고리
            </label>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:border-blue-500 focus:ring-1"
            >
              <option value="NOTICE">공지사항</option>
              <option value="QNA">Q&A</option>
              <option value="FREE">자유게시판</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-zinc-800">
              태그
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-blue-500 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-1"
              placeholder="태그를 콤마(,)로 구분해서 입력하세요."
            />
          </div>
        </div>
        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/post")}
            className="rounded-md border border-zinc-300 px-3.5 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            목록으로
          </button>
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isSubmitting}
          >
            {isSubmitting ? "생성 중..." : "게시글 생성"}
          </button>
        </div>
      </form>
    </div>
  );
}
