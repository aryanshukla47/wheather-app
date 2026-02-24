import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  city: z.string().min(2),
  country: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional()
});

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(favorites);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const data = schema.parse(await req.json());
    const favorite = await prisma.favorite.upsert({
      where: { city_userId: { city: data.city, userId: session.user.id } },
      create: { ...data, userId: session.user.id },
      update: { ...data }
    });
    return NextResponse.json(favorite, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const city = req.nextUrl.searchParams.get("city");
  if (!city) return NextResponse.json({ error: "City is required" }, { status: 400 });

  await prisma.favorite.deleteMany({ where: { city, userId: session.user.id } });
  return NextResponse.json({ message: "Removed" });
}
