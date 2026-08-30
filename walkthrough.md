# Cập nhật Hệ thống AI Vision - Nhận diện Cử chỉ Tay & Đồ vật (MediaPipe + Python)

Dự án đã được mở rộng thành công sang kiến trúc Đa phương thức (Face, Hand, Object), hỗ trợ realtime trên Frontend và trích xuất đặc trưng cho Python Offline Training trên Backend.

## 1. Cập nhật AI Frontend (Next.js / Canvas)

- **Hands**:
  - `handDrawing.ts`: Bổ sung tính năng vẽ trực quan các điểm khớp (joints) và đường nối xương (bones) có hiệu ứng glow đẹp mắt.
  - `handService.ts`: Hỗ trợ heuristic 11 loại cử chỉ tự nhiên: Ok, Chào, Số 1, Nắm đấm, Rock On, Bắn tim (Heart), Thích/Không Thích...
  - **Vector Extraction**: Tự động chuẩn hóa và tính toán vector đặc trưng 63 chiều dựa vào 21 landmarks (x, y, z) lấy cổ tay làm gốc hệ trục tọa độ để đăng ký "Cử chỉ tùy chỉnh".
- **Objects**:
  - `objectDrawing.ts`: Phân loại màu sắc theo class của vật thể, vẽ Bounding box bo tròn và hiển thị thanh mức độ tự tin (Confidence bar).
  - Khởi tạo tính năng "Live Object Inventory" thu thập thống kê đồ vật đang hiển thị theo thời gian thực.
- **UI Components**:
  - `GestureManager.tsx`: Thêm Sidebar panel để Đăng ký và lưu trữ vector 63-d của cử chỉ tay tùy chỉnh.
  - `ObjectInventory.tsx`: Thêm Sidebar panel hiển thị danh sách thống kê đồ vật xuất hiện trong webcam.
  - `CameraView.tsx`: Logic chuyển đổi giữa 3 thanh điều khiển dựa vào Mode (`face`, `hand`, `object`, `all`).

## 2. Cập nhật Backend (PostgreSQL & Next.js API)

- **Database Schema (`schema.sql`)**:
  - Đã thêm bảng `custom_gestures` lưu metadata và `vector(63)` cho cử chỉ tuỳ chỉnh (sử dụng pgvector).
  - Đã thêm bảng `custom_objects` lưu metadata và đặc trưng nhận diện `vector(1280)`.
- **API Routes**: Thiết lập bộ API `/api/gestures/register`, `/api/gestures/recognize`, `/api/objects/register`, `/api/objects/recognize` định dạng JSON.

## 3. Python Offline ML Pipeline

- Đã tạo các thư mục lưu dataset theo chuẩn (`dataset/hands/...`, `dataset/objects/...`) với file `instructions.txt` hướng dẫn cách cung cấp ảnh raw và file json.
- Đã thêm module `preprocess_hands.py` (validate vector) và `preprocess_objects.py` (image resizing với OpenCV).
- Đã thêm module `extract_hand_embeddings.py` và `extract_object_features.py` kết xuất cấu trúc `.pkl` (Pickle).
- Đã thêm script huấn luyện classifier giả lập `train_gesture_classifier.py` và `train_object_classifier.py`.
- **`pipeline.py`**: Refactor dùng tham số dòng lệnh `argparse` cho phép chạy riêng biệt từng loại dữ liệu (`--task hand`, `--task object`, `--task face`) hoặc `--task all`.
