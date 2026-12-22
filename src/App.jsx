import { Routes, Route } from "react-router-dom";
import LoginPage from "./views/auth/LoginPage";
import AccountSetup from "./views/auth/AccountSetup";
import EmailVerification from "./components/EmailVerification";
import ForgotPassword from "./components/ForgotPassword";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./shared/DashboardLayout";
// import EnrolleeRoutes from "./views/enrolees/routes";
import HMORoutes from "./views/hmo/routes";
import StateRoutes from "./views/state/routes";
import ZonalRoutes from "./views/zonal/routes";
import ProviderRoutes from "./views/providers/routes";
import CentralRoutes from "./views/central/routes";
// import OnboardingView from "./views/auth/Onboarding";
// import FirstForm from "./views/enrolees/ComplaintForm/FirstForm";
// import SecondForm from "./views/enrolees/ComplaintForm/SecondForm";
// import FormPreview from "./views/enrolees/ComplaintForm/FormPreview";
// import ReviewForm from "./views/enrolees/ComplaintReview/ReviewForm";
import ErrorPage from "./shared/ErrorPage";
import Enrollee from "./views/auth/Enrollee";
import HmoRegisterPage from "./views/hmo/auth/HmoRegisterPage";
import ReviewForm from "./views/enrolees/ComplaintReview/ReviewForm";
import SubmissionStatus from "./views/enrolees/ComplaintSubmission/SubmissionStatus";
import TrackComplaintPage from "./views/enrolees/ComplaintTracking/TrackComplaintPage";
import { AuthProvider } from "./components/auth/AuthContext";
import ResetPassword from "./components/ResetPassword";
import Home from "./views/auth/Home";
import EnrolleeRegisterPage from "./views/auth/EnrolleeRegisterPage";
import EnrolleeRoutes from "./views/enrolees/routes";
// import NotFound from "./components/NotFound";

const getUserRole = () => localStorage.getItem("userRole");
const getUsername = () => localStorage.getItem("fullname");

function App() {
  const userRole = getUserRole();
  const fullname = getUsername();

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-complaint" element={<Enrollee />} />
        <Route path="/register" element={<EnrolleeRegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* <Route path="/accept-invitation" element={<AccountSetup />} /> */}
        <Route path="/account-setup" element={<AccountSetup />} />
        <Route path="/email-verification" element={<EmailVerification />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        {/*Enrollee routes*/}
        {/* <Route path="enrollee/*" element={<EnrolleeRoutes />} /> */}
        {/* <Route path="/enrollee-complaint-first-form" element={<FirstForm />} />
      <Route path="/enrollee-complaint-second-form" element={<SecondForm />} />
      <Route path="/enrollee-form-preview" element={<FormPreview />} />*/}
        <Route path="/verify-user" element={<AccountSetup />} />
        <Route path="/complaint-review" element={<ReviewForm />} />
        <Route path="/track/:token" element={<TrackComplaintPage />} />
        <Route path="/enrollee-complaint-review" element={<ReviewForm />} />
        <Route
          path="/enrollee-submission-status"
          element={<SubmissionStatus />}
        />
        <Route path="hmo-register" element={<HmoRegisterPage />} />
        {/* Protect all dashboard routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={<DashboardLayout username={fullname} role={userRole} />}
          >
            <Route path="enrollee/*" element={<EnrolleeRoutes />} />
            <Route path="hmo/*" element={<HMORoutes />} />
            <Route path="stateadmin/*" element={<StateRoutes />} />
            <Route path="zonaladmin/*" element={<ZonalRoutes />} />
            <Route path="provider/*" element={<ProviderRoutes />} />
            <Route path="admin/*" element={<CentralRoutes />} />
          </Route>
        </Route>
        {/* 404 Page */}
        <Route path="*" element={<ErrorPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
