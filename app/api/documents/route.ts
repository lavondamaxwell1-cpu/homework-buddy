import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function getOrCreateUser() {
  const { userId } = await auth();
  if (!userId) return null;
  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? "";
  const name = clerkUser?.fullName ?? null;
  return prisma.user.upsert({
    where: { id: userId },
    update: { email, name },
    create: { id: userId, email, name },
  });
}

export async function GET(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const childId = searchParams.get("childId");
  const documents = await prisma.document.findMany({
    where: childId ? { userId: user.id, childId } : { userId: user.id },
    orderBy: { uploadedAt: "desc" },
  });
  return NextResponse.json(documents);
}

export async function POST(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const title = String(body.title || "Untitled notes").slice(0, 200);
  const content = String(body.content || "");
  const childId = body.childId ? String(body.childId) : null;
  if (!content.trim())
    return NextResponse.json({ error: "No content" }, { status: 400 });
  if (childId) {
    const child = await prisma.child.findFirst({
      where: { id: childId, userId: user.id },
    });
    if (!child)
      return NextResponse.json({ error: "Child not found" }, { status: 400 });
  }
  const document = await prisma.document.create({
    data: {
      title,
      content: content.slice(0, 100000),
      userId: user.id,
      childId,
    },
  });
  return NextResponse.json(document);
}

export async function DELETE(req: Request) {
  const user = await getOrCreateUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const title = searchParams.get("title");
  if (id) await prisma.document.deleteMany({ where: { id, userId: user.id } });
  else if (title)
    await prisma.document.deleteMany({ where: { title, userId: user.id } });
  return NextResponse.json({ ok: true });
}
