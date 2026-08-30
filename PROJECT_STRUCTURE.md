# CẤU TRÚC CHI TIẾT TOÀN BỘ DỰ ÁN (PROJECT STRUCTURE)

Tài liệu này mô tả chi tiết cây thư mục, vai trò của từng tầng kiến trúc, chức năng của từng file và luồng tương tác giữa các thành phần trong dự án **AI Vision Studio**.

---

## 1. SƠ ĐỒ CÂY THƯ MỤC TỔNG THỂ

```text
testAIFace/
├── public/                               # Tài nguyên tĩnh (Mô hình, icon, ảnh)
│   └── models/                           # Trọng số mô hình Face-API (SSD Mobilenet, Landmark, Descriptor)
│
├── src/                                  # Toàn bộ mã nguồn ứng dụng Web (Next.js)
│   ├── app/                              # Next.js App Router
│   │   ├── api/                          # REST API Endpoints kết nối Backend
│   │   │   ├── face/
│   │   │   │   ├── register/route.ts     # POST: Đăng ký vector khuôn mặt (128-d)
│   │   │   │   └── recognize/route.ts    # POST: So khớp nhận diện khuôn mặt
│   │   │   ├── gestures/
│   │   │   │   ├── register/route.ts     # POST: Đăng ký vector cử chỉ tay tùy biến (63-d)
│   │   │   │   └── recognize/route.ts    # POST: So khớp nhận diện cử chỉ
│   │   │   ├── objects/
│   │   │   │   ├── register/route.ts     # POST: Đăng ký vector đặc trưng đồ vật (1280-d)
│   │   │   │   └── recognize/route.ts    # POST: So khớp nhận diện đồ vật
│   │   │   └── users/
│   │   │       └── route.ts              # GET, POST: Quản lý người dùng
│   │   ├── globals.css                   # Định nghĩa Glassmorphism theme, animation, Tailwind CSS
│   │   ├── layout.tsx                    # Root Layout bọc toàn bộ ứng dụng
│   │   └── page.tsx                      # Trang chủ hiển thị Header và CameraView
│   │
│   ├── components/                       # Các khối giao diện người dùng (UI Components)
│   │   ├── camera/
│   │   │   ├── CameraStream.tsx          # Viewport chứa thẻ <video> và <canvas> đè lên
│   │   │   └── useCamera.ts              # Custom Hook xin quyền và bắt luồng MediaStream/Webcam
│   │   ├── ui/
│   │   │   ├── FaceManager.tsx           # Form nhập tên & danh sách khuôn mặt đã lưu
│   │   │   ├── GestureManager.tsx        # Form lưu vector cử chỉ tay tùy biến (63-d)
│   │   │   ├── ObjectInventory.tsx       # Bảng thống kê số lượng và độ tin cậy đồ vật real-time
│   │   │   ├── ModeSelector.tsx          # Thanh công cụ chuyển chế độ (All, Face, Hand, Object) & FPS
│   │   │   └── StatsOverlay.tsx          # 3 thẻ đếm số lượng Face/Hand/Object xuất hiện
│   │   └── CameraView.tsx                # Component điều phối chính: chạy vòng lặp AnimationFrame
│   │
│   ├── lib/
│   │   └── backend/                      # Tầng xử lý Logic Nghiệp vụ & Cơ sở dữ liệu
│   │       ├── db/
│   │       │   ├── client.ts             # Database Adapter (Hỗ trợ PostgreSQL pool & Mock InMemory)
│   │       │   └── schema.sql            # Định nghĩa bảng SQL + Extension PGVECTOR
│   │       └── services/
│   │           ├── faceService.ts        # Thuật toán tính khoảng cách vector Euclid / Cosine
│   │           └── userService.ts        # Nghiệp vụ quản lý thông tin User
│   │
│   └── services/
│       └── ai/                           # Tầng AI Services Trình duyệt (Client-side AI)
│           ├── aiEngine.ts               # Bộ não điều phối chạy song song các mô hình AI
│           ├── types.ts                  # Toàn bộ Interface & Type định nghĩa dữ liệu AI
│           ├── face/
│           │   ├── faceDrawing.ts        # Vẽ khung, 68 điểm mốc, lật ma trận in tên tiếng Việt
│           │   └── faceService.ts        # Quản lý nạp model Face-API & bộ so khớp FaceMatcher
│           ├── hand/
│           │   ├── handDrawing.ts        # Vẽ 21 khớp xương, đường nối glow, lật ma trận in cử chỉ
│           │   └── handService.ts        # MediaPipe HandLandmarker, 11 cử chỉ & trích xuất vector 63-d
│           └── object/
│               ├── objectDrawing.ts      # Vẽ Bounding Box phân loại màu, thanh confidence bar
│               └── objectService.ts      # MediaPipe EfficientDet-Lite0 & tổng hợp Live Inventory
│
├── training/                             # Quy trình huấn luyện học máy ngoại tuyến (Python Offline ML)
│   ├── dataset/                          # Dữ liệu huấn luyện
│   │   ├── faces/                        # Ảnh khuôn mặt thô và đã xử lý
│   │   ├── hands/                        # Dữ liệu mẫu vector cử chỉ tay (JSON)
│   │   └── objects/                      # Ảnh các đồ vật theo từng thư mục phân loại
│   ├── preprocessing/                    # Tiền xử lý dữ liệu thô
│   │   ├── preprocess_faces.py           # Dùng Haar Cascade cắt mặt & resize về 160x160
│   │   ├── preprocess_hands.py           # Chuẩn hóa các vector mốc xương tay
│   │   └── preprocess_objects.py         # Resize ảnh đồ vật về chuẩn 224x224
│   ├── embedding/                        # Trích xuất đặc trưng toán học
│   │   ├── extract_embeddings.py         # Trích xuất 128-d vector khuôn mặt
│   │   ├── extract_hand_embeddings.py    # Trích xuất 63-d vector bàn tay
│   │   └── extract_object_features.py    # Trích xuất 1280-d vector đồ vật
│   ├── training/                         # Huấn luyện mô hình phân loại (Classifiers)
│   │   ├── train_classifier.py           # Huấn luyện bộ phân loại khuôn mặt
│   │   ├── train_gesture_classifier.py   # Huấn luyện bộ phân loại cử chỉ
│   │   └── train_object_classifier.py    # Huấn luyện bộ phân loại đồ vật
│   ├── models/                           # Nơi lưu trữ file mô hình (.pkl) sau khi train
│   ├── pipeline.py                       # CLI tổng điều khiển chạy pipeline: --task face/hand/object/all
│   └── requirements.txt                  # Các thư viện Python cần thiết (opencv, numpy, scikit-learn)
│
├── PROJECT_AI_DOCUMENTATION.md           # Tài liệu tổng hợp kiến trúc & AI
├── PROJECT_STRUCTURE.md                  # Tài liệu cấu trúc cây thư mục (File này)
├── package.json                          # Cấu hình dự án Next.js và các npm dependencies
└── tsconfig.json                         # Cấu hình TypeScript
```

