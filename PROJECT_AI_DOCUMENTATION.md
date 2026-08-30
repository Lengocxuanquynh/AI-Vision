# TÀI LIỆU TỔNG HỢP: KIẾN TRÚC DỰ ÁN & TRÍ TUỆ NHÂN TẠO (AI VISION STUDIO)

Đây là tài liệu tổng hợp toàn bộ cấu trúc, tính năng, quy trình hoạt động và các kiến thức chuyên sâu về AI của hệ thống AI Vision Studio - Một hệ thống đa phương thức (Multimodal AI) kết hợp giữa Web Application (Real-time) và Python Pipeline (Offline Training).

---

## PHẦN 1: TỔNG QUAN KIẾN TRÚC DỰ ÁN

### 1. Hệ sinh thái Dự án

Hệ thống được chia làm hai môi trường hoàn toàn tách biệt nhưng bổ trợ cho nhau:

- **Môi trường Trực tuyến (Online Real-time System)**: Được xây dựng bằng **Next.js 14+ (React 19)** chạy trên trình duyệt client, tập trung vào truy xuất Camera, chạy mô hình AI trực tiếp qua WebGL/WASM để suy luận (Inference) không độ trễ, và giao diện UI/UX tương tác (quản lý khuôn mặt, cử chỉ, đồ vật).
- **Môi trường Ngoại tuyến (Offline Python ML Pipeline)**: Được xây dựng bằng **Python**, phục vụ xử lý dữ liệu lớn (Batch Processing), rút trích đặc trưng với Deep Learning Models nặng và huấn luyện máy học.

### 2. Kiến trúc Ứng dụng Web (Web Architecture)

```text
Next.js (Web Application)
│
├── 1. UI Layer (Giao diện)
│   ├── CameraStream.tsx          (Trình chiếu Video & Canvas)
│   ├── ModeSelector.tsx          (Chuyển đổi chế độ AI)
│   ├── FaceManager.tsx           (Đăng ký Khuôn mặt)
│   ├── GestureManager.tsx        (Đăng ký Cử chỉ)
│   └── ObjectInventory.tsx       (Thống kê đồ vật real-time)
│
├── 2. State & Hook Layer (Logic nội bộ)
│   ├── useCamera.ts              (Bắt luồng WebRTC)
│   └── CameraView.tsx            (Vòng lặp RequestAnimationFrame 60FPS)
│
├── 3. AI Service Layer (Lõi AI Trình duyệt)
│   ├── aiEngine.ts               (Trái tim hệ thống, phân luồng dữ liệu)
│   ├── faceService.ts            (Nhận diện Face-API)
│   ├── handService.ts            (MediaPipe HandLandmarker)
│   └── objectService.ts          (MediaPipe Object Detector)
│
└── 4. Backend Layer (API & Database)
    ├── api/...                   (REST API Endpoints)
    └── schema.sql                (PostgreSQL + PGVECTOR)
```

### 3. Kiến trúc Cơ sở dữ liệu (Database)
Hệ thống sử dụng **PostgreSQL** và extension **`pgvector`** để lưu trữ và truy vấn khoảng cách nhúng (Embedding Distance):
- Bảng `registered_faces`: Lưu `vector(128)`.
- Bảng `custom_gestures`: Lưu `vector(63)`.
- Bảng `custom_objects`: Lưu `vector(1280)`.

### 4. Tóm tắt quá trình xử lý 1 Frame (Camera loop)
Mỗi khung hình (~ 16ms):
1. `video` truyền khung hình vào `aiEngine.ts`.
2. Theo `activeMode`, Engine gọi lần lượt `faceService`, `handService`, `objectService`.
3. Nhận về tọa độ và Vector đặc trưng.
4. Gọi hàm `drawFaces`, `drawHands`, `drawObjects` để vẽ UI đè lên thẻ `<canvas>`.
5. Tính FPS và hiển thị.

---

## PHẦN 2: KIẾN THỨC VỀ TRÍ TUỆ NHÂN TẠO (AI)

