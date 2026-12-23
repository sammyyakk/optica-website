import { getAllPosts, getFeaturedPosts, getAllTags } from "@/lib/blog/posts";
import BlogListClient from "@/components/blog/BlogListClient";

export default function BlogPage() {
  return (
    <BlogListClient
      allPosts={getAllPosts()}
      featuredPosts={getFeaturedPosts()}
      allTags={getAllTags()}
    />
  );
}
