import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase";
import { GET } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: { $queryRaw: vi.fn() },
}));

vi.mock("@/lib/supabase", () => ({
  createSupabaseServerClient: vi.fn(),
}));

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.$queryRaw).mockResolvedValue([]);
    vi.mocked(createSupabaseServerClient).mockReturnValue({
      storage: {
        listBuckets: vi.fn().mockResolvedValue({ error: null }),
      },
    } as never);
  });

  it("returns ok when all dependencies are healthy", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "ok",
      checks: { database: "ok", supabase: "ok" },
    });
  });

  it("returns degraded when a dependency check fails", async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValue(new Error("database unavailable"));

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      status: "degraded",
      checks: { database: "error", supabase: "ok" },
    });
  });
});
