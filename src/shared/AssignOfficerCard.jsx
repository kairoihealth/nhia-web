import { useState } from "react";
import PropTypes from "prop-types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Card,
  CircularProgress,
  Divider,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import { assignComplaint, getWorkloadSummary } from "../services/general";
import { useHandleError, useHandleSuccess } from "../hooks/useToastHandler";

const officerName = (o) =>
  `${o.firstname || ""} ${o.lastname || ""}`.trim() || o.email;

/**
 * Assign or reassign a complaint to an officer who covers its state.
 * Assigning is what moves a complaint from Not Assigned to Pending.
 */
const AssignOfficerCard = ({ complaint, onAssigned }) => {
  const handleError = useHandleError();
  const handleSuccess = useHandleSuccess();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const stateId = complaint?.state?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["workload-summary", stateId],
    queryFn: () => getWorkloadSummary({ state_id: stateId }),
    enabled: Boolean(stateId),
  });
  const officers = data?.admins || [];

  if (!complaint || ["closed", "rejected"].includes(complaint.status)) {
    return null;
  }

  const current = complaint.assigned_to || "";
  // The officer may be outside this list (e.g. a headquarters officer).
  const currentIsListed = officers.some((o) => o.id === current);
  const value = selected || (currentIsListed ? current : "");

  const handleAssign = async () => {
    setIsAssigning(true);
    try {
      await assignComplaint({
        id: complaint.id,
        payload: { assigned_to: selected },
      });
      handleSuccess("Complaint assigned successfully!");
      setSelected("");
      queryClient.invalidateQueries({ queryKey: ["workload-summary"] });
      onAssigned?.();
    } catch (error) {
      handleError(error, "Failed to assign complaint.");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <Card
      sx={{
        p: { xs: 2, lg: 2.5 },
        mt: 3,
        borderRadius: "12px",
        boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "14px" }}>
        {current ? "Reassign Complaint" : "Assign Complaint"}
      </Typography>
      <Divider sx={{ mb: 2.5 }} />
      <TextField
        select
        fullWidth
        label="Assigned Officer"
        color="success"
        value={value}
        onChange={(e) => setSelected(e.target.value)}
        disabled={isLoading || officers.length === 0}
        helperText={
          !isLoading && officers.length === 0
            ? `No active officer covers ${complaint.state?.name || "this state"}.`
            : ""
        }
        sx={{ mb: 2 }}
      >
        <MenuItem value="" disabled>
          Select an officer
        </MenuItem>
        {officers.map((o) => (
          <MenuItem key={o.id} value={o.id}>
            {officerName(o)}
            {o.officer_code ? ` (${o.officer_code})` : ""} · {o.active_case_count} open
          </MenuItem>
        ))}
      </TextField>
      <Button
        fullWidth
        variant="text"
        onClick={handleAssign}
        disabled={isAssigning || !selected || selected === current}
        sx={{
          textTransform: "none",
          color: "#1B5E20",
          fontSize: "14px",
          backgroundColor: "#E8F5E9",
          "&:hover": { backgroundColor: "#C8E6C9", color: "#1B5E20" },
        }}
      >
        {isAssigning ? <CircularProgress size={24} color="inherit" /> : "Assign"}
      </Button>
    </Card>
  );
};

AssignOfficerCard.propTypes = {
  complaint: PropTypes.object,
  onAssigned: PropTypes.func,
};

export default AssignOfficerCard;
