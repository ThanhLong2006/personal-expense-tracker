import { describe, expect, it } from "vitest";
import { analyzeNewsSeo, type NewsSeoInput } from "./newsSeo";

const createInput = (overrides: Partial<NewsSeoInput> = {}): NewsSeoInput => ({
  title: "",
  seoTitle: "",
  metaDescription: "",
  focusKeyword: "",
  slug: "",
  content: "",
  thumbnailUrl: "",
  thumbnailAlt: "",
  ...overrides,
});

const getCheck = (input: NewsSeoInput, id: string) =>
  analyzeNewsSeo(input).checks.find((check) => check.id === id);

const createCompleteContent = (keyword: string): string => {
  const paragraphs = Array.from({ length: 12 }, (_, index) => {
    const words = Array.from({ length: 25 }, (__, wordIndex) =>
      wordIndex === 0 && index < 12 ? keyword : "nội dung hữu ích"
    );
    return words.join(" ");
  });
  return [`## ${keyword} cho gia đình`, ...paragraphs, "[Xem hướng dẫn](/blog/huong-dan)"].join(
    "\n\n"
  );
};

describe("analyzeNewsSeo", () => {
  it("does not mark incomplete draft criteria as passed", () => {
    const report = analyzeNewsSeo(createInput());

    expect(report.total).toBe(16);
    expect(report.passed).toBe(0);
    expect(report.failed).toBeGreaterThan(0);
    expect(report.checks.find((check) => check.id === "keyword-in-content")?.status).toBe(
      "pending"
    );
    expect(report.checks.find((check) => check.id === "keyword-in-content")?.message).toBe(
      "Chưa có từ khóa để kiểm tra."
    );
  });

  it("reports zero keyword density when a keyword exists without content", () => {
    const input = createInput({ focusKeyword: "mẹo tiết kiệm" });
    const report = analyzeNewsSeo(input);

    expect(report.keywordDensity).toBeNull();
    expect(getCheck(input, "keyword-in-content")?.status).toBe("failed");
    expect(getCheck(input, "keyword-density")?.message).toContain("0.00%");
  });

  it("matches Vietnamese keywords without accents and without case sensitivity", () => {
    const input = createInput({
      focusKeyword: "mẹo tiết kiệm",
      seoTitle: "MẸO TIẾT KIỆM hiệu quả cho gia đình",
      content: "MẸO TIẾT KIỆM giúp quản lý chi tiêu tốt hơn.",
    });

    expect(getCheck(input, "keyword-in-title")?.status).toBe("passed");
    expect(getCheck(input, "keyword-in-content")?.status).toBe("passed");
  });

  it("fails the content keyword check when a configured keyword is absent", () => {
    const input = createInput({
      focusKeyword: "mẹo tiết kiệm",
      content: "Bài viết nói về việc lập kế hoạch chi tiêu mỗi tháng.",
    });

    expect(getCheck(input, "keyword-in-content")?.status).toBe("failed");
  });

  it("fails the meta-description keyword check when the description is missing", () => {
    const input = createInput({
      focusKeyword: "mẹo tiết kiệm",
      seoTitle: "Mẹo tiết kiệm hiệu quả",
      content: "Mẹo tiết kiệm giúp quản lý chi tiêu.",
    });

    expect(getCheck(input, "keyword-in-meta")?.status).toBe("failed");
    expect(getCheck(input, "meta-description-length")?.status).toBe("failed");
  });

  it("fails keyword density below 1% and above 3%", () => {
    const lowDensity = createInput({
      focusKeyword: "mẹo tiết kiệm",
      content: Array.from({ length: 100 }, (_, index) =>
        index === 0 ? "mẹo tiết kiệm" : "nội dung"
      ).join(" "),
    });
    const highDensity = createInput({
      focusKeyword: "mẹo tiết kiệm",
      content: Array.from({ length: 100 }, (_, index) =>
        index < 8 ? "mẹo tiết kiệm" : "nội dung"
      ).join(" "),
    });

    expect(getCheck(lowDensity, "keyword-density")?.status).toBe("failed");
    expect(getCheck(highDensity, "keyword-density")?.status).toBe("failed");
  });

  it("requires an actual image before accepting the cover image ALT", () => {
    const input = createInput({
      focusKeyword: "mẹo tiết kiệm",
      thumbnailAlt: "Mẹo tiết kiệm",
    });

    expect(getCheck(input, "keyword-in-image-alt")?.status).toBe("failed");
  });

  it("excludes checks that need a missing keyword from the completion denominator", () => {
    const report = analyzeNewsSeo(createInput({ title: "Một tiêu đề hợp lệ" }));

    expect(report.pending).toBe(8);
    expect(report.evaluable).toBe(8);
    expect(report.completionPercent).toBe(
      Math.round((report.passed / report.evaluable) * 100)
    );
  });

  it("passes the full set of criteria for a well-formed article", () => {
    const keyword = "mẹo tiết kiệm";
    const input = createInput({
      title: "Mẹo tiết kiệm cho gia đình",
      seoTitle: "Mẹo tiết kiệm hiệu quả mỗi tháng",
      metaDescription:
        "Mẹo tiết kiệm giúp gia đình quản lý chi tiêu thông minh, xây dựng ngân sách hợp lý và duy trì các mục tiêu tài chính dài hạn.",
      focusKeyword: keyword,
      slug: "meo-tiet-kiem-cho-gia-dinh",
      content: createCompleteContent(keyword),
      thumbnailUrl: "/uploads/news.jpg",
      thumbnailAlt: "Mẹo tiết kiệm cho gia đình",
    });
    const report = analyzeNewsSeo(input);

    expect(report.total).toBe(16);
    expect(report.passed).toBe(16);
    expect(report.failed).toBe(0);
    expect(report.keywordDensity).toBeGreaterThanOrEqual(1);
    expect(report.keywordDensity).toBeLessThanOrEqual(3);
    expect(report.completionPercent).toBe(100);
  });
});
