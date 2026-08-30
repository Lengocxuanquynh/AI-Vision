import os
import pickle
import numpy as np

def extract_object_features(input_dir, output_file):
    print(f"[*] Extracting object features from {input_dir}...")
    # Mock Feature Extractor using random data for demonstration
    # In production, use MobileNetV2 or EfficientNet to extract 1280-d features
    X, y = [], []
    for obj_name in os.listdir(input_dir):
        obj_path = os.path.join(input_dir, obj_name)
        if not os.path.isdir(obj_path): continue
        for file in os.listdir(obj_path):
            if file.lower().endswith(('.png', '.jpg', '.jpeg')):
                mock_feature = np.random.rand(1280)
                X.append(mock_feature)
                y.append(obj_name)
                
    with open(output_file, 'wb') as f:
        pickle.dump({'X': np.array(X), 'y': np.array(y)}, f)
    print(f"[*] Saved object features to {output_file}")
