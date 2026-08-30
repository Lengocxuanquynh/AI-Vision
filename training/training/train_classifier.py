import os
import json
import numpy as np

def train_classifier(embeddings_file="training/models/embeddings.json", model_output="training/models/classifier_config.json"):
    """
    Huấn luyện mô hình phân loại / tính tâm vector (Centroid) cho từng người từ vector embeddings.
    """
    if not os.path.exists(embeddings_file):
        print(f"[X] Không tìm thấy file embeddings '{embeddings_file}'.")
        return False

    with open(embeddings_file, "r", encoding="utf-8") as f:
        data = json.load(f)

    if not data:
        print("[X] Dữ liệu embeddings rỗng.")
        return False

    print(f"[*] Đang huấn luyện bộ phân loại từ {len(data)} mẫu dữ liệu...")

    # Nhóm vector theo từng người
    person_vectors = {}
    for item in data:
        name = item["name"]
        vec = np.array(item["embedding"])
        if name not in person_vectors:
            person_vectors[name] = []
        person_vectors[name].append(vec)

    # Tính vector trung bình (Centroid) và độ tin cậy cho từng người
    trained_model = {}
    for name, vectors in person_vectors.items():
        centroid = np.mean(vectors, axis=0)
        norm_centroid = centroid / (np.linalg.norm(centroid) + 1e-7)
        trained_model[name] = {
            "samples_count": len(vectors),
            "centroid_vector": norm_centroid.tolist(),
        }
        print(f" [✓] Đã huấn luyện mẫu nhận diện cho: '{name}' ({len(vectors)} ảnh)")

    with open(model_output, "w", encoding="utf-8") as f:
        json.dump(trained_model, f, ensure_ascii=False, indent=2)

    print(f"[✓] Đã hoàn tất huấn luyện và xuất cấu hình mô hình tại: '{model_output}'.\n")
    return True

if __name__ == "__main__":
    train_classifier()

