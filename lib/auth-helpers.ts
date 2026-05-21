import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import type { Role } from "@prisma/client";

export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user;
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function requireAuth(roles?: Role[]) {
  const user = await getSessionUser();
  if (!user) return { error: unauthorized() as NextResponse, user: null };
  if (roles && !roles.includes(user.role)) {
    return { error: forbidden() as NextResponse, user: null };
  }
  return { error: null, user };
}

export function canWrite(role: Role) {
  return role === "ADMIN" || role === "OPERATOR";
}

export function isAdmin(role: Role) {
  return role === "ADMIN";
}
