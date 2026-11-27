import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { clearStoredSession, getStoredToken } from "../api/axiosClient";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(getStoredToken()),
  );

  const syncToken = useCallback((nextToken) => {
    if (nextToken) {
      localStorage.setItem("access_token", nextToken);
      setToken(nextToken);
    } else {
      clearStoredSession();
      setToken("");
      setUser(null);
    }
  }, []);

  // الاستماع لحدث 401 الصادر من axiosClient
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken("");
      setUser(null);
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // جلب البروفايل عند وجود توكن مبدئي
  useEffect(() => {
    let active = true;
    const initialToken = getStoredToken();

    if (!initialToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsInitializing(false);
      return;
    }

    setIsInitializing(true);
    authService
      .getProfile()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
      })
      .catch(() => {
        if (!active) return;
        clearStoredSession();
        setToken("");
        setUser(null);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.getProfile();
    setUser(profile);
    return profile;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const res = await authService.login(credentials);
      if (res.token) {
        syncToken(res.token);
      }
      if (res.user) {
        setUser(res.user);
      } else if (res.token) {
        const profile = await authService.getProfile().catch(() => null);
        setUser(profile);
      }
      return res;
    },
    [syncToken],
  );

  const register = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      if (res.token) {
        syncToken(res.token);
      }
      if (res.user) {
        setUser(res.user);
      } else if (res.token) {
        const profile = await authService.getProfile().catch(() => null);
        setUser(profile);
      }
      return res;
    },
    [syncToken],
  );

  const updateProfile = useCallback(async (payload) => {
    const res = await authService.updateProfile(payload);
    if (res.user) {
      setUser(res.user);
    } else {
      const profile = await authService.getProfile().catch(() => null);
      if (profile) setUser(profile);
    }
    return res;
  }, []);

  const changePassword = useCallback(
    async (payload) => {
      const res = await authService.changePassword(payload);
      // استبدال التوكن فوراً لأن القديم يُلغى في السيرفر
      if (res.token) {
        syncToken(res.token);
      }
      if (res.user) {
        setUser(res.user);
      }
      return res;
    },
    [syncToken],
  );

  const logout = useCallback(async () => {
    try {
      return await authService.logout();
    } finally {
      syncToken("");
    }
  }, [syncToken]);

  const forgotPassword = useCallback(async (payload) => {
    return await authService.forgotPassword(payload);
  }, []);

  const resetPassword = useCallback(
    async (payload) => {
      const res = await authService.resetPassword(payload);
      // بعد reset يجب عمل login للحصول على توكن جديد
      syncToken("");
      return res;
    },
    [syncToken],
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isInitializing,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      changePassword,
      forgotPassword,
      resetPassword,
    }),
    [
      token,
      user,
      isInitializing,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      changePassword,
      forgotPassword,
      resetPassword,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
