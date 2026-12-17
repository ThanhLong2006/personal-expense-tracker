import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { enUS, vi } from "date-fns/locale";
import {
  FaNewspaper,
  FaPlus,
  FaEdit,
  FaTrash,
  FaEye,
  FaUpload,
  FaStar,
  FaExternalLinkAlt,
  FaSearch,
  FaCheckCircle,
  FaFileAlt,
  FaTimes,
} from "react-icons/fa";
import {
  createAdminNews,
  deleteAdminNews,
  getAdminNewsList,
  toggleAdminNewsStatus,
  updateAdminNews,
  uploadSystemImage,
  type ArticleStatus,
  type NewsArticle,
  type NewsArticlePayload,
} from "../../../api/systemInfo";
import { resolveSystemAssetUrl } from "../../../hooks/usePublicSystemInfo";
import {
  analyzeNewsSeo,
  slugifyNewsTitle,
  type SeoCheck,
} from "../../../utils/newsSeo";

const NEWS_CATEGORIES = [
  "Tin tức hệ thống",
  "Cập nhật Meme",
  "Mẹo tiết kiệm",
  "Quản lý ngân sách",
  "Bảo mật & Đa ví",
  "Thông báo",
];

const SEO_CHECK_TRANSLATION_KEYS: Record<string, string> = {
  "focus-keyword": "focusKeywordCheck",
  "keyword-in-title": "keywordInTitleCheck",
  "keyword-in-intro": "keywordInIntroCheck",
  "keyword-in-content": "keywordInContentCheck",
  "keyword-in-meta": "keywordInMetaCheck",
  "keyword-in-slug": "keywordInSlugCheck",
  "keyword-in-headings": "keywordInHeadingsCheck",
  "keyword-density": "keywordDensityCheck",
  "keyword-in-image-alt": "keywordInImageAltCheck",
  "seo-title-length": "seoTitleLengthCheck",
  "meta-description-length": "metaDescriptionLengthCheck",
  "slug-length": "slugLengthCheck",
  "content-length": "contentLengthCheck",
  "short-paragraphs": "shortParagraphsCheck",
  "has-media": "hasMediaCheck",
  "internal-link": "internalLinkCheck",
};

const EMPTY_FORM: NewsArticlePayload = {
  title: "",
  summary: "",
  content: "",
  category: "Tin tức hệ thống",
  thumbnailUrl: "",
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  slug: "",
  thumbnailAlt: "",
  authorName: "",
  readTime: "",
  tags: "",
  featured: false,
  status: "PUBLISHED",
};

