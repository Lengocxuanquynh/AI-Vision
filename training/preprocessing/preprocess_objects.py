import os
import cv2

def preprocess_objects(input_dir, output_dir, target_size=(224, 224)):
    print(f"[*] Preprocessing objects from {input_dir} to size {target_size}...")
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    for obj_name in os.listdir(input_dir):
        obj_path = os.path.join(input_dir, obj_name)
        if not os.path.isdir(obj_path):
            continue
            
        out_obj_path = os.path.join(output_dir, obj_name)
        os.makedirs(out_obj_path, exist_ok=True)
        
        for file in os.listdir(obj_path):
            if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                img_path = os.path.join(obj_path, file)
                img = cv2.imread(img_path)
                if img is not None:
                    resized = cv2.resize(img, target_size)
                    cv2.imwrite(os.path.join(out_obj_path, file), resized)
    print("[*] Object preprocessing complete.")
