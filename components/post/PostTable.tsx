"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PostItem } from "@/lib/post-api";

type ColumnKey = keyof PostItem;

type SortKey = "title" | "createdAt";

type SortState = {
  key: SortKey;
  order: "asc" | "desc";
} | null;

type ColumnConfig = {
  key: ColumnKey;
  label: string;
  width: number;
  minWidth: number;
  maxWidth: number;
};

const initialColumns: ColumnConfig[] = [
  { key: "id", label: "ID", width: 80, minWidth: 60, maxWidth: 140 },
  { key: "userId", label: "작성자", width: 120, minWidth: 80, maxWidth: 200 },
  { key: "title", label: "제목", width: 260, minWidth: 160, maxWidth: 480 },
  { key: "body", label: "본문", width: 320, minWidth: 200, maxWidth: 640 },
  { key: "category", label: "카테고리", width: 140, minWidth: 100, maxWidth: 220 },
  { key: "tags", label: "태그", width: 200, minWidth: 140, maxWidth: 320 },
  { key: "createdAt", label: "작성일", width: 160, minWidth: 120, maxWidth: 220 },
];



function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

type PostTableProps = {
  posts: PostItem[];
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onReachEnd?: () => void;
};

export default function PostTable({
  posts,
  hasNextPage,
  isFetchingNextPage,
  onReachEnd,
}: PostTableProps) {
  const router = useRouter();
  const [columns, setColumns] = useState<ColumnConfig[]>(initialColumns);
  const [visibleColumns, setVisibleColumns] = useState<ColumnKey[]>(
    () => initialColumns.map((column) => column.key),
  );
  const [sortState, setSortState] = useState<SortState>(null);
  const [selectedCategory, setSelectedCategory] = useState<
    PostItem["category"] | "ALL"
  >("ALL");

  const activeColumns = columns.filter((column) =>
    visibleColumns.includes(column.key),
  );

  const categoryOrder: (PostItem["category"] | "ALL")[] = [
    "ALL",
    "NOTICE",
    "QNA",
    "FREE",
  ];

  const filteredPosts = selectedCategory === "ALL"
    ? posts
    : posts.filter((post) => post.category === selectedCategory);

  const sortedPosts = (() => {
    if (!sortState) {
      return filteredPosts;
    }

    const sorted = [...filteredPosts];

    if (sortState.key === "title") {
      sorted.sort((first, second) => {
        const firstTitle = first.title.toLocaleLowerCase();
        const secondTitle = second.title.toLocaleLowerCase();

        if (firstTitle < secondTitle) {
          return sortState.order === "asc" ? -1 : 1;
        }

        if (firstTitle > secondTitle) {
          return sortState.order === "asc" ? 1 : -1;
        }

        return 0;
      });
    } else if (sortState.key === "createdAt") {
      sorted.sort((first, second) => {
        const firstTime = new Date(first.createdAt).getTime();
        const secondTime = new Date(second.createdAt).getTime();

        if (firstTime < secondTime) {
          return sortState.order === "asc" ? -1 : 1;
        }

        if (firstTime > secondTime) {
          return sortState.order === "asc" ? 1 : -1;
        }

        return 0;
      });
    }

    return sorted;
  })();

  const handleResizeMouseDown = (
    event: React.MouseEvent<HTMLDivElement>,
    columnKey: ColumnKey,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const startX = event.clientX;
    const targetColumn = columns.find((column) => column.key === columnKey);

    if (!targetColumn) {
      return;
    }

    const startWidth = targetColumn.width;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;

      setColumns((previousColumns) =>
        previousColumns.map((column) =>
          column.key === columnKey
            ? {
                ...column,
                width: clamp(
                  startWidth + deltaX,
                  column.minWidth,
                  column.maxWidth,
                ),
              }
            : column,
        ),
      );
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const handleToggleColumn = (columnKey: ColumnKey) => {
    setVisibleColumns((previous) => {
      const isVisible = previous.includes(columnKey);

      if (isVisible) {
        if (previous.length === 1) {
          return previous;
        }

        return previous.filter((key) => key !== columnKey);
      }

      return [...previous, columnKey];
    });
  };

  const handleSort = (key: SortKey) => {
    setSortState((previous) => {
      if (!previous || previous.key !== key) {
        return { key, order: "asc" };
      }

      return {
        key,
        order: previous.order === "asc" ? "desc" : "asc",
      };
    });
  };

  const handleRowClick = (id: string) => {
    router.push(`/post/${id}`);
  };

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (!hasNextPage || !onReachEnd || isFetchingNextPage) {
      return;
    }

    const target = event.currentTarget;

    if (target.scrollHeight <= target.clientHeight) {
      return;
    }

    const distanceToBottom =
      target.scrollHeight - (target.scrollTop + target.clientHeight);

    if (distanceToBottom <= 8) {
      onReachEnd();
    }
  };

  return (
    <div
      className="min-h-[360px] max-h-[60vh] overflow-auto rounded-xl border border-zinc-200 bg-white"
      onScroll={handleScroll}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50 px-2 py-1.5 text-[11px] text-zinc-600">
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-zinc-500">카테고리</span>
          <select
            value={selectedCategory}
            onChange={(event) =>
              setSelectedCategory(event.target.value as PostItem["category"] | "ALL")
            }
            className="rounded border border-zinc-300 bg-white px-2 py-1 text-[11px] text-zinc-700 outline-none focus:border-zinc-500"
          >
            {categoryOrder.map((category) => (
              <option key={category} value={category}>
                {category === "ALL" ? "전체" : category}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {columns.map((column) => (
            <label
              key={column.key}
              className="inline-flex cursor-pointer items-center gap-1"
            >
              <input
                type="checkbox"
                className="h-3 w-3 rounded border-zinc-300 text-blue-600"
                checked={visibleColumns.includes(column.key)}
                onChange={() => handleToggleColumn(column.key)}
              />
              <span>{column.label}</span>
            </label>
          ))}
        </div>
      </div>
      <table className="min-w-full border-collapse text-sm">
        <colgroup>
          {activeColumns.map((column) => (
            <col
              key={column.key}
              style={{ width: `${column.width}px` }}
            />
          ))}
        </colgroup>
        <thead className="bg-zinc-50 text-[11px] font-medium uppercase text-zinc-500">
          <tr>
            {activeColumns.map((column) => {
              const isSortable =
                column.key === "title" || column.key === "createdAt";

              const sortIndicator =
                sortState && sortState.key === column.key
                  ? sortState.order === "asc"
                    ? "▲"
                    : "▼"
                  : "↕";

              return (
                <th
                  key={column.key}
                  className="relative border-b border-zinc-200 px-1 py-0.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span>{column.label}</span>
                    {isSortable && (
                      <button
                        type="button"
                        onClick={() => handleSort(column.key as SortKey)}
                        className="text-[10px] text-zinc-400 hover:text-zinc-600"
                      >
                        {sortIndicator}
                      </button>
                    )}
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-[2px] cursor-col-resize select-none bg-zinc-300"
                    onMouseDown={(event) =>
                      handleResizeMouseDown(event, column.key)
                    }
                  />
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 text-sm text-zinc-800">
          {sortedPosts.length === 0 ? (
            <tr>
              <td
                className="px-1 py-1.5 text-center text-zinc-500"
                colSpan={activeColumns.length}
              >
                표시할 게시글이 없습니다.
              </td>
            </tr>
          ) : (
            sortedPosts.map((post) => (
              <tr
                key={post.id}
                className="cursor-pointer hover:bg-zinc-50"
                onClick={() => handleRowClick(post.id)}
              >
                {activeColumns.map((column) => {
                  let value: React.ReactNode;

                  if (column.key === "id") {
                    value = post.id;
                  } else if (column.key === "userId") {
                    value = post.userId;
                  } else if (column.key === "title") {
                    value = post.title;
                  } else if (column.key === "body") {
                    value = post.body;
                  } else if (column.key === "category") {
                    value = post.category;
                  } else if (column.key === "tags") {
                    value = post.tags.join(", ");
                  } else if (column.key === "createdAt") {
                    value = post.createdAt;
                  } else {
                    value = null;
                  }

                  const isLastColumn =
                    activeColumns[activeColumns.length - 1]?.key === column.key;

                  return (
                    <td
                      key={column.key}
                      className={
                        isLastColumn
                          ? "px-1 py-0.5"
                          : "border-r border-zinc-100 px-1 py-0.5"
                      }
                    >
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
