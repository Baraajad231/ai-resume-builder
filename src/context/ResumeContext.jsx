import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { resumeService } from "../services/resumeService";
import { useAuth } from "./AuthContext";

const ResumeContext = createContext(null);

export function ResumeProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [resumes, setResumes] = useState([]);
  const [paginationMeta, setPaginationMeta] = useState(null);
  const [activeResume, setActiveResume] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setResumes([]);
      setPaginationMeta(null);
      setActiveResume(null);
      setRecommendations(null);
      setError(null);
    }
  }, [isAuthenticated]);

  const fetchResumes = useCallback(async (params = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const { items, meta } = await resumeService.getAllResumes(params);
      setResumes(items);
      setPaginationMeta(meta);
      return items;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchResumeById = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const item = await resumeService.getResumeById(id);
      setActiveResume(item);
      if (item?.id) {
        setResumes((prev) =>
          prev.some((r) => r.id === item.id)
            ? prev.map((r) => (r.id === item.id ? { ...r, ...item } : r))
            : prev,
        );
      }
      return item;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const uploadResume = useCallback(async (payload) => {
    const created = await resumeService.uploadResume(payload);
    if (created) {
      setActiveResume(created);
      setRecommendations(null);
      setResumes((prev) =>
        created.id && prev.some((r) => r.id === created.id)
          ? prev.map((r) => (r.id === created.id ? { ...r, ...created } : r))
          : [created, ...prev],
      );
    }
    return created;
  }, []);

  const updateResume = useCallback(async (id, payload) => {
    const updated = await resumeService.updateResume(id, payload);
    const mergedPatch = {
      ...(updated || {}),
      ...(payload?.title !== undefined ? { title: payload.title } : {}),
      ...(payload?.profile_draft !== undefined
        ? { profile_draft: payload.profile_draft }
        : {}),
    };

    setActiveResume((prev) =>
      prev?.id === id ? { ...prev, ...mergedPatch } : prev,
    );
    setResumes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...mergedPatch } : item)),
    );

    return updated;
  }, []);

  const deleteResume = useCallback(async (id) => {
    const res = await resumeService.deleteResume(id);
    setResumes((prev) => prev.filter((item) => item.id !== id));
    setActiveResume((prev) => {
      if (prev?.id === id) {
        setRecommendations(null);
        return null;
      }
      return prev;
    });
    return res;
  }, []);

  const createShareLink = useCallback(async (id, expiresInDays = null) => {
    const shareData = await resumeService.createShareLink(id, expiresInDays);
    const patch = {
      ...(shareData || {}),
      is_shared: true,
    };

    setActiveResume((prev) => (prev?.id === id ? { ...prev, ...patch } : prev));
    setResumes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );

    return shareData;
  }, []);

  const revokeShareLink = useCallback(async (id) => {
    const res = await resumeService.revokeShareLink(id);
    const patch = {
      is_shared: false,
      share_url: null,
      share_token: null,
      expires_at: null,
    };

    setActiveResume((prev) => (prev?.id === id ? { ...prev, ...patch } : prev));
    setResumes((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );

    return res;
  }, []);

  const fetchPublicResume = useCallback(async (shareToken) => {
    return await resumeService.getPublicResume(shareToken);
  }, []);

  const getResumeFileBlob = useCallback(async (id, options = {}) => {
    return await resumeService.getResumeFileBlob(id, options);
  }, []);

  const value = useMemo(
    () => ({
      resumes,
      paginationMeta,
      activeResume,
      setActiveResume,
      recommendations,
      setRecommendations,
      isLoading,
      error,
      fetchResumes,
      fetchResumeById,
      uploadResume,
      updateResume,
      deleteResume,
      createShareLink,
      revokeShareLink,
      fetchPublicResume,
      getResumeFileBlob,
    }),
    [
      resumes,
      paginationMeta,
      activeResume,
      recommendations,
      isLoading,
      error,
      fetchResumes,
      fetchResumeById,
      uploadResume,
      updateResume,
      deleteResume,
      createShareLink,
      revokeShareLink,
      fetchPublicResume,
      getResumeFileBlob,
    ],
  );

  return (
    <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useResumes() {
  const ctx = useContext(ResumeContext);
  if (!ctx) {
    throw new Error("useResumes must be used inside a ResumeProvider");
  }
  return ctx;
}
