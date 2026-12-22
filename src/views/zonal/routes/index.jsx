import { Outlet, Route, Routes } from "react-router-dom";
import StateDashboard from "../../state/dashboard/StateDashboard";
import StateComplaints from "../../state/dashboard/StateComplaints";
import StateReports from "../../state/dashboard/StateReport";
import InvitationsByState from "../../state/dashboard/StateInvitaions";
import InvitationForm from "../../state/dashboard/InvitationForm";
import StateProfile from "../../state/dashboard/StateProfile";
import StateWorkloadSummary from "../../state/dashboard/StateWorkloadSummary";
import StateNotifications from "../../state/dashboard/StateNotifications";
import StateSingleComplaint from "../../../components/State/StateSingleComplaint";
import StateComplaintThread from "../../../components/State/StateComplaintThread";
import StateReplyComplaint from "../../../components/State/StateReplyComplaint";
import StateInviteByCentral from "../../central/dashboard/StateInviteByCentral";
import StateInvitationForm from "../../central/dashboard/StateInvitationForm";
import StatePerformance from "../dashboard/StatePerformance";

// A zonal officer does what a state officer does, across the states of the
// zone (the API limits the data), and also oversees the State Offices.
const ZonalRoutes = () => (
  <Routes>
    <Route path="/" element={<Outlet />}>
      <Route path="dashboard" element={<StateDashboard />} />
      <Route path="performance" element={<StatePerformance />} />
      <Route path="complaints" element={<StateComplaints />} />
      <Route path="complaint/:id" element={<StateSingleComplaint />} />
      <Route path="complaint/:id/thread" element={<StateComplaintThread />} />
      <Route path="complaint/:id/reply" element={<StateReplyComplaint />} />
      <Route path="reports" element={<StateReports />} />
      <Route path="offices" element={<StateInviteByCentral />} />
      <Route path="offices/add-user" element={<StateInvitationForm />} />
      <Route path="invitations" element={<InvitationsByState />} />
      <Route path="invitations/add-policy-user" element={<InvitationForm />} />
      <Route path="workload" element={<StateWorkloadSummary />} />
      <Route path="notifications" element={<StateNotifications />} />
      <Route path="profile" element={<StateProfile />} />
    </Route>
  </Routes>
);

export default ZonalRoutes;
