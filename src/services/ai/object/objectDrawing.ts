import { Detection } from "@mediapipe/tasks-vision";

const CATEGORY_COLORS: Record<string, { box: string, bg: string }> = {
  "person": { box: "#d946ef", bg: "rgba(217, 70, 239, 0.85)" },
  "cell phone": { box: "#0ea5e9", bg: "rgba(14, 165, 233, 0.85)" },
  "laptop": { box: "#0ea5e9", bg: "rgba(14, 165, 233, 0.85)" },
  "tv": { box: "#0ea5e9", bg: "rgba(14, 165, 233, 0.85)" },
  "chair": { box: "#f59e0b", bg: "rgba(245, 158, 11, 0.85)" },
  "couch": { box: "#f59e0b", bg: "rgba(245, 158, 11, 0.85)" },
  "bed": { box: "#f59e0b", bg: "rgba(245, 158, 11, 0.85)" },
  "dining table": { box: "#f59e0b", bg: "rgba(245, 158, 11, 0.85)" },
  "bottle": { box: "#10b981", bg: "rgba(16, 185, 129, 0.85)" },
  "cup": { box: "#10b981", bg: "rgba(16, 185, 129, 0.85)" },
  "bowl": { box: "#10b981", bg: "rgba(16, 185, 129, 0.85)" },
  "default": { box: "#06b6d4", bg: "rgba(6, 182, 212, 0.85)" }
};

export function drawObjects(ctx: CanvasRenderingContext2D, detections: Detection[]): void {
  detections.forEach((det) => {
    if (det.boundingBox && det.categories.length > 0) {
      const { originX, originY, width, height } = det.boundingBox;
      const cat = det.categories[0];
      const score = Math.round(cat.score * 100);
      const name = cat.categoryName || "Unknown";

      const colorScheme = CATEGORY_COLORS[name.toLowerCase()] || CATEGORY_COLORS["default"];

      ctx.strokeStyle = colorScheme.box;
      ctx.lineWidth = 2.5;
      
      const radius = 8;
      ctx.beginPath();
      ctx.moveTo(originX + radius, originY);
      ctx.lineTo(originX + width - radius, originY);
      ctx.quadraticCurveTo(originX + width, originY, originX + width, originY + radius);
      ctx.lineTo(originX + width, originY + height - radius);
      ctx.quadraticCurveTo(originX + width, originY + height, originX + width - radius, originY + height);
      ctx.lineTo(originX + radius, originY + height);
      ctx.quadraticCurveTo(originX, originY + height, originX, originY + height - radius);
      ctx.lineTo(originX, originY + radius);
      ctx.quadraticCurveTo(originX, originY, originX + radius, originY);
      ctx.stroke();

      // Sử dụng flip context để sửa lỗi chữ bị lật do CSS mirror (scaleX -1)
      ctx.save();
      // Neo gốc tại góc phải của box trên canvas thật (tương ứng góc trái màn hình người dùng)
      ctx.translate(originX + width, originY);
      ctx.scale(-1, 1);
      
      const label = `${name} ${score}%`;
      ctx.fillStyle = colorScheme.bg;
      ctx.font = "bold 13px sans-serif";
      const textWidth = ctx.measureText(label).width;
      const labelHeight = 22;
      
      ctx.beginPath();
      // Vẽ background label
      ctx.roundRect(0, Math.max(-labelHeight - 4, -originY), textWidth + 12, labelHeight, [6, 6, 0, 0]);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, 6, Math.max(-10, -originY + 15));

      // Vẽ thanh Confidence Bar
      const barHeight = 4;
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, height - barHeight, width, barHeight);
      ctx.fillStyle = colorScheme.box;
      ctx.fillRect(0, height - barHeight, width * cat.score, barHeight);

      ctx.restore();
    }
  });
}
