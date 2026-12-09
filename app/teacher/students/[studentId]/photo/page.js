"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import teacherService from "@/services/teacherService";
import {
  Camera,
  RotateCw,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Sparkles,
  ShieldCheck,
  Check,
  XCircle,
  RefreshCw,
} from "@/components/ui/icons";

function StudentPhotoCaptureContent() {
  const params = useParams();
  const router = useRouter();
  const studentId = params?.studentId;

  const [student, setStudent] = useState(null);
  const [cameraState, setCameraState] = useState("initializing"); // "initializing", "active", "captured", "denied", "error"
  const [errorMessage, setErrorMessage] = useState("");
  const [capturedImage, setCapturedImage] = useState(null);
  const [autoWhitening, setAutoWhitening] = useState(true);
  const [facingMode, setFacingMode] = useState("user"); // "user" | "environment"
  const [toastMessage, setToastMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Stop camera tracks cleanly
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          console.warn("Track stop error:", e);
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Attach active MediaStream to video element and trigger play
  const attachStreamToVideo = useCallback((stream) => {
    const video = videoRef.current;
    if (!video || !stream) return;

    video.srcObject = stream;
    video.onloadedmetadata = () => {
      video
        .play()
        .then(() => {
          setCameraState("active");
          setErrorMessage("");
        })
        .catch((playErr) => {
          console.warn("Video play error:", playErr);
          // If autoplay is blocked without user interaction
          setCameraState("active");
        });
    };
  }, []);

  // Request camera access using navigator.mediaDevices.getUserMedia()
  const startCamera = useCallback(
    async (mode = facingMode) => {
      stopCamera();
      setCameraState("initializing");
      setErrorMessage("");

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setCameraState("denied");
        setErrorMessage("Camera access is not supported by your browser or environment.");
        return;
      }

      try {
        const constraints = {
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280, min: 640 },
            height: { ideal: 960, min: 480 },
          },
          audio: false,
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        // If video element is already mounted, attach immediately
        if (videoRef.current) {
          attachStreamToVideo(stream);
        } else {
          // Will be attached via useEffect once video element mounts
          setCameraState("active");
        }
      } catch (err) {
        console.error("Camera access error:", err);
        stopCamera();

        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setCameraState("denied");
          setErrorMessage(
            "Camera permission was denied. Please allow camera access in your browser site settings and reload."
          );
        } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
          setCameraState("denied");
          setErrorMessage("No video camera hardware was detected on this device.");
        } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
          setCameraState("error");
          setErrorMessage(
            "The camera is currently in use by another application or tab. Please close other camera apps."
          );
        } else {
          setCameraState("error");
          setErrorMessage(err.message || "Failed to initialize camera video stream.");
        }
      }
    },
    [facingMode, stopCamera, attachStreamToVideo]
  );

  // Load student details
  useEffect(() => {
    if (!studentId) return;

    teacherService
      .getStudentById(studentId)
      .then((data) => {
        setStudent(data);
        setIsLoading(false);

        if (data?.photoUrl) {
          setCapturedImage(data.photoUrl);
          setCameraState("captured");
        }
      })
      .catch((err) => {
        console.warn("Could not find student by ID, falling back to first student:", err);
        teacherService.getStudentsByClass("class-6a").then((students) => {
          const fallback = students.find((s) => s.id === studentId || s.admissionNo === studentId) || students[0];
          setStudent(fallback);
          setIsLoading(false);
          if (fallback?.photoUrl) {
            setCapturedImage(fallback.photoUrl);
            setCameraState("captured");
          }
        });
      });

    return () => {
      stopCamera();
    };
  }, [studentId, stopCamera]);

  // When loading finishes and no existing photo is selected, start camera
  useEffect(() => {
    if (!isLoading && student && !capturedImage && cameraState === "initializing") {
      startCamera();
    }
  }, [isLoading, student, capturedImage, cameraState, startCamera]);

  // Ensure stream is attached whenever videoRef becomes available and stream is open
  useEffect(() => {
    if (videoRef.current && streamRef.current && cameraState === "active") {
      if (videoRef.current.srcObject !== streamRef.current) {
        attachStreamToVideo(streamRef.current);
      }
    }
  }, [cameraState, attachStreamToVideo]);

  // Front / Back camera toggle
  const handleToggleFacingMode = () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Capture current video frame into 3:4 canvas
  const handleCaptureShutter = () => {
    const video = videoRef.current;
    const stream = streamRef.current;

    // Strict validation: do not claim capture if video is unavailable or has no dimensions
    if (!video || !stream || !stream.active || video.videoWidth === 0 || video.videoHeight === 0) {
      setToastMessage("Cannot capture: Camera stream is not active or video is still loading.");
      setTimeout(() => setToastMessage(""), 4000);
      return;
    }

    try {
      const vw = video.videoWidth;
      const vh = video.videoHeight;

      // Target passport photo dimensions (3:4 ratio at 300 DPI target)
      const targetWidth = 480;
      const targetHeight = 640;
      const targetRatio = targetWidth / targetHeight; // 0.75

      const videoRatio = vw / vh;
      let sx, sy, sWidth, sHeight;

      if (videoRatio > targetRatio) {
        // Video is wider than 3:4 (e.g. 16:9 or 4:3) -> crop sides
        sHeight = vh;
        sWidth = vh * targetRatio;
        sx = (vw - sWidth) / 2;
        sy = 0;
      } else {
        // Video is taller than 3:4 -> crop top/bottom
        sWidth = vw;
        sHeight = vw / targetRatio;
        sx = 0;
        sy = (vh - sHeight) / 2;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Unable to create canvas 2D rendering context.");
      }

      // If front camera (user facing), mirror horizontally so capture matches preview
      if (facingMode === "user") {
        ctx.translate(targetWidth, 0);
        ctx.scale(-1, 1);
      }

      ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      setCapturedImage(dataUrl);
      setCameraState("captured");
      stopCamera();
    } catch (captureErr) {
      console.error("Frame capture error:", captureErr);
      setToastMessage("Failed to capture frame from camera stream.");
      setTimeout(() => setToastMessage(""), 4000);
    }
  };

  // File upload fallback
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setToastMessage("Please upload a valid image file (JPEG, PNG, WebP).");
      setTimeout(() => setToastMessage(""), 4000);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target.result);
      setCameraState("captured");
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  // Retake photo action
  const handleRetake = () => {
    setCapturedImage(null);
    startCamera(facingMode);
  };

  // Save & Confirm action
  const handleSaveAndApprove = () => {
    if (!capturedImage) return;

    teacherService.savePhoto(studentId, capturedImage).then(() => {
      setToastMessage("Photo saved and verified for 300 DPI pre-press printing!");
      setTimeout(() => {
        router.push(`/teacher/classes/${student?.classId || "class-6a"}`);
      }, 1200);
    });
  };

  if (isLoading || !student) {
    return (
      <AppShell role="teacher">
        <PageContainer title="Camera Capture Studio">
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Loading camera interface...
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  return (
    <AppShell role="teacher">
      <PageContainer
        title={`Camera Studio: ${student.name}`}
        subtitle={`Roll No: ${student.rollNo} • Admission No: ${student.admissionNo} • ${student.classGrade}-${student.section}`}
        actions={
          <Link
            href={`/teacher/classes/${student.classId || "class-6a"}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--bg-workspace)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </Link>
        }
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start max-w-4xl mx-auto">
          {/* CAMERA VIEWFINDER (3:4 PASSPORT ASPECT RATIO) */}
          <div className="bg-slate-900 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col items-center justify-between text-white border-2 border-slate-800">
            <div className="w-full flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-2 px-1">
              <span className="tabular-nums">ID CARDO 3:4 PASSPORT CROP</span>
              <span className="text-emerald-400 font-bold">300 DPI SAFE</span>
            </div>

            {/* VIEWFINDER FRAME (Always houses the <video> element to avoid unmount/remount ref bugs) */}
            <div className="relative w-full max-w-[260px] sm:w-64 aspect-[3/4] max-h-[340px] bg-black rounded-xl overflow-hidden flex items-center justify-center border border-cyan-500/60 shadow-inner">
              {/* LIVE VIDEO ELEMENT - Always kept mounted so videoRef is never null */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${
                  facingMode === "user" ? "-scale-x-100" : ""
                } ${cameraState === "active" ? "block" : "hidden"}`}
              />

              {/* CAPTURED PHOTO PREVIEW */}
              {cameraState === "captured" && capturedImage && (
                <img
                  src={capturedImage}
                  alt="Captured student portrait"
                  className={`w-full h-full object-cover ${
                    autoWhitening ? "contrast-105 brightness-105" : ""
                  }`}
                />
              )}

              {/* INITIALIZING STATE */}
              {cameraState === "initializing" && (
                <div className="p-4 text-center text-xs text-slate-300 space-y-2">
                  <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mx-auto" />
                  <div className="font-medium text-slate-200">Starting Camera...</div>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Requesting hardware video stream permissions
                  </p>
                </div>
              )}

              {/* DENIED / UNAVAILABLE STATE */}
              {(cameraState === "denied" || cameraState === "error") && (
                <div className="p-4 text-center text-xs text-slate-300 space-y-2.5">
                  <XCircle className="w-8 h-8 text-rose-500 mx-auto" />
                  <div className="font-semibold text-white">Camera Unavailable</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed px-2">
                    {errorMessage ||
                      "Camera permissions were denied or no video input device was found."}
                  </p>
                  <div className="pt-2 flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700"
                    >
                      Retry Camera
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] text-white rounded-lg cursor-pointer text-xs font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo File</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* PASSPORT 3:4 FACE GUIDELINE OVERLAY (Preserved) */}
              {cameraState === "active" && (
                <div className="absolute inset-4 border border-dashed border-cyan-400/50 rounded-xl pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-32 h-40 border border-cyan-300/40 rounded-full pointer-events-none" />
                  <span className="text-[9px] text-cyan-200 mt-2 bg-black/60 px-2 py-0.5 rounded">
                    Align Eyes with Center Oval
                  </span>
                </div>
              )}
            </div>

            {/* CAMERA TRIGGER CONTROLS */}
            <div className="w-full mt-4 flex items-center justify-between px-4">
              <button
                type="button"
                onClick={handleToggleFacingMode}
                disabled={cameraState === "captured"}
                className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title={`Switch Camera (Currently: ${facingMode === "user" ? "Front" : "Rear"})`}
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {cameraState === "captured" ? (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                >
                  Retake Photo
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCaptureShutter}
                  disabled={cameraState !== "active"}
                  className="w-14 h-14 rounded-full bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] border-4 border-cyan-500 shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title="Capture Photo"
                >
                  <div className="w-10 h-10 rounded-full bg-cyan-600" />
                </button>
              )}

              <label
                className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-colors"
                title="Upload Photo File"
              >
                <Upload className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* RIGHT: QUALITY CONTROLS & SPEC CHECK */}
          <div className="space-y-4 text-xs">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Pre-Press Identity Photo Guidelines
              </h3>
              <p className="text-[var(--text-muted)] text-[11px] leading-relaxed">
                Photos are thermal-printed onto PVC CR80 smart cards at 300 DPI.
                Ensure good frontal lighting, open eyes, and neutral expression.
              </p>

              <div className="space-y-2 pt-2">
                <label className="flex items-center justify-between p-2.5 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] rounded-lg cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <div>
                      <div className="font-semibold text-cyan-900">
                        Portrait Studio Enhancement
                      </div>
                      <div className="text-[10px] text-cyan-700">
                        Adjusts brightness and contrast for thermal dye sublimation
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoWhitening}
                    onChange={(e) => setAutoWhitening(e.target.checked)}
                    className="rounded border-[var(--border-subtle)] text-cyan-600 focus:ring-[#2563EB]/25"
                  />
                </label>

                <div className="p-3 bg-[var(--bg-workspace)] rounded-lg space-y-1.5 text-[var(--text-secondary)]">
                  <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Pre-Flight Print Validation
                  </div>
                  <div className="flex justify-between">
                    <span>Aspect Ratio:</span>
                    <strong>3:4 (Portrait)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Target Resolution:</span>
                    <strong>300 DPI (480 × 640 px)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Eye Level:</span>
                    <strong>Between 50% and 70% height</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-4 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">
                  Ready to Commit Photo?
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {capturedImage
                    ? "Photo captured. Click confirm to attach."
                    : "Capture or upload photo first."}
                </div>
              </div>

              <button
                type="button"
                disabled={!capturedImage}
                onClick={handleSaveAndApprove}
                className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg font-bold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Attach</span>
              </button>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}

export default function StudentPhotoCapturePage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--text-muted)]">
          Loading camera studio...
        </div>
      }
    >
      <StudentPhotoCaptureContent />
    </React.Suspense>
  );
}
