import { redirect } from "next/navigation";

export default async function BlogCategoryRedirect({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  redirect(`/blog?category=${encodeURIComponent(category)}`);
}