Tài liệu này giải thích chi tiết các cơ chế, công nghệ và thuật toán AI được áp dụng bên dưới lớp giao diện.

### 1. Công nghệ Lõi
- **`@vladmandic/face-api`**: Chuyên biệt nhận diện khuôn mặt, tìm 68 điểm mốc, trích xuất vector 128 chiều.
- **`@mediapipe/tasks-vision`**: Dùng để phát hiện Đồ vật (EfficientDet-Lite) và 21 điểm mốc Bàn tay cực kỳ nhẹ và nhanh.

### 2. Nhận diện Khuôn mặt (Face Recognition)
- **Vector 128-Chiều (128-d Embedding)**: Khuôn mặt đi qua mạng Nơ-ron tích chập (CNN - MobileNetV1) trả về mảng 128 chiều mang tính chất đặc trưng duy nhất.
- **So khớp (Matching)**: Hệ thống tính **Khoảng cách Euclidean** (hoặc Cosine) giữa Vector Camera và Vector trong Database. Threshold < 0.6 sẽ kết luận là cùng một người.
- **68 Điểm mốc (Landmarks 68)**: Xác định mắt, mũi, miệng dùng để "căn chỉnh" (align) khuôn mặt chuẩn trước khi trích xuất vector.

### 3. Phân tích Bàn tay & Cử chỉ (Hand Landmarks & Gestures)
- **21 Khớp xương Bàn tay**: MediaPipe theo dõi 21 điểm 3D (cổ tay, ngón cái, ngón trỏ...).
- **Thuật toán Heuristic (11 Gestures)**: Dựa vào vị trí hình học đốt ngón tay để đoán cử chỉ (vd: "OK", "Bắn tim", "Rock On") thay vì dùng ML nặng nề (VD: Bắn tim = ngón cái chạm ngón trỏ trên trục X, ngón cái cao hơn trên trục Y).
- **Trích xuất Vector Cử chỉ (63-d Embedding)**: Lấy Cổ tay làm Gốc (0,0,0), tịnh tiến 20 điểm còn lại, chuẩn hóa tỷ lệ (chia cho max distance) và trải phẳng thành vector 63 chiều.

### 4. Nhận diện Vật thể (Object Detection)
Sử dụng **EfficientDet-Lite0**:
- Nhận diện 80 Classes phổ biến.
- **Confidence Score**: Lọc nhiễu với Threshold > 0.4.
- **Live Inventory**: Dùng Map/Dictionary để thống kê số lượng đối tượng và tỷ lệ Confidence cao nhất mỗi khung hình.

### 5. Thủ thuật UI - Xử lý lật gương (Mirror Flip Issue)
Webcam thường bị lật ngang bằng CSS (`transform: scaleX(-1)`) dẫn đến **chữ vẽ trên thẻ <canvas> bị lật ngược**.
Cách giải quyết bằng Toán học Ma trận (Matrix Transform):
1. Dùng `ctx.save()`.
2. `ctx.translate(anchorX, anchorY)` dời gốc tọa độ đến điểm neo phù hợp (đảo lại lề trái/phải).
3. `ctx.scale(-1, 1)` lật ngược trục X của Canvas lần 2 (CSS + Canvas = Chữ đọc được bình thường).
4. Vẽ Text và Background theo chiều dương (Positive X) của trục lật.
5. Dùng `ctx.restore()` để trả Canvas về trạng thái bình thường.

### 6. Pipeline AI Python (Batch & Offline ML)
Quy trình thiết lập ở thư mục `training/` để chạy dữ liệu lớn (`python training/pipeline.py`):
1. **Preprocessing**: Khử nhiễu, chuẩn hóa kích thước (resize ảnh thô, crop bằng Haar Cascade).
2. **Feature Extraction**: Đẩy ảnh qua Deep Learning lấy Vector đặc trưng (.pkl).
3. **Training**: Dùng các thuật toán phân lớp (SVM, KNN) để huấn luyện.

