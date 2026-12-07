import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

const signUpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Please provide a full name, a valid email address, and a password of at least 8 characters." },
      { status: 400 },
    );
  }

  const { name, email, password } = parsed.data;
  const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });

  if (existingUser) {
    return NextResponse.json(
      { code: "EMAIL_ALREADY_REGISTERED", message: "An account with this email already exists. Please sign in or use another email." },
      { status: 409 },
    );
  }

  try {
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true, emailVerifiedAt: true },
    });

    return NextResponse.json(
      {
        message: "Account created successfully.",
        user: { id: user.id, name: user.name, email: user.email, emailVerifiedAt: user.emailVerifiedAt },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { code: "EMAIL_ALREADY_REGISTERED", message: "An account with this email already exists. Please sign in or use another email." },
        { status: 409 },
      );
    }

    return NextResponse.json({ message: "We could not create your account. Please try again." }, { status: 500 });
  }
}
