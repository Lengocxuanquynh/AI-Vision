<div align="center">

# 🌟 AI Vision Studio
### Hệ Thống Thị Giác Máy Tính Đa Phương Thức Thời Gian Thực (Multimodal Real-Time Edge AI)

[![Next.js](https://img.shields.io/badge/Next.js-15.0+-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MediaPipe](https://img.shields.io/badge/Google-MediaPipe-00A67E?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

<br />

**AI Vision Studio** là một nền tảng thị giác máy tính toàn diện, kết hợp khả năng **suy luận AI trực tiếp trên trình duyệt (Edge AI - Zero Latency)** với **Quy trình Huấn luyện Mô hình Ngoại tuyến (Offline Python ML Pipeline)**. Hệ thống nhận diện đồng thời Khuôn mặt, Khớp xương bàn tay & Cử chỉ, và Đồ vật với tốc độ 60 FPS.

[Tính Năng Chính](#-tính-năng-nổi-bật) • [Kiến Trúc](#-kiến-trúc-hệ-thống) • [Cài Đặt & Chạy](#-cài-đặt--hướng-dẫn-chạy) • [Tài Liệu API](#-tài-liệu-api--cơ-sở-dữ-liệu) • [Lộ Trình](#-lộ-trình-phát-triển)

---

</div>

## 🚀 Tính Năng Nổi Bật

<table>
  <tr>
    <td width="33%" align="center">
      <h3>👤 Nhận Diện Khuôn Mặt</h3>
      <p align="left">
        • Bắt 68 điểm mốc sinh trắc học khuôn mặt.<br/>
        • Rút trích <b>Vector đặc trưng 128 chiều</b>.<br/>
        • So khớp khuôn mặt theo khoảng cách Euclid theo thời gian thực.<br/>
        • Hỗ trợ đăng ký và lưu trữ danh tính tức thì.
      </p>
    </td>
    <td width="33%" align="center">
      <h3>✋ Nhận Diện Bàn Tay & Cử Chỉ</h3>
      <p align="left">
        • Dựng bộ xương bàn tay 3D (21 Landmarks).<br/>
        • Nhận diện tự động <b>11 cử chỉ phổ biến</b> (OK, Bắn tim, Thích, Like, Rock On,...).<br/>
        • Trích xuất <b>Vector 63 chiều</b> chuẩn hóa tỷ lệ.<br/>
        • Cho phép người dùng "tự dạy" cử chỉ tay mới.
      </p>
    </td>
    <td width="33%" align="center">
      <h3>📦 Nhận Diện Đồ Vật</h3>
      <p align="left">
        • Dựa trên mô hình <b>EfficientDet-Lite0</b>.<br/>
        • Phân loại hơn 80 nhóm đồ vật đời sống.<br/>
        • Vẽ Bounding Box bo góc thông minh kèm màu sắc phân loại.<br/>
        • Bảng kiểm kê đồ vật trực tiếp (<b>Live Inventory</b>) theo frame.
      </p>
    </td>
  </tr>
</table>

- ⚡ **Siêu Tối Ưu (Zero Server Latency):** Toàn bộ quá trình Inference xử lý qua WebGL / WASM ngay trên Client, bảo mật hình ảnh người dùng tuyệt đối.
- 🎨 **Giao Diện Glassmorphism Hiện Đại:** Thiết kế Dark Mode cyberpunk sắc nét, trực quan hóa FPS và bộ đếm nhận diện động.
- 📐 **Toán Học Ma Trận Chống Lật Chữ:** Xử lý triệt để hiện tượng ngược chữ khi dùng Camera lật gương bằng phép biến đổi `ctx.scale(-1, 1)` ma trận 2D.

---

## 🏛 Kiến Trúc Hệ Thống (Architecture)

```text
               ┌─────────────────────────────────────────────────────────┐
               │                Next.js Web Application                  │
               └────────────────────────────┬────────────────────────────┘
                                            │
                    ┌───────────────────────┴───────────────────────┐
                    ▼                                               ▼
     ┌───────────────────────────────┐               ┌───────────────────────────────┐
     │      Client AI Services       │               │      Next.js REST API         │
     │  (WASM / WebGL Inference)     │               │    (Backend Route Handlers)   │
     │                               │               └──────────────┬────────────────┘
     │ • Face-API (128-d Vector)     │                              │
     │ • MediaPipe Hands (21 Joints) │                              ▼
     │ • MediaPipe Objects           │               ┌───────────────────────────────┐
     └───────────────────────────────┘               │     PostgreSQL + pgvector     │
                                                     │  (Similarity Vector Search)   │
                                                     └───────────────────────────────┘

───────────────────────────────────────────────────────────────────────────────────────────
               ┌─────────────────────────────────────────────────────────┐
               │           Python Offline ML Training Pipeline           │
               │         (Dataset → Preprocessing → Embed → Train)       │
               └─────────────────────────────────────────────────────────┘
```

---

## 🛠 Công Nghệ Sử Dụng (Tech Stack)

| Lĩnh Vực | Công Nghệ / Thư Viện | Mục Đích Sử Dụng |
| :--- | :--- | :--- |
| **Frontend Framework** | `Next.js 15+` / `React 19` | Xây dựng giao diện ứng dụng và quản lý State |
| **Styling & Icons** | `Tailwind CSS`, `Lucide React` | Giao diện phong cách kính (Glassmorphism), UI responsive |
| **Computer Vision (Web)** | `@vladmandic/face-api` | Nhận diện khuôn mặt & trích xuất 128-d descriptor |
| **Edge Machine Learning** | `@mediapipe/tasks-vision` | Nhận diện 21 khớp tay và phát hiện 80 lớp đồ vật |
| **Vector Database** | `PostgreSQL` + `pgvector` | Lưu trữ vector nhúng và tìm kiếm vector tương đồng |
| **Python ML Engine** | `OpenCV`, `NumPy`, `Scikit-Learn` | Pipeline xử lý ảnh hàng loạt và huấn luyện mô hình |

---

## 📦 Cài Đặt & Hướng Dẫn Chạy

### 1. Khởi chạy Ứng dụng Web (Frontend)

```bash
# 1. Clone dự án về máy
git clone https://github.com/your-username/testAIFace.git
cd testAIFace

# 2. Cài đặt các thư viện Node dependencies
npm install

# 3. Khởi động môi trường phát triển (Dev Server)
npm run dev
```
👉 Mở trình duyệt và truy cập: **[http://localhost:3000](http://localhost:3000)**

---

### 2. Khởi chạy Pipeline Huấn luyện AI (Python)

```bash
# 1. Di chuyển vào thư mục và tạo môi trường ảo
python -m venv venv
source venv/bin/activate  # Trên Windows: venv\Scripts\activate

# 2. Cài đặt các thư viện Python
pip install -r training/requirements.txt

# 3. Chạy Pipeline theo từng tác vụ mong muốn:
python training/pipeline.py --task face    # Huấn luyện Khuôn mặt
python training/pipeline.py --task hand    # Huấn luyện Cử chỉ tay
python training/pipeline.py --task object  # Huấn luyện Đồ vật
python training/pipeline.py --task all     # Huấn luyện Toàn bộ
```

---

## 📂 Cấu Trúc Thư Mục (Project Structure)

```text
testAIFace/
├── src/
│   ├── app/                      # Next.js App Router & REST API Routes
│   ├── components/               # React Components (Camera, UI Panels, Stats)
│   ├── lib/backend/              # Database adapter & PostgreSQL Schema
│   └── services/ai/              # Lõi điều phối AI Engine (Face, Hand, Object)
├── training/                     # Mã nguồn quy trình ML Training bằng Python
│   ├── dataset/                  # Dữ liệu ảnh thô & mẫu vector
│   ├── preprocessing/            # Cắt cúp & Chuẩn hóa dữ liệu
│   ├── embedding/                # Trích xuất đặc trưng toán học
│   ├── training/                 # Huấn luyện bộ phân loại
│   └── pipeline.py               # Script thực thi tự động
├── PROJECT_AI_DOCUMENTATION.md   # Tài liệu chuyên sâu về cơ chế AI
├── PROJECT_STRUCTURE.md          # Tài liệu chi tiết cấu trúc dự án
└── README.md                     # Tài liệu giới thiệu tổng quan dự án
```

---

## 🔮 Lộ Trình Phát Triển (Roadmap)

- [x] Tái cấu trúc mã nguồn theo chuẩn phân tầng (Layered Architecture).
- [x] Tích hợp bộ nhận diện đa phương thức (Face, 21-Joint Hand, Object).
- [x] Giải quyết vấn đề lật chữ Canvas bằng Matrix Translation.
- [x] Xây dựng Database Schema hỗ trợ Vector Search (`pgvector`).
- [ ] Đưa luồng tính toán AI vào **Web Worker / OffscreenCanvas** để đạt 120 FPS.
- [ ] Tích hợp camera giám sát qua luồng **RTSP / WebRTC** (Hỗ trợ ESP32-CAM).
- [ ] Mở rộng nhận diện cử chỉ động theo chuỗi thời gian (Dynamic Gesture Transformer).

---

## 📄 Bản Quyền & Đóng Góp (License & Contributing)

Dự án được phân phối dưới giấy phép **MIT License**. Mọi đóng góp (Pull Request, Báo cáo lỗi, Đề xuất tính năng) đều được chào đón!

<div align="center">
  <sub>Được phát triển với niềm đam mê dành cho Trí tuệ Nhân tạo & Thị giác Máy tính 🚀</sub>
</div>
