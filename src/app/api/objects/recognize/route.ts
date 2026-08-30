import { NextResponse } from "next/server";
export async function POST(req: Request) {
  try {
    const { features } = await req.json();
    return NextResponse.json({ success: true, match: null }); // Mock
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
