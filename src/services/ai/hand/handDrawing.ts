import { HandLandmarkerResult } from "@mediapipe/tasks-vision";
import { HandGestureResult } from "../types";

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]
];

export function drawHands(
  ctx: CanvasRenderingContext2D,
  handResults: HandLandmarkerResult,
  gestures: HandGestureResult[],
  canvasWidth: number,
  canvasHeight: number
): void {
  if (!handResults.landmarks) return;

  handResults.landmarks.forEach((landmarks, idx) => {
    // Vẽ xương và khớp
    ctx.strokeStyle = "#0ea5e9";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 5;

    HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
      const pt1 = landmarks[startIdx];
      const pt2 = landmarks[endIdx];
      ctx.beginPath();
      ctx.moveTo(pt1.x * canvasWidth, pt1.y * canvasHeight);
      ctx.lineTo(pt2.x * canvasWidth, pt2.y * canvasHeight);
      ctx.stroke();
    });

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f43f5e";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;

    landmarks.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x * canvasWidth, pt.y * canvasHeight, 5, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    });

    // Vẽ nhãn cử chỉ
    const gestureInfo = gestures[idx];
    const gestureText = gestureInfo ? `${gestureInfo.gesture} ${gestureInfo.emoji}` : "";

    if (gestureText) {
      const wristX = landmarks[0].x * canvasWidth;
      const wristY = landmarks[0].y * canvasHeight;

      ctx.save();
      const padding = 10;
      // Dịch gốc tọa độ tới vị trí cổ tay, rồi lật ngược trục X
      ctx.translate(wristX, wristY + padding);
      ctx.scale(-1, 1);
      
      ctx.font = "bold 16px sans-serif";
      const textWidth = ctx.measureText(gestureText).width;
      
      const bgWidth = textWidth + padding * 2.5;
      const bgHeight = 32;
      const radius = 8;

      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(244, 63, 94, 0.6)";
      ctx.lineWidth = 1;
      
      ctx.beginPath();
      // Ta đang ở hệ tọa độ lật, nên vẽ sang "phải" (thực chất là trái trên ảnh gốc, nhưng lại là phải trên màn hình)
      ctx.roundRect(0, 0, bgWidth, bgHeight, radius);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.fillText(gestureText, padding, 22);
      
      ctx.restore();
    }
  });
}
