# Tài liệu Cấu trúc & Kiến trúc Dự án AI Vision Studio

Dự án này là một ứng dụng web nhận diện thời gian thực kết hợp giữa **Next.js (React/TypeScript)** phục vụ giao diện người dùng và **Python/OpenCV** dùng cho chuẩn bị dữ liệu huấn luyện khuôn mặt.

---

## 1. Tổng quan Cấu trúc Thư mục (Project Directory Tree)

Dưới đây là sơ đồ cấu trúc tổng thể của dự án:

```text
testAIFace/
├── src/                         # Mã nguồn ứng dụng Frontend (Next.js)
│   ├── app/                     # Next.js App Router
│   │   ├── globals.css          # Định nghĩa giao diện, hiệu ứng CSS
│   │   ├── layout.tsx           # Layout dùng chung cho toàn ứng dụng
│   │   └── page.tsx             # Trang chính (AI Vision Studio Dashboard)
│   └── components/              # Các thành phần React UI
│       └── CameraView.tsx       # Component xử lý Camera & nhận diện AI chính
├── training/                    # Phần xử lý và chuẩn bị dữ liệu AI (Python)
│   ├── dataset/                 # Dữ liệu ảnh khuôn mặt gốc của người dùng
│   │   └── instructions.txt     # Hướng dẫn chuẩn bị dataset
│   ├── scripts/                 # Scripts Python tiền xử lý ảnh
│   │   └── preprocess_faces.py  # Script phát hiện, cắt và chuẩn hóa khuôn mặt
│   └── models/                  # Nơi lưu trữ các mô hình AI sau khi huấn luyện (trống)
├── package.json                 # Định nghĩa thư viện Frontend phụ thuộc
├── tsconfig.json                # Cấu hình TypeScript
└── next.config.ts               # Cấu hình dự án Next.js
```

---

## 2. Chi tiết cấu trúc phần Frontend (Web App)

Phần Web App sử dụng **Next.js 15** để xây dựng ứng dụng Web chạy nhận diện thời gian thực thông qua Web Camera.

### 2.1. [page.tsx](file:///Users/chloe/Documents/Project/IOT+AI/testAIFace/src/app/page.tsx)
Trang chính tải động (Dynamic Import) component `CameraView` ở phía client-side (`ssr: false`) để tránh lỗi render camera trên server side. Nó thiết lập tiêu đề "AI Vision Studio" và bọc component Camera vào một khung thẻ kính mờ (Glassmorphism card).

### 2.2. [CameraView.tsx](file:///Users/chloe/Documents/Project/IOT+AI/testAIFace/src/components/CameraView.tsx)
Đây là **Trọng tâm xử lý AI thời gian thực** của ứng dụng Frontend. Nó tích hợp 3 tính năng nhận diện chính:

1. **Nhận diện Đồ vật (Object Detection):**
   - Sử dụng **MediaPipe Object Detector** tải từ CDN với model `efficientdet_lite0.tflite`.
   - Phát hiện các vật thể phổ biến (điện thoại, cốc, ghế, v.v.) và vẽ khung bao màu lục (Cyan).

2. **Nhận diện Khuôn mặt (Face Recognition):**
   - Sử dụng thư viện `@vladmandic/face-api` (Face-API.js).
   - Tải 3 mô hình từ CDN: `tinyFaceDetector` (phát hiện khuôn mặt), `faceLandmark68Net` (tìm 68 điểm mốc trên mặt), và `faceRecognitionNet` (trích xuất đặc trưng vector khuôn mặt).
   - Cho phép người dùng nhập tên và bấm nút **"Lưu"** để đăng ký khuôn mặt hiện tại (lưu dưới dạng Vector `Float32Array` vào `localStorage`).
   - Khi nhận diện, so khớp vector mặt hiện tại với cơ sở dữ liệu đã lưu bằng thuật toán tính khoảng cách vector Euclid (`FaceMatcher` với ngưỡng sai số 0.6). Nếu khớp sẽ hiển thị tên người, nếu không sẽ hiển thị "Người lạ".

3. **Nhận diện Ngón tay & Cử chỉ (Hand Landmarker & Gesture):**
   - Sử dụng **MediaPipe Hand Landmarker** (`hand_landmarker.task`).
   - Xác định 21 điểm mốc xương bàn tay để vẽ khung bàn tay.
   - Nhận diện các cử chỉ đơn giản dựa trên số lượng ngón tay mở lên (ví dụ: Chào bạn 🖐️, Nắm đấm ✊, Chiến thắng ✌️, Số 1 ☝️).

