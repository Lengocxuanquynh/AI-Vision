import { NextRequest, NextResponse } from "next/server";
import { faceBackendService } from "@/lib/backend/services/faceService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, descriptor } = body;

    if (!name || !descriptor || !Array.isArray(descriptor)) {
      return NextResponse.json(
        {
          success: false,
          error: "Tên và vector đặc trưng (descriptor) là bắt buộc.",
        },
        { status: 400 },
      );
    }

    const result = await faceBackendService.registerFace(name, descriptor);
    return NextResponse.json(
      {
        success: true,
        message: `Đã lưu khuôn mặt của '${name}' thành công!`,
        data: result,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Lỗi register face:", err);
    return NextResponse.json(
      { success: false, error: "Lỗi xử lý đăng ký khuôn mặt" },
      { status: 500 },
    );
  }
}
