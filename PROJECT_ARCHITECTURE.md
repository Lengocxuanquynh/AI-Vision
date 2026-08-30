# Tài liệu Kiến trúc Dự án AI Vision Studio

Hệ thống AI Vision Studio được xây dựng dựa trên kiến trúc phân tầng chuyên nghiệp, tách biệt rõ ràng giữa **Ứng dụng Production (Next.js/React)** và **Quy trình Huấn luyện Mô hình Ngoại tuyến (Python Training Pipeline)**.

---

## 1. Sơ đồ Kiến trúc Tổng quan (Architecture Diagram)

```text
Next.js (Web Application)
│
├── UI Components                 (ModeSelector, StatsOverlay, FaceManager)
├── Camera Stream                 (useCamera hook, CameraStream viewport)
├── AI Services (Client-side)
│   ├── Face                      (Face-API.js, 128-d descriptor, Landmark68)
│   ├── Object                    (MediaPipe EfficientDet-Lite0)
│   └── Hand                      (MediaPipe HandLandmarker, Gesture detection)
│
└── API Routes (Next.js Backend)
       │
       ↓
   Backend Services
       │
       ├── Face Recognition        (Vector distance calculation, Face matcher)
       ├── User Management         (CRUD người dùng)
       └── Database Adapter
              │
              ↓
          PostgreSQL (Hỗ trợ extension pgvector)


Python Training Pipeline (Offline / Batch Processing)
│
├── Dataset                       (Dữ liệu ảnh khuôn mặt thô)
├── Preprocessing                 (Haar Cascade face detection, Crop & Resize 160x160)
├── Embedding                     (Trích xuất vector đặc trưng 128-d)
├── Training                      (Huấn luyện bộ phân loại / centroid vectors)
└── Models                        (Lưu trữ artifacts & model configs)
```

---

## 2. Chi tiết Cấu trúc Thư mục (Project Directory Tree)

```text
testAIFace/
├── src/                                  # Mã nguồn ứng dụng Next.js
│   ├── app/                              # Next.js App Router
│   │   ├── api/                          # REST API Endpoints
│   │   │   ├── face/
│   │   │   │   ├── recognize/route.ts    # POST: So khớp nhận diện vector khuôn mặt
│   │   │   │   └── register/route.ts     # POST: Đăng ký lưu trữ vector khuôn mặt
│   │   │   └── users/
│   │   │       └── route.ts              # GET, POST: Quản lý người dùng
│   │   ├── globals.css                   # Glassmorphism theme & CSS styles
│   │   ├── layout.tsx                    # Root Layout
│   │   └── page.tsx                      # Main Page
│   │
│   ├── components/                       # UI & View Components
│   │   ├── camera/
│   │   │   ├── CameraStream.tsx          # Video element & Canvas overlay renderer
│   │   │   └── useCamera.ts              # Custom hook điều khiển luồng WebCam
│   │   ├── ui/
│   │   │   ├── FaceManager.tsx           # Form đăng ký & danh sách khuôn mặt đã lưu
│   │   │   ├── ModeSelector.tsx          # Tab chuyển đổi chế độ AI & FPS badge
│   │   │   └── StatsOverlay.tsx          # Thống kê thời gian thực (Mặt, Tay, Đồ vật)
│   │   └── CameraView.tsx                # Component điều phối chính (Orchestrator)
│   │
│   ├── lib/
│   │   └── backend/                      # Backend Services & Database
│   │       ├── db/
│   │       │   ├── client.ts             # Database pool & in-memory fallback
│   │       │   └── schema.sql            # PostgreSQL + pgvector schema definition
│   │       └── services/
│   │           ├── faceService.ts        # Thuật toán tính khoảng cách vector Euclid / Cosine
│   │           └── userService.ts        # Nghiệp vụ quản lý thông tin User
│   │
│   └── services/
│       └── ai/                           # AI Services Layer
│           ├── aiEngine.ts               # Bộ điều phối chung vòng lặp nhận diện đa mô hình
│           ├── types.ts                  # Định nghĩa kiểu dữ liệu TypeScript cho AI
│           ├── face/
│           │   ├── faceDrawing.ts        # Vẽ khung, 68 mốc măt & nhãn tên
│           │   └── faceService.ts        # Quản lý nạp Face-API.js & FaceMatcher
│           ├── object/
│           │   ├── objectDrawing.ts      # Vẽ bounding box & nhãn phân loại vật thể
│           │   └── objectService.ts      # Quản lý MediaPipe ObjectDetector
│           └── hand/
│               ├── handDrawing.ts        # Vẽ khớp xương tay & nhãn cử chỉ
│               └── handService.ts        # MediaPipe HandLandmarker & giải thuật nhận diện cử chỉ
│
├── training/                             # Quy trình Offline ML Training (Python)
│   ├── dataset/                          # Thư mục chứa ảnh gốc (dataset/<tên_người>/*.jpg)
│   ├── preprocessing/
│   │   └── preprocess_faces.py           # Tiền xử lý: Phát hiện, cắt và resize 160x160
│   ├── embedding/
│   │   └── extract_embeddings.py         # Trích xuất vector đặc trưng từ ảnh khuôn mặt
│   ├── training/
│   │   └── train_classifier.py           # Huấn luyện bộ phân loại khuôn mặt
│   ├── models/                           # Thư mục chứa model & configs xuất ra
│   ├── pipeline.py                       # Script chạy trọn gói toàn bộ pipeline
│   └── requirements.txt                  # Các thư viện Python phụ thuộc
│
├── package.json                          # Thư viện Frontend phụ thuộc
├── tsconfig.json                         # Cấu hình TypeScript
└── next.config.ts                        # Cấu hình Next.js
```

---

## 3. Luồng Hoạt động (Data & AI Pipeline Flow)

### 3.1. Luồng Real-time Inference trên Client:
1. `useCamera` mở stream webcam người dùng và gán vào `<video>`.
2. `CameraView` kích hoạt vòng lặp `requestAnimationFrame`.
3. `aiEngine.processFrame` điều phối song song các dịch vụ theo chế độ người dùng chọn:
   - **Face:** Face-API trích xuất vector 128 chiều $\rightarrow$ `FaceMatcher` so khớp khoảng cách $\rightarrow$ `drawFaces` vẽ lên canvas.
   - **Object:** MediaPipe ObjectDetector phát hiện vật thể $\rightarrow$ `drawObjects` vẽ khung lên canvas.
   - **Hand:** MediaPipe HandLandmarker bắt 21 khớp xương $\rightarrow$ `analyzeGestures` tính cử chỉ $\rightarrow$ `drawHands` vẽ khung xương.
4. `StatsOverlay` cập nhật số lượng phát hiện; `ModeSelector` cập nhật FPS.

### 3.2. Luồng Huấn luyện Ngoại tuyến (Offline Training):
```bash
# Chạy toàn bộ quy trình Offline ML
python training/pipeline.py
```
- Bước 1 (`preprocessing`): Quét ảnh trong `training/dataset/`, dùng Haar Cascade cắt đúng khuôn mặt và resize về chuẩn $160 \times 160$ px.
- Bước 2 (`embedding`): Trích xuất vector đặc trưng và lưu vào `training/models/embeddings.json`.
- Bước 3 (`training`): Huấn luyện và tính toán centroid vector, xuất cấu hình phân loại vào `training/models/classifier_config.json`.
