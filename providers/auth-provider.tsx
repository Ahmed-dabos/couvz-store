"use client";
import type { User } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createContext, type ReactNode, useContext } from "react";
import { getCurrentUser, logoutAction } from "@/actions/auth.actions";
import { createClient } from "@/supabase/client";

interface AuthContextType {
  isLoading: boolean;
  isSigningOut: boolean;
  logout: () => void;
  user: User | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { isLoading, data: user } = useQuery<User | null, Error>({
    queryKey: ["user"],
    queryFn: async () => {
      const user = await getCurrentUser();

      return user ?? null;
    },
    staleTime: 1000 * 60 * 5,
  });

  const { mutate: logout, isPending: isSigningOut } = useMutation({
    mutationFn: async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      await logoutAction();
      router.push("/");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user"],
        refetchType: "active",
      });
      queryClient.clear();
      router.refresh();
    },
  });

  const auth: AuthContextType = {
    user: user ?? null,
    isLoading,
    logout,
    isSigningOut,
  };

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
