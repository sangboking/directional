import { cookies } from "next/headers";
import { http } from "@/lib/api-util";


export type PostListReq = {
  limit: number;
  prevCursor?: string;
  nextCursor?: string;
  search?: string;
};

export type PostItem = {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: "NOTICE" | "QNA" | "FREE";
  tags: string[];
  createdAt: string;
};

export type PostListRes = {
  items: PostItem[];
  nextCursor: string | null;
  prevCursor: string | null;
};

function buildQueryFromParams(params: PostListReq): string {
  const searchParams = new URLSearchParams();

  const limit = params.limit;

  if (limit < 1 || limit > 100) {
    throw new Error("INVALID_LIMIT");
  }

  searchParams.set("limit", String(limit));

  if (params.prevCursor && params.nextCursor) {
    throw new Error("CURSOR_CONFLICT");
  }

  if (params.prevCursor) {
    searchParams.set("prevCursor", params.prevCursor);
  }

  if (params.nextCursor) {
    searchParams.set("nextCursor", params.nextCursor);
  }

  if (params.search) {
    searchParams.set("search", params.search);
  }

  const query = searchParams.toString();

  return query ? `?${query}` : "";
}

export const fetchPostList = async (
  params: PostListReq,
): Promise<PostListRes> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return {
      items: [],
      nextCursor: null,
      prevCursor: null,
    };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  try {
    const query = buildQueryFromParams(params);

    const data = await http.get<PostListRes>(`/posts${query}`, {
      headers,
    });

    return data;
  } catch {
    return {
      items: [],
      nextCursor: null,
      prevCursor: null,
    };
  }
};

export const fetchPostDetail = async (id: string): Promise<PostItem | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return null;
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  try {
    const data = await http.get<PostItem>(`/posts/${id}`, {
      headers,
    });

    return data;
  } catch {
    return null;
  }
};
