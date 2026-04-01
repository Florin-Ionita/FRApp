import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getCompaniesQueryKey = "getCompaniesQuery";
const getCompanyQueryKey = "getCompanyQuery";

export const useGetCompanies = (page: number, pageSize: number, search: string = "") => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getCompaniesQueryKey, token, page, pageSize, search],
            queryFn: async () => {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), ...(search ? { search } : {}) });
                const res = await fetch(`${BASE}/api/v1/companies?${params}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch companies");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
        }),
        queryKey: getCompaniesQueryKey,
    };
};

export const useGetCompany = (id: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getCompanyQueryKey, token, id],
            queryFn: async () => {
                const res = await fetch(`${BASE}/api/v1/companies/${id}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch company");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
            enabled: !!id,
        }),
        queryKey: getCompanyQueryKey,
    };
};

export const useAddCompany = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["addCompanyMutation", token],
        mutationFn: async (data: { name: string; industry: string; address?: string; phone?: string; website?: string }) => {
            const res = await fetch(`${BASE}/api/v1/companies`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to add company");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getCompaniesQueryKey], type: "all" });
            return result;
        },
    });
};

export const useUpdateCompany = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["updateCompanyMutation", token],
        mutationFn: async ({ id, ...data }: { id: string; name: string; industry: string; address?: string; phone?: string; website?: string }) => {
            const res = await fetch(`${BASE}/api/v1/companies/${id}`, {
                method: "PUT", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to update company");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getCompaniesQueryKey], type: "all" });
            await queryClient.invalidateQueries({ queryKey: [getCompanyQueryKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteCompany = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteCompanyMutation", token],
        mutationFn: async (id: string) => {
            const res = await fetch(`${BASE}/api/v1/companies/${id}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete company");
            await queryClient.invalidateQueries({ queryKey: [getCompaniesQueryKey], type: "all" });
        },
    });
};
