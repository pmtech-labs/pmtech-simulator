import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";
import { listMySchoolMemberships } from "@/services/schoolService";

/** Escuelas donde el usuario actual es administrador o revisor. */
export function useSchoolMemberships() {
  const { user, loading } = useAuth();
  const query = useQuery({
    queryKey: ["school-memberships", user?.id ?? null],
    queryFn: () => listMySchoolMemberships(user?.id ?? ""),
    enabled: Boolean(user),
    staleTime: 60_000,
    retry: 1,
  });
  return {
    memberships: query.data ?? [],
    isStaff: (query.data?.length ?? 0) > 0,
    isLoading: loading || (Boolean(user) && query.isPending),
    error: query.error,
    refetch: query.refetch,
  };
}
