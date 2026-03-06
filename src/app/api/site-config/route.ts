import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SiteConfig from "@/models/SiteConfig";
import { auth } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const config = await SiteConfig.findOne().lean();

  if (!config) {
    return NextResponse.json(null, { status: 404 });
  }

  return NextResponse.json(config);
}

export async function PUT(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();
  const body = await request.json();

  const config = await SiteConfig.findOneAndUpdate(
    {},
    { $set: body },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  return NextResponse.json(config);
}
