import { useEffect, useRef, useState } from "react";
import { FileUp, Upload, X } from "lucide-react";
import { Button } from "./ui/Button";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const validateResumeFile = (file) => {
  if (!file) return "يرجى اختيار ملف السيرة الذاتية أولاً.";

  const lowerName = (file.name || "").toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = file.type ? ALLOWED_MIME_TYPES.has(file.type) : false;

  if (!hasValidExt && !hasValidMime) {
    return "الصيغ المدعومة هي PDF أو DOC أو DOCX فقط.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "حجم الملف يتجاوز الحد الأقصى المسموح (10 MB).";
  }

  return null;
};

export const UploadResumeModal = ({
  isOpen,
  onClose,
  onSubmit,
  isUploading = false,
  error = null,
}) => {
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setTitle("");
      setSelectedFile(null);
      setLocalError(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      setLocalError(null);
      return;
    }

    const validationMsg = validateResumeFile(file);
    if (validationMsg) {
      setSelectedFile(null);
      setLocalError(validationMsg);
      e.target.value = "";
      return;
    }

    setLocalError(null);
    setSelectedFile(file);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const validationMsg = validateResumeFile(selectedFile);
    if (validationMsg) {
      setLocalError(validationMsg);
      return;
    }

    setLocalError(null);
    onSubmit?.({ file: selectedFile, title: title.trim() });
  };

  const displayError = localError || error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl border border-border-subtle space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileUp className="w-5 h-5 text-brand" />
            <h2 className="text-lg font-bold text-text-main">
              رفع سيرة ذاتية جديدة
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <label className="flex flex-col gap-2 text-sm font-medium text-text-main">
            عنوان السيرة الذاتية (اختياري)
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: سيرة ذاتية - مهندس برمجيات"
              className="p-3 rounded-lg border border-brand-border focus:border-black bg-white"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-text-main">
            ملف السيرة الذاتية (PDF / DOC / DOCX — بحد أقصى 10 MB)
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              required
              className="p-2.5 rounded-lg border border-brand-border focus:border-black bg-white text-sm file:ml-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand cursor-pointer"
            />
          </label>

          {selectedFile && (
            <p className="text-xs text-text-muted">
              الملف المحدد:{" "}
              <span className="font-medium text-text-main">
                {selectedFile.name}
              </span>{" "}
              ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}

          {displayError && (
            <p className="text-sm text-rose-600">{displayError}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isUploading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isUploading}>
              <Upload className="w-4 h-4" />
              <span>{isUploading ? "جاري الرفع..." : "رفع الملف"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
