import os
import cv2

def preprocess_faces(dataset_dir="training/dataset", output_dir="training/processed_data", target_size=(160, 160)):
    """
    Tự động phát hiện, cắt và chuẩn hóa kích thước ảnh khuôn mặt từ dataset gốc.
    """
    if not os.path.exists(dataset_dir):
        print(f"[X] Thư mục dữ liệu nguồn '{dataset_dir}' không tồn tại.")
        return 0

    # Tải Haar Cascade Classifier phát hiện khuôn mặt của OpenCV
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)

    if face_cascade.empty():
        print("[X] Không thể nạp Haar Cascade classifier từ OpenCV.")
        return 0

    os.makedirs(output_dir, exist_ok=True)
    total_processed = 0

    print(f"[*] Bắt đầu tiền xử lý dữ liệu khuôn mặt: '{dataset_dir}' -> '{output_dir}'...")

    for person_name in os.listdir(dataset_dir):
        person_dir = os.path.join(dataset_dir, person_name)
        if not os.path.isdir(person_dir):
            continue

        output_person_dir = os.path.join(output_dir, person_name)
        os.makedirs(output_person_dir, exist_ok=True)

        for img_name in os.listdir(person_dir):
            img_path = os.path.join(person_dir, img_name)
            img = cv2.imread(img_path)
            if img is None:
                continue

            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(30, 30)
            )

            for i, (x, y, w, h) in enumerate(faces):
                # Cắt vùng khuôn mặt
                face_crop = img[y:y+h, x:x+w]
                # Resize về 160x160 pixels
                resized_face = cv2.resize(face_crop, target_size, interpolation=cv2.INTER_AREA)

                output_filename = f"{os.path.splitext(img_name)[0]}_face_{i+1}.jpg"
                output_path = os.path.join(output_person_dir, output_filename)
                cv2.imwrite(output_path, resized_face)
                total_processed += 1
                print(f" [+] Đã xử lý & lưu: {output_path}")

    print(f"[✓] Hoàn thành tiền xử lý! Tổng cộng {total_processed} khuôn mặt đã được trích xuất.\n")
    return total_processed

if __name__ == "__main__":
    preprocess_faces()

