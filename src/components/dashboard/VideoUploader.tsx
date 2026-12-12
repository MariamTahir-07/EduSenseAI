"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Film,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { validateVideoFile, extractKeyFrames } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { UploadProgress } from "@/types";

/** Drag-and-drop video upload with AI analysis pipeline */
export const VideoUploader = () => {
  const router = useRouter();
  const { children, activeChildId, addReport, addNotification } = useAppStore();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [billingBlocked, setBillingBlocked] = useState(false);
  const [pendingFrames, setPendingFrames] = useState<{
    frames: string[];
    duration: number;
  } | null>(null);

  const activeChild = children.find((c) => c.id === activeChildId);

  const saveReport = (
    analysis: import("@/types").EmotionalAnalysis,
    reportId: string,
    duration: number,
    frames: string[],
    demo: boolean,
    warning?: string
  ) => {
    if (!file) return;

    const report = {
      id: reportId,
      childId: activeChild?.id ?? "demo",
      childName: activeChild?.name ?? "Demo Child",
      videoFileName: file.name,
      videoDuration: duration,
      analysis,
      createdAt: new Date().toISOString(),
      thumbnail: frames[0],
      isDemo: demo,
    };

    addReport(report);
    addNotification({
      title: demo ? "Sample Analysis Loaded" : "Analysis Complete",
      message: demo
        ? `Sample data for "${file.name}" — activate Fireworks billing for live AI.`
        : `Emotional analysis for ${report.childName} is ready.`,
      type: demo ? "warning" : "success",
    });

    if (warning) {
      setError(warning);
    }

    updateProgress("complete", 100, demo ? "Sample report ready" : "Analysis complete!");

    setTimeout(() => {
      router.push(`/dashboard/reports/${reportId}`);
    }, 1000);
  };

  const runWithSampleData = async () => {
    if (!file || !pendingFrames) return;

    setError(null);
    setBillingBlocked(false);
    setPendingFrames(null);
    setBillingBlocked(false);
    updateProgress("styling", 80, "Loading sample analysis...");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          forceDemo: true,
          clipMeta: {
            fileName: file.name,
            durationSeconds: pendingFrames.duration,
            childName: activeChild?.name,
          },
        }),
      });

      if (!res.ok) {
        throw new Error("Could not load sample data");
      }

      const { analysis, reportId, demo, warning } = await res.json() as {
        analysis: import("@/types").EmotionalAnalysis;
        reportId: string;
        demo?: boolean;
        warning?: string;
      };

      updateProgress("saving", 95, "Saving report...");
      saveReport(
        analysis,
        reportId,
        pendingFrames.duration,
        pendingFrames.frames,
        demo ?? true,
        warning
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sample load failed";
      setError(message);
      setUploadProgress(null);
    }
  };

  const handleFile = useCallback(async (selectedFile: File) => {
    setError(null);
    setBillingBlocked(false);
    setPendingFrames(null);
    const validation = await validateVideoFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid file");
      return;
    }
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFile(droppedFile);
    },
    [handleFile]
  );

  const updateProgress = (stage: UploadProgress["stage"], progress: number, message: string) => {
    setUploadProgress({ stage, progress, message });
  };

  const analyzeVideo = async () => {
    if (!file) return;

    try {
      setBillingBlocked(false);
      updateProgress("uploading", 10, "Preparing video...");

      const { frames, duration } = await extractKeyFrames(file, 6);
      setPendingFrames({ frames, duration });
      updateProgress("extracting", 25, "Extracted key frames");

      // Full video is never sent to the server: base64-encoding the raw file
      // easily exceeds Vercel's 4.5MB serverless request body limit. The
      // extracted frames are enough for Fireworks analysis and are already
      // preferred over videoBase64 server-side.
      const transcript = "";

      updateProgress("analyzing", 55, "Extracting factual scene summary...");
      // Scene extraction happens server-side in /api/analyze

      updateProgress("analyzing", 65, "Analyzing emotions with Fireworks AI...");

      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frames,
          transcript,
          childContext: activeChild
            ? {
                name: activeChild.name,
                age: activeChild.age,
                grade: activeChild.grade,
                school: activeChild.school,
                knownConcerns: activeChild.knownConcerns,
              }
            : undefined,
        }),
      });

      if (!analyzeRes.ok) {
        const errData = await analyzeRes.json() as {
          error?: string;
          hint?: string;
          billingIssue?: boolean;
        };

        if (errData.billingIssue) {
          setBillingBlocked(true);
          setUploadProgress(null);
          setError(
            "Your Fireworks account is suspended. Add credits or pay invoices at fireworks.ai/account/billing to enable live AI analysis."
          );
          return;
        }

        throw new Error(errData.error ?? "Analysis failed");
      }

      updateProgress("styling", 85, "Generating four caption styles...");

      const { analysis, reportId, demo, warning } = await analyzeRes.json() as {
        analysis: import("@/types").EmotionalAnalysis;
        reportId: string;
        demo?: boolean;
        warning?: string;
      };

      updateProgress("saving", 95, "Saving report...");
      saveReport(analysis, reportId, duration, frames, demo ?? false, warning);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
      setUploadProgress(null);
    }
  };

  const clearFile = () => {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setUploadProgress(null);
    setError(null);
    setBillingBlocked(false);
    setPendingFrames(null);
    setBillingBlocked(false);
    setPendingFrames(null);
  };

  return (
    <div className="space-y-6">
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card
              className={`border-2 border-dashed transition-all duration-300 cursor-pointer ${
                dragging
                  ? "border-purple-500 bg-purple-500/10"
                  : "border-white/20 hover:border-purple-500/50"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => document.getElementById("video-input")?.click()}
            >
              <CardContent className="flex flex-col items-center justify-center py-16 px-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600/20 to-blue-600/20 mb-4">
                  <Upload className="h-8 w-8 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Drop your video here
                </h3>
                <p className="text-gray-400 text-center mb-4">
                  MP4, MOV, or AVI • Max 2 minutes • Classroom or home videos
                </p>
                <Button>Browse Files</Button>
                <input
                  id="video-input"
                  type="file"
                  accept="video/mp4,video/quicktime,video/x-msvideo,.mp4,.mov,.avi"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="relative flex-1 aspect-video rounded-xl overflow-hidden bg-black/50">
                    {preview && (
                      <video
                        src={preview}
                        controls
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button variant="ghost" size="icon" onClick={clearFile}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3 text-sm text-gray-400">
                  <Film className="h-4 w-4" />
                  <span>{file.name}</span>
                  <span>•</span>
                  <span>{(file.size / (1024 * 1024)).toFixed(1)} MB</span>
                </div>
              </CardContent>
            </Card>

            {uploadProgress && (
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    {uploadProgress.stage === "complete" ? (
                      <CheckCircle className="h-5 w-5 text-green-400" />
                    ) : uploadProgress.stage === "error" ? (
                      <AlertCircle className="h-5 w-5 text-red-400" />
                    ) : (
                      <Loader2 className="h-5 w-5 text-purple-400 animate-spin" />
                    )}
                    <span className="text-sm text-white">{uploadProgress.message}</span>
                  </div>
                  <Progress value={uploadProgress.progress} />
                </CardContent>
              </Card>
            )}

            {error && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  billingBlocked
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                    : "border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {error}
                {billingBlocked && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" onClick={runWithSampleData}>
                      Continue with sample data
                    </Button>
                    <Button size="sm" variant="secondary" asChild>
                      <a
                        href="https://fireworks.ai/account/billing"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Fix Fireworks billing
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            )}

            {!uploadProgress && !billingBlocked && (
              <Button size="lg" className="w-full" onClick={analyzeVideo}>
                <Upload className="h-4 w-4" />
                Analyze with EduSense AI
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
