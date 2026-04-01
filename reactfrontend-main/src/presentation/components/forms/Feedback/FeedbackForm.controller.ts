import { FeedbackFormController, FeedbackFormModel } from "./FeedbackForm.types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useIntl } from "react-intl";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { useSubmitFeedback } from "@infrastructure/apis/api-management/feedback";
import { useGetCompanies } from "@infrastructure/apis/api-management/company";
import { useCallback } from "react";
import { toast } from "react-toastify";

const getDefaultValues = (): FeedbackFormModel => ({
    companyId: "",
    rating: 3,
    category: "SERVICE",
    comment: "",
    wouldRecommend: false,
});

const useInitFeedbackForm = () => {
    const { formatMessage } = useIntl();
    const defaultValues = getDefaultValues();

    const schema = yup.object().shape({
        companyId: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.company" }) }))
            .default(defaultValues.companyId),
        rating: yup.number()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.rating" }) }))
            .min(1).max(5)
            .default(defaultValues.rating),
        category: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.category" }) }))
            .default(defaultValues.category),
        comment: yup.string().default(defaultValues.comment),
        wouldRecommend: yup.boolean().required().default(defaultValues.wouldRecommend),
    });

    const resolver = yupResolver(schema);
    return { defaultValues, resolver };
};

export const useFeedbackFormController = (): FeedbackFormController => {
    const { formatMessage } = useIntl();
    const { defaultValues, resolver } = useInitFeedbackForm();
    const { mutateAsync: submitFeedback, status } = useSubmitFeedback();
    const { data: companiesData } = useGetCompanies(0, 100);

    const submit = useCallback((data: FeedbackFormModel) =>
        submitFeedback(data).then(() => {
            toast.success(formatMessage({ id: "notifications.messages.feedbackSuccess" }));
        }).catch(() => {
            toast.error(formatMessage({ id: "notifications.errors.unknownHappened" }));
        }), [submitFeedback, formatMessage]);

    const {
        handleSubmit,
        control,
        formState: { errors }
    } = useForm<FeedbackFormModel>({
        defaultValues,
        resolver
    });

    return {
        actions: { handleSubmit, submit, control },
        computed: {
            defaultValues,
            isSubmitting: status === "pending",
            companies: companiesData?.content || [],
        },
        state: { errors }
    };
};
