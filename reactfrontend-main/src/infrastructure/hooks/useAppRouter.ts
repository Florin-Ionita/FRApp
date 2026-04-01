import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AppRoute } from "routes";

export const useAppRouter = () => {
  const navigate = useNavigate();

  const redirectToHome = useCallback(() => navigate(AppRoute.Index), [navigate]);
  const redirectToLogin = useCallback(() => navigate(AppRoute.Login), [navigate]);
  const redirectToRegister = useCallback(() => navigate(AppRoute.Register), [navigate]);
  const redirectToDashboard = useCallback(() => navigate(AppRoute.Dashboard), [navigate]);
  const redirectToCompanies = useCallback(() => navigate(AppRoute.Companies), [navigate]);
  const redirectToProjects = useCallback(() => navigate(AppRoute.Projects), [navigate]);
  const redirectToDonations = useCallback(() => navigate(AppRoute.Donations), [navigate]);
  const redirectToFeedback = useCallback(() => navigate(AppRoute.Feedback), [navigate]);
  const redirectToUsers = useCallback(() => navigate(AppRoute.Users), [navigate]);
  const redirectToUsersFiles = useCallback(() => navigate(AppRoute.UserFiles), [navigate]);

  return {
    redirectToHome,
    redirectToLogin,
    redirectToRegister,
    redirectToDashboard,
    redirectToCompanies,
    redirectToProjects,
    redirectToDonations,
    redirectToFeedback,
    redirectToUsers,
    redirectToUsersFiles,
    navigate
  };
};
