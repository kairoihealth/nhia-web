import { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Modal,
  TextField,
  Typography,
} from "@mui/material";

import {
  addComplaintNote,
  closeComplaint,
  getComplaintActivity,
  getComplaintNotes,
  getWorkloadSummary,
  redirectComplaint,
} from "../services/general";
import { getStates } from "../services/settings";
import { useHandleError, useHandleSuccess } from "../hooks/useToastHandler";
import FormCardHeader from "../views/enrolees/ComplaintForm/FormCardHeader";
import { OPEN_STATUSES, STATUS_DESCRIPTIONS, statusLabel } from "../utils/complaintStatus";

const OUTSTANDING_REQUIREMENTS = [
  { value: "", label: "Nothing outstanding" },
  {
    value: "financial_reconciliation",
    label: "Awaiting financial reconciliation from a healthcare facility",
  },
  { value: "claims_resubmission", label: "Awaiting resubmission of claims" },
  {
    value: "enrollee_documents",
    label: "Awaiting receipts or supporting documents from the enrollee",
  },
  {
    value: "stakeholder_response",
    label: "Awaiting a response or submission from an HMO or healthcare provider",
  },
  { value: "other", label: "Other" },
];

const green = "#1B5E20";

const modalBox = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { xs: "90%", sm: 480 },
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: "12px",
};

const outlined = {
  border: `1px solid ${green}`,
  color: green,
  textTransform: "none",
  borderRadius: "50px",
  px: 3,
};