---

## 2. PHÂN TÍCH VAI TRÒ CÁC TẦNG KIẾN TRÚC

### Tầng 1: Client UI & Camera Stream (`src/components/`)
- **Nhiệm vụ:** Trình chiếu video từ webcam người dùng, lắng nghe các tương tác (chọn tab, đăng ký tên, xem số lượng vật thể).
- **Điểm nổi bật:** `CameraView.tsx` chỉ đóng vai trò nhạc trưởng điều phối, không chứa code vẽ hoặc code AI phức tạp, giúp code sạch và dễ bảo trì.

### Tầng 2: Client AI Services (`src/services/ai/`)
- **Nhiệm vụ:** Tách biệt hoàn toàn logic AI khỏi React UI.
- `aiEngine.ts`: Nhận frame video từ Camera, chuyển cho từng service (`faceService`, `handService`, `objectService`) phân tích, sau đó gọi các module vẽ (`*Drawing.ts`) để render đồ họa lên Canvas.

### Tầng 3: Backend & Database (`src/lib/backend/` & `src/app/api/`)
- **Nhiệm vụ:** Cung cấp các API chuẩn RESTful để lưu trữ và truy vấn vector đặc trưng.
- `schema.sql`: Tận dụng extension `pgvector` trong PostgreSQL để lưu các vector đặc trưng `vector(128)` (Khuôn mặt), `vector(63)` (Cử chỉ), `vector(1280)` (Đồ vật).

### Tầng 4: Python Training Pipeline (`training/`)
- **Nhiệm vụ:** Môi trường Batch-processing độc lập chuyên xử lý dữ liệu ảnh lớn, huấn luyện các bộ phân loại Machine Learning để tái sử dụng.

