"use client";


import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ApiError, onSessionExpired } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { AuthUser, Role } from "@/types/api";


export const ROLE_HOME: Record<Role, string> = {
  FARMER: "/farmer",
  BUYER: "/marketplace",
  TRANSPORTER: "/transporter",
  ADMIN: "/admin",
};

export interface RegisterInput {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<Role, "ADMIN">;
}

interface AuthContextValue {
  status: "loading" | "guest" | "authed" | "error";
  user: AuthUser | null;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  
  refresh: () => void;
  endedFor: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);


async function send<T>(path: string, body: object): Promise<T> {
  const { data, error } = await authClient.$fetch<T>(path, { method: "POST", body });
  if (error) {
    const { message, status, code, details } = error as typeof error & { code?: string; details?: ApiError["details"] };
    throw new ApiError(
      message ?? "Something went wrong. Please try again.",
      status,
      code,
      Array.isArray(details) ? details : [],
    );
  }
  return data as T;
}

export function AuthProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const { data, isPending, error, refetch } = authClient.useSession();

 
  const [endedFor, setEndedFor] = useState<string | null>(null);
  const lastId = useRef<string | null>(null);
  const currentId = data?.user.backendId ?? null;

  useEffect(() => {
    if (currentId) lastId.current = currentId;
  }, [currentId]);

  useEffect(
    () =>
      onSessionExpired(() => {
        const id = lastId.current;
        if (id) setEndedFor(id);
        void authClient.signOut();
      }),
    [],
  );

  const user: AuthUser | null = data
    ? {
        id: data.user.backendId ?? "",
        fullName: data.user.name,
        email: data.user.email,
        phone: data.user.phone ?? "",
        role: data.user.role as Role,
        status: data.user.status as AuthUser["status"],
      }
    : null;

  async function startSession(path: string, body: object) {
    const result = await send<{ user: AuthUser }>(path, body);
    setEndedFor(null);
    await refetch();
    return result.user;
  }

  const value: AuthContextValue = {
    status: isPending ? "loading" : user ? "authed" : error ? "error" : "guest",
    user,
    error: error ? "Cannot reach the server. Please try again." : null,
    login: (email, password) => startSession("/sign-in/farmerbd", { email, password }),
    register: (input) => startSession("/sign-up/farmerbd", input),
    changePassword: async (currentPassword, newPassword) => {
      await send("/change-password/farmerbd", { currentPassword, newPassword });
    },
    logout: async () => {
      lastId.current = null;
      setEndedFor(null);
      await authClient.signOut();
    },
    refresh: () => void refetch(),
    endedFor,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}