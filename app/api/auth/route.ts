import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { http } from "@/lib/api-util";

type LoginResponse = {
  token: string;
  user:{
    id:string;
    email:string;
  }
};

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password } = body;

  let data: LoginResponse;

  try {
    data = await http.post<LoginResponse>(
      "/auth/login",
      {
        email,
        password,
      },
    );
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set("access_token", data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  return NextResponse.json({ success: true });
}