const contained = {
  backgroundColor: green,
  textTransform: "none",
  borderRadius: "50px",
  px: 3,
  "&:hover": { backgroundColor: green },
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";

const personName = (user) =>
  user
    ? `${user.firstname || ""} ${user.lastname || ""}`.trim() || user.email
    : "-";

/** API errors arrive either as {detail} or as field errors. */
const useReportError = () => {
  const handleError = useHandleError();
  return (error, fallback) => {
    const data = error?.response?.data;
    if (data?.detail) return handleError(data.detail);
    if (data && typeof data === "object" && !data.errors) {
      const first = Object.values(data).flat()[0];
      if (typeof first === "string") return handleError(first);
    }
    return handleError(error, fallback);
  };
};

/**
 * Officer tools for one complaint: progress notes while it is open,
 * redirection to another state, the separate Close Complaint action, the
 * closure record and the activity log.
 */
const ComplaintCaseManagement = ({
  complaint,
  onChanged,
  canRedirect = true,
  showActivity = true,
  onRedirected,
}) => {
  const handleSuccess = useHandleSuccess();
  const reportError = useReportError();
  const isOpen = OPEN_STATUSES.includes(complaint?.status);

  const { data: notes = [], refetch: refetchNotes } = useQuery({
    queryKey: ["complaint-notes", complaint?.id],
    queryFn: () => getComplaintNotes(complaint.id),
    enabled: Boolean(complaint?.id),
  });
  const { data: activity = [], refetch: refetchActivity } = useQuery({
    queryKey: ["complaint-activity", complaint?.id],
    queryFn: () => getComplaintActivity(complaint.id),
    enabled: Boolean(complaint?.id && showActivity),
  });

  const refreshAll = () => {
    refetchNotes();
    refetchActivity();
    onChanged?.();
  };

  // --- progress notes ---
  const [note, setNote] = useState("");
  const [outstanding, setOutstanding] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const saveNote = async () => {
    setSavingNote(true);
    try {
      await addComplaintNote({
        id: complaint.id,
        payload: { note, outstanding_requirement: outstanding },
      });
      handleSuccess("Progress update added");
      setNote("");
      setOutstanding("");
      refreshAll();
    } catch (error) {
      reportError(error, "Could not add the progress update.");
    } finally {
      setSavingNote(false);
    }
  };

  // --- redirection ---
  const [redirectOpen, setRedirectOpen] = useState(false);
  const [toState, setToState] = useState("");
  const [toOfficer, setToOfficer] = useState("");
  const [redirectReason, setRedirectReason] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const { data: statesData } = useQuery({
    queryKey: ["states"],
    queryFn: () => getStates(),
    enabled: redirectOpen,
  });
  const states = useMemo(
    () =>
      (statesData?.results || statesData || []).filter(
        (s) => s.id !== complaint?.state?.id,
      ),
    [statesData, complaint],
  );
  const { data: officersData, isFetching: loadingOfficers } = useQuery({
    queryKey: ["workload-summary", toState],
    queryFn: () => getWorkloadSummary({ state_id: toState }),
    enabled: Boolean(redirectOpen && toState),
  });
  // A state admin's workload view is limited to their own state, so keep only
  // officers who actually cover the receiving state.
  const officers = (officersData?.admins || []).filter(
    (o) =>
      (o.role === "StateAdmin" && o.state_id === toState) ||
      o.role === "ZonalAdmin",
  );
  const submitRedirect = async () => {
    setRedirecting(true);
    try {
      const res = await redirectComplaint({
        id: complaint.id,
        payload: {
          to_state: toState,
          to_officer: toOfficer || null,
          reason: redirectReason,
        },
      });
      handleSuccess(res?.message || "Complaint redirected");
      setRedirectOpen(false);
      setToState("");
      setToOfficer("");
      setRedirectReason("");
      // A state officer loses access once it leaves their state.
      if (onRedirected) onRedirected();
      else refreshAll();
    } catch (error) {
      reportError(error, "Could not redirect the complaint.");
    } finally {
      setRedirecting(false);
    }
  };

  // --- closure ---
  const [closeOpen, setCloseOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [closing, setClosing] = useState(false);
  const submitClose = async () => {
    setClosing(true);
    try {
      await closeComplaint({
        id: complaint.id,
        payload: { remarks, confirm: confirmed },
      });
      handleSuccess("Complaint closed");
      setCloseOpen(false);
      setRemarks("");
      setConfirmed(false);
      refreshAll();
    } catch (error) {
      reportError(error, "Could not close the complaint.");
    } finally {
      setClosing(false);
    }
  };

  if (!complaint) return null;

  return (
    <Card
      sx={{
        mt: 3,
        p: { xs: 2, md: 2.5 },
        borderRadius: "12px",
        boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: "18px", fontWeight: 600 }}>
            Case management
          </Typography>
          <Typography sx={{ fontSize: "13px", color: "#595959" }}>
            {STATUS_DESCRIPTIONS[complaint.status] || ""}
          </Typography>
          {complaint.is_overdue && (
            <Typography sx={{ fontSize: "13px", color: "#B71C1C", fontWeight: 600, mt: 0.5 }}>
              Overdue: 14+ days without a status change. Follow up with the outstanding party.
            </Typography>
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          {isOpen && canRedirect && (
            <Button variant="outlined" sx={outlined} onClick={() => setRedirectOpen(true)}>
              Redirect to another state
            </Button>
          )}
          {complaint.status === "resolved" && (
            <Button variant="contained" sx={contained} onClick={() => setCloseOpen(true)}>
              Close complaint
            </Button>
          )}
        </Box>
      </Box>

      {complaint.status === "closed" && complaint.closed_at && (
        <Box sx={{ mt: 2, p: 2, backgroundColor: "#E8F5E9", borderLeft: `4px solid ${green}` }}>
          <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
            Closed on {formatDate(complaint.closed_at)}
            {complaint.closed_by ? ` by ${personName(complaint.closed_by)}` : ""}
          </Typography>
          {complaint.closure_remarks && (
            <Typography sx={{ fontSize: "14px", mt: 1, whiteSpace: "pre-wrap" }}>
              {complaint.closure_remarks}
            </Typography>
          )}
        </Box>
      )}

      {complaint.pa_code_issued_at && (
        <Box sx={{ mt: 2, p: 2, border: "1px solid #C8E6C9", borderRadius: "8px" }}>
          <Typography sx={{ fontSize: "14px", fontWeight: 600, mb: 0.5 }}>
            Turnaround time (PA code)
          </Typography>
          {complaint.pa_code && (
            <Typography sx={{ fontSize: "14px" }}>PA code: {complaint.pa_code}</Typography>
          )}
          <Typography sx={{ fontSize: "14px" }}>
            Issued: {formatDate(complaint.pa_code_issued_at)}
          </Typography>
          <Typography sx={{ fontSize: "14px" }}>
            Service provided:{" "}
            {complaint.service_provided_at
              ? formatDate(complaint.service_provided_at)
              : "Not yet (at time of complaint)"}
          </Typography>
          {complaint.tat_delay_hours != null && (
            <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
              Delay: {complaint.tat_delay_hours} hours
              {complaint.tat_delay_hours >= 24
                ? ` (${(complaint.tat_delay_hours / 24).toFixed(1)} days)`
                : ""}
            </Typography>
          )}
        </Box>
      )}

      <Divider sx={{ my: 2 }} />

      <Typography sx={{ fontSize: "16px", fontWeight: 600, mb: 1 }}>Progress updates</Typography>
      {isOpen ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 2 }}>
          <TextField
            multiline
            rows={3}
            fullWidth
            label="Actions taken, findings or next steps"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <TextField
            select
            fullWidth
            size="small"
            label="Waiting on"
            value={outstanding}
            onChange={(e) => setOutstanding(e.target.value)}
          >
            {OUTSTANDING_REQUIREMENTS.map((o) => (
              <MenuItem key={o.value || "none"} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
          <Box>
            <Button
              variant="contained"
              sx={contained}
              disabled={!note.trim() || savingNote}
              onClick={saveNote}
            >
              {savingNote ? <CircularProgress size={20} color="inherit" /> : "Add update"}
            </Button>
          </Box>
        </Box>
      ) : (
        <Typography sx={{ fontSize: "13px", color: "#595959", mb: 1 }}>
          Updates can be added while the complaint is open.
        </Typography>
      )}
      {notes.length === 0 ? (
        <Typography sx={{ fontSize: "13px", color: "#595959" }}>No progress updates yet.</Typography>
      ) : (
        notes.map((n) => (
          <Box key={n.id} sx={{ py: 1.25, borderBottom: "1px solid #F0F0F0" }}>
            <Typography sx={{ fontSize: "12px", color: "#595959" }}>
              {personName(n.author)} · {formatDate(n.created_at)} · while {statusLabel(n.status_at_time)}
            </Typography>
            {n.outstanding_requirement && (
              <Typography sx={{ fontSize: "12px", color: "#E65100", fontWeight: 600 }}>
                {n.outstanding_requirement_display}
              </Typography>
            )}
            <Typography sx={{ fontSize: "14px", whiteSpace: "pre-wrap" }}>{n.note}</Typography>
          </Box>
        ))
      )}

      {showActivity && (
        <>
      <Divider sx={{ my: 2 }} />

      <Typography sx={{ fontSize: "16px", fontWeight: 600, mb: 1 }}>Activity log</Typography>
      {activity.length === 0 ? (
        <Typography sx={{ fontSize: "13px", color: "#595959" }}>No activity yet.</Typography>
      ) : (
        <Box sx={{ maxHeight: 360, overflowY: "auto", borderLeft: "2px solid #C8E6C9", pl: 2 }}>
          {activity.map((event, index) => (
            <Box key={`${event.type}-${index}`} sx={{ mb: 1.5 }}>
              <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>{event.summary}</Typography>
              <Typography sx={{ fontSize: "12px", color: "#595959" }}>
                {event.actor} · {formatDate(event.created_at)}
              </Typography>
              {event.detail && (
                <Typography sx={{ fontSize: "13px", whiteSpace: "pre-wrap" }}>
                  {event.detail}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
        </>
      )}

      <Modal open={redirectOpen} onClose={() => setRedirectOpen(false)}>
        <Box sx={modalBox}>
          <FormCardHeader
            title="Redirect complaint"
            subtitle="Hand this complaint to another state's complaint officer. This is not an escalation: the status and reference number stay the same."
          />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
            <TextField
              select
              fullWidth
              label="Receiving state"
              value={toState}
              onChange={(e) => {
                setToState(e.target.value);
                setToOfficer("");
              }}
            >
              {states.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              fullWidth
              label={loadingOfficers ? "Loading officers..." : "Officer (optional)"}
              value={toOfficer}
              onChange={(e) => setToOfficer(e.target.value)}
              disabled={!toState}
              helperText={
                toState && !loadingOfficers && officers.length === 0
                  ? "It will go to the receiving state's officer with the lightest workload."
                  : "Leave empty to give it to the officer with the lightest workload."
              }
            >
              <MenuItem value="">Lightest workload</MenuItem>
              {officers.map((o) => (
                <MenuItem key={o.id} value={o.id}>
                  {`${o.firstname || ""} ${o.lastname || ""}`.trim() || o.email} ({o.active_case_count} open)
                </MenuItem>
              ))}
            </TextField>
            <TextField
              multiline
              rows={3}
              fullWidth
              label="Reason for redirection"
              value={redirectReason}
              onChange={(e) => setRedirectReason(e.target.value)}
            />
          </Box>
          <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
            <Button onClick={() => setRedirectOpen(false)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              sx={contained}
              disabled={!toState || !redirectReason.trim() || redirecting}
              onClick={submitRedirect}
            >
              {redirecting ? <CircularProgress size={20} color="inherit" /> : "Redirect"}
            </Button>
          </Box>
        </Box>
      </Modal>

      <Modal open={closeOpen} onClose={() => setCloseOpen(false)}>
        <Box sx={modalBox}>
          <FormCardHeader
            title="Close complaint"
            subtitle="Closing formally concludes the complaint. Do this only when the resolution is agreed and all confirmations and paperwork are complete."
          />
          <TextField
            multiline
            rows={4}
            fullWidth
            sx={{ mt: 2 }}
            label="Final closure remarks"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          <FormControlLabel
            sx={{ mt: 1 }}
            control={
              <Checkbox
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                sx={{ "&.Mui-checked": { color: green } }}
              />
            }
            label="I confirm all required actions, confirmations and administrative steps are complete."
          />
          <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
            <Button onClick={() => setCloseOpen(false)} sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              sx={contained}
              disabled={!remarks.trim() || !confirmed || closing}
              onClick={submitClose}
            >
              {closing ? <CircularProgress size={20} color="inherit" /> : "Close complaint"}
            </Button>
          </Box>
        </Box>
      </Modal>
    </Card>
  );
};

ComplaintCaseManagement.propTypes = {
  complaint: PropTypes.object,
  onChanged: PropTypes.func,
  canRedirect: PropTypes.bool,
  showActivity: PropTypes.bool,
  onRedirected: PropTypes.func,
};

export default ComplaintCaseManagement;
