import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, apiUpload } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/users/me")
      .then((response) => {
        if (active) {
          setUser(response.data.user);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function register(details) {
    const response = await apiRequest("/auth/register", {
      method: "POST",
      body: details,
    });
    setUser(response.data.user);
    return response.data.user;
  }

  async function login(details) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: details,
    });
    setUser(response.data.user);
    return response.data.user;
  }

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function updateProfile(details) {
    const response = await apiRequest("/users/me", {
      method: "PUT",
      body: details,
    });
    setUser(response.data.user);
    return response.data.user;
  }

  async function getMusicProfile() {
    const response = await apiRequest("/music-profile");
    return response.data.musicProfile;
  }

  async function saveMusicProfile(details) {
    const response = await apiRequest("/music-profile", {
      method: "PUT",
      body: details,
    });
    return response.data.musicProfile;
  }

  async function searchMusic(query, type, limit = 20) {
    const params = new URLSearchParams({
      q: query,
      type,
      limit: String(limit),
    });
    const response = await apiRequest(`/music/search?${params}`);
    return response.data;
  }

  async function getGenreImages(names) {
    const response = await apiRequest("/music/genres", {
      method: "POST",
      body: { names },
    });
    return response.data;
  }

  async function uploadProfilePhoto(file) {
    const response = await apiUpload("/users/me/photo", "photo", file);
    setUser(response.data.user);
    return response.data.user;
  }

  const value = useMemo(
    () => ({
      user,
      initializing,
      register,
      login,
      logout,
      updateProfile,
      uploadProfilePhoto,
      getMusicProfile,
      saveMusicProfile,
      searchMusic,
      getGenreImages,
    }),
    [user, initializing],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
