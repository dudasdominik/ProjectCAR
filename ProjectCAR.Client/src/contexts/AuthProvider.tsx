import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";
import { authApi } from "../api/authApi";
import { tokenStorage } from "../utils/tokenStorage";

import type {
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from "../types/auth";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        if (tokenStorage.get()) {
          const currentUser = await authApi.getCurrentUser();

          if (active) {
            setUser(currentUser);
          }
        }
      } catch {
        if (active) {
          tokenStorage.clear();
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      tokenStorage.clear();
      setUser(null);
    }

    window.addEventListener(
      "projectcar:unauthorized",
      handleUnauthorized
    );

    void initializeAuth();

    return () => {
      active = false;

      window.removeEventListener(
        "projectcar:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

  async function login(request: LoginRequest): Promise<void> {
    const response = await authApi.login(request);

    tokenStorage.set(response.token, request.rememberMe);

    setUser(response.user);
  }

  async function register(
    request: RegisterRequest
  ): Promise<void> {
    const response = await authApi.register(request);

    tokenStorage.set(response.token);

    setUser(response.user);
  }

  function logout(): void {
    tokenStorage.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}