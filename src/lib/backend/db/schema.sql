-- Kích hoạt extension pgvector phục vụ so khớp vector khuôn mặt độ chính xác cao
CREATE EXTENSION IF NOT EXISTS vector;

-- Bảng quản lý người dùng (User Management)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    role VARCHAR(50) DEFAULT 'member',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bảng lưu trữ vector đặc trưng khuôn mặt (128-dimensional hoặc 512-dimensional embedding)
CREATE TABLE IF NOT EXISTS face_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    embedding VECTOR(128) NOT NULL, -- Vector 128 chiều từ FaceNet / Face-API
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tạo chỉ mục HNSW (Hierarchical Navigable Small World) để tăng tốc độ tìm kiếm vector tương đồng
CREATE INDEX IF NOT EXISTS idx_face_embeddings_hnsw 
ON face_embeddings USING hnsw (embedding vector_cosine_ops);


-- BẢNG LƯU TRỮ CỬ CHỈ TÙY BIẾN (CUSTOM GESTURES)
CREATE TABLE custom_gestures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    gesture_name VARCHAR(100) NOT NULL,
    gesture_vector vector(63) NOT NULL, -- 21 điểm mốc (x, y, z)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_gesture_user ON custom_gestures(user_id);

-- BẢNG LƯU TRỮ ĐỐI TƯỢNG TÙY BIẾN (CUSTOM OBJECTS) 
CREATE TABLE custom_objects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    object_name VARCHAR(100) NOT NULL,
    object_features vector(1280), -- EfficientNet / MobileNet features
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_object_user ON custom_objects(user_id);
