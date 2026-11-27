import axios from "axios";

const DEFAULT_BASE_URL = "https://smart-store.devamer.online";
const TOKEN_KEY = "cv_auth_token";
const UNAUTHORIZED_EVENT = "cv:unauthorized";

const PUBLIC_AUTH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
];

const resolveBaseURL = () => {
  // في التطوير المحلي نستخدم origin الحالي ("") ليمر /cv عبر Vite Proxy دون CORS
  if (import.meta.env.DEV) {
    return "";
  }

  const envUrl = import.meta.env.VITE_BASE_URL;
  if (envUrl && String(envUrl).trim()) {
    return String(envUrl).trim().replace(/\/+$/, "");
  }

  return DEFAULT_BASE_URL;
};

const getStoredToken = () => {
  return (
    localStorage.getItem(TOKEN_KEY) ||
    localStorage.getItem("access_token") ||
    sessionStorage.getItem(TOKEN_KEY) ||
    sessionStorage.getItem("access_token") ||
    ""
  );
};

const clearStoredSession = () => {
  const keys = [
    TOKEN_KEY,
    "access_token",
    "token",
    "auth_token",
    "user",
    "student",
    "auth_user",
  ];
  keys.forEach((key) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  });
};

const api = axios.create({
  baseURL: resolveBaseURL(),
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    let url = config.url || "";

    // ضمان بدء مسارات الـ API بـ /cv/... ومنع /cv/cv/...
    if (url && !/^https?:\/\//i.test(url)) {
      const normalized = url.startsWith("/") ? url : `/${url}`;
      if (normalized.startsWith("/cv/cv/")) {
        url = normalized.replace("/cv/cv/", "/cv/");
      } else if (!normalized.startsWith("/cv/")) {
        url = `/cv${normalized}`;
      } else {
        url = normalized;
      }
      config.url = url;
    }

    const isPublicAuthRequest = PUBLIC_AUTH_PATHS.some((path) =>
      url.includes(path),
    );

    if (!isPublicAuthRequest && !config.headers?.Authorization) {
      const token = getStoredToken();
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
    }

    // للطلبات التي تحمل JSON (وليس FormData) نضبط Content-Type تلقائياً
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    } else if (
      config.data !== undefined &&
      config.data !== null &&
      config.headers &&
      !config.headers["Content-Type"] &&
      !config.headers["content-type"]
    ) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error),
);

let isRedirectingToLogin = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const isAuthAttempt =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthAttempt) {
      clearStoredSession();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));

      const currentPath = window.location.pathname;
      const isOnAuthPage =
        currentPath.startsWith("/login") || currentPath.startsWith("/signup");

      if (!isOnAuthPage && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        window.location.replace("/login");
        setTimeout(() => {
          isRedirectingToLogin = false;
        }, 1000);
      }
    }

    return Promise.reject(error);
  },
);

export { TOKEN_KEY, UNAUTHORIZED_EVENT, clearStoredSession, getStoredToken };
export default api;
