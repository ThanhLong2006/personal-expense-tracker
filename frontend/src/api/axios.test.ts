import { describe, expect, it } from "vitest";
import type { AxiosAdapter } from "axios";
import api from "./axios";

const requestContentType = async (data: unknown): Promise<string> => {
  let contentType = "";
  const adapter: AxiosAdapter = async (config) => {
    const header = config.headers.get("Content-Type");
    contentType = typeof header === "string" ? header : "";
    return {
      data: {},
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    };
  };

  await api.post("/test-content-type", data, { adapter });
  return contentType;
};

describe("API content type handling", () => {
  it("does not label FormData uploads as JSON", async () => {
    const formData = new FormData();
    formData.append("file", new Blob(["image data"], { type: "image/png" }), "cover.png");

    const contentType = await requestContentType(formData);

    expect(contentType).not.toContain("application/json");
  });

  it("continues to send JSON for object request bodies", async () => {
    const contentType = await requestContentType({ title: "Tin tức" });

    expect(contentType).toContain("application/json");
  });
});
