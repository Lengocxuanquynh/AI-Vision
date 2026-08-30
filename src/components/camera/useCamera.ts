import { useEffect, useRef, useState, useCallback } from "react";

interface UseCameraOptions {
  width?: number;
  height?: number;
  facingMode?: "user" | "environment";
}

export function useCamera(options: UseCameraOptions = {}) {
  const { width = 1280, height = 720, facingMode = "user" } = options;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: width },
          height: { ideal: height },
          facingMode,
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          setIsReady(true);
        };
      }
      setError(null);
    } catch (err: unknown) {
      console.error("Không thể mở Webcam:", err);
      setError(
        "Không thể truy cập Camera. Vui lòng cấp quyền truy cập webcam trên trình duyệt."
      );
      setIsReady(false);
    }
  }, [width, height, facingMode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsReady(false);
  }, []);

  useEffect(() => {
    let active = true;
    let localStream: MediaStream | null = null;

    async function init() {
      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: width },
            height: { ideal: height },
            facingMode,
          },
          audio: false,
        });

        if (!active) {
          localStream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = localStream;
        if (videoRef.current) {
          videoRef.current.srcObject = localStream;
          videoRef.current.onloadedmetadata = () => {
            if (active) setIsReady(true);
          };
        }
      } catch (err: unknown) {
        console.error("Không thể mở Webcam:", err);
        if (active) {
          setError(
            "Không thể truy cập Camera. Vui lòng cấp quyền truy cập webcam trên trình duyệt."
          );
          setIsReady(false);
        }
      }
    }

    init();

    return () => {
      active = false;
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [width, height, facingMode]);

  return {
    videoRef,
    isReady,
    error,
    startCamera,
    stopCamera,
  };
}
