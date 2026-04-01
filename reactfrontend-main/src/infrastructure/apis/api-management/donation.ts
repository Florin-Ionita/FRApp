import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getDonationsQueryKey = "getDonationsQuery";

export const useGetDonations = (page: number, pageSize: number) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getDonationsQueryKey, token, page, pageSize],
            queryFn: async () => {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                const res = await fetch(`${BASE}/api/v1/donations?${params}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch donations");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
        }),
        queryKey: getDonationsQueryKey,
    };
};

export const useGetDonationsByProject = (projectId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["getDonationsByProject", token, projectId],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/donations/by-project/${projectId}`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch donations");
            return res.json();
        },
        enabled: !!projectId,
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useGetDonationsByCompany = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["getDonationsByCompany", token, companyId],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/donations/by-company/${companyId}`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch donations");
            return res.json();
        },
        enabled: !!companyId,
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useAddDonation = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["addDonationMutation", token],
        mutationFn: async (data: { companyId: string; projectId: string; amount: number; donationDate: string; notes?: string }) => {
            const res = await fetch(`${BASE}/api/v1/donations`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to add donation");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getDonationsQueryKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteDonation = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteDonationMutation", token],
        mutationFn: async (id: string) => {
            const res = await fetch(`${BASE}/api/v1/donations/${id}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete donation");
            await queryClient.invalidateQueries({ queryKey: [getDonationsQueryKey], type: "all" });
        },
    });
};
