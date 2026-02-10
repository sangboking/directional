"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  id: string;
};

export default function PostDeleteButton({ id }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/post/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        setError("삭제에 실패했습니다.");
        setIsDeleting(false);
        return;
      }

      router.push("/post");
    } catch {
      setError("알 수 없는 오류가 발생했습니다.");
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded-md border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
      >
        삭제
      </button>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-sm rounded-lg bg-white p-4 shadow-lg">
            <h2 className="mb-2 text-sm font-semibold text-zinc-900">
              게시글을 삭제하시겠습니까?
            </h2>
            <p className="mb-3 text-xs text-zinc-600">
              삭제 후에는 되돌릴 수 없습니다.
            </p>
            {error && (
              <p className="mb-2 text-xs text-red-600">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isDeleting) return;
                  setIsOpen(false);
                  setError(null);
                }}
                className="rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                disabled={isDeleting}
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                disabled={isDeleting}
              >
                {isDeleting ? "삭제 중..." : "삭제"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

