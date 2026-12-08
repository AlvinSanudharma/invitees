import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";

export async function requireContentAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, response: NextResponse.json({ message: "Authentication required." }, { status: 401 }) };
  }

  if (user.role !== "CONTENT_ADMIN" && user.role !== "OPERATIONS_ADMIN") {
    return { user: null, response: NextResponse.json({ message: "Content admin access required." }, { status: 403 }) };
  }

  return { user, response: null };
}
