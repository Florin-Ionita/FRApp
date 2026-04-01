import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getFeedbackByCompanyKey = "getFeedbackByCompany";

export const useGetFeedbackByCompany = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: [getFeedbackByCompanyKey, token, companyId],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/feedback/by-company/${companyId}`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch feedback");
            return res.json();
        },
        enabled: !!companyId,
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useSubmitFeedback = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["submitFeedbackMutation", token],
        mutationFn: async (data: { companyId: string; rating: number; category: string; comment?: string; wouldRecommend: boolean }) => {
            const res = await fetch(`${BASE}/api/v1/feedback`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to submit feedback");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getFeedbackByCompanyKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteFeedback = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteFeedbackMutation", token],
        mutationFn: async (id: string) => {
            const res = await fetch(`${BASE}/api/v1/feedback/${id}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete feedback");
            await queryClient.invalidateQueries({ queryKey: [getFeedbackByCompanyKey], type: "all" });
        },
    });
};
