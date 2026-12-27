import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock3 } from "lucide-react";
import { DEMO_BLOG_POSTS } from "@/demo/content";
import { commerceRepository } from "@/demo/commerceRepository";

export const Route = createFileRoute("/blog")({
  head: () => ({ meta: [{ title: "Beauty Notes — Beauty Boutique" }] }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const posts = siteContent?.blog_posts?.length ? siteContent.blog_posts : DEMO_BLOG_POSTS;
  return (
    <main className="min-h-full bg-white pb-16 md:pb-10">
      <div className="bg-[#F6F7F7]">
        <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-6 md:py-12">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#008BC3]">
            Beauty Boutique journal · demo content
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#1D1D1D] md:text-4xl">
            Beauty Notes
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#555]">
            Simple routines, ingredient explainers and practical ideas for everyday care.
          </p>
        </div>
      </div>
      <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-7 sm:grid-cols-2 lg:grid-cols-3 md:px-6">
        {posts.map((post) => (
          <article key={post.id} className="overflow-hidden border border-[#E5E5E5] bg-white">
            <Link
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="block aspect-[1.55] overflow-hidden bg-[#F6F7F7]"
            >
              <img
                src={post.image}
                alt={`Illustration for ${post.title}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </Link>
            <div className="p-4">
              <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wide text-[#008BC3]">
                <span>{post.category}</span>
                <span className="flex items-center gap-1 text-[#777]">
                  <Clock3 className="h-3 w-3" />
                  {post.readMinutes ?? post.read_minutes ?? 0} min read
                </span>
              </div>
              <h2 className="mt-2 text-base font-bold leading-snug text-[#1D1D1D]">
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="hover:text-[#008BC3]"
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#666]">{post.excerpt}</p>
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#008BC3]"
              >
                Read article <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p className="mx-auto max-w-[1180px] px-4 text-[10px] text-[#888] md:px-6">
        All articles are original sample content written for this demo.
      </p>
    </main>
  );
}
