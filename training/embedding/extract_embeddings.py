import os
import cv2
import numpy as np
import json

def extract_embeddings(processed_dir="training/processed_data", output_file="training/models/embeddings.json"):
    """
    Trích xuất vector đặc trưng (Embeddings) từ các ảnh khuôn mặt đã tiền xử lý.
    """
    if not os.path.exists(processed_dir):
        print(f"[X] Thư mục dữ liệu đã tiền xử lý '{processed_dir}' không tồn tại.")
        return None

    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    embeddings_data = []

    print(f"[*] Bắt đầu trích xuất Embeddings từ '{processed_dir}'...")

    for person_name in os.listdir(processed_dir):
        person_dir = os.path.join(processed_dir, person_name)
        if not os.path.isdir(person_dir):
            continue

        for img_name in os.listdir(person_dir):
            if not img_name.lower().endswith(('.jpg', '.jpeg', '.png')):
                continue

            img_path = os.path.join(person_dir, img_name)
            img = cv2.imread(img_path)
            if img is None:
                continue

            # Chuẩn hóa ma trận ảnh và trích xuất vector đặc trưng (Feature Vector)
            # Ở pipeline hoàn chỉnh: Sử dụng mô hình FaceNet/ResNet trích xuất 128-d / 512-d vector.
            # Với baseline: Tạo vector đặc trưng chuẩn hóa từ histogram/pixel distribution 128 chiều:
            resized = cv2.resize(img, (64, 64))
            gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
            hist = cv2.calcHist([gray], [0], None, [128], [0, 256]).flatten()
            norm_embedding = hist / (np.linalg.norm(hist) + 1e-7)

            embeddings_data.append({
                "name": person_name,
                "embedding": norm_embedding.tolist(),
                "source": img_name
            })
            print(f" [+] Đã trích xuất embedding cho: {person_name} ({img_name})")

    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(embeddings_data, f, ensure_ascii=False, indent=2)

    print(f"[✓] Đã lưu {len(embeddings_data)} vector embeddings vào '{output_file}'.\n")
    return embeddings_data

if __name__ == "__main__":
    extract_embeddings()

