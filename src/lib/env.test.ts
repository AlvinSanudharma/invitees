import { afterEach, describe, expect, it } from "vitest";
import { getServerEnv } from "./env";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = originalEnv as NodeJS.ProcessEnv;
});

describe("getServerEnv", () => {
  it("parses the required server environment", () => {
    process.env = {
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/invitees",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
    } as NodeJS.ProcessEnv;

    expect(getServerEnv().DATABASE_URL).toContain("postgresql://");
  });

  it("rejects missing credentials", () => {
    process.env = { NODE_ENV: "test" } as NodeJS.ProcessEnv;

    expect(() => getServerEnv()).toThrow();
  });
});
