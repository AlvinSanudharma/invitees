import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { POST } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

describe("POST /api/auth/sign-up", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a user with a normalized email and hashed password", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.create).mockResolvedValue({
      id: "user-1",
      name: "Jane Doe",
      email: "jane@example.com",
      emailVerifiedAt: null,
    } as never);

    const response = await POST(new Request("http://localhost/api/auth/sign-up", {
      method: "POST",
      body: JSON.stringify({ name: "  Jane Doe  ", email: "JANE@EXAMPLE.COM ", password: "correct horse" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ message: "Account created successfully." });
    expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        name: "Jane Doe",
        email: "jane@example.com",
        passwordHash: expect.stringMatching(/^scrypt:/),
      }),
    }));
    expect(prisma.user.create).not.toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ passwordHash: "correct horse" }),
    }));
  });

  it("rejects an email that is already registered", async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValue({ id: "existing-user" } as never);

    const response = await POST(new Request("http://localhost/api/auth/sign-up", {
      method: "POST",
      body: JSON.stringify({ name: "Jane Doe", email: "jane@example.com", password: "correct horse" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      code: "EMAIL_ALREADY_REGISTERED",
      message: "An account with this email already exists. Please sign in or use another email.",
    });
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it("rejects invalid sign-up data", async () => {
    const response = await POST(new Request("http://localhost/api/auth/sign-up", {
      method: "POST",
      body: JSON.stringify({ name: "", email: "not-an-email", password: "short" }),
      headers: { "content-type": "application/json" },
    }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      message: "Please provide a full name, a valid email address, and a password of at least 8 characters.",
    });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});
