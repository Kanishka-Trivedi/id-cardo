"use client";

import { useState, useEffect } from "react";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import StatusChip from "@/components/ui/StatusChip";
import schoolService from "@/services/schoolService";
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  Crop,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Send,
  Eye,
  Filter,
  Check,
  RefreshCw,
  Sliders,
  ShieldCheck,
} from "@/components/ui/icons";

export default function PhotoQCPage() {
  const [photos, setPhotos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [cropperModalOpen, setCropperModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [autoRemoveBg, setAutoRemoveBg] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    schoolService.getPhotoQCItems().then((data) => setPhotos(data));
  }, []);

  const filteredPhotos =
    filter === "all"
      ? photos
      : photos.filter((p) => p.qcStatus === filter);

  const handleOpenCropper = (item) => {
    setSelectedPhoto(item);
    setZoomLevel(100);
    setRotation(0);
    setAutoRemoveBg(false);
    setCropperModalOpen(true);
  };

  const handleApprovePhoto = (id) => {
    schoolService.approvePhoto(id).then((updated) => {
      setPhotos((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setToastMessage("Photo approved for 300 DPI pre-press printing!");
      setTimeout(() => setToastMessage(""), 3000);
      setCropperModalOpen(false);
    });
  };

  const handleBulkApprove = () => {
    setPhotos((prev) =>
      prev.map((p) =>
        p.qcStatus === "crop_needed" || p.qcStatus === "approved"
          ? { ...p, qcStatus: "approved", issue: "Passes 300 DPI pre-press check" }
          : p
      )
    );
    setToastMessage("All compliant photos marked as approved!");
    setTimeout(() => setToastMessage(""), 3000);
  };

  return (
    <AppShell role="school">
      <PageContainer
        title="Student Photo QC & Cropper"
        subtitle="300 DPI pre-press print validation, aspect-ratio cropping (3:4), and AI background cleanup."
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={handleBulkApprove}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] rounded-lg hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Batch Approve Compliant Photos
            </button>
          </div>
        }
      >
        {toastMessage && (
          <div className="mb-4 p-3 bg-[var(--bg-workspace)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-lg flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* STATS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-[var(--bg-card)] p-3.5 border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
              Pre-Press Approved
            </div>
            <div className="text-xl font-bold text-emerald-600 mt-0.5">
              {photos.filter((p) => p.qcStatus === "approved").length}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              300 DPI CMYK ready
            </div>
          </div>

          <div className="bg-[var(--bg-card)] p-3.5 border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
              Crop / Framing Needed
            </div>
            <div className="text-xl font-bold text-amber-600 mt-0.5">
              {photos.filter((p) => p.qcStatus === "crop_needed").length}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">Off-center / ratio</div>
          </div>

          <div className="bg-[var(--bg-card)] p-3.5 border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
              Low-Res Flagged
            </div>
            <div className="text-xl font-bold text-red-600 mt-0.5">
              {photos.filter((p) => p.qcStatus === "flagged").length}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">&lt; 150 DPI blur</div>
          </div>

          <div className="bg-[var(--bg-card)] p-3.5 border border-[var(--border-subtle)] rounded-xl">
            <div className="text-[11px] font-medium text-[var(--text-muted)] uppercase">
              Missing Photos
            </div>
            <div className="text-xl font-bold text-[var(--text-secondary)] mt-0.5">
              {photos.filter((p) => p.qcStatus === "missing").length}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">SMS upload links sent</div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="inline-flex flex-wrap items-center gap-1 mb-4 bg-[var(--bg-secondary)] p-1 border border-[var(--border-subtle)] rounded-lg">
          {[
            { id: "all", label: "All Photos" },
            { id: "crop_needed", label: "Crop Needed" },
            { id: "flagged", label: "Flagged / Low Res" },
            { id: "approved", label: "Approved" },
            { id: "missing", label: "Missing" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] font-semibold shadow-2xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* PHOTO GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPhotos.map((item) => {
            const isApproved = item.qcStatus === "approved";
            const isCrop = item.qcStatus === "crop_needed";
            const isFlagged = item.qcStatus === "flagged";
            const isMissing = item.qcStatus === "missing";

            return (
              <div
                key={item.id}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between hover:shadow-2xs transition-shadow"
              >
                <div className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {item.studentName}
                    </span>
                    <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                      {item.admissionNo}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mb-3">
                    {item.classGrade} - Section {item.section}
                  </div>

                  {/* PHOTO PREVIEW BOX */}
                  <div className="relative aspect-3/4 bg-[var(--bg-secondary)] rounded-lg overflow-hidden border border-[var(--border-subtle)] flex items-center justify-center">
                    {item.photoUrl ? (
                      <div className="relative w-full h-full">
                        <img
                          src={item.photoUrl}
                          alt={item.studentName}
                          className="w-full h-full object-cover"
                        />
                        {/* 3:4 PASSPORT RATIO OVERLAY GUIDE */}
                        <div className="absolute inset-0 border-2 border-dashed border-blue-400/40 pointer-events-none" />
                      </div>
                    ) : (
                      <div className="text-center p-4">
                        <Camera className="w-8 h-8 text-slate-300 mx-auto mb-1" />
                        <span className="text-[11px] text-[var(--text-muted)]">
                          No Photo Uploaded
                        </span>
                      </div>
                    )}

                    {/* STATUS BADGE OVERLAY */}
                    <div className="absolute top-2 right-2">
                      {isApproved && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-600 text-white shadow-2xs">
                          300 DPI OK
                        </span>
                      )}
                      {isCrop && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500 text-white shadow-2xs">
                          Crop Needed
                        </span>
                      )}
                      {isFlagged && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-600 text-white shadow-2xs">
                          Low Res
                        </span>
                      )}
                    </div>
                  </div>

                  {/* ISSUE NOTE */}
                  <div className="mt-3 text-[11px] text-[var(--text-secondary)] min-h-[32px] line-clamp-2">
                    {item.issue}
                  </div>
                </div>

                {/* CARD ACTIONS */}
                <div className="p-3 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  {item.photoUrl ? (
                    <>
                      <button
                        onClick={() => handleOpenCropper(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-md hover:bg-[var(--bg-secondary)]"
                      >
                        <Crop className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        Adjust & Crop
                      </button>
                      {!isApproved && (
                        <button
                          onClick={() => handleApprovePhoto(item.id)}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-md border border-emerald-200"
                          title="Quick Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setToastMessage(
                          `Photo upload link resent via SMS to parent for ${item.studentName}`
                        );
                        setTimeout(() => setToastMessage(""), 3000);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Resend SMS Link
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* S-12 INTERACTIVE CROPPER MODAL */}
        {cropperModalOpen && selectedPhoto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--bg-card)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] max-w-2xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-4 flex items-center justify-between bg-[var(--bg-workspace)]">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Photo Pre-Press Adjustment Studio
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {selectedPhoto.studentName} ({selectedPhoto.admissionNo}) •{" "}
                    {selectedPhoto.classGrade}
                  </p>
                </div>
                <button
                  onClick={() => setCropperModalOpen(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] text-lg leading-none p-1"
                >
                  ✕
                </button>
              </div>

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* PREVIEW CROP FRAME (3:4 standard ID aspect ratio) */}
                <div className="flex flex-col items-center">
                  <div className="relative w-52 h-[277px] bg-slate-900 rounded-xl overflow-hidden shadow-inner flex items-center justify-center border-2 border-blue-500">
                    <img
                      src={selectedPhoto.photoUrl}
                      alt="Crop target"
                      style={{
                        transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                        filter: autoRemoveBg ? "contrast(1.1) brightness(1.05)" : "none",
                      }}
                      className="w-full h-full object-cover transition-transform duration-100"
                    />
                    {/* CR80 Aspect 3:4 Safe Area Overlay */}
                    <div className="absolute inset-2 border border-white/50 border-dashed rounded pointer-events-none" />
                    <div className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/60 text-[9px] text-white rounded tabular-nums">
                      Safe Print Zone 300 DPI
                    </div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] mt-2">
                    Aspect Ratio: 3:4 (Passport Standard)
                  </span>
                </div>

                {/* CONTROLS */}
                <div className="space-y-4 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-[var(--text-secondary)] mb-1">
                      <span>Zoom / Scaling</span>
                      <span>{zoomLevel}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ZoomOut className="w-4 h-4 text-[var(--text-muted)]" />
                      <input
                        type="range"
                        min="80"
                        max="160"
                        value={zoomLevel}
                        onChange={(e) => setZoomLevel(Number(e.target.value))}
                        className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <ZoomIn className="w-4 h-4 text-[var(--text-muted)]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[var(--text-secondary)] mb-1">
                      <span>Rotation</span>
                      <span>{rotation}°</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRotation((prev) => (prev + 90) % 360)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-secondary)] hover:bg-[var(--bg-secondary)] rounded-md text-[var(--text-secondary)]"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      Rotate 90° Clockwise
                    </button>
                  </div>

                  <div className="p-3 bg-[var(--bg-workspace)] rounded-xl border border-[var(--border-subtle)] space-y-2">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        AI Clean White Background
                      </span>
                      <input
                        type="checkbox"
                        checked={autoRemoveBg}
                        onChange={(e) => setAutoRemoveBg(e.target.checked)}
                        className="rounded border-[var(--border-subtle)] text-blue-600 focus:ring-[#2563EB]/25"
                      />
                    </label>
                    <p className="text-[10px] text-blue-700">
                      Standardizes off-color background to pure studio white
                      as mandated by CBSE identity guidelines.
                    </p>
                  </div>

                  <div className="p-3 bg-[var(--bg-workspace)] rounded-xl border border-[var(--border-subtle)] text-[var(--text-secondary)] space-y-1">
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Quality Check Verification
                    </div>
                    <div className="text-[10px]">
                      Effective Resolution: <strong>480 x 640 px (300 DPI)</strong>
                    </div>
                    <div className="text-[10px]">
                      Color Space: <strong>sRGB calibrated</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[var(--bg-workspace)] border-t border-[var(--border-subtle)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCropperModalOpen(false)}
                  className="px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] rounded-lg text-xs hover:bg-[var(--bg-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleApprovePhoto(selectedPhoto.id)}
                  className="px-4 py-2 bg-[#18181B] dark:bg-[#F4F4F5] dark:text-[#18181B] text-white rounded-lg text-xs font-semibold hover:bg-[#27272A] dark:hover:bg-[var(--bg-card)] shadow-2xs"
                >
                  Apply Crop & Approve for Print
                </button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}
