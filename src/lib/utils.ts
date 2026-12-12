import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution */
export const cn = (...inputs: ClassValue[]): string => {
  return twMerge(clsx(inputs));
};

/** Format date for display */
export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
};

/** Format time for display */
export const formatTime = (date: string | Date): string => {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
};

/** Emotions considered positive/thriving states, shown green. Everything else
 * (Anxious, Fearful, Withdrawn, Overwhelmed, Confused, Shy, Avoidant, Socially
 * Isolated) is a concerning state and shown red. */
const POSITIVE_EMOTIONS = new Set([
  "Happy",
  "Curious",
  "Confident",
  "Calm",
  "Focused",
]);

/** Get emotion color for charts and cards: green for well, red for not well */
export const getEmotionColor = (emotion: string): string => {
  return POSITIVE_EMOTIONS.has(emotion) ? "#22c55e" : "#ef4444";
};

/** Get risk level color */
export const getRiskColor = (level: string): string => {
  const colors: Record<string, string> = {
    low: "#22c55e",
    moderate: "#f59e0b",
    elevated: "#f97316",
    high: "#ef4444",
  };
  return colors[level] ?? "#8b5cf6";
};

/** Truncate text with ellipsis */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

/** Validate video file type and duration */
export const validateVideoFile = (
  file: File,
  maxDurationSeconds = 120
): Promise<{ valid: boolean; error?: string; duration?: number }> => {
  const allowedTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/avi"];
  const allowedExtensions = [".mp4", ".mov", ".avi"];

  const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(extension)) {
    return Promise.resolve({
      valid: false,
      error: "Please upload an MP4, MOV, or AVI file.",
    });
  }

  if (file.size > 100 * 1024 * 1024) {
    return Promise.resolve({
      valid: false,
      error: "File size must be under 100MB.",
    });
  }

  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      const duration = video.duration;
      if (duration > maxDurationSeconds) {
        resolve({
          valid: false,
          error: `Video must be ${maxDurationSeconds / 60} minutes or shorter.`,
          duration,
        });
      } else {
        resolve({ valid: true, duration });
      }
    };
    video.onerror = () => {
      resolve({ valid: false, error: "Could not read video file." });
    };
    video.src = URL.createObjectURL(file);
  });
};

/** Convert file to base64 */
export const fileToBase64 = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/** Extract key frames from video element */
export const extractKeyFrames = (
  videoFile: File,
  frameCount = 6
): Promise<{ frames: string[]; duration: number }> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas not supported"));
      return;
    }

    const frames: string[] = [];
    const url = URL.createObjectURL(videoFile);

    video.onloadedmetadata = async () => {
      canvas.width = Math.min(video.videoWidth, 640);
      canvas.height = Math.min(video.videoHeight, 480);
      const duration = video.duration;
      const interval = duration / (frameCount + 1);

      for (let i = 1; i <= frameCount; i++) {
        const time = interval * i;
        await new Promise<void>((res) => {
          video.onseeked = () => {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            frames.push(canvas.toDataURL("image/jpeg", 0.7));
            res();
          };
          video.currentTime = time;
        });
      }

      URL.revokeObjectURL(url);
      resolve({ frames, duration });
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load video"));
    };

    video.src = url;
    video.load();
  });
};
