"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { loginSchema, registerSchema } from "../zod-schema";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/auth/session";

export type LoginState =
  | {
      error?: string;
    }
  | undefined;

export type RegisterState =
  | {
      error?: string;
    }
  | undefined;

export async function loginAction(
  prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return { error: "Invalid email or password" };
  }

  const passwordsMatch = await bcrypt.compare(password, user.password);

  if (!passwordsMatch) {
    return { error: "Invalid email or password" };
  }

  console.log("Login successful:", user.email);
  await createSession(user.id);
  redirect("/dashboard");
}

export async function registerAction(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const result = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const { email, password } = result.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return { error: "An account with this email already exists" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { email, password: hashedPassword },
  });

  console.log("User created:", email);

  return undefined;
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
