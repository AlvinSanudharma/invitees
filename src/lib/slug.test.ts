import { describe, expect, it } from "vitest";
import { slugify, uniqueSlug } from "./slug";

describe("slug helpers", () => {
  it("generates a URL-safe slug from a name", () => {
    expect(slugify("Nama Katalog", "kategori")).toBe("nama-katalog");
    expect(slugify("Pernikahan Áyu & Budi", "template")).toBe("pernikahan-ayu-budi");
  });

  it("adds a numeric suffix when the slug is already used", async () => {
    const used = new Set(["nama-katalog", "nama-katalog-2"]);
    await expect(uniqueSlug("nama-katalog", async (slug) => used.has(slug))).resolves.toBe("nama-katalog-3");
  });
});
