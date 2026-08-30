import { NextResponse } from "next/server";
export async function POST(req: Request) {
  try {
    const { name, features } = await req.json();
    return NextResponse.json({ success: true, message: "Object registered", name });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
