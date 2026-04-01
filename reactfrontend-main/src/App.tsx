import { AppIntlProvider } from "@presentation/components/ui/AppIntlProvider";
import { ToastNotifier } from "@presentation/components/ui/ToastNotifier";
import { HomePage } from "@presentation/pages/HomePage";
import { LoginPage } from "@presentation/pages/LoginPage";
import { RegisterPage } from "@presentation/pages/RegisterPage";
import { UserFilesPage } from "@presentation/pages/UserFilesPage";
import { UsersPage } from "@presentation/pages/UsersPage";
import { DashboardPage } from "@presentation/pages/DashboardPage";
import { CompaniesPage } from "@presentation/pages/CompaniesPage";
import { CompanyDetailPage } from "@presentation/pages/CompanyDetailPage";
import { ProjectsPage } from "@presentation/pages/ProjectsPage";
import { ProjectDetailPage } from "@presentation/pages/ProjectDetailPage";
import { DonationsPage } from "@presentation/pages/DonationsPage";
import { FeedbackPage } from "@presentation/pages/FeedbackPage";
import { Route, Routes } from "react-router-dom";
import { AppRoute } from "routes";
import { useAppSelector } from "@application/store";

export function App() {
  const { loggedIn, roles } = useAppSelector(x => x.profileReducer);
  const isAdmin = roles.includes("ADMIN");

  return <AppIntlProvider>
      <ToastNotifier />
      <Routes>
        <Route path={AppRoute.Index} element={<HomePage />} />
        <Route path={AppRoute.Login} element={<LoginPage />} />
        <Route path={AppRoute.Register} element={<RegisterPage />} />
        {loggedIn && <Route path={AppRoute.Dashboard} element={<DashboardPage />} />}
        {loggedIn && <Route path={AppRoute.Companies} element={<CompaniesPage />} />}
        {loggedIn && <Route path={AppRoute.CompanyDetail} element={<CompanyDetailPage />} />}
        {loggedIn && <Route path={AppRoute.Projects} element={<ProjectsPage />} />}
        {loggedIn && <Route path={AppRoute.ProjectDetail} element={<ProjectDetailPage />} />}
        {loggedIn && <Route path={AppRoute.Donations} element={<DonationsPage />} />}
        {loggedIn && <Route path={AppRoute.Feedback} element={<FeedbackPage />} />}
        {isAdmin && <Route path={AppRoute.Users} element={<UsersPage />} />}
        {isAdmin && <Route path={AppRoute.UserFiles} element={<UserFilesPage />} />}
      </Routes>
    </AppIntlProvider>
}
