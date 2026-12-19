
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api, {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Retrieve the currently authenticated user.
  // Also used to refresh profile information after an update.
  const fetchCurrentUser = useCallback(async () => {
    const response = await api.get("/auth/me/");
    setUser(response.data);
    return response.data;
  }, []);

  // Restore an existing session.
  useEffect(() => {
    const initializeAuth = async () => {
      if (!getAccessToken() && !getRefreshToken()) {
        setLoading(false);
        return;
      }

      try {
        await fetchCurrentUser();
      } catch (error) {
        console.error("Session restoration failed:", error);
        clearTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [fetchCurrentUser]);

  // Login.
  const login = async (username, password) => {
    const response = await api.post("/auth/login/", {
      username,
      password,
    });

    const { access, refresh } = response.data;

    setTokens(access, refresh);

    try {
      const currentUser = await fetchCurrentUser();
      return currentUser;
    } catch (error) {
      clearTokens();
      setUser(null);
      throw error;
    }
  };

  // Logout.
  const logout = async () => {
    const refreshToken = getRefreshToken();

    try {
      if (refreshToken) {
        await api.post("/auth/logout/", {
          refresh: refreshToken,
        });
      }
    } catch (error) {
      console.error("Logout API request failed:", error);
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
    fetchCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Access authentication from any component.
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;
};