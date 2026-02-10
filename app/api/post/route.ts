import { NextResponse } from "next/server";
import { fetchPostList, type PostListReq } from "@/lib/post-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const limitParam = searchParams.get("limit");
  const nextCursor = searchParams.get("nextCursor") ?? undefined;
  const prevCursor = searchParams.get("prevCursor") ?? undefined;
  const search = searchParams.get("search") ?? undefined;

  const limit = limitParam ? Number(limitParam) : 10;

  const params: PostListReq = {
    limit,
  };

  if (nextCursor) {
    params.nextCursor = nextCursor;
  }

  if (prevCursor) {
    params.prevCursor = prevCursor;
  }

  if (search) {
    params.search = search;
  }

  try {
    const data = await fetchPostList(params);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal Server Error";

    return NextResponse.json(
      { items: [], nextCursor: null, prevCursor: null, error: message },
      { status: 500 },
    );
  }
}

