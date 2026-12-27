import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock3 } from "lucide-react";
import { DEMO_BLOG_POSTS } from "@/demo/content";
import { commerceRepository } from "@/demo/commerceRepository";

export const Route = createFileRoute("/blog/$slug")({ component: BlogArticlePage });

function BlogArticlePage() {
  const { slug } = Route.useParams();
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const posts = siteContent?.blog_posts?.length ? siteContent.blog_posts : DEMO_BLOG_POSTS;
  const post = posts.find((item) => item.slug === slug);
  const postDate = post?.date ?? post?.published_at ?? "";
  const postBody = Array.isArray(post?.body) ? post.body : post?.body ? [post.body] : [];
  if (!post)
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-bold">Article not found</h1>
        <Link to="/blog" className="mt-4 inline-block text-sm font-bold text-[#008BC3]">
          Back to Beauty Notes
        </Link>
      </main>
    );
  return (
    <main className="min-h-full bg-white pb-16 md:pb-10">
      <article className="mx-auto max-w-[820px] px-4 py-6 md:px-6 md:py-10">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BC3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All articles
        </Link>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[.18em] text-[#008BC3]">
          {post.category} · Demo article
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold leading-tight text-[#1D1D1D] md:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#666]">{post.excerpt}</p>
        <div className="mt-4 flex items-center gap-3 text-[11px] text-[#777]">
          <span>By {post.author}</span>
          <span>·</span>
          <time dateTime={postDate}>
            {postDate && new Date(`${postDate}T12:00:00`).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock3 className="h-3 w-3" />
            {post.readMinutes ?? post.read_minutes ?? 0} min read
          </span>
        </div>
        <img
          src={post.image}
          alt={`Illustration for ${post.title}`}
          className="mt-6 aspect-[1.8] w-full object-cover"
        />
        <div className="mx-auto mt-7 max-w-[680px] space-y-5">
          {postBody.map((paragraph, index) => (
            <p key={index} className="text-sm leading-7 text-[#444] md:text-base">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="mx-auto mt-8 max-w-[680px] border-t border-[#E5E5E5] pt-5">
          <p className="text-[10px] text-[#888]">
            Original Beauty Boutique demo article. General information only.
          </p>
        </div>
      </article>
    </main>
  );
}
