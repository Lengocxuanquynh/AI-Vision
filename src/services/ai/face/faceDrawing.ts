import * as faceapi from "@vladmandic/face-api";

export function drawFaces(
  ctx: CanvasRenderingContext2D,
  detections: faceapi.WithFaceDescriptor<faceapi.WithFaceLandmarks<{ detection: faceapi.FaceDetection }, faceapi.FaceLandmarks68>>[],
  faceMatcher: faceapi.FaceMatcher | null
): string[] {
  const matchedLabels: string[] = [];

  detections.forEach((det) => {
    const box = det.detection.box;
    let label = "Người lạ";

    if (faceMatcher) {
      const match = faceMatcher.findBestMatch(det.descriptor);
      if (match.label !== "unknown") {
        label = `${match.label} (${Math.round((1 - match.distance) * 100)}%)`;
      }
    }
    matchedLabels.push(label);

    // Khung nhận diện khuôn mặt
    ctx.strokeStyle = label.startsWith("Người lạ") ? "#eab308" : "#22c55e";
    ctx.lineWidth = 3;
    ctx.strokeRect(box.x, box.y, box.width, box.height);

    // Vẽ 68 Landmarks khuôn mặt
    ctx.fillStyle = "#a855f7";
    det.landmarks.positions.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Label Tên - Phải lật ngược trục X (scale -1) vì canvas đã bị lật bằng CSS
    ctx.save();
    // Neo vào cạnh phải của bounding box (trên canvas gốc), để khi CSS lật ngược nó sẽ nằm ở cạnh trái màn hình
    const anchorX = box.x + box.width;
    const anchorY = Math.max(0, box.y - 26);
    
    ctx.translate(anchorX, anchorY);
    ctx.scale(-1, 1);
    
    ctx.fillStyle = label.startsWith("Người lạ") ? "rgba(234, 179, 8, 0.9)" : "rgba(34, 197, 94, 0.9)";
    ctx.font = "bold 15px sans-serif";
    const textW = ctx.measureText(label).width;
    
    // Vẽ từ 0 về bên phải (trục X đã bị lật)
    ctx.fillRect(0, 0, textW + 14, 26);
    
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, 7, 18);
    
    ctx.restore();
  });

  return matchedLabels;
}
