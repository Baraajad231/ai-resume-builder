import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  Globe,
  Lightbulb,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { ResumeFormSection } from "../components/ResumeFormSection";
import { useResumes } from "../context/ResumeContext";
import { resumeService } from "../services/resumeService";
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

const normalizeSkills = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val
      .map((item) =>
        typeof item === "string"
          ? item.trim()
          : (item?.name || item?.title || item?.label || "").toString().trim(),
      )
      .filter(Boolean);
  }
  if (typeof val === "string") {
    return val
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

export const ResumeDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    activeResume: resume,
    isLoading,
    fetchResumeById,
    updateResume,
    createShareLink,
    revokeShareLink,
  } = useResumes();

  const [title, setTitle] = useState("");
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [professionalSummary, setProfessionalSummary] = useState("");
  const [skills, setSkills] = useState([]);

  const [targetRole, setTargetRole] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");

  const [resumeText, setResumeText] = useState("");
  const [recommendations, setRecommendations] = useState(null);
  const [shareUrl, setShareUrl] = useState("");

  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [copied, setCopied] = useState(false);

  const applyDraftToForm = useCallback((draft) => {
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
  }, []);

  const fetchDetails = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const data = await fetchResumeById(id);
      setTitle(data?.title || data?.original_name || data?.name || "");
      if (data?.extracted_text) {
        setResumeText(data.extracted_text);
      }
      if (data?.profile_draft) {
        applyDraftToForm(data.profile_draft);
      }
      const initialShare = buildShareFileUrl(null, data);
      if (initialShare) {
        setShareUrl(initialShare);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر جلب بيانات السيرة الذاتية."));
    }
  }, [id, fetchResumeById, applyDraftToForm]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const resolveTextForAi = async () => {
    if (resumeText?.trim()) return resumeText;
    if (resume?.extracted_text?.trim()) {
      setResumeText(resume.extracted_text);
      return resume.extracted_text;
    }
    if (!id) return "";

    try {
      const blob = await resumeService.getResumeFileBlob(id);
      const file = new File(
        [blob],
        resume?.original_name || resume?.title || "resume.pdf",
        { type: blob.type || "application/pdf" },
      );
      const extracted = await extractResumeTextFromFile(file);
      if (extracted) {
        setResumeText(extracted);
      }
      return extracted;
    } catch {
      return "";
    }
  };

  const buildCurrentDraft = () => ({
    full_name: fullName,
    job_title: jobTitle,
    email,
    phone,
    location,
    linkedin_url: linkedinUrl,
    github_url: githubUrl,
    professional_summary: professionalSummary,
    skills,
  });

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    if (!id) return;
    setIsSaving(true);
    setFeedback(null);
    setError(null);

    const nextTitle = (title || jobTitle || fullName || "My CV").trim();
    try {
      await updateResume(id, {
        title: nextTitle,
        profile_draft: buildCurrentDraft(),
      });
      setTitle(nextTitle);
      setFeedback("تم حفظ تعديلات السيرة الذاتية بنجاح.");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر حفظ تعديلات السيرة الذاتية."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAnalyze = async () => {
    if (!id) return;
    setIsAnalyzing(true);
    setFeedback(null);
    setError(null);

    try {
      const content = await resolveTextForAi();
      const result = await groqService.analyzeResumeText({
        resumeText: content,
        fileName: resume?.original_name || title || "",
      });
      applyDraftToForm(result?.profileDraft);
      setFeedback(
        "تم تحليل السيرة الذاتية وتعبئة حقول نموذج التعديل بالبيانات المستخرجة.",
      );
    } catch (err) {
      setError(extractErrorMessage(err, "فشل تحليل السيرة الذاتية عبر Groq."));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGetRecommendations = async (e) => {
    e?.preventDefault();
    if (!id) return;

    setIsLoadingRecs(true);
    setFeedback(null);
    setError(null);

    try {
      const content = await resolveTextForAi();
      const recs = await groqService.generateRecommendations({
        resumeText: content,
        currentDraft: buildCurrentDraft(),
        targetRole,
      });
      setRecommendations(recs);
      setFeedback("تم توليد التوصيات والمهارات المقترحة بنجاح.");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر توليد التوصيات عبر Groq."));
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

    if (sec === "skills" || sec === "skill" || sec.includes("مهار")) {
      handleAddSkill(cleanText);
      setFeedback(`تمت إضافة المهارة "${cleanText}" إلى حقول النموذج.`);
      return;
    }

    if (
      sec.includes("title") ||
      sec.includes("role") ||
      sec.includes("مسمى") ||
      sec.includes("دور")
    ) {
      setJobTitle(cleanText);
      setFeedback(`تم تحديث "المسمى الوظيفي" في النموذج إلى: "${cleanText}"`);
      return;
    }

    if (
      sec.includes("summary") ||
      sec.includes("ملخص") ||
      sec.includes("نبذة")
    ) {
      setProfessionalSummary(cleanText);
      setFeedback('تم تحديث "الملخص المهني" في النموذج بنجاح.');
      return;
    }

    setProfessionalSummary((prev) =>
      prev ? `${prev}\n\n${cleanText}` : cleanText,
    );
    setFeedback('تمت إضافة التوصية إلى "الملخص المهني" في النموذج.');
  };

  const isShared = Boolean(shareUrl || resume?.is_shared);

  const handleCreateShare = async (e) => {
    e?.preventDefault();
    if (!id) return;

    if (expiresInDays !== "") {
      const daysNum = Number(expiresInDays);
      if (Number.isNaN(daysNum) || daysNum < 1 || daysNum > 365) {
        setError(
          "مدة الصلاحية (expires_in_days) يجب أن تكون بين 1 و365 يوماً.",
        );
        return;
      }
    }

    setIsSharing(true);
    setFeedback(null);
    setError(null);

    try {
      const shareData = await createShareLink(
        id,
        expiresInDays === "" ? null : Number(expiresInDays),
      );
      const nextUrl = buildShareFileUrl(shareData, resume);
      if (nextUrl) {
        setShareUrl(nextUrl);
        await navigator.clipboard?.writeText(nextUrl).catch(() => {});
      }
      setFeedback("تم إنشاء رابط المشاركة بنجاح.");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر إنشاء رابط المشاركة."));
    } finally {
      setIsSharing(false);
    }
  };

  const handleRevokeShare = async () => {
    if (!id) return;
    setIsRevoking(true);
    setFeedback(null);
    setError(null);

    try {
      await revokeShareLink(id);
      setShareUrl("");
      setCopied(false);
      setFeedback("تم إلغاء رابط المشاركة العامة.");
    } catch (err) {
      setError(extractErrorMessage(err, "تعذر إلغاء رابط المشاركة."));
    } finally {
      setIsRevoking(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("تعذر نسخ الرابط تلقائياً، يمكنك نسخه يدوياً.");
    }
  };

  const improvements = Array.isArray(recommendations?.improvements)
    ? recommendations.improvements
    : [];
  const recommendedSkills = Array.isArray(recommendations?.recommended_skills)
    ? recommendations.recommended_skills
    : [];

  if (isLoading && !resume) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-10 w-40 rounded-xl bg-slate-100 animate-pulse" />
        <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
      </div>
    );
  }

  if (error && !resume) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-rose-50 border border-rose-200 p-8 text-center space-y-4">
        <p className="text-rose-700 font-medium">{error}</p>
        <div className="flex items-center justify-center gap-3">
          <Button type="button" variant="outline" onClick={fetchDetails}>
            إعادة المحاولة
          </Button>
          <Button type="button" onClick={() => navigate("/my-resumes")}>
            العودة إلى السير الذاتية
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 text-right">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          to="/my-resumes"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-muted hover:text-text-main transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى السير الذاتية الخاصة بي</span>
        </Link>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* رأس الصفحة + عنوان السيرة + أزرار التحليل والتوصيات */}
      <section className="rounded-2xl bg-surface border border-border-subtle p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-soft flex items-center justify-center">
            <FileText className="w-6 h-6 text-brand" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-main">
              تعديل السيرة الذاتية والتحليل بالذكاء الاصطناعي
            </h1>
            <p className="text-xs text-text-muted">
              {resume?.original_name
                ? `الملف: ${resume.original_name}`
                : `ID: ${id}`}
              {resume?.file_size_human ? ` • ${resume.file_size_human}` : ""}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSaveChanges}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-text-main flex-1">
            عنوان السيرة الذاتية
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="p-3 rounded-lg border border-brand-border focus:border-black bg-white"
            />
          </label>
        </form>

        <div className="pt-4 border-t border-border-subtle space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={isAnalyzing}
              onClick={handleAnalyze}
            >
              <RefreshCw
                className={`w-4 h-4 ${isAnalyzing ? "animate-spin" : ""}`}
              />
              <span>
                {isAnalyzing
                  ? "جاري تحليل السيرة..."
                  : "تحليل الـ CV وتعبئة الفورم"}
              </span>
            </Button>
          </div>

          <form
            onSubmit={handleGetRecommendations}
            className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <label className="flex flex-col gap-2 text-sm font-medium text-text-main flex-1">
              الدور الوظيفي المستهدف (اختياري)
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="مثال: Frontend Engineer أو AI Engineer"
                className="p-3 rounded-lg border border-brand-border focus:border-black bg-white text-sm"
              />
            </label>

            <Button type="submit" variant="soft" disabled={isLoadingRecs}>
              <Lightbulb className="w-4 h-4" />
              <span>
                {isLoadingRecs ? "جاري توليد التوصيات..." : "توليد التوصيات"}
              </span>
            </Button>
          </form>

          {(improvements.length > 0 || recommendedSkills.length > 0) && (
            <div className="rounded-xl bg-canvas border border-border-subtle p-4 space-y-4">
              <h2 className="text-sm font-bold text-text-main flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand" />
                <span>
                  التوصيات والمهارات المقترحة (اضغط تطبيق لتحديث الفورم)
                </span>
              </h2>

              {improvements.length > 0 && (
                <div className="space-y-2.5">
                  {improvements.map((imp, idx) => {
                    const text =
                      imp?.suggestion || imp?.recommendation || imp?.text || "";
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-surface border border-border-subtle space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-text-main">
                            {imp?.title || imp?.section || "تحسين مقترح"}
                          </span>
                          {text && (
                            <button
                              type="button"
                              onClick={() =>
                                handleApplyRecommendation(
                                  imp?.section || imp?.title || "summary",
                                  text,
                                )
                              }
                              className="text-xs font-semibold text-brand hover:underline cursor-pointer"
                            >
                              تطبيق
                            </button>
                          )}
                        </div>
                        {text && (
                          <p className="text-xs text-text-muted leading-relaxed whitespace-pre-line">
                            {text}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {recommendedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {recommendedSkills.map((skItem, idx) => {
                    const skillName =
                      typeof skItem === "string"
                        ? skItem
                        : skItem?.skill || skItem?.name || "";
                    if (!skillName) return null;
                    return (
                      <button
                        key={`${skillName}-${idx}`}
                        type="button"
                        onClick={() =>
                          handleApplyRecommendation("skills", skillName)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-brand-soft text-brand border border-brand-border hover:opacity-90 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{skillName}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* فورم تعديل بيانات السيرة الذاتية */}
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

      <div className="flex justify-end">
        <Button type="button" disabled={isSaving} onClick={handleSaveChanges}>
          <Save className="w-4 h-4" />
          <span>{isSaving ? "جاري الحفظ..." : "حفظ جميع التعديلات"}</span>
        </Button>
      </div>

      {/* المشاركة العامة */}
      <section className="rounded-2xl bg-surface border border-border-subtle p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            {isShared ? (
              <Globe className="w-5 h-5 text-emerald-600" />
            ) : (
              <Lock className="w-5 h-5 text-slate-500" />
            )}
            <div>
              <h2 className="text-lg font-bold text-text-main">
                المشاركة العامة
              </h2>
              <p className="text-xs text-text-muted">
                {isShared
                  ? "رابط المشاركة نشط حالياً. إنشاء رابط جديد يلغي السابق."
                  : "لا يوجد رابط مشاركة نشط حالياً."}
              </p>
            </div>
          </div>

          {isShared && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRevoking}
              onClick={handleRevokeShare}
              className="text-rose-600 border-rose-200 hover:bg-rose-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{isRevoking ? "جاري الإلغاء..." : "إلغاء الرابط"}</span>
            </Button>
          )}
        </div>

        <form
          onSubmit={handleCreateShare}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-text-main flex-1">
            مدة الصلاحية بالأيام (من 1 إلى 365 — اختياري)
            <input
              type="number"
              min="1"
              max="365"
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(e.target.value)}
              placeholder="مثال: 7 (اتركه فارغاً بدون انتهاء تلقائي)"
              className="p-3 rounded-lg border border-brand-border focus:border-black bg-white text-sm"
            />
          </label>
          <Button type="submit" disabled={isSharing}>
            <span>
              {isSharing
                ? "جاري الإنشاء..."
                : isShared
                  ? "توليد رابط جديد"
                  : "إنشاء رابط مشاركة"}
            </span>
          </Button>
        </form>

        {shareUrl && (
          <div className="flex items-center gap-2 pt-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 p-3 rounded-lg border border-brand-border bg-slate-50 text-sm text-slate-700"
              dir="ltr"
            />
            <Button type="button" variant="soft" onClick={handleCopyLink}>
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ الرابط</span>
                </>
              )}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};