---

## 3. Chi tiết cấu trúc phần Huấn luyện (Training & Dataset)

Thư mục `training` dùng để lưu trữ và tiền xử lý dữ liệu trước khi huấn luyện các mô hình nhận diện khuôn mặt nâng cao hơn.

### 3.1. [dataset/](file:///Users/chloe/Documents/Project/IOT+AI/testAIFace/training/dataset)
Thư mục chứa ảnh khuôn mặt gốc của từng người được chia theo cấu trúc:
- `dataset/ten_nguoi_A/img1.jpg`, `img2.jpg`...
- `dataset/ten_nguoi_B/img1.jpg`...
*Lưu ý: Hướng dẫn chi tiết đã được viết sẵn trong file [instructions.txt](file:///Users/chloe/Documents/Project/IOT+AI/testAIFace/training/dataset/instructions.txt).*

### 3.2. [preprocess_faces.py](file:///Users/chloe/Documents/Project/IOT+AI/testAIFace/training/scripts/preprocess_faces.py)
Script Python tự động hóa bước tiền xử lý ảnh khuôn mặt:
- Sử dụng thuật toán **Haar Cascade** của thư viện OpenCV (`cv2.CascadeClassifier`) để tự động tìm vùng chứa khuôn mặt trong ảnh gốc tại thư mục `dataset/`.
- Cắt lấy phần khuôn mặt (Face Cropping).
- Chuẩn hóa kích thước (Resize) về kích thước chuẩn **160x160 pixels** (đáp ứng định dạng đầu vào chuẩn của các mô hình Facenet/AI).
- Lưu kết quả đã làm sạch và chuẩn hóa vào thư mục `processed_data/` phục vụ cho việc huấn luyện lấy vector đặc trưng (Embeddings) tiếp theo (thường được mang lên Google Colab hoặc server huấn luyện).

---

## 4. Quy trình Hoạt động & Luồng dữ liệu (Data Flow)

```mermaid
graph TD
    A[Camera Client] -->|Stream Frame| B(CameraView.tsx)
    B -->|Mode: Object| C[MediaPipe ObjectDetector]
    B -->|Mode: Hand| D[MediaPipe HandLandmarker]
    B -->|Mode: Face| E[Face-API.js]
    
    E -->|Register Face| F[(Local Storage)]
    F -->|Load Face Database| E
    
    G[Ảnh Gốc dataset/] -->|Chạy Python Script| H[preprocess_faces.py]
    H -->|Cắt khuôn mặt & Resize 160x160| I[processed_data/]
```

---

## 5. Chi tiết các Mô hình AI trong Dự án (AI Models Specification)

Dự án này tích hợp và sử dụng các mô hình AI sau để thực hiện các nhiệm vụ phát hiện, phân tích và nhận diện:

### 5.1. Nhóm mô hình chạy phía Client (Web Browser)

Các mô hình này được tải trực tiếp từ CDN về trình duyệt của người dùng để chạy suy luận thời gian thực (Real-time Inference) bằng CPU/GPU của Client.

#### 1. Mô hình Nhận diện Vật thể (Object Detection)
* **Tên mô hình:** `EfficientDet-Lite0`
* **Nguồn/Thư viện:** Google MediaPipe (chạy định dạng `.tflite`).
* **Đường dẫn tải:** `https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite`
* **Đặc điểm:** Mô hình được tối ưu hóa trọng số dạng Float16 gọn nhẹ, độ trễ cực thấp, phù hợp chạy trực tiếp trên trình duyệt thiết bị di động và máy tính qua WebGL/WebGPU.

#### 2. Mô hình Nhận diện Khung xương Bàn tay (Hand Landmark Detection)
* **Tên mô hình:** `Hand Landmarker`
* **Nguồn/Thư viện:** Google MediaPipe (chạy định dạng `.task`).
* **Đường dẫn tải:** `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`

       8   12  16  20
       |   |   |   |
       7   11  15  19
   4   |   |   |   |
   |   6   10  14  18
   3   \   |   /   /
    \   5--9--13-17
     2 /        /
      \        /
       1      /
        \    /
         \  /
          0 (Cổ tay - Wrist)


```mermaid
graph TD
    %% Khớp cổ tay
    WRIST[0: Wrist / Cổ tay]
    
    %% Ngón cái
    THUMB_CMC[1: Thumb CMC] --> THUMB_MCP[2: Thumb MCP]
    THUMB_MCP --> THUMB_IP[3: Thumb IP]
    THUMB_IP --> THUMB_TIP[4: Thumb Tip / Ngón cái]
    WRIST --> THUMB_CMC
    
    %% Ngón trỏ
    INDEX_MCP[5: Index MCP] --> INDEX_PIP[6: Index PIP]
    INDEX_PIP --> INDEX_DIP[7: Index DIP]
    INDEX_DIP --> INDEX_TIP[8: Index Tip / Ngón trỏ]
    WRIST --> INDEX_MCP
    
    %% Ngón giữa
    MIDDLE_MCP[9: Middle MCP] --> MIDDLE_PIP[10: Middle PIP]
    MIDDLE_PIP --> MIDDLE_DIP[11: Middle DIP]
    MIDDLE_DIP --> MIDDLE_TIP[12: Middle Tip / Ngón giữa]
    WRIST --> MIDDLE_MCP
    
    %% Ngón áp út
    RING_MCP[13: Ring MCP] --> RING_PIP[14: Ring PIP]
    RING_PIP --> RING_DIP[15: Ring DIP]
    RING_DIP --> RING_TIP[16: Ring Tip / Ngón áp út]
    WRIST --> RING_MCP
    
    %% Ngón út
    PINKY_MCP[17: Pinky MCP] --> PINKY_PIP[18: Pinky PIP]
    PINKY_PIP --> PINKY_DIP[19: Pinky DIP]
    PINKY_DIP --> PINKY_TIP[20: Pinky Tip / Ngón út]
    WRIST --> PINKY_MCP

    %% Liên kết giữa các khớp gốc bàn tay
    INDEX_MCP --- MIDDLE_MCP
    MIDDLE_MCP --- RING_MCP
    RING_MCP --- PINKY_MCP
    
    classDef tips fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#fff;
    classDef wrist fill:#3b82f6,stroke:#1d4ed8,stroke-width:2px,color:#fff;
    class THUMB_TIP,INDEX_TIP,MIDDLE_TIP,RING_TIP,PINKY_TIP tips;
    class WRIST wrist;
```



#### 3. Bộ mô hình Nhận diện & So khớp Khuôn mặt (Face Recognition Suite)
* **Thư viện:** Face-API.js (`@vladmandic/face-api`) chạy trên TensorFlow.js.
* **Đường dẫn tải gốc:** `https://vladmandic.github.io/face-api/model/`
* **Gồm 3 mô hình con:**
  1. **Tiny Face Detector:** Mô hình CNN siêu nhỏ gọn để phát hiện nhanh vị trí và khung bao khuôn mặt (Bounding Box).
  2. **Face Landmark 68 Net:** Xác định vị trí cụ thể của **68 điểm mốc đặc trưng** trên khuôn mặt (mắt, mũi, miệng, cằm, chân mày) nhằm chuẩn hóa tư thế khuôn mặt.
  3. **Face Recognition Net:** Trích xuất đặc trưng của khuôn mặt thành một vector **128 chiều (128-dimensional embedding vector)**. Vector này sẽ được so sánh khoảng cách Euclid (Euclidean Distance) để nhận diện người quen hay người lạ.

---

### 5.2. Mô hình chạy phía Server/Script tiền xử lý (Python)

#### 1. Bộ phát hiện khuôn mặt nhanh (Haar Cascade Face Detector)
* **Tên thuật toán/Mô hình:** Haar Cascade Classifier (`haarcascade_frontalface_default.xml`).
* **Nguồn/Thư viện:** OpenCV (`cv2.data.haarcascades`).
* **Đặc điểm:** Phương pháp truyền thống dựa trên các đặc trưng Haar. Rất nhanh, không yêu cầu phần cứng mạnh (không cần GPU), phù hợp để lọc nhanh và tự động cắt khuôn mặt (Face Cropping) từ ảnh tĩnh gốc trong tệp ảnh trước khi đưa vào các bước huấn luyện sâu hơn.

