import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { http } from "@/lib/api-util";
import type { PostItem } from "@/lib/post-api";

type CreatePostBody = {
  title: string;
  body: string;
  category: "NOTICE" | "QNA" | "FREE";
  tags: string[];
};

const FORBIDDEN_WORDS = ["캄보디아", "프놈펜", "불법체류", "텔레그램"];

function hasForbiddenWords(payload: CreatePostBody) {
  const baseText = `${payload.title} ${payload.body}`;
  const tagsText = payload.tags.join(" ");
  const combined = `${baseText} ${tagsText}`;

  return FORBIDDEN_WORDS.some((word) => combined.includes(word));
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreatePostBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (hasForbiddenWords(body)) {
    return NextResponse.json(
      { error: "Contains forbidden words" },
      { status: 400 },
    );
  }

  let data: PostItem;

  try {
    data = await http.post<PostItem>("/posts", body, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 },
    );
  }

  return NextResponse.json(data, { status: 201 });
}
