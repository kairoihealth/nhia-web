// The complaint statuses, in workflow order (NHIA, December 2026).
export const STATUS_OPTIONS = [
  { value: "not_assigned", label: "Not Assigned" },
  { value: "pending", label: "Pending" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
  { value: "escalated", label: "Escalated" },
  { value: "rejected", label: "Rejected" },
];

// Retired statuses still appear in the history of older complaints.
const LABELS = {
  active: "Active",
  in_progress: "In Progress",
  ...Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s.label])),
};

export const statusLabel = (status) =>
  LABELS[status?.toLowerCase?.()] || status || "Unknown";

// Statuses an officer can pick next. Not Assigned becomes Pending by assigning
// an officer, and Closed has its own action, so neither is offered here.
const NEXT_STATUSES = {
  pending: ["resolved", "escalated"],
  escalated: ["pending", "resolved"],
  resolved: ["pending"],
};

export const nextStatusOptions = (status) =>
  STATUS_OPTIONS.filter((s) => (NEXT_STATUSES[status] || []).includes(s.value));

// Statuses in which the case is still being worked on.
export const OPEN_STATUSES = ["not_assigned", "pending", "escalated"];

// What each stage means (NHIA definitions).
export const STATUS_DESCRIPTIONS = {
  not_assigned: "Received, but not yet assigned to a complaint officer.",
  pending:
    "Assigned to a complaint officer and awaiting investigation, action, feedback or further resolution.",
  resolved:
    "The issue has been addressed and a resolution reached, subject to agreement or confirmation.",
  closed: "Formally concluded after resolution and agreement by the stakeholders.",
  escalated: "Referred to NHIA Headquarters for further action.",
  rejected: "Not accepted for processing.",
};

// "John Doe (ZACO001)". Only NHIA staff are sent the name; others see the code,
// or a general label for headquarters officers, who have none.
export const officerDisplay = (complaint) => {
  if (!complaint?.assigned_to) return undefined;
  const { assigned_officer_name: name, assigned_officer_code: code } =
    complaint;
  return name && code ? `${name} (${code})` : name || code || "NHIA officer";
};
