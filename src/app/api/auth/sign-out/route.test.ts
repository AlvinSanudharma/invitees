import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashSessionToken, SESSION_COOKIE_NAME } from "@/lib/session";
import { POST } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: { session: { deleteMany: vi.fn() } },
}));

describe("POST /api/auth/sign-out", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(prisma.session.deleteMany).mockResolvedValue({ count: 1 });
  });

  it("deletes the current session and clears the cookie", async () => {
    const token = "session-token";
    const response = await POST(new Request("http://localhost/api/auth/sign-out", {
      method: "POST",
      headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
    }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ message: "Signed out successfully." });
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({ where: { tokenHash: hashSessionToken(token) } });
    expect(response.headers.get("set-cookie")).toContain(`${SESSION_COOKIE_NAME}=;`);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("clears the cookie even when no session cookie is present", async () => {
    const response = await POST(new Request("http://localhost/api/auth/sign-out", { method: "POST" }));

    expect(response.status).toBe(200);
    expect(prisma.session.deleteMany).not.toHaveBeenCalled();
    expect(response.headers.get("set-cookie")).toContain(`${SESSION_COOKIE_NAME}=;`);
  });
});
