import { useRef, useState } from "react";
import { CloudUpload } from "lucide-react";
import { Button } from "./ui/Button";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const validateFile = (file) => {
  if (!file) return null;
  const lower = (file.name || "").toLowerCase();
  const extOk = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const mimeOk = file.type ? ALLOWED_MIME_TYPES.has(file.type) : false;

  if (!extOk && !mimeOk) {
    return "الصيغ المدعومة هي PDF أو DOC أو DOCX فقط.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "حجم الملف يتجاوز 10 MB.";
  }
  return null;
};

export const UploadDropzone = ({
  onFileSelect,
  onInvalidFile,
  isUploading = false,
  uploadedFileName = "",
}) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const processCandidate = (file) => {
    if (!file) return;
    const errMsg = validateFile(file);
    if (errMsg) {
      onInvalidFile?.(errMsg);
      return;
    }
    onFileSelect?.(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    processCandidate(file);
  };

  return (
    <div className="flex flex-col gap-5 p-6 bg-surface border border-border-subtle rounded-2xl shadow-sm">
      <div className="flex flex-col gap-1.5 text-right">
        <h3 className="flex items-center gap-2 text-lg font-bold text-text-main">
          <CloudUpload className="w-5 h-5 text-brand" />
          <span>1. رفع ملف الـ CV</span>
        </h3>
        <p className="text-sm text-text-muted">
          ارفع ملف سيرتك الذاتية (PDF / DOC / DOCX — بحد أقصى 10 MB).
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          processCandidate(file);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`flex-1 flex flex-col items-center justify-center text-center gap-4 p-8 border-2 border-dashed rounded-xl transition-colors cursor-pointer ${
          isDragging
            ? "bg-brand-soft border-brand"
            : "bg-brand-soft/40 border-brand-border hover:bg-brand-soft/70"
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-brand-soft flex items-center justify-center text-brand">
          <CloudUpload className="w-6 h-6" />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-base font-bold text-text-main">
            {isUploading ? "جاري رفع الملف..." : "اسحب وأفلت ملف الـ CV هنا"}
          </p>
          <p className="text-xs text-text-muted">
            {uploadedFileName || "أو اختر الملف من جهازك"}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          type="button"
          disabled={isUploading}
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          <CloudUpload className="w-4 h-4" />
          <span>{isUploading ? "جاري الرفع..." : "رفع ملف الـ CV"}</span>
        </Button>

        <span className="text-xs font-medium text-text-muted">
          PDF / DOC / DOCX • حتى 10 MB
        </span>
      </div>
    </div>
  );
};
