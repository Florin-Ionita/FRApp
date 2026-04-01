import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getContactsQueryKey = "getContactsQuery";

export const useGetContactsByCompany = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getContactsQueryKey, token, companyId],
            queryFn: async () => {
                const res = await fetch(`${BASE}/api/v1/companies/${companyId}/contacts`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch contacts");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
            enabled: !!companyId,
        }),
        queryKey: getContactsQueryKey,
    };
};

export const useAddContact = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["addContactMutation", token, companyId],
        mutationFn: async (data: { firstName: string; lastName: string; email?: string; phone?: string; position?: string }) => {
            const res = await fetch(`${BASE}/api/v1/companies/${companyId}/contacts`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to add contact");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getContactsQueryKey], type: "all" });
            return result;
        },
    });
};

export const useUpdateContact = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["updateContactMutation", token, companyId],
        mutationFn: async ({ id, ...data }: { id: string; firstName: string; lastName: string; email?: string; phone?: string; position?: string }) => {
            const res = await fetch(`${BASE}/api/v1/companies/${companyId}/contacts/${id}`, {
                method: "PUT", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to update contact");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getContactsQueryKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteContact = (companyId: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteContactMutation", token, companyId],
        mutationFn: async (contactId: string) => {
            const res = await fetch(`${BASE}/api/v1/companies/${companyId}/contacts/${contactId}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete contact");
            await queryClient.invalidateQueries({ queryKey: [getContactsQueryKey], type: "all" });
        },
    });
};
