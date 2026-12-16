export type SeoCheckStatus = "passed" | "failed" | "pending";

export interface SeoCheck {
  id: string;
  label: string;
  status: SeoCheckStatus;
  message: string;
}

export interface NewsSeoInput {
  title: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  slug: string;
  content: string;
  thumbnailUrl: string;
  thumbnailAlt: string;
}

export interface NewsSeoReport {
  checks: SeoCheck[];
  total: number;
  passed: number;
  failed: number;
  pending: number;
  evaluable: number;
  completionPercent: number;
  wordCount: number;
  keywordOccurrences: number;
  keywordDensity: number | null;
}

const stripDiacritics = (value: string): string =>
  value
    .replace(/[đĐ]/g, (letter) => (letter === "đ" ? "d" : "D"))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getWords = (value: string): string[] =>
  stripDiacritics(value).match(/[\p{L}\p{N}]+/gu) || [];

const cleanContent = (content: string): string =>
  content
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
    .replace(/<[^>]*>/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/[`*_~]/g, " ");

const countPhraseOccurrences = (text: string, phrase: string): number => {
  const words = getWords(text);
  const phraseWords = getWords(phrase);
  if (phraseWords.length === 0 || phraseWords.length > words.length) return 0;

  let count = 0;
  for (let index = 0; index <= words.length - phraseWords.length; index += 1) {
    if (phraseWords.every((word, offset) => words[index + offset] === word)) {
      count += 1;
      index += phraseWords.length - 1;
    }
  }
  return count;
};

const includesPhrase = (text: string, phrase: string): boolean =>
  countPhraseOccurrences(text, phrase) > 0;

const extractHeadings = (content: string): string[] => {
  const markdownHeadings = Array.from(
    content.matchAll(/^\s{0,3}#{2,6}\s+(.+)$/gm),
    (match) => match[1]
  );
  const htmlHeadings = Array.from(
    content.matchAll(/<h[2-6]\b[^>]*>([\s\S]*?)<\/h[2-6]>/gi),
    (match) => match[1].replace(/<[^>]*>/g, " ")
  );
  return [...markdownHeadings, ...htmlHeadings];
};

const extractImageAltTexts = (content: string): string[] => {
  const markdownAlts = Array.from(content.matchAll(/!\[([^\]]*)\]\([^)]+\)/g), (match) => match[1]);
  const htmlAlts = Array.from(
    content.matchAll(/<img\b[^>]*\balt\s*=\s*["']([^"']*)["'][^>]*>/gi),
    (match) => match[1]
  );
  return [...markdownAlts, ...htmlAlts];
};

const hasMedia = (input: NewsSeoInput): boolean =>
  Boolean(
    input.thumbnailUrl.trim() ||
      /!\[[^\]]*\]\([^)]+\)/i.test(input.content) ||
      /<img\b|<video\b|<iframe\b/i.test(input.content) ||
      /https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|vimeo\.com)\//i.test(input.content)
  );

const hasInternalLink = (content: string): boolean => {
  const markdownLinks = Array.from(content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g), (match) =>
    match[1].trim()
  );
  const htmlLinks = Array.from(
    content.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi),
    (match) => match[1].trim()
  );
  return [...markdownLinks, ...htmlLinks].some((href) => {
    if (href.startsWith("#")) return false;
    if (href.startsWith("//")) return false;
    try {
      return (
        new URL(href, "https://personal-expense-tracker-9ya.pages.dev").origin ===
        "https://personal-expense-tracker-9ya.pages.dev"
      );
    } catch {
      return false;
    }
  });
};

const getParagraphWordCounts = (content: string): number[] =>
  content
    .split(/\n\s*\n|\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) =>
        Boolean(paragraph) &&
        !/^#{1,6}\s/.test(paragraph) &&
        !/^[-*+]\s/.test(paragraph) &&
        !/^>\s?/.test(paragraph) &&
        !/^<h[1-6]\b/i.test(paragraph)
    )
    .map((paragraph) => getWords(cleanContent(paragraph)).length)
    .filter((count) => count > 0);

const createCheck = (
  id: string,
  label: string,
  condition: boolean,
  successMessage: string,
  failureMessage: string
): SeoCheck => ({
  id,
  label,
  status: condition ? "passed" : "failed",
  message: condition ? successMessage : failureMessage,
});

const pendingCheck = (id: string, label: string): SeoCheck => ({
  id,
  label,
  status: "pending",
  message: "Chưa có từ khóa để kiểm tra.",
});

export const slugifyNewsTitle = (value: string): string =>
  stripDiacritics(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const analyzeNewsSeo = (input: NewsSeoInput): NewsSeoReport => {
  const keyword = input.focusKeyword.trim();
  const hasKeyword = getWords(keyword).length > 0;
  const contentText = cleanContent(input.content);
  const contentWords = getWords(contentText);
  const wordCount = contentWords.length;
  const keywordOccurrences = hasKeyword
    ? countPhraseOccurrences(contentText, keyword)
    : 0;
  const keywordDensity =
    hasKeyword && wordCount > 0 ? (keywordOccurrences / wordCount) * 100 : null;
  const seoTitle = input.seoTitle.trim() || input.title.trim();
  const slug = input.slug.trim() || slugifyNewsTitle(input.title);
  const firstHundredWords = contentWords.slice(0, 100).join(" ");
  const headings = extractHeadings(input.content);
  const imageAlts = [
    ...(input.thumbnailUrl.trim() ? [input.thumbnailAlt.trim()] : []),
    ...extractImageAltTexts(input.content),
  ].filter(Boolean);
  const paragraphWordCounts = getParagraphWordCounts(input.content);

  const keywordCheck = (id: string, label: string, condition: boolean, failMessage: string) =>
    hasKeyword
      ? createCheck(id, label, condition, `${label} — đạt.`, failMessage)
      : pendingCheck(id, label);

  const checks: SeoCheck[] = [
    createCheck(
      "focus-keyword",
      "Đã thiết lập từ khóa tập trung.",
      hasKeyword,
      "Từ khóa tập trung đã được thiết lập.",
      "Nhập từ khóa chính để bắt đầu kiểm tra SEO."
    ),
    keywordCheck(
      "keyword-in-title",
      "Từ khóa chính xuất hiện trong tiêu đề SEO.",
      includesPhrase(seoTitle, keyword),
      "Thêm từ khóa chính vào tiêu đề SEO."
    ),
    keywordCheck(
      "keyword-in-intro",
      "Từ khóa chính xuất hiện trong phần mở đầu.",
      includesPhrase(firstHundredWords, keyword),
      "Đưa từ khóa chính vào 100 từ đầu tiên của bài viết."
    ),
    keywordCheck(
      "keyword-in-content",
      "Từ khóa chính xuất hiện trong nội dung.",
      keywordOccurrences > 0,
      "Thêm từ khóa chính tự nhiên vào nội dung bài viết."
    ),
    keywordCheck(
      "keyword-in-meta",
      "Từ khóa chính xuất hiện trong mô tả Meta SEO.",
      includesPhrase(input.metaDescription, keyword),
      "Thêm từ khóa chính vào mô tả Meta SEO."
    ),
    keywordCheck(
      "keyword-in-slug",
      "Từ khóa chính xuất hiện trong URL (Slug).",
      includesPhrase(slug, keyword),
      "Chỉnh URL Slug để có chứa từ khóa chính."
    ),
    keywordCheck(
      "keyword-in-headings",
      "Từ khóa chính xuất hiện trong tiêu đề phụ H2–H6.",
      headings.some((heading) => includesPhrase(heading, keyword)),
      "Thêm từ khóa chính vào ít nhất một tiêu đề phụ H2–H6."
    ),
    hasKeyword
      ? createCheck(
          "keyword-density",
          "Mật độ từ khóa chính đạt khoảng 1%–3%.",
          keywordDensity !== null && keywordDensity >= 1 && keywordDensity <= 3,
          `Mật độ hiện tại: ${keywordDensity?.toFixed(2) ?? "0.00"}%.`,
          `Mật độ hiện tại: ${keywordDensity?.toFixed(2) ?? "0.00"}%. Hãy điều chỉnh để đạt 1%–3%.`
        )
      : pendingCheck("keyword-density", "Mật độ từ khóa chính đạt khoảng 1%–3%."),
    keywordCheck(
      "keyword-in-image-alt",
      "Từ khóa chính xuất hiện trong thuộc tính ALT ảnh.",
      imageAlts.some((alt) => includesPhrase(alt, keyword)),
      "Thêm từ khóa chính vào ALT của ảnh bìa hoặc ảnh trong nội dung."
    ),
    createCheck(
      "seo-title-length",
      "Độ dài tiêu đề SEO nằm trong khoảng 10–70 ký tự.",
      seoTitle.length >= 10 && seoTitle.length <= 70,
      `Tiêu đề SEO có ${seoTitle.length} ký tự.`,
      `Tiêu đề SEO hiện có ${seoTitle.length} ký tự; hãy dùng từ 10 đến 70 ký tự.`
    ),
    createCheck(
      "meta-description-length",
      "Độ dài mô tả Meta SEO nằm trong khoảng 100–160 ký tự.",
      input.metaDescription.trim().length >= 100 &&
        input.metaDescription.trim().length <= 160,
      `Mô tả Meta SEO có ${input.metaDescription.trim().length} ký tự.`,
      `Mô tả Meta SEO hiện có ${input.metaDescription.trim().length} ký tự; hãy dùng từ 100 đến 160 ký tự.`
    ),
    createCheck(
      "slug-length",
      "Độ dài URL phù hợp.",
      slug.length >= 3 && slug.length <= 75,
      `URL Slug có ${slug.length} ký tự.`,
      "Nhập URL Slug từ 3 đến 75 ký tự."
    ),
    createCheck(
      "content-length",
      "Nội dung bài viết có độ dài từ 600–2.500 từ.",
      wordCount >= 600 && wordCount <= 2500,
      `Nội dung hiện có ${wordCount} từ.`,
      `Nội dung hiện có ${wordCount} từ; mục tiêu là từ 600 đến 2.500 từ.`
    ),
    createCheck(
      "short-paragraphs",
      "Các đoạn văn ngắn gọn và dễ đọc.",
      paragraphWordCounts.length > 0 && paragraphWordCounts.every((count) => count <= 150),
      "Các đoạn văn đều không quá 150 từ.",
      "Tách đoạn văn dài thành các đoạn ngắn, tối đa khoảng 150 từ."
    ),
    createCheck(
      "has-media",
      "Bài viết có ít nhất một hình ảnh hoặc video.",
      hasMedia(input),
      "Bài viết có hình ảnh hoặc video.",
      "Thêm ảnh bìa, hình ảnh hoặc video vào bài viết."
    ),
    createCheck(
      "internal-link",
      "Nội dung có liên kết nội bộ đến trang khác.",
      hasInternalLink(input.content),
      "Đã tìm thấy liên kết nội bộ.",
      "Thêm liên kết nội bộ đến một bài viết hoặc trang trên website."
    ),
  ];

  const passed = checks.filter((check) => check.status === "passed").length;
  const failed = checks.filter((check) => check.status === "failed").length;
  const pending = checks.length - passed - failed;
  const evaluable = checks.length - pending;

  return {
    checks,
    total: checks.length,
    passed,
    failed,
    pending,
    evaluable,
    completionPercent: evaluable > 0 ? Math.round((passed / evaluable) * 100) : 0,
    wordCount,
    keywordOccurrences,
    keywordDensity,
  };
};
