import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/lib/backend/services/userService";

export async function GET() {
  try {
    const users = await userService.getAllUsers();
    return NextResponse.json({ success: true, data: users });
  } catch (err) {
    console.error("Lỗi lấy users:", err);
    return NextResponse.json(
      { success: false, error: "Không thể lấy danh sách người dùng" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, role } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Tên người dùng là bắt buộc" },
        { status: 400 },
      );
    }

    const newUser = await userService.createUser(name, email, role);
    return NextResponse.json({ success: true, data: newUser }, { status: 201 });
  } catch (err) {
    console.error("Lỗi tạo user:", err);
    return NextResponse.json(
      { success: false, error: "Lỗi khi tạo người dùng" },
      { status: 500 },
    );
  }
}
