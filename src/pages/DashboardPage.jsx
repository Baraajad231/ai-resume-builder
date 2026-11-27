import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "./../components/ui/Button";
import resumeIcon from "./../assets/icons8-resume-300.png";
import { UploadResumeModal } from "../components/UploadResumeModal";
import { ResumesListSection } from "../components/ResumesListSection";
import { ShareModal } from "../components/ShareModal";
import { useResumes } from "../context/ResumeContext";
import { resumeService } from "../services/resumeService";

const DEFAULT_API_BASE_URL = "https://smart-store.devamer.online";

const extractErrorMessage = (err, fallback) => {
  const fieldErrors = err?.response?.data?.errors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const firstKey = Object.keys(fieldErrors)[0];
    const firstMsg = fieldErrors[firstKey]?.[0];
    if (firstMsg) return firstMsg;
  }
  return err?.response?.data?.message || err?.message || fallback;
};

const ensureFileEndpoint = (url) => {
  if (!url) return "";
  const clean = String(url).trim().replace(/\/+$/, "");
  if (clean.endsWith("/file") || clean.includes("/file?")) {
    return clean;
  }
  return `${clean}/file`;
};

const buildShareFileUrl = (shareData, fallbackCv = null) => {
  if (shareData?.view_url) {
    return ensureFileEndpoint(shareData.view_url);
  }

  const rawUrl = shareData?.share_url || fallbackCv?.share_url || "";
  if (rawUrl) {
    return ensureFileEndpoint(rawUrl);
  }

  const token = shareData?.share_token || fallbackCv?.share_token || "";
  if (token) {
    const apiBase = (
      import.meta.env.VITE_BASE_URL || DEFAULT_API_BASE_URL
    ).replace(/\/+$/, "");
    return `${apiBase}/cv/shared-resumes/${token}/file`;
  }

  return "";
};

export const DashboardPage = () => {
  const navigate = useNavigate();

  const {
    resumes,
    paginationMeta,
    isLoading,
    fetchResumes,
    uploadResume,
    deleteResume,
    createShareLink,
  } = useResumes();

  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const [deletingId, setDeletingId] = useState(null);
  const [shareUrl, setShareUrl] = useState("");
  const [shareExpiresAt, setShareExpiresAt] = useState(null);
  const [sharedResumeId, setSharedResumeId] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const loadResumes = useCallback(
    async (targetPage = page) => {
      setError(null);
      try {
        await fetchResumes({ page: targetPage, per_page: 20 });
      } catch (err) {
        setError(extractErrorMessage(err, "تعذر جلب السير الذاتية الخاصة بك."));
      }
    },
    [fetchResumes, page],
  );

  useEffect(() => {
    loadResumes(page);
  }, [loadResumes, page]);

  const handleOpenUpload = () => {
    setUploadError(null);
    setIsUploadOpen(true);
  };
  const handleEditCv = (cv) => {
    if (!cv?.id) return;
    navigate(`/my-resumes/${cv.id}`);
  };

  const handleCloseUpload = () => {
    if (isUploading) return;
    setIsUploadOpen(false);
    setUploadError(null);
  };

  const handleUploadSubmit = async ({ file, title }) => {
    setUploadError(null);
    setFeedback(null);
    setIsUploading(true);

    try {
      const created = await uploadResume({ file, title });
      setPage(1);
      if (!created) {
        await loadResumes(1);
      }
      setFeedback("تم رفع السيرة الذاتية بنجاح.");
      setIsUploadOpen(false);
    } catch (err) {
      setUploadError(
        extractErrorMessage(
          err,
          "تعذر رفع السيرة الذاتية، تحقق من صيغة وحجم الملف (بحد أقصى 10 MB).",
        ),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteCv = async (cv) => {
    const id = cv?.id;
    if (!id) return;

    setDeletingId(id);
    setFeedback(null);
    try {
      await deleteResume(id);
      setFeedback("تم حذف السيرة الذاتية بنجاح.");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر حذف السيرة الذاتية."));
    } finally {
      setDeletingId(null);
    }
  };

  const handleViewCv = async (cv) => {
    if (!cv?.id) return;
    setError(null);
    try {
      const blob = await resumeService.getResumeFileBlob(cv.id);
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر فتح ملف السيرة الذاتية."));
    }
  };

  const handleShareCv = async (cv) => {
    if (!cv?.id) return;
    setError(null);
    setSharedResumeId(cv.id);
    setShareExpiresAt(cv.expires_at ?? null);

    try {
      const shareData = await createShareLink(cv.id);
      const url = buildShareFileUrl(shareData, cv);
      if (!url) {
        setError("لم يُرجع الخادم رابط مشاركة صالح.");
        return;
      }
      if (shareData?.expires_at !== undefined) {
        setShareExpiresAt(shareData.expires_at);
      }
      setShareUrl(url);
      setIsShareOpen(true);
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر إنشاء رابط المشاركة."));
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-6 flex-1">
          <h1 className="text-4xl md:text-6xl font-bold text-text-main">
            السير الذاتية الخاصة بي
          </h1>
          <p className="text-base md:text-lg text-text-muted max-w-2xl">
            إدارة السير الذاتية الخاصة بك، عرض ملفاتها، ومشاركتها بسهولة
          </p>
          <Button
            type="button"
            onClick={handleOpenUpload}
            className="w-full! max-w-55! text-lg!"
          >
            + إضافة CV جديد
          </Button>
        </div>

        <img
          src={resumeIcon}
          alt="السير الذاتية"
          className="w-40 md:w-56 object-contain"
        />
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      <ResumesListSection
        resumes={resumes}
        paginationMeta={paginationMeta}
        isLoading={isLoading}
        error={error}
        deletingId={deletingId}
        onRetry={() => loadResumes(page)}
        onOpenUpload={handleOpenUpload}
        onEdit={handleEditCv}
        onView={handleViewCv}
        onShare={handleShareCv}
        onDelete={handleDeleteCv}
        onPageChange={(nextPage) => setPage(nextPage)}
      />

      <UploadResumeModal
        isOpen={isUploadOpen}
        onClose={handleCloseUpload}
        onSubmit={handleUploadSubmit}
        isUploading={isUploading}
        error={uploadError}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        shareUrl={shareUrl}
        expiresAt={shareExpiresAt}
        onGoToResume={
          sharedResumeId
            ? () => navigate(`/my-resumes/${sharedResumeId}`)
            : undefined
        }
      />
    </div>
  );
};
