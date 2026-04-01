import { RegisterFormController, RegisterFormModel } from "./RegisterForm.types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useIntl } from "react-intl";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { useRegister } from "@infrastructure/apis/api-management/register";
import { useCallback } from "react";
import { useAppRouter } from "@infrastructure/hooks/useAppRouter";
import { toast } from "react-toastify";

const getDefaultValues = (): RegisterFormModel => ({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
});

const useInitRegisterForm = () => {
    const { formatMessage } = useIntl();
    const defaultValues = getDefaultValues();

    const schema = yup.object().shape({
        username: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.username" }) }))
            .min(3, formatMessage({ id: "globals.validations.minLength" }, { fieldName: formatMessage({ id: "globals.username" }), min: 3 }))
            .default(defaultValues.username),
        email: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.email" }) }))
            .email()
            .default(defaultValues.email),
        password: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.password" }) }))
            .min(6, formatMessage({ id: "globals.validations.minLength" }, { fieldName: formatMessage({ id: "globals.password" }), min: 6 }))
            .default(defaultValues.password),
        confirmPassword: yup.string()
            .required(formatMessage({ id: "globals.validations.requiredField" }, { fieldName: formatMessage({ id: "globals.confirmPassword" }) }))
            .oneOf([yup.ref("password")], formatMessage({ id: "globals.validations.passwordsMustMatch" }))
            .default(defaultValues.confirmPassword),
    });

    const resolver = yupResolver(schema);
    return { defaultValues, resolver };
};

export const useRegisterFormController = (): RegisterFormController => {
    const { formatMessage } = useIntl();
    const { defaultValues, resolver } = useInitRegisterForm();
    const { redirectToLogin } = useAppRouter();
    const { mutateAsync: registerUser, status } = useRegister();

    const submit = useCallback((data: RegisterFormModel) =>
        registerUser({ email: data.email, password: data.password, username: data.username }).then(() => {
            toast.success(formatMessage({ id: "notifications.messages.registerSuccess" }));
            redirectToLogin();
        }).catch(() => {
            toast.error(formatMessage({ id: "notifications.errors.unknownHappened" }));
        }), [registerUser, redirectToLogin, formatMessage]);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm<RegisterFormModel>({
        defaultValues,
        resolver
    });

    return {
        actions: { handleSubmit, submit, register },
        computed: { defaultValues, isSubmitting: status === "pending" },
        state: { errors }
    };
};
