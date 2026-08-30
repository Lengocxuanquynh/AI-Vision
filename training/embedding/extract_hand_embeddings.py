import os
import json
import numpy as np
import pickle

def extract_hand_embeddings(input_dir, output_file):
    print(f"[*] Extracting hand embeddings from {input_dir}...")
    X, y = [], []
    
    for gesture_name in os.listdir(input_dir):
        gesture_path = os.path.join(input_dir, gesture_name)
        if not os.path.isdir(gesture_path): continue
            
        for file in os.listdir(gesture_path):
            if file.endswith('.json'):
                with open(os.path.join(gesture_path, file), 'r') as f:
                    data = json.load(f)
                    if 'vector' in data and len(data['vector']) == 63:
                        X.append(data['vector'])
                        y.append(gesture_name)
                        
    with open(output_file, 'wb') as f:
        pickle.dump({'X': np.array(X), 'y': np.array(y)}, f)
    print(f"[*] Saved hand embeddings to {output_file}")
