import Api from "../../api/Api";
import { ENDPOINTS as e } from "../endpoints";

export const getComplaints = async ({
  ordering,
  page,
  pageSize,
  search,
  state,
  status,
  start_date,
  end_date,
  state_id,
  region_id,
  type,
  category,
  hmo_id,
  provider_id,
  enrollee,
  complaint_type,
  complaint_category,
  complaint_against,
  priority,
  assigned_to,
  date_filter,
}) => {
  try {
    const params = new URLSearchParams();
    if (ordering) params.append("ordering", ordering);
    if (page) params.append("page", page.toString());
    if (pageSize) params.append("page_size", pageSize.toString());
    if (search) params.append("search", search);
    if (state) params.append("state", state.toString());
    if (status) params.append("status", status);
    if (start_date) params.append("start_date", start_date);
    if (end_date) params.append("end_date", end_date);
    if (state_id) params.append("state_id", state_id);
    if (region_id) params.append("region_id", region_id);
    if (type) params.append("type", type);
    if (category) params.append("category", category);
    if (hmo_id) params.append("hmo_id", hmo_id);
    if (provider_id) params.append("provider_id", provider_id);
    if (enrollee) params.append("enrollee", enrollee);
    if (complaint_type) params.append("complaint_type", complaint_type);
    if (complaint_category)
      params.append("complaint_category", complaint_category);
    if (complaint_against)
      params.append("complaint_against", complaint_against);
    if (priority) params.append("priority", priority);
    if (assigned_to) params.append("assigned_to", assigned_to);
    if (date_filter) params.append("date_filter", date_filter);

    const response = await Api.get(e.GET_COMPLAINTS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaints:", error);
    throw error;
  }
};

export const getStatePerformance = async ({ start_date, end_date } = {}) => {
  const response = await Api.get(e.GET_STATE_PERFORMANCE, {
    params: { start_date: start_date || undefined, end_date: end_date || undefined },
  });
  return response.data;
};

export const getWorkloadSummary = async (params) => {
  try {
    const response = await Api.get(e.GET_WORKLOAD_SUMMARY, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch workload summary:", error);
    throw error;
  }
};

export const getNewComplaints = async ({
  ordering,
  page,
  pageSize,
  status,
  state_id,
  region_id,
}) => {
  try {
    const params = new URLSearchParams();
    if (ordering) params.append("ordering", ordering);
    if (page) params.append("page", page.toString());
    if (pageSize) params.append("page_size", pageSize.toString());
    if (status) params.append("status", status);
    if (state_id) params.append("state_id", state_id);
    if (region_id) params.append("region_id", region_id);

    const response = await Api.get(e.GET_COMPLAINTS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaints:", error);
    throw error;
  }
};

export const getSingleComplaint = async (id) => {
  try {
    const response = await Api.get(e.GET_SINGLE_COMPLAINT(id));
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint:", error);
    throw error;
  }
};

export const getComplaintResponses = async (id) => {
  try {
    const response = await Api.get(e.GET_COMPLAINT_RESPONSES(id));
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint responses", error);
    throw error;
  }
};

export const getSingleComplaintByCaseId = async (case_id) => {
  try {
    const response = await Api.get(e.GET_SINGLE_COMPLAINT_BY_CASE_ID(case_id));
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint:", error);
    throw error;
  }
};

export const getComplaintResponsesByCaseId = async (case_id) => {
  try {
    const response = await Api.get(
      e.GET_COMPLAINT_RESPONSES_BY_CASE_ID(case_id),
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint responses", error);
    throw error;
  }
};

export const addComplaint = async (payload) => {
  try {
    const response = await Api.post(e.ADD_COMPLAINTS, payload);
    return response;
  } catch (error) {
    console.error("Failed to submit complaint:", error);
    throw error;
  }
};

export const respondToComplaint = async (payload) => {
  try {
    const response = await Api.post(e.RESPOND_TO_COMPLAINTS, payload);
    return response;
  } catch (error) {
    console.error("Failed to respond to complaint:", error);
    throw error;
  }
};

export const withdrawComplaint = async (id) => {
  const response = await Api.post(e.WITHDRAW_COMPLAINT(id));
  return response;
};

export const updateComplaintStatus = async ({ id, payload }) => {
  try {
    const response = await Api.post(e.UPDATE_COMPLAINT_STATUS(id), payload);
    return response;
  } catch (error) {
    console.error("Failed to update complaint status:", error);
    throw error;
  }
};

export const rateComplaint = async ({ id, payload }) => {
  try {
    const response = await Api.post(e.RATE_COMPLAINT(id), payload);
    return response;
  } catch (error) {
    console.error("Failed to rate complaint:", error);
    throw error;
  }
};

export const assignComplaint = async ({ id, payload }) => {
  try {
    const response = await Api.post(e.ASSIGN_COMPLAINT(id), payload);
    return response;
  } catch (error) {
    console.error("Failed to assign complaint:", error);
    throw error;
  }
};

export const updateComplaintPriority = async ({ id, payload }) => {
  try {
    const response = await Api.post(e.UPDATE_COMPLAINT_PRIORITY(id), payload);
    return response;
  } catch (error) {
    console.error("Failed to update complaint priority:", error);
    throw error;
  }
};

export const getComplaintStatusHistory = async (id) => {
  try {
    const response = await Api.get(e.GET_COMPLAINT_STATUS_HISTORY(id));
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint status history:", error);
    throw error;
  }
};

export const getComplaintAssignmentHistory = async (id) => {
  try {
    const response = await Api.get(e.GET_COMPLAINT_ASSIGNMENT_HISTORY(id));
    console.log(response, "responseresponse");
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint assignment history:", error);
    throw error;
  }
};

export const getComplaintSatisfactionScores = async ({
  start_date,
  end_date,
  region_id,
  state_id,
  hmo_id,
  provider_id,
  enrollee,
  date_filter,
}) => {
  const params = new URLSearchParams();
  if (start_date) params.append("start_date", start_date);
  if (end_date) params.append("end_date", end_date);
  if (region_id) params.append("region_id", region_id);
  if (state_id) params.append("state_id", state_id);
  if (hmo_id) params.append("hmo_id", hmo_id);
  if (provider_id) params.append("provider_id", provider_id);
  if (enrollee) params.append("enrollee", enrollee);
  if (date_filter) params.append("date_filter", date_filter);

  try {
    const response = await Api.get(e.GET_COMPLAINT_SATISFACTION_SCORES, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch scores:", error);
    throw error;
  }
};

export const getComplaintStats = async ({
  start_date,
  end_date,
  region_id,
  state_id,
  hmo_id,
  provider_id,
  enrollee,
  date_filter,
}) => {
  const params = new URLSearchParams();
  if (start_date) params.append("start_date", start_date);
  if (end_date) params.append("end_date", end_date);
  if (region_id) params.append("region_id", region_id);
  if (state_id) params.append("state_id", state_id);
  if (hmo_id) params.append("hmo_id", hmo_id);
  if (provider_id) params.append("provider_id", provider_id);
  if (enrollee) params.append("enrollee", enrollee);
  if (date_filter) params.append("date_filter", date_filter);

  try {
    const response = await Api.get(e.GET_COMPLAINT_STATS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint stats:", error);
    throw error;
  }
};

export const getComplaintTrends = async ({
  start_date,
  end_date,
  region_id,
  state_id,
  hmo_id,
  provider_id,
  enrollee,
  date_filter,
}) => {
  const params = new URLSearchParams();
  if (start_date) params.append("start_date", start_date);
  if (end_date) params.append("end_date", end_date);
  if (region_id) params.append("region_id", region_id);
  if (state_id) params.append("state_id", state_id);
  if (hmo_id) params.append("hmo_id", hmo_id);
  if (provider_id) params.append("provider_id", provider_id);
  if (enrollee) params.append("enrollee", enrollee);
  if (date_filter) params.append("date_filter", date_filter);

  try {
    const response = await Api.get(e.GET_COMPLAINT_TRENDS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint trends:", error);
    throw error;
  }
};

export const getComplaintTrendsByOrganisation = async ({
  start_date,
  end_date,
  region_id,
  state_id,
  hmo_id,
  provider_id,
  enrollee,
  date_filter,
}) => {
  const params = new URLSearchParams();
  if (start_date) params.append("start_date", start_date);
  if (end_date) params.append("end_date", end_date);
  if (region_id) params.append("region_id", region_id);
  if (state_id) params.append("state_id", state_id);
  if (hmo_id) params.append("hmo_id", hmo_id);
  if (provider_id) params.append("provider_id", provider_id);
  if (enrollee) params.append("enrollee", enrollee);
  if (date_filter) params.append("date_filter", date_filter);

  try {
    const response = await Api.get(e.GET_COMPLAINT_TRENDS_BY_ORG, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint trends:", error);
    throw error;
  }
};

export const acceptInvitation = async (payload) => {
  try {
    const response = await Api.post(e.ACCEPT_INVITATION, payload);
    return response;
  } catch (error) {
    console.error("Failed:", error);
    throw error;
  }
};

export const getInvitations = async ({
  ordering,
  page,
  page_size,
  role,
  state,
  status,
  search,
}) => {
  const params = new URLSearchParams();
  if (ordering) params.append("ordering", ordering);
  if (page) params.append("page", page);
  if (page_size) params.append("page_size", page_size);
  if (role) params.append("role", role);
  if (state) params.append("state", state);
  if (status) params.append("status", status);
  if (search) params.append("search", search);

  try {
    const response = await Api.get(e.GET_INVITATIONS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch invitations:", error);
    throw error;
  }
};

export const getNotifications = async ({ page, page_size }) => {
  const params = new URLSearchParams();

  if (page) params.append("page", page);
  if (page_size) params.append("page_size", page_size);
  try {
    const response = await Api.get(e.GET_NOTIFICATIONS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    throw error;
  }
};

export const getUnreadNotifications = async () => {
  try {
    const response = await Api.get(e.GET_UNREAD_NOTIFICATIONS);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch unread notifications:", error);
    throw error;
  }
};

export const getUnreadNotificationCount = async () => {
  try {
    const response = await Api.get(e.GET_UNREAD_NOTIFICATIONS_COUNT);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch unread notification count:", error);
    throw error;
  }
};


export const getSingleNotification = async (id) => {
  try {
    const response = await Api.get(e.GET_SINGLE_NOTIFICATION(id));
    return response.data;
  } catch (error) {
    console.error("Failed to fetch notification:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (id) => {
  try {
    const response = await Api.post(e.MARK_NOTIFICATION_AS_READ(id));
    return response.data;
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    throw error;
  }
};

export const markAllNotificationsAsRead = async () => {
  try {
    const response = await Api.post(e.MARK_ALL_NOTIFICATIONS_AS_READ);
    return response.data;
  } catch (error) {
    console.error("Failed to mark all notifications as read:", error);
    throw error;
  }
};

// Issues a complainant of a given category may raise against a given
// respondent, straight from the NHIA complaint schedules. The pair drives the
// list, so both parameters are needed before there is anything to show.
export const getComplaintIssueOptions = async ({
  complainant_category,
  complaint_against,
}) => {
  try {
    const params = new URLSearchParams();
    if (complainant_category)
      params.append("complainant_category", complainant_category);
    if (complaint_against) params.append("complaint_against", complaint_against);

    const response = await Api.get(e.GET_COMPLAINT_ISSUE_OPTIONS, { params });
    return response.data;
  } catch (error) {
    console.error("Failed to fetch complaint issue options:", error);
    throw error;
  }
};

// --- Case management: activity log, progress notes, redirection, closure ---

const call = async (label, fn) => {
  try {
    const response = await fn();
    return response.data;
  } catch (error) {
    console.error(label, error);
    throw error;
  }
};

export const getComplaintActivity = (id) =>
  call("Failed to fetch complaint activity:", () =>
    Api.get(e.GET_COMPLAINT_ACTIVITY(id)),
  );

export const getComplaintNotes = (id) =>
  call("Failed to fetch progress notes:", () => Api.get(e.COMPLAINT_NOTES(id)));

export const addComplaintNote = ({ id, payload }) =>
  call("Failed to add progress note:", () =>
    Api.post(e.COMPLAINT_NOTES(id), payload),
  );

export const redirectComplaint = ({ id, payload }) =>
  call("Failed to redirect complaint:", () =>
    Api.post(e.REDIRECT_COMPLAINT(id), payload),
  );

export const closeComplaint = ({ id, payload }) =>
  call("Failed to close complaint:", () =>
    Api.post(e.CLOSE_COMPLAINT(id), payload),
  );

export const getComplaintStatusOptions = () =>
  call("Failed to fetch status options:", () =>
    Api.get(e.GET_COMPLAINT_STATUS_OPTIONS),
  );

export const getTatSummary = (params) =>
  call("Failed to fetch turnaround-time summary:", () =>
    Api.get(e.GET_TAT_SUMMARY, { params }),
  );

// Public: the signed link from the acknowledgement email; no sign-in needed.
export const trackComplaintByToken = (token) =>
  call("Failed to load complaint status:", () =>
    Api.get(e.TRACK_COMPLAINT(token)),
  );
