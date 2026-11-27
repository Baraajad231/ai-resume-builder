import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

if (pdfjsLib?.GlobalWorkerOptions) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

const GROQ_CHAT_COMPLETIONS_URL =
  "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "qwen/qwen3.8-27b";

const resolveApiKey = (overrideKey) => {
  const key = overrideKey?.trim() || import.meta.env.VITE_GROQ_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "مفتاح Groq غير مضبوط. أضف VITE_GROQ_API_KEY في متغيرات البيئة.",
    );
  }
  return key;
};

const resolveModel = (overrideModel) =>
  overrideModel?.trim() ||
  import.meta.env.VITE_GROQ_MODEL?.trim() ||
  DEFAULT_GROQ_MODEL;

const extractPdfTextWithPdfJs = async (buffer) => {
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;

  const pagesText = [];
  const maxPages = Math.min(pdfDoc.numPages, 20);

  for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();

    const pageStr = textContent.items
      .map((item) => {
        if (!("str" in item)) return "";
        return item.hasEOL ? `${item.str}\n` : item.str;
      })
      .join(" ")
      .replace(/[ \t]+/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .trim();

    if (pageStr) {
      pagesText.push(pageStr);
    }
  }

  return pagesText.join("\n\n").trim();
};

const extractFallbackPrintableText = (buffer) => {
  try {
    const raw = new TextDecoder("latin1").decode(new Uint8Array(buffer));
    const noise =
      /^(endobj|stream|endstream|xref|trailer|obj|Type|Font|Filter|FlateDecode|Length|Resources|MediaBox|Parent|ProcSet|Page|Pages|Catalog|Info|Root)\b/i;

    return (raw.match(/[A-Za-z0-9@._+\-/:#(),\s]{4,}/g) || [])
      .map((chunk) => chunk.replace(/\s+/g, " ").trim())
      .filter(
        (chunk) =>
          (/[A-Za-z]{3,}/.test(chunk) || /@/.test(chunk)) && !noise.test(chunk),
      )
      .join("\n");
  } catch {
    return "";
  }
};

export const extractResumeTextFromFile = async (file) => {
  if (!file) return "";

  if (
    file.type?.startsWith("text/") ||
    /\.(txt|md|json|csv|html|htm)$/i.test(file.name || "")
  ) {
    return (await file.text()).slice(0, 14000);
  }

  const buffer = await file.arrayBuffer();
  const isPdf =
    file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");

  if (isPdf) {
    try {
      const pdfText = await extractPdfTextWithPdfJs(buffer);
      if (pdfText) {
        return pdfText.slice(0, 14000);
      }
    } catch {
      // ننتقل إلى الاستخراج البديل في حال تعذّر قراءة البنية
    }
  }

  return extractFallbackPrintableText(buffer).slice(0, 14000);
};

const parseJsonObject = (text) => {
  if (!text) throw new Error("لم يُرجع نموذج Groq استجابة نصية.");
  const clean = text.replace(/```(?:json)?\s*([\s\S]*?)```/i, "$1").trim();

  try {
    return JSON.parse(clean);
  } catch {
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(clean.slice(start, end + 1));
    }
    throw new Error("تعذر تحليل JSON القادم من Groq.");
  }
};

const requestGroqJson = async ({ apiKey, model, system, prompt }) => {
  const response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resolveApiKey(apiKey)}`,
    },
    body: JSON.stringify({
      model: resolveModel(model),
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data?.error?.message || `فشل طلب Groq (الحالة: ${response.status}).`,
    );
  }

  return parseJsonObject(data?.choices?.[0]?.message?.content);
};

export const groqService = {
  hasConfiguredKey() {
    return Boolean(import.meta.env.VITE_GROQ_API_KEY?.trim());
  },

  async analyzeResumeText({
    apiKey = "",
    resumeText,
    fileName = "",
    model = "",
  }) {
    const parsed = await requestGroqJson({
      apiKey,
      model,
      system:
        "You are an expert resume parser. Extract structured CV fields and return strict JSON only.",
      prompt: `
Extract a profile draft from this resume (${fileName || "CV"}) using this exact JSON shape:
{
  "profile_draft": {
    "full_name": "",
    "job_title": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin_url": "",
    "github_url": "",
    "professional_summary": "",
    "skills": []
  }
}

Use "" for missing text fields and [] for missing skills.

Resume content:
"""
${resumeText || "No extractable text found; infer minimal details from the file name if possible."}
"""
`.trim(),
    });

    const draft =
      parsed?.profile_draft && typeof parsed.profile_draft === "object"
        ? parsed.profile_draft
        : parsed;

    return {
      profileDraft: {
        full_name: draft?.full_name ?? "",
        job_title: draft?.job_title ?? "",
        email: draft?.email ?? "",
        phone: draft?.phone ?? "",
        location: draft?.location ?? "",
        linkedin_url: draft?.linkedin_url ?? "",
        github_url: draft?.github_url ?? "",
        professional_summary: draft?.professional_summary ?? "",
        skills: Array.isArray(draft?.skills) ? draft.skills : [],
      },
    };
  },

  async generateRecommendations({
    apiKey = "",
    resumeText,
    currentDraft = {},
    targetRole = "",
    model = "",
  }) {
    const parsed = await requestGroqJson({
      apiKey,
      model,
      system:
        "You are a senior recruiter and CV specialist. Return actionable CV improvements and skills in strict JSON only.",
      prompt: `
Generate CV improvements and recommended skills${targetRole ? ` for the target role: "${targetRole}"` : ""} using this exact JSON shape:
{
  "improvements": [
    { "section": "summary", "title": "", "suggestion": "" },
    { "section": "title", "title": "", "suggestion": "" }
  ],
  "recommended_skills": []
}

Current draft:
${JSON.stringify(currentDraft, null, 2)}

Resume excerpt:
"""
${(resumeText || "").slice(0, 8000)}
"""
`.trim(),
    });

    return {
      improvements: Array.isArray(parsed?.improvements)
        ? parsed.improvements
        : [],
      recommended_skills: Array.isArray(parsed?.recommended_skills)
        ? parsed.recommended_skills
        : [],
    };
  },
};
