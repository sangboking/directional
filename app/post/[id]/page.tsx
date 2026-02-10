import { notFound } from "next/navigation";
import { fetchPostDetail } from "@/lib/post-api";
import PostDetailClient from "@/components/post/PostDetailClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PostDetailPage({ params }: PageProps) {
  const { id } = await params;
  const post = await fetchPostDetail(id);

  if (!post) {
    notFound();
  }

  return <PostDetailClient post={post} id={id} />;
}
