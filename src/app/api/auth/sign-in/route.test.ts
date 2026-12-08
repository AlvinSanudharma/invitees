import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { POST } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    session: { create: vi.fn() },
  },
}));

describe("POST /api/auth/sign-in", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a session and sets an HttpOnly cookie for valid credentials", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-1",
      name: "Jane Doe",
      email: "jane@example.com",
      passwordHash: await hashPassword("correct horse"),
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({} as never);

    const response = await POST(new Request("http://localhost/api/auth/sign-in", {
      method: "POST",
      body: JSON.stringify({ email: "JANE@EXAMPLE.COM", password: "correct horse" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ message: "Signed in successfully." });
    expect(prisma.session.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ userId: "user-1", tokenHash: expect.any(String) }),
    }));
    expect(response.headers.get("set-cookie")).toContain("invitees_session=");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
  });

  it("rejects invalid credentials without creating a session", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);

    const response = await POST(new Request("http://localhost/api/auth/sign-in", {
      method: "POST",
      body: JSON.stringify({ email: "jane@example.com", password: "wrong password" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ message: "Invalid email or password." });
    expect(prisma.session.create).not.toHaveBeenCalled();
  });
});
