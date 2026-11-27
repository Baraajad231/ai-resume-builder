import api from "../api/axiosClient";

const DRAFT_STORAGE_PREFIX = "cv_profile_draft_";

const saveLocalDraft = (id, draft) => {
  if (!id || !draft || typeof draft !== "object") return;
  try {
    localStorage.setItem(`${DRAFT_STORAGE_PREFIX}${id}`, JSON.stringify(draft));
  } catch {
    // تجاهل أخطاء التخزين المحلي إن وجدت
  }
};

const getLocalDraft = (id) => {
  if (!id) return null;
  try {
    const raw = localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const isPlainObject = (value) =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const extractList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.resumes)) return payload.resumes;
  if (Array.isArray(payload?.data?.resumes)) return payload.data.resumes;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
};

const extractItem = (payload) => {
  if (!payload) return null;
  if (isPlainObject(payload.resume)) return payload.resume;
  if (isPlainObject(payload.data?.resume)) return payload.data.resume;
  if (isPlainObject(payload.data)) return payload.data;
  if (isPlainObject(payload)) return payload;
  return null;
};

export const resumeService = {
  // جلب قائمة السير الذاتية مع دعم pagination
  async getAllResumes(params = {}) {
    const { data } = await api.get("/cv/resumes", { params });
    return {
      items: extractList(data),
      meta: data?.meta || null,
      links: data?.links || null,
    };
  },

  // رفع ملف CV جديد عبر FormData (title اختياري، file ملف PDF/DOC/DOCX بحد أقصى 10MB)
  async uploadResume({ file, title, extraFields = {} } = {}) {
    const formData = new FormData();

    if (file) {
      formData.append("file", file);
    }

    if (title !== undefined && title !== null && String(title).trim() !== "") {
      formData.append("title", String(title).trim());
    }

    Object.entries(extraFields).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        formData.append(key, val);
      }
    });

    const { data } = await api.post("/cv/resumes", formData, {
      headers: {
        // نترك Axios يضبط multipart/form-data والـ boundary تلقائياً
        "Content-Type": undefined,
      },
    });

    return extractItem(data);
  },

  async getResumeById(id) {
    const { data } = await api.get(`/cv/resumes/${id}`);
    const item = extractItem(data);
    if (!item) return null;

    const localDraft = getLocalDraft(id);
    if (localDraft) {
      return {
        ...item,
        profile_draft: {
          ...(item.profile_draft || {}),
          ...localDraft,
        },
      };
    }
    return item;
  },

  async updateResume(id, { title, file, profile_draft } = {}) {
    if (profile_draft && typeof profile_draft === "object") {
      saveLocalDraft(id, profile_draft);
    }

    if (file) {
      const formData = new FormData();
      if (title !== undefined && title !== null) {
        formData.append("title", String(title).trim());
      }
      formData.append("file", file);

      const { data } = await api.patch(`/cv/resumes/${id}`, formData, {
        headers: {
          "Content-Type": undefined,
        },
      });
      return extractItem(data);
    }

    const basePayload = {
      ...(title !== undefined ? { title: String(title).trim() } : {}),
    };

    try {
      const { data } = await api.patch(`/cv/resumes/${id}`, {
        ...basePayload,
        ...(profile_draft ? { profile_draft } : {}),
      });
      return extractItem(data);
    } catch (err) {
      if (err?.response?.status === 422 && profile_draft) {
        const { data } = await api.patch(`/cv/resumes/${id}`, basePayload);
        return extractItem(data);
      }
      throw err;
    }
  },

  // حذف سيرة ذاتية
  async deleteResume(id) {
    const { data } = await api.delete(`/cv/resumes/${id}`);
    return data?.data || data;
  },

  // جلب ملف السيرة المحمي كـ Blob للعرض أو التحميل
  async getResumeFileBlob(id, { download = false } = {}) {
    const response = await api.get(`/cv/resumes/${id}/file`, {
      params: download ? { download: 1 } : undefined,
      responseType: "blob",
    });
    return response.data;
  },

  // إنشاء أو تحديث رابط مشاركة عام
  async createShareLink(id, expiresInDays = null) {
    const body = {};
    if (
      expiresInDays !== undefined &&
      expiresInDays !== null &&
      expiresInDays !== ""
    ) {
      body.expires_in_days = Number(expiresInDays);
    }

    const { data } = await api.post(`/cv/resumes/${id}/share`, body);
    return isPlainObject(data?.data) ? data.data : data;
  },

  // إلغاء رابط المشاركة العامة
  async revokeShareLink(id) {
    const { data } = await api.delete(`/cv/resumes/${id}/share`);
    return data?.data || data;
  },

  // قراءة سيرة ذاتية مشاركة عبر shareToken بدون مصادقة
  async getPublicResume(shareToken) {
    const { data } = await api.get(`/cv/shared-resumes/${shareToken}`);
    return extractItem(data);
  },
};
