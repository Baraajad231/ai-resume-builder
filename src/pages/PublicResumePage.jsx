import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { useResumes } from "../context/ResumeContext";

const DEFAULT_API_BASE_URL = "https://smart-store.devamer.online";

const extractErrorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

const toStringList = (val) => {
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

const buildPublicFileUrl = (resumeData, token) => {
  const direct =
    resumeData?.view_url || resumeData?.file_url || resumeData?.url || "";
  if (direct) {
    return ensureFileEndpoint(direct);
  }

  const resolvedToken = resumeData?.share_token || token || "";
  if (resolvedToken) {
    const apiBase = (
      import.meta.env.VITE_BASE_URL || DEFAULT_API_BASE_URL
    ).replace(/\/+$/, "");
    return `${apiBase}/cv/shared-resumes/${resolvedToken}/file`;
  }

  return "";
};

const formatPeriod = (startDate, endDate) => {
  const start = startDate ? String(startDate).trim() : "";
  const end = endDate ? String(endDate).trim() : "";
  if (start && end) return `${start} - ${end}`;
  return start || end || "";
};

const formatSharedDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const hasDraftContent = (draft, skills, experiences, education) => {
  if (!draft || typeof draft !== "object") return false;
  return Boolean(
    draft.full_name ||
    draft.job_title ||
    draft.professional_summary ||
    draft.email ||
    draft.phone ||
    draft.location ||
    draft.linkedin_url ||
    draft.github_url ||
    skills.length > 0 ||
    experiences.length > 0 ||
    education.length > 0,
  );
};

export const PublicResumePage = () => {
  const { token } = useParams();
  const { fetchPublicResume } = useResumes();

  const [resume, setResume] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadPublicResume = useCallback(async () => {
    if (!token) {
      setError("رابط المشاركة غير مكتمل.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const raw = await fetchPublicResume(token);
      const data = raw?.data && typeof raw.data === "object" ? raw.data : raw;

      if (!data) {
        setError(
          "تعذر العثور على السيرة الذاتية المطلوبة أو تم إيقاف مشاركتها أو انتهت صلاحية الرابط.",
        );
      } else {
        setResume(data);
      }
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 410) {
        setError("الرابط غير متاح أو تم إلغاؤه أو انتهت صلاحيته.");
      } else {
        setError(
          extractErrorMessage(err, "تعذر عرض السيرة الذاتية المشاركة حالياً."),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [token, fetchPublicResume]);

  useEffect(() => {
    loadPublicResume();
  }, [loadPublicResume]);

  const draft = resume?.profile_draft ?? {};

  const title = resume?.title || draft?.job_title || "سيرة ذاتية";
  const candidateName = draft?.full_name ?? "";
  const jobTitle = draft?.job_title ?? "";
  const summary = draft?.professional_summary ?? "";

  const email = draft?.email ?? "";
  const phone = draft?.phone ?? "";
  const location = draft?.location ?? "";
  const linkedinUrl = draft?.linkedin_url ?? "";
  const githubUrl = draft?.github_url ?? "";

  const skills = toStringList(draft?.skills);

  const experiences = Array.isArray(draft?.experience)
    ? draft.experience
    : Array.isArray(draft?.experiences)
      ? draft.experiences
      : [];

  const education = Array.isArray(draft?.education) ? draft.education : [];

  const hasStructuredData = hasDraftContent(
    draft,
    skills,
    experiences,
    education,
  );

  const viewUrl = buildPublicFileUrl(resume, token);
  const downloadUrl =
    resume?.download_url ||
    (viewUrl ? `${viewUrl}${viewUrl.includes("?") ? "&" : "?"}download=1` : "");

  const currentPageUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const handleCopyShareLink = async () => {
    if (!currentPageUrl) return;
    try {
      await navigator.clipboard.writeText(currentPageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOpenOriginalFile = () => {
    if (!viewUrl) return;
    window.open(viewUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadFile = () => {
    const targetUrl = downloadUrl || viewUrl;
    if (!targetUrl) return;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const sharedDateLabel = formatSharedDate(
    resume?.shared_at || resume?.updated_at || resume?.created_at,
  );

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 space-y-6">
        <div className="h-12 w-72 rounded-xl bg-slate-100 animate-pulse border border-border-subtle" />
        <div className="h-64 rounded-2xl bg-slate-100 animate-pulse border border-border-subtle" />
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="max-w-xl mx-auto my-12 rounded-2xl bg-surface border border-border-subtle p-8 text-center shadow-sm space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-text-main">
          تعذر عرض السيرة الذاتية
        </h1>
        <p className="text-sm text-text-muted leading-relaxed">
          {error || "الرابط غير متاح حالياً."}
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Button type="button" variant="outline" onClick={loadPublicResume}>
            إعادة المحاولة
          </Button>
          <Link to="/">
            <Button type="button">الصفحة الرئيسية</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap print:hidden">
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4" />
            <span>طباعة</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyShareLink}
          >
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

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!downloadUrl && !viewUrl}
            onClick={handleDownloadFile}
          >
            <Download className="w-4 h-4" />
            <span>تحميل</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!viewUrl}
            onClick={handleOpenOriginalFile}
          >
            <ExternalLink className="w-4 h-4" />
            <span>الملف الأصلي</span>
          </Button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-text-main">
          <Sparkles className="w-4 h-4 text-brand" />
          <span>AI Resume Builder</span>
        </span>
      </div>

      <article className="rounded-2xl bg-surface border border-border-subtle overflow-hidden shadow-sm">
        <header className="bg-brand text-white px-6 py-7 flex items-center justify-between gap-4">
          <div className="space-y-1.5 text-right">
            <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
            {candidateName && (
              <p className="text-sm text-white/85 flex items-center gap-1.5">
                <User className="w-4 h-4 shrink-0" />
                <span>{candidateName}</span>
              </p>
            )}
            {jobTitle && title !== jobTitle && (
              <p className="text-sm text-white/85 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{jobTitle}</span>
              </p>
            )}
          </div>

          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <FileText className="w-7 h-7 text-white" />
          </div>
        </header>

        {!hasStructuredData ? (
          <div className="p-10 md:p-14 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <p className="text-sm md:text-base font-medium text-text-muted max-w-lg mx-auto leading-relaxed">
              لا توجد بيانات مهيكلة معروضة حالياً لهذه السيرة الذاتية. يمكنك فتح
              الملف الأصلي أو تحميله من الأزرار بالأعلى.
            </p>
            {(resume?.original_name || resume?.file_size_human) && (
              <p className="text-xs text-text-muted/80" dir="auto">
                {[resume?.original_name, resume?.file_size_human]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            )}
          </div>
        ) : (
          <div className="p-6 md:p-8 space-y-8">
            {(email || phone || location || linkedinUrl || githubUrl) && (
              <div className="flex flex-wrap gap-x-6 gap-y-2.5 pb-6 border-b border-border-subtle text-sm text-text-muted">
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 hover:text-text-main"
                  >
                    <Mail className="w-4 h-4 text-brand shrink-0" />
                    <span dir="ltr">{email}</span>
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-2 hover:text-text-main"
                  >
                    <Phone className="w-4 h-4 text-brand shrink-0" />
                    <span dir="ltr">{phone}</span>
                  </a>
                )}
                {location && (
                  <div className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand shrink-0" />
                    <span>{location}</span>
                  </div>
                )}
                {linkedinUrl && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-text-main"
                  >
                    <span dir="ltr">{linkedinUrl}</span>
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-text-main"
                  >
                    <span dir="ltr">{githubUrl}</span>
                  </a>
                )}
              </div>
            )}

            {summary && (
              <section className="space-y-2 text-right">
                <h2 className="text-lg font-bold text-text-main">
                  الملخص المهني
                </h2>
                <p className="text-sm text-text-muted leading-relaxed whitespace-pre-line">
                  {summary}
                </p>
              </section>
            )}

            {skills.length > 0 && (
              <section className="space-y-3 text-right">
                <h2 className="text-lg font-bold text-text-main">المهارات</h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-brand-soft text-brand border border-brand-border"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {experiences.length > 0 && (
              <section className="space-y-3 text-right">
                <h2 className="text-lg font-bold text-text-main">
                  الخبرات العملية
                </h2>
                <div className="space-y-3">
                  {experiences.map((exp, idx) => {
                    if (typeof exp === "string") {
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-canvas border border-border-subtle"
                        >
                          <p className="font-bold text-sm text-text-main">
                            {exp}
                          </p>
                        </div>
                      );
                    }
                    const roleTitle =
                      exp?.job_title ?? exp?.title ?? exp?.role ?? "خبرة عملية";
                    const period = formatPeriod(exp?.start_date, exp?.end_date);
                    const metaLine = [exp?.company, exp?.location, period]
                      .filter(Boolean)
                      .join(" • ");
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-canvas border border-border-subtle space-y-1.5"
                      >
                        <p className="font-bold text-sm text-text-main">
                          {roleTitle}
                        </p>
                        {metaLine && (
                          <p className="text-xs text-text-muted">{metaLine}</p>
                        )}
                        {exp?.description && (
                          <p className="text-xs text-text-muted leading-relaxed pt-1 whitespace-pre-line">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section className="space-y-3 text-right">
                <h2 className="text-lg font-bold text-text-main">التعليم</h2>
                <div className="space-y-3">
                  {education.map((edu, idx) => {
                    if (typeof edu === "string") {
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-canvas border border-border-subtle"
                        >
                          <p className="font-bold text-sm text-text-main">
                            {edu}
                          </p>
                        </div>
                      );
                    }
                    const degreeTitle =
                      edu?.degree ?? edu?.title ?? "مؤهل أكاديمي";
                    const period = formatPeriod(edu?.start_date, edu?.end_date);
                    const metaLine = [edu?.institution, edu?.location, period]
                      .filter(Boolean)
                      .join(" • ");
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-canvas border border-border-subtle space-y-1.5"
                      >
                        <p className="font-bold text-sm text-text-main">
                          {degreeTitle}
                        </p>
                        {metaLine && (
                          <p className="text-xs text-text-muted">{metaLine}</p>
                        )}
                        {edu?.description && (
                          <p className="text-xs text-text-muted leading-relaxed pt-1 whitespace-pre-line">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </article>

      {sharedDateLabel && (
        <p className="text-center text-xs text-text-muted">
          تمت المشاركة: {sharedDateLabel}
        </p>
      )}
    </div>
  );
};
