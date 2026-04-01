import { FormController } from "../FormController";
import {
    UseFormHandleSubmit,
    FieldErrorsImpl,
    DeepRequired,
    Control
} from "react-hook-form";

export type FeedbackFormModel = {
    companyId: string;
    rating: number;
    category: string;
    comment: string;
    wouldRecommend: boolean;
};

export type FeedbackFormState = {
    errors: FieldErrorsImpl<DeepRequired<FeedbackFormModel>>;
};

export type FeedbackFormActions = {
    handleSubmit: UseFormHandleSubmit<FeedbackFormModel>;
    submit: (body: FeedbackFormModel) => void;
    control: Control<FeedbackFormModel>;
};

export type FeedbackFormComputed = {
    defaultValues: FeedbackFormModel;
    isSubmitting: boolean;
    companies: any[];
};

export type FeedbackFormController = FormController<FeedbackFormState, FeedbackFormActions, FeedbackFormComputed>;