const NewsTab = () => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language.startsWith("en") ? enUS : vi;
  const queryClient = useQueryClient();
  const [form, setForm] = useState<NewsArticlePayload>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [statusFilter, setStatusFilter] = useState<"ALL" | ArticleStatus>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const seoReport = useMemo(
    () =>
      analyzeNewsSeo({
        title: form.title,
        seoTitle: form.seoTitle || "",
        metaDescription: form.metaDescription || "",
        focusKeyword: form.focusKeyword || "",
        slug: form.slug || "",
        content: form.content,
        thumbnailUrl: form.thumbnailUrl || "",
        thumbnailAlt: form.thumbnailAlt || "",
      }),
    [
      form.content,
      form.focusKeyword,
      form.metaDescription,
      form.seoTitle,
      form.slug,
      form.thumbnailAlt,
      form.thumbnailUrl,
      form.title,
    ]
  );

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "system-info", "news", statusFilter, search, page],
    queryFn: () =>
      getAdminNewsList({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        keyword: search || undefined,
        page,
        size: 10,
      }),
  });

  const invalidateNews = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "news"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "system-info", "status"] });
    queryClient.invalidateQueries({ queryKey: ["public", "news"] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload: NewsArticlePayload) =>
      editingId ? updateAdminNews(editingId, payload) : createAdminNews(payload),
    onSuccess: (res) => {
      toast.success(res?.message || t("admin.articleSaved"));
      setForm(EMPTY_FORM);
      setEditingId(null);
      invalidateNews();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("admin.articleSaveFailed");
      toast.error(msg);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: toggleAdminNewsStatus,
    onSuccess: (res) => {
      toast.success(res?.message || t("admin.articleStatusChanged"));
      invalidateNews();
    },
    onError: () => toast.error(t("admin.articleStatusFailed")),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminNews,
    onSuccess: () => {
      toast.success(t("admin.articleDeleted"));
      if (editingId) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      invalidateNews();
    },
    onError: () => toast.error(t("admin.articleDeleteFailed")),
  });

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!acceptedImageTypes.includes(file.type)) {
      toast.error(t("admin.imageFormatError"));
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t("admin.coverImageSizeError"));
      e.target.value = "";
      return;
    }
    setUploadingImage(true);
    try {
      const url = await uploadSystemImage(file);
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
      toast.success(t("admin.coverImageUploaded"));
    } catch (error: unknown) {
      const responseMessage =
        typeof error === "object" && error !== null && "response" in error
          ? (error as { response?: { data?: { message?: unknown } } }).response?.data
              ?.message
          : undefined;
      const message =
        typeof responseMessage === "string"
          ? responseMessage
          : error instanceof Error
            ? error.message
            : t("admin.coverImageUploadFailed");
      toast.error(message);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleEdit = (article: NewsArticle) => {
    setEditingId(article.id);
    setForm({
      title: article.title,
      summary: article.summary || "",
      content: article.content,
      category: article.category,
      thumbnailUrl: article.thumbnailUrl || "",
      seoTitle: article.seoTitle || "",
      metaDescription: article.metaDescription || "",
      focusKeyword: article.focusKeyword || "",
      slug: article.slug || "",
      thumbnailAlt: article.thumbnailAlt || "",
      authorName: article.authorName || "",
      readTime: article.readTime || "",
      tags: article.tags || "",
      featured: Boolean(article.featured),
      status: article.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const articles: NewsArticle[] = data?.data?.content || [];
  const totalPages: number = data?.data?.totalPages || 1;

  return (
    <div className="space-y-6">
      {/* Form đăng / sửa bài tin tức */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.title.trim() || !form.content.trim()) {
            toast.error(t("admin.articleTitleContentRequired"));
            return;
          }
          saveMutation.mutate({
            ...form,
            slug: form.slug?.trim() || slugifyNewsTitle(form.title),
            seoTitle: form.seoTitle?.trim() || form.title.trim(),
          });
        }}
        className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700 shadow-sm space-y-5"
      >
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center">
              <FaNewspaper />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                {editingId ? t("admin.editNewsArticle") : t("admin.publishNewsArticle")}
              </h3>
              <p className="text-xs text-slate-500">
                {t("admin.publishedArticlesVisible")}{" "}
                <Link to="/blog" className="text-sky-600 underline font-semibold">
                  /blog
                </Link>{" "}
                {t("admin.andWebsiteHome")}
              </p>
            </div>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <FaTimes /> {t("admin.cancelEdit")}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.articleTitle")} *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder={t("admin.articleTitlePlaceholder")}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.newsCategory")} *
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              {NEWS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`admin.newsCategory${NEWS_CATEGORIES.indexOf(cat) + 1}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.publicationStatus")}
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ArticleStatus })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            >
              <option value="PUBLISHED">{t("admin.publishNow")}</option>
              <option value="DRAFT">{t("admin.saveDraft")}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.author")}
            </label>
            <input
              type="text"
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              placeholder={t("admin.defaultAdminName")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.readTimeOptional")}
            </label>
            <input
              type="text"
              value={form.readTime}
              onChange={(e) => setForm({ ...form, readTime: e.target.value })}
              placeholder={t("admin.readTimePlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.articleCoverImage")}
            </label>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <input
                type="text"
                value={form.thumbnailUrl || ""}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                placeholder={t("admin.imageUrlPlaceholder")}
                className="flex-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 text-sky-600 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-sm font-semibold cursor-pointer shrink-0 transition-colors">
                <FaUpload />
                <span>{uploadingImage ? t("admin.uploading") : t("admin.chooseCoverImage")}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  disabled={uploadingImage}
                  onChange={handleUploadThumbnail}
                />
              </label>
              {form.thumbnailUrl && (
                <img
                  src={resolveSystemAssetUrl(form.thumbnailUrl)}
                  alt="Preview"
                  className="w-16 h-11 rounded-lg object-cover border border-slate-200"
                />
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.coverImageAlt")}
            </label>
            <input
              type="text"
              maxLength={500}
              value={form.thumbnailAlt || ""}
              onChange={(e) => setForm({ ...form, thumbnailAlt: e.target.value })}
              placeholder={t("admin.coverImageAltPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.shortSummary")}
            </label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder={t("admin.shortSummaryPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="md:col-span-2 rounded-2xl border border-sky-100 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20 p-4 sm:p-5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">
                {t("admin.seoInformation")}
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                {t("admin.seoTitleFallbackHint")}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t("admin.seoTitle")}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={form.seoTitle || ""}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  placeholder={form.title || t("admin.seoTitlePlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t("admin.focusKeyword")}
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={form.focusKeyword || ""}
                  onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })}
                  placeholder={t("admin.focusKeywordPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={form.slug || slugifyNewsTitle(form.title)}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="duong-dan-bai-viet"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  {t("admin.metaDescription")}
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.metaDescription || ""}
                  onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                  placeholder={t("admin.metaDescriptionPlaceholder")}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.articleContent")} * {t("admin.markdownSupport")}
            </label>
            <textarea
              rows={7}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder={t("admin.articleContentPlaceholder")}
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm leading-relaxed"
            />
          </div>

          <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-slate-800 dark:text-white">
                  {t("admin.articleSeoReview")}
                </h4>
                <span className="text-xs text-slate-500">
                  {seoReport.total} {t("admin.criteria")} • {seoReport.pending} {t("admin.awaitingKeyword")}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
                <SeoSummary label={t("admin.totalCriteria")} value={seoReport.total} />
                <SeoSummary label={t("admin.passed")} value={seoReport.passed} tone="success" />
                <SeoSummary label={t("admin.notPassed")} value={seoReport.failed} tone="failure" />
                <SeoSummary
                  label={t("admin.completed")}
                  value={`${seoReport.completionPercent}%`}
                  tone="progress"
                />
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
                  style={{ width: `${seoReport.completionPercent}%` }}
                  role="progressbar"
                  aria-label={t("admin.seoCompletion")}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={seoReport.completionPercent}
                />
              </div>
              {seoReport.keywordDensity !== null && (
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {t("admin.keywordDensity")}:{" "}
                  <strong>{seoReport.keywordDensity.toFixed(2)}%</strong>
                  {" • "}
                  {seoReport.keywordOccurrences} {t("admin.occurrencesIn")} {seoReport.wordCount} {t("admin.words")}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <SeoCheckGroup
                title={t("admin.seoKeywords")}
                checks={seoReport.checks.slice(0, 9)}
              />
              <div className="space-y-5">
                <SeoCheckGroup
                  title={t("admin.seoTitleAndDescription")}
                  checks={seoReport.checks.slice(9, 12)}
                />
                <SeoCheckGroup
                  title={t("admin.articleContent")}
                  checks={seoReport.checks.slice(12)}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {t("admin.tags")}
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder={t("admin.tagsPlaceholder")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <FaStar className="text-amber-500" /> {t("admin.featureArticle")}
              </p>
              <p className="text-xs text-slate-500">{t("admin.featureArticleHint")}</p>
            </div>
            <input
              type="checkbox"
              className="toggle toggle-warning"
              checked={Boolean(form.featured)}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
          >
            <FaPlus />
            {saveMutation.isPending
              ? t("admin.processing")
              : editingId
              ? t("admin.updateArticle")
              : t("admin.publishArticle")}
          </button>
        </div>
      </form>

      {/* Danh sách bài viết */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-slate-800 dark:text-white">
              {t("admin.newsArticleList")}
            </h4>
            <p className="text-xs text-slate-500">
              {data?.data?.totalElements ?? articles.length} {t("admin.articles")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder={t("admin.newsSearchPlaceholder")}
                className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "ALL" | ArticleStatus);
                setPage(0);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
            >
              <option value="ALL">{t("admin.allStatuses")}</option>
              <option value="PUBLISHED">{t("admin.published")}</option>
              <option value="DRAFT">{t("admin.draft")}</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-sky-500" />
          </div>
        ) : articles.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            <FaNewspaper className="mx-auto text-4xl text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">{t("admin.noArticles")}</p>
            <p className="text-xs mt-1">
              {t("admin.noArticlesHint")}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {articles.map((article) => (
              <div
                key={article.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-700/20"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {article.thumbnailUrl ? (
                    <img
                      src={resolveSystemAssetUrl(article.thumbnailUrl)}
                      alt={article.thumbnailAlt || article.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 flex items-center justify-center shrink-0">
                      <FaNewspaper size={22} />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          article.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {article.status === "PUBLISHED" ? <FaCheckCircle size={10} /> : <FaFileAlt size={10} />}
                        {article.status === "PUBLISHED" ? t("admin.published") : t("admin.draft")}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700">
                        {article.category}
                      </span>
                      {article.featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700">
                          <FaStar size={10} /> {t("admin.featured")}
                        </span>
                      )}
                    </div>

                    <h5 className="font-bold text-sm sm:text-base text-slate-800 dark:text-white line-clamp-1">
                      {article.title}
                    </h5>
                    <p className="text-xs text-slate-500 line-clamp-1">{article.summary}</p>
                    <p className="text-[11px] text-slate-400">
                      {t("admin.author")}: {article.authorName || "Admin"} •{" "}
                      {article.publishedAt
                        ? format(new Date(article.publishedAt), "dd/MM/yyyy HH:mm", { locale: dateLocale })
                        : format(new Date(article.createdAt), "dd/MM/yyyy HH:mm", { locale: dateLocale })}{" "}
                      • <FaEye className="inline mx-0.5" /> {article.viewsCount} {t("admin.views")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {article.status === "PUBLISHED" && (
                    <Link
                      to={`/blog/${article.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t("admin.viewOnWebsite")}
                      className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-600 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <FaExternalLinkAlt size={11} /> {t("admin.viewWebsite")}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleMutation.mutate(article.id)}
                    className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 text-sky-600 dark:text-sky-300 text-xs font-semibold transition-colors"
                  >
                    {article.status === "PUBLISHED" ? t("admin.unpublishToDraft") : t("admin.publishNow")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(article)}
                    className="p-2 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400 transition-colors"
                    title={t("common.edit")}
                  >
                    <FaEdit size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(t("admin.confirmDeleteArticle", { title: article.title }))) {
                        deleteMutation.mutate(article.id);
                      }
                    }}
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                    title={t("admin.deleteArticle")}
                  >
                    <FaTrash size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 p-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
            >
              {t("admin.previous")}
            </button>
            <span className="text-xs font-semibold text-slate-600">
              {t("admin.page")} {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="btn btn-xs btn-outline border-[#0EA5E9] text-[#0EA5E9] hover:bg-[#0EA5E9] hover:text-white hover:border-[#0EA5E9]"
            >
              {t("admin.next")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const SeoSummary = ({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: "neutral" | "success" | "failure" | "progress";
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5">
    <p className="text-[11px] font-semibold text-slate-500">{label}</p>
    <p
      className={`mt-0.5 text-lg font-extrabold ${
        tone === "success"
          ? "text-emerald-700 dark:text-emerald-400"
          : tone === "failure"
            ? "text-rose-700 dark:text-rose-400"
            : tone === "progress"
              ? "text-sky-700 dark:text-sky-400"
              : "text-slate-800 dark:text-white"
      }`}
    >
      {value}
    </p>
  </div>
);

const SeoCheckGroup = ({ title, checks }: { title: string; checks: SeoCheck[] }) => {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language.startsWith("en");

  return (
    <div className="space-y-2.5">
      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {title}
      </h5>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {checks.map((check) => {
          const styles =
            check.status === "passed"
              ? {
                  container:
                    "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200",
                  icon: "text-emerald-600 dark:text-emerald-400",
                }
              : check.status === "failed"
                ? {
                    container:
                      "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200",
                    icon: "text-rose-600 dark:text-rose-400",
                  }
                : {
                    container:
                      "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
                    icon: "text-slate-500",
                  };
          const translationKey = SEO_CHECK_TRANSLATION_KEYS[check.id];

          return (
            <div
              key={check.id}
              className={`flex min-h-[86px] items-start gap-2.5 rounded-xl border p-3 ${styles.container}`}
            >
              <span className={`mt-0.5 shrink-0 ${styles.icon}`} aria-hidden="true">
                {check.status === "passed" ? (
                  <FaCheckCircle />
                ) : check.status === "failed" ? (
                  <FaTimes />
                ) : (
                  <FaFileAlt />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold leading-5">
                  {isEnglish && translationKey ? t(`admin.${translationKey}Label`) : check.label}
                </p>
                <p className="mt-1 text-[11px] leading-4 opacity-80">
                  {isEnglish
                    ? check.status === "passed"
                      ? t("admin.seoCheckPassed")
                      : check.status === "pending"
                        ? t("admin.seoCheckPending")
                        : translationKey
                          ? t(`admin.${translationKey}Hint`)
                          : t("admin.seoCheckReview")
                    : check.message}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NewsTab;
