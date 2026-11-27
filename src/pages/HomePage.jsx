import { Check, Share2 } from "lucide-react";
import resumeIcon from "./../assets/icons8-resume-300.png";
import { Button } from "../components/ui/Button";
import { useEffect, useState } from "react";
import { UploadDropzone } from "../components/UploadDropzone";
import { ResumeFormSection } from "../components/ResumeFormSection";
import { AiSuggestionsSection } from "../components/AiSuggestionsSection";
import { ShareModal } from "../components/ShareModal";
import { useAuth } from "../context/AuthContext";
import { useResumes } from "../context/ResumeContext";
import {
  extractResumeTextFromFile,
  groqService,
} from "../services/groqService";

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

const normalizeSkills = (rawSkills) => {
  if (!rawSkills) return [];
  if (Array.isArray(rawSkills)) {
    return rawSkills
      .map((s) =>
        typeof s === "string"
          ? s
          : (s?.name || s?.title || s?.skill || "").toString(),
      )
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (typeof rawSkills === "string") {
    return rawSkills
      .split(/[,،\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const ensureFileEndpoint = (url) => {
  if (!url) return "";
  const clean = String(url).trim().replace(/\/+$/, "");
  if (clean.endsWith("/file") || clean.includes("/file?")) {
    return clean;
  }
  return `${clean}/file`;
};

const buildShareFileUrl = (shareData, fallbackResume = null) => {
  if (shareData?.view_url) {
    return ensureFileEndpoint(shareData.view_url);
  }

  const rawUrl = shareData?.share_url || fallbackResume?.share_url || "";
  if (rawUrl) {
    return ensureFileEndpoint(rawUrl);
  }

  const token = shareData?.share_token || fallbackResume?.share_token || "";
  if (token) {
    const apiBase = (
      import.meta.env.VITE_BASE_URL || DEFAULT_API_BASE_URL
    ).replace(/\/+$/, "");
    return `${apiBase}/cv/shared-resumes/${token}/file`;
  }

  return "";
};

export const HomePage = () => {
  const { user, isAuthenticated } = useAuth();
  const { activeResume, uploadResume, updateResume, createShareLink } =
    useResumes();

  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [professionalSummary, setProfessionalSummary] = useState("");
  const [skills, setSkills] = useState([]);

  const [extractedText, setExtractedText] = useState("");
  const [recommendations, setRecommendations] = useState(null);
  const [isAnalyzed, setIsAnalyzed] = useState(false);

  const [targetRole, setTargetRole] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [shareExpiresAt, setShareExpiresAt] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    if (user && !activeResume?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFullName((prev) => prev || user.name || "");
      setEmail((prev) => prev || user.email || "");
    }
  }, [user, activeResume?.id]);

  const applyProfileDraft = (draft) => {
    if (!draft || typeof draft !== "object") return;
    setFullName(draft.full_name ?? "");
    setJobTitle(draft.job_title ?? "");
    setEmail(draft.email ?? "");
    setPhone(draft.phone ?? "");
    setLocation(draft.location ?? "");
    setLinkedinUrl(draft.linkedin_url ?? "");
    setGithubUrl(draft.github_url ?? "");
    setProfessionalSummary(draft.professional_summary ?? "");
    setSkills(normalizeSkills(draft.skills));
  };

  const handleFileSelect = async (file) => {
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadedFileName(file.name);
    setIsAnalyzed(false);
    setRecommendations(null);

    const textFromFile = await extractResumeTextFromFile(file);
    setExtractedText(textFromFile);

    if (!isAuthenticated) {
      setStatusMessage(
        `تم اختيار الملف "${file.name}". سجّل دخولك لرفع السيرة الذاتية وتحليلها.`,
      );
      return;
    }

    setIsUploading(true);
    try {
      const created = await uploadResume({
        file,
        title: file.name.replace(/\.[^/.]+$/, ""),
      });

      const initialShareUrl = buildShareFileUrl(created);
      if (initialShareUrl) {
        setShareUrl(initialShareUrl);
      }

      if (created?.extracted_text && !textFromFile) {
        setExtractedText(created.extracted_text);
      }

      setStatusMessage(
        `تم رفع "${file.name}" بنجاح. اضغط "تحليل الـ CV" لاستخراج البيانات.`,
      );
    } catch (err) {
      setErrorMessage(
        extractErrorMessage(
          err,
          "تعذر رفع ملف السيرة الذاتية. تحقق من الصيغة وحجم الملف (≤ 10 MB).",
        ),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!activeResume?.id && !uploadedFileName) {
      setErrorMessage("يرجى رفع السيرة الذاتية أولاً.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsAnalyzing(true);

    try {
      const result = await groqService.analyzeResumeText({
        resumeText: extractedText || activeResume?.extracted_text || "",
        fileName: uploadedFileName || activeResume?.original_name || "",
      });

      applyProfileDraft(result?.profileDraft);
      setIsAnalyzed(true);
      setStatusMessage(
        "تم تحليل السيرة الذاتية وتعبئة حقول profile_draft بنجاح.",
      );
    } catch (err) {
      setErrorMessage(
        extractErrorMessage(
          err,
          "فشل تحليل السيرة الذاتية. تحقق من إعداد المفتاح وحاول مجدداً.",
        ),
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRequestRecommendations = async () => {
    if (!activeResume?.id && !uploadedFileName) {
      setErrorMessage("يرجى رفع السيرة الذاتية أولاً.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsLoadingRecs(true);

    try {
      const currentDraft = {
        full_name: fullName,
        job_title: jobTitle,
        email,
        phone,
        location,
        linkedin_url: linkedinUrl,
        github_url: githubUrl,
        professional_summary: professionalSummary,
        skills,
      };

      const recs = await groqService.generateRecommendations({
        resumeText: extractedText || activeResume?.extracted_text || "",
        currentDraft,
        targetRole,
      });

      setRecommendations(recs);
      setStatusMessage("تم توليد التوصيات والمهارات المقترحة بنجاح.");
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "تعذر جلب التوصيات حالياً."));
    } finally {
      setIsLoadingRecs(false);
    }
  };

  const handleAddSkill = (skillToAdd) => {
    setSkills((prev) =>
      prev.some((s) => s.toLowerCase() === skillToAdd.toLowerCase())
        ? prev
        : [...prev, skillToAdd],
    );
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleApplyRecommendation = (section, text) => {
    const cleanText = (text || "").trim();
    if (!cleanText) return;

    const sec = (section || "").toLowerCase().trim();
    setErrorMessage(null);

    if (
      sec === "skills" ||
      sec === "skill" ||
      sec.includes("مهار") ||
      sec.includes("recommended_skills")
    ) {
      const addedSkills = normalizeSkills(cleanText).filter(
        (sk) =>
          !skills.some(
            (existing) => existing.toLowerCase() === sk.toLowerCase(),
          ),
      );

      if (!addedSkills.length) {
        setStatusMessage("المهارة موجودة بالفعل في قائمة المهارات.");
        return;
      }

      addedSkills.forEach(handleAddSkill);
      setStatusMessage(
        `تمت إضافة المهارة إلى نموذج السيرة: ${addedSkills.join("، ")}`,
      );
      return;
    }

    if (
      sec.includes("title") ||
      sec.includes("role") ||
      sec.includes("مسمى") ||
      sec.includes("دور")
    ) {
      setJobTitle(cleanText);
      setStatusMessage(
        `تم تحديث حقل "المسمى الوظيفي" في النموذج إلى: "${cleanText}"`,
      );
      return;
    }

    if (
      sec.includes("summary") ||
      sec.includes("ملخص") ||
      sec.includes("نبذة")
    ) {
      setProfessionalSummary(cleanText);
      setStatusMessage('تم تحديث حقل "الملخص المهني" في النموذج بنجاح.');
      return;
    }

    setProfessionalSummary((prev) =>
      prev ? `${prev}\n\n${cleanText}` : cleanText,
    );
    setStatusMessage('تمت إضافة التوصية إلى حقل "الملخص المهني" في النموذج.');
  };

  const handleSaveTitle = async () => {
    if (!activeResume?.id) {
      setErrorMessage("ارفع سيرة ذاتية أولاً لحفظ عنوانها في السيرفر.");
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setIsSavingTitle(true);

    const nextTitle = (jobTitle || fullName || activeResume.title || "").trim();
    try {
      await updateResume(activeResume.id, { title: nextTitle || "My CV" });
      setStatusMessage(
        "تم حفظ عنوان السيرة في السيرفر. تعديلات حقول النموذج محفوظة حالياً في state الواجهة.",
      );
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "تعذر حفظ عنوان السيرة."));
    } finally {
      setIsSavingTitle(false);
    }
  };

  const handleShare = async () => {
    if (!activeResume?.id) {
      setErrorMessage("ارفع سيرة ذاتية أولاً لإنشاء رابط مشاركة.");
      return;
    }

    setErrorMessage(null);
    setShareExpiresAt(activeResume.expires_at ?? null);
    setIsSharing(true);

    try {
      if (shareUrl) {
        setIsShareOpen(true);
        return;
      }

      const shareData = await createShareLink(activeResume.id);
      const url = buildShareFileUrl(shareData, activeResume);
      if (!url) {
        setErrorMessage("لم يُرجع الخادم رابط مشاركة صالح.");
        return;
      }
      if (shareData?.expires_at !== undefined) {
        setShareExpiresAt(shareData.expires_at);
      }
      setShareUrl(url);
      setIsShareOpen(true);
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, "تعذر إنشاء رابط المشاركة."));
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12 relative">
      <div className="flex flex-col-reverse md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-6 flex-1 text-right">
          <h1 className="text-4xl md:text-6xl font-bold text-text-main">
            إنشاء وتحليل الـ CV
          </h1>
          <p className="text-base md:text-lg text-text-muted max-w-2xl">
            ارفع ملف الـ CV، حلّله بالذكاء الاصطناعي، راجع بيانات profile_draft،
            واطلب التوصيات.
          </p>
        </div>
        <img src={resumeIcon} alt="AI Resume" />
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <UploadDropzone
          onFileSelect={handleFileSelect}
          onInvalidFile={(msg) => setErrorMessage(msg)}
          isUploading={isUploading}
          uploadedFileName={uploadedFileName}
        />

        <AiSuggestionsSection
          targetRole={targetRole}
          onTargetRoleChange={setTargetRole}
          hasUploadedResume={Boolean(activeResume?.id || uploadedFileName)}
          isAnalyzed={isAnalyzed}
          isAnalyzing={isAnalyzing}
          isLoadingRecommendations={isLoadingRecs}
          onAnalyze={handleAnalyze}
          onRequestRecommendations={handleRequestRecommendations}
          recommendations={recommendations}
          onApplyRecommendation={handleApplyRecommendation}
        />

        <ResumeFormSection
          fullName={fullName}
          email={email}
          phone={phone}
          jobTitle={jobTitle}
          location={location}
          linkedinUrl={linkedinUrl}
          githubUrl={githubUrl}
          professionalSummary={professionalSummary}
          skills={skills}
          onFullNameChange={setFullName}
          onEmailChange={setEmail}
          onPhoneChange={setPhone}
          onJobTitleChange={setJobTitle}
          onLocationChange={setLocation}
          onLinkedinUrlChange={setLinkedinUrl}
          onGithubUrlChange={setGithubUrl}
          onProfessionalSummaryChange={setProfessionalSummary}
          onAddSkill={handleAddSkill}
          onRemoveSkill={handleRemoveSkill}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-2">
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={!activeResume?.id || isSavingTitle}
          className="px-8 py-3 text-base"
          onClick={handleSaveTitle}
        >
          <Check className="w-5 h-5" />
          <span>{isSavingTitle ? "جاري الحفظ..." : "حفظ عنوان الـ CV"}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="md"
          disabled={!activeResume?.id || isSharing}
          className="px-8 py-3 text-base"
          onClick={handleShare}
        >
          <Share2 className="w-5 h-5" />
          <span>{isSharing ? "جاري التجهيز..." : "مشاركة الـ CV"}</span>
        </Button>
      </div>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        shareUrl={shareUrl}
        expiresAt={shareExpiresAt}
      />
    </div>
  );
};
