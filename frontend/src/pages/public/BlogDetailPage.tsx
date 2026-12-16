import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { BLOG_POSTS, getBlogPostById } from "../../data/blogPosts";
import { getPublicNewsDetail } from "../../api/systemInfo";
import { resolveSystemAssetUrl } from "../../hooks/usePublicSystemInfo";
import { AnimatedBar, AnimatedTextNumber } from "../../components/common/ScrollMotion";

const BlogDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const post = getBlogPostById(id);

  const { data: dynamicArticle, isLoading: dynamicLoading } = useQuery({
    queryKey: ["public", "news", "detail", id],
    queryFn: () => getPublicNewsDetail(id!),
    enabled: !post && Boolean(id),
    retry: 1,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  useEffect(() => {
    if (post || !dynamicArticle) return;

    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;
    document.title = dynamicArticle.seoTitle || dynamicArticle.title;
    if (description) {
      description.content = dynamicArticle.metaDescription || dynamicArticle.summary || "";
    }

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== undefined) {
        description.content = previousDescription;
      }
    };
  }, [dynamicArticle, post]);

  if (!post && dynamicLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3 bg-slate-50">
        <span className="loading loading-spinner loading-lg text-sky-500" />
        <p className="text-sm text-slate-600">Đang tải nội dung bài viết...</p>
      </div>
    );
  }

  if (!post && dynamicArticle) {
    const lines = dynamicArticle.content.split(/\r?\n/);
    const relatedPosts = BLOG_POSTS.slice(0, 3);

    return (
      <div className="min-h-screen bg-slate-50/70 text-slate-900 pb-16">
        <section className="bg-gradient-to-br from-sky-600 via-blue-600 to-teal-600 text-white py-12 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay lại danh sách bài viết
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-sky-100">
              <span className="rounded-full bg-white/20 px-3 py-1 font-bold text-white">
                {dynamicArticle.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {dynamicArticle.publishedAt
                  ? format(new Date(dynamicArticle.publishedAt), "dd/MM/yyyy", { locale: vi })
                  : format(new Date(dynamicArticle.createdAt), "dd/MM/yyyy", { locale: vi })}
              </span>
              {dynamicArticle.readTime && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {dynamicArticle.readTime}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {dynamicArticle.viewsCount} lượt xem
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-4 text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight"
            >
              {dynamicArticle.title}
            </motion.h1>

            {dynamicArticle.summary && (
              <p className="mt-4 text-base sm:text-lg text-sky-100 leading-relaxed">
                {dynamicArticle.summary}
              </p>
            )}

            <div className="mt-8 flex items-center gap-3 border-t border-white/20 pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-sm font-bold text-white ring-2 ring-white/40">
                {(dynamicArticle.authorName || "A").charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  {dynamicArticle.authorName || "Quản trị viên"}
                </div>
                <div className="text-xs text-sky-100">Tin tức chính thức từ hệ thống</div>
              </div>
            </div>
          </div>
        </section>

        <article className="mx-auto max-w-4xl px-4 sm:px-6 -mt-6 space-y-8">
          {dynamicArticle.thumbnailUrl && (
            <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-lg">
              <img
                src={resolveSystemAssetUrl(dynamicArticle.thumbnailUrl)}
                alt={dynamicArticle.thumbnailAlt || dynamicArticle.title}
                className="max-h-[460px] w-full object-cover"
              />
            </div>
          )}

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm space-y-4">
            {lines.map((rawLine, idx) => {
              const line = rawLine.trim();
              if (!line) return <div key={idx} className="h-2" />;
              if (line.startsWith("## ") || line.startsWith("### ")) {
                return (
                  <h2
                    key={idx}
                    className="pt-4 text-xl sm:text-2xl font-extrabold text-slate-900"
                  >
                    {line.replace(/^#{2,3}\s+/, "")}
                  </h2>
                );
              }
              if (line.startsWith("- ") || line.startsWith("* ")) {
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-base text-slate-700 pl-2"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{line.slice(2)}</span>
                  </div>
                );
              }
              return (
                <p key={idx} className="text-base leading-7 text-slate-700">
                  {line}
                </p>
              );
            })}

            {dynamicArticle.tags && (
              <div className="pt-6 border-t border-slate-100 flex flex-wrap gap-2">
                {dynamicArticle.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-semibold text-sky-700"
                    >
                      #{tag}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </article>

        <section className="mx-auto max-w-6xl px-4 sm:px-6 mt-14">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Bài viết khác trên hệ thống
            </h2>
            <Link to="/blog" className="text-sm font-semibold text-sky-600 hover:text-sky-700">
              Xem tất cả →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((related) => (
              <Link
                key={related.id}
                to={`/blog/${related.id}`}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${related.badgeClass}`}>
                      {related.category}
                    </span>
                    <span className="text-slate-500">{related.readTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-sky-600 transition-colors">
                    {related.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {related.excerpt}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-sky-600">
                  <span>{related.keyMetric.value}</span>
                  <span className="inline-flex items-center gap-1">
                    Đọc ngay <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[75vh] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-sm">
          <BookOpen className="mx-auto h-12 w-12 text-sky-500 mb-4" />
          <h1 className="text-2xl font-extrabold text-slate-900">
            Không tìm thấy bài viết bạn yêu cầu
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Bài viết có thể đã được di chuyển hoặc đường dẫn chưa chính xác. Bạn có thể quay lại trang Blog để khám phá các bài viết mới nhất.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại Blog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const relatedPosts = BLOG_POSTS.filter((item) => item.id !== post.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 pb-16">
      {/* Top Article Header Banner */}
      <section className={`bg-gradient-to-br ${post.heroGradient} text-white py-12 sm:py-16`}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách bài viết
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-sky-100">
            <span className="rounded-full bg-white/20 px-3 py-1 font-bold text-white">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {post.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {post.views}
            </span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-4 text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight"
          >
            {post.title}
          </motion.h1>

          <p className="mt-4 text-base sm:text-lg text-sky-100 leading-relaxed">
            {post.excerpt}
          </p>

          {/* Author Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold ring-2 ring-white/40 ${post.author.avatarClass}`}
              >
                {post.author.initials}
              </div>
              <div>
                <div className="text-sm font-bold text-white">{post.author.name}</div>
                <div className="text-xs text-sky-100">{post.author.role}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
              <div className="text-[11px] text-sky-100">{post.keyMetric.label}</div>
              <div className="text-lg font-extrabold text-white">
                <AnimatedTextNumber text={post.keyMetric.value} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Body */}
      <article className="mx-auto max-w-4xl px-4 sm:px-6 -mt-6">
        {/* Highlight Metrics Panel */}
        <div className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-8 shadow-lg shadow-slate-900/5 mb-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 mb-5">
            <Sparkles className="h-4 w-4" />
            Chỉ số &amp; Tỷ trọng trọng tâm trong bài viết
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {post.highlights.map((item, idx) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 space-y-2.5"
              >
                <div className="text-2xl font-extrabold text-slate-900">
                  <AnimatedTextNumber text={item.value} />
                </div>
                {typeof item.percent === "number" && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <AnimatedBar
                      percent={item.percent}
                      delay={idx * 0.1}
                      className={`h-full rounded-full ${item.color || "bg-sky-500"}`}
                    />
                  </div>
                )}
                <p className="text-xs leading-relaxed text-slate-600">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Rich Content Sections */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm space-y-10">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {section.heading}
              </h2>

              <div className="space-y-3.5 text-base leading-7 text-slate-700">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-5">
                  {section.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700"
                    >
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.tip && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 flex items-start gap-3">
                  <Lightbulb className="h-5 w-5 shrink-0 text-amber-500 mt-0.5" />
                  <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
                    {section.tip}
                  </p>
                </div>
              )}
            </section>
          ))}

          {/* Conclusion */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
            <h3 className="text-base font-bold text-emerald-900 mb-2">
              Tổng kết &amp; Hành động gợi ý
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-emerald-950">
              {post.conclusion}
            </p>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 mt-14">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Bài viết liên quan dành cho bạn
          </h2>
          <Link
            to="/blog"
            className="text-sm font-semibold text-sky-600 hover:text-sky-700"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedPosts.map((related) => (
            <Link
              key={related.id}
              to={`/blog/${related.id}`}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${related.badgeClass}`}>
                    {related.category}
                  </span>
                  <span className="text-slate-500">{related.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 line-clamp-2 group-hover:text-sky-600 transition-colors">
                  {related.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {related.excerpt}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-sky-600">
                <span>{related.keyMetric.value}</span>
                <span className="inline-flex items-center gap-1">
                  Đọc ngay <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default BlogDetailPage;
