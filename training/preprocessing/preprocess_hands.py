import os
import json
import numpy as np

def preprocess_hands(input_dir, output_dir):
    print(f"[*] Preprocessing hand gestures from {input_dir}...")
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    for gesture_name in os.listdir(input_dir):
        gesture_path = os.path.join(input_dir, gesture_name)
        if not os.path.isdir(gesture_path):
            continue
            
        out_gesture_path = os.path.join(output_dir, gesture_name)
        os.makedirs(out_gesture_path, exist_ok=True)
        
        for file in os.listdir(gesture_path):
            if file.endswith(".json"):
                # Copy/validate logic here
                with open(os.path.join(gesture_path, file), 'r') as f:
                    data = json.load(f)
                    with open(os.path.join(out_gesture_path, file), 'w') as out_f:
                        json.dump(data, out_f)
    print("[*] Hand preprocessing complete.")
