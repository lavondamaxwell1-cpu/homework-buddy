import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getOrCreateUser() {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  const email =
    user?.emailAddresses?.[0]?.emailAddress || `${userId}@homeworkbuddy.local`;
  const name = user?.firstName || null;
  return prisma.user.upsert({
    where: { id: userId },
    update: { name },
    create: { id: userId, email, name },
  });
}

export async function GET() {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const children = await prisma.child.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { documents: true } } },
  });
  return NextResponse.json(children);
}

export async function POST(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const name = String(body.name || "")
    .trim()
    .slice(0, 60);
  const grade = String(body.grade || "")
    .trim()
    .slice(0, 20);
  if (!name || !grade)
    return NextResponse.json(
      { error: "Name and grade required" },
      { status: 400 },
    );
  const child = await prisma.child.create({
    data: { name, grade, userId: user.id },
  });
  return NextResponse.json(child);
}

export async function DELETE(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await prisma.child.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}


export async function PATCH(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const child = await prisma.child.findFirst({ where: { id, userId: user.id } });
  if (!child) return NextResponse.json({ error: "Child not found" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const name = body.name ? String(body.name).trim().slice(0, 60) : null;
  const grade = body.grade ? String(body.grade).trim().slice(0, 20) : null;
  const updated = await prisma.child.update({
    where: { id },
    data: name || grade ? { ...(name ? { name } : {}), ...(grade ? { grade } : {}) } : { stars: { increment: 1 } },
  });
  return NextResponse.json(updated);
}
