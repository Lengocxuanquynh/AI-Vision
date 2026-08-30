#!/usr/bin/env python3
"""
AI Vision Studio - Python Training Pipeline
Chạy toàn bộ quy trình: Dataset -> Preprocessing -> Embedding -> Training -> Models
Chạy quy trình: Face, Hand, hoặc Object Detection
"""

import argparse
import os

from preprocessing.preprocess_faces import preprocess_faces
from embedding.extract_embeddings import extract_embeddings
from training.train_classifier import train_classifier

from preprocessing.preprocess_hands import preprocess_hands
from embedding.extract_hand_embeddings import extract_hand_embeddings
from training.train_gesture_classifier import train_gesture_classifier

from preprocessing.preprocess_objects import preprocess_objects
from embedding.extract_object_features import extract_object_features
from training.train_object_classifier import train_object_classifier

def run_face_pipeline():
    print("=== BẮT ĐẦU PIPELINE NHẬN DIỆN KHUÔN MẶT ===")
    preprocess_faces("dataset/faces/raw", "dataset/faces/processed")
    extract_embeddings("dataset/faces/processed", "embedding/face_embeddings.pkl")
    train_classifier("embedding/face_embeddings.pkl", "models/face_classifier.pkl")
    print("=== HOÀN THÀNH PIPELINE KHUÔN MẶT ===\n")

def run_hand_pipeline():
    print("=== BẮT ĐẦU PIPELINE NHẬN DIỆN CỬ CHỈ TAY ===")
    preprocess_hands("dataset/hands/raw", "dataset/hands/processed")
    extract_hand_embeddings("dataset/hands/processed", "embedding/hand_embeddings.pkl")
    train_gesture_classifier("embedding/hand_embeddings.pkl", "models/gesture_classifier.pkl")
    print("=== HOÀN THÀNH PIPELINE CỬ CHỈ TAY ===\n")
    
def run_object_pipeline():
    print("=== BẮT ĐẦU PIPELINE NHẬN DIỆN ĐỒ VẬT ===")
    preprocess_objects("dataset/objects/raw", "dataset/objects/processed")
    extract_object_features("dataset/objects/processed", "embedding/object_features.pkl")
    train_object_classifier("embedding/object_features.pkl", "models/object_classifier.pkl")
    print("=== HOÀN THÀNH PIPELINE ĐỒ VẬT ===\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Vision ML Training Pipeline")
    parser.add_argument("--task", choices=["face", "hand", "object", "all"], default="all", help="Task to run")
    args = parser.parse_args()

    os.makedirs("models", exist_ok=True)
    os.makedirs("embedding", exist_ok=True)
    os.makedirs("dataset/faces/raw", exist_ok=True)
    os.makedirs("dataset/hands/raw", exist_ok=True)
    os.makedirs("dataset/objects/raw", exist_ok=True)

    if args.task in ["face", "all"]:
        run_face_pipeline()
    if args.task in ["hand", "all"]:
        run_hand_pipeline()
    if args.task in ["object", "all"]:
        run_object_pipeline()
