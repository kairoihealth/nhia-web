// Statuses in which the case is still being worked on.
export const OPEN_STATUSES = ["pending", "active", "in_progress", "escalated"];

// What each stage means (NHIA definitions).
export const STATUS_DESCRIPTIONS = {
  pending: "Submitted; no substantive action has started yet.",
  active:
    "Investigation has started, the parties have been contacted or action is under way.",
  in_progress: "Work towards resolving the complaint is under way.",
  resolved:
    "The issue has been addressed and a resolution reached, subject to agreement or confirmation.",
  closed: "Formally concluded after resolution and agreement by the stakeholders.",
  escalated: "Referred to NHIA Headquarters for further action.",
  rejected: "Not accepted for processing.",
};
