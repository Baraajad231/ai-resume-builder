import api, { clearStoredSession } from "../api/axiosClient";

const isPlainObject = (value) =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const extractUser = (payload) => {
  const container = isPlainObject(payload?.data) ? payload.data : payload;
  if (!isPlainObject(container)) return null;
  if (isPlainObject(container.student)) return container.student;
  if (isPlainObject(container.user)) return container.user;
  if (container.id && (container.email || container.name)) return container;
  return null;
};

const extractToken = (payload) => {
  const container = isPlainObject(payload?.data) ? payload.data : payload;
  if (!isPlainObject(container)) return "";
  return (
    container.access_token || container.token || payload?.access_token || ""
  );
};

const persistToken = (token) => {
  if (!token) return;
  localStorage.setItem("access_token", token);
};

export const authService = {
  async register({ name, email, password, password_confirmation }) {
    const { data } = await api.post("/cv/auth/register", {
      name: name?.trim(),
      email: email?.trim(),
      password,
      password_confirmation,
    });
    const token = extractToken(data);
    if (token) persistToken(token);
    return {
      user: extractUser(data),
      token,
      message: data?.message || "",
      raw: data,
    };
  },

  async login({ email, password }) {
    const { data } = await api.post("/cv/auth/login", {
      email: email?.trim(),
      password,
    });
    const token = extractToken(data);
    if (token) persistToken(token);
    return {
      user: extractUser(data),
      token,
      message: data?.message || "",
      raw: data,
    };
  },

  async getProfile() {
    const { data } = await api.get("/cv/auth/profile");
    return extractUser(data);
  },

  async updateProfile(payload) {
    const body = {};
    if (payload?.name !== undefined) body.name = String(payload.name).trim();
    if (payload?.email !== undefined) body.email = String(payload.email).trim();

    const { data } = await api.patch("/cv/auth/profile", body);
    return {
      user: extractUser(data),
      message: data?.message || "",
      raw: data,
    };
  },

  async changePassword({ current_password, password, password_confirmation }) {
    const { data } = await api.post("/cv/auth/change-password", {
      current_password,
      password,
      password_confirmation,
    });
    const newToken = extractToken(data);
    if (newToken) {
      persistToken(newToken);
    }
    return {
      user: extractUser(data),
      token: newToken,
      message: data?.message || "",
      raw: data,
    };
  },

  async logout() {
    try {
      const { data } = await api.post("/cv/auth/logout");
      return { message: data?.message || "Logged out successfully." };
    } finally {
      clearStoredSession();
    }
  },

  async forgotPassword({ email }) {
    const { data } = await api.post("/cv/auth/forgot-password", {
      email: email?.trim(),
    });
    return {
      message:
        data?.message ||
        "If the account exists, a password reset email has been sent.",
    };
  },

  async resetPassword({ email, token, password, password_confirmation }) {
    const { data } = await api.post("/cv/auth/reset-password", {
      email: email?.trim(),
      token: token?.trim(),
      password,
      password_confirmation,
    });
    clearStoredSession();
    return {
      user: extractUser(data),
      message: data?.message || "",
      raw: data,
    };
  },
};
