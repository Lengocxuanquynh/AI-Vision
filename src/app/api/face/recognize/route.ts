import { NextRequest, NextResponse } from "next/server";
import { faceBackendService } from "@/lib/backend/services/faceService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { descriptor, threshold } = body;

    if (!descriptor || !Array.isArray(descriptor)) {
      return NextResponse.json(
        { success: false, error: "Vector đặc trưng (descriptor) là bắt buộc." },
        { status: 400 },
      );
    }

    const matchResult = await faceBackendService.recognizeFace(
      descriptor,
      typeof threshold === "number" ? threshold : 0.6,
    );

    return NextResponse.json({
      success: true,
      data: matchResult,
    });
  } catch (err) {
    console.error("Lỗi recognize face:", err);
    return NextResponse.json(
      { success: false, error: "Lỗi xử lý nhận diện khuôn mặt" },
      { status: 500 },
    );
  }
}
