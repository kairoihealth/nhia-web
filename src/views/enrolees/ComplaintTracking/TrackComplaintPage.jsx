import PropTypes from "prop-types";
import { useParams, Link as RouterLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Card,
  CircularProgress,
  Divider,
  Link,
  Typography,
} from "@mui/material";
import { FiArrowLeft } from "react-icons/fi";

import { trackComplaintByToken } from "../../../services/general";
import { StatusChip } from "../../../shared/StatusChips";
import FormCardHeader from "../ComplaintForm/FormCardHeader";
import TwoColumnLayout from "../ComplaintForm/TwoColumnLayout";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";

const Row = ({ label, value }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 0.75 }}>
    <Typography sx={{ fontSize: "14px", color: "#595959" }}>{label}</Typography>
    <Typography sx={{ fontSize: "14px", color: "#111827", textAlign: "right", fontWeight: 500 }}>
      {value || "-"}
    </Typography>
  </Box>
);

Row.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
};

/**
 * Public status page behind the "Track Complaint" link in complaint emails.
 * The link carries a signed token, so no sign-in is needed and the complaint
 * cannot be found by guessing a reference number.
 */
const TrackComplaintPage = () => {
  const { token } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["track-complaint", token],
    queryFn: () => trackComplaintByToken(token),
    retry: false,
  });

  return (
    <TwoColumnLayout
      title="Track Your Complaint"
      subtitle="The current status and history of your complaint."
      rightColumnSx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FAFAFA",
      }}
    >
      <Card
        sx={{
          width: { xs: "100%", sm: "70%", md: "90%", lg: "70%" },
          p: { xs: 3, md: 5 },
          borderRadius: "16px",
          boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.05)",
          border: "1px solid #F0F0F0",
          my: 4,
        }}
      >
        <Link
          component={RouterLink}
          to="/"
          underline="none"
          sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3, color: "#1B5E20", width: "fit-content" }}
        >
          <FiArrowLeft />
          <Typography sx={{ fontWeight: 600 }}>Home</Typography>
        </Link>

        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress sx={{ color: "#1B5E20" }} />
          </Box>
        )}

        {isError && (
          <>
            <FormCardHeader
              title="Link not valid"
              subtitle="This tracking link is not valid or has been changed. Use the Track Complaint page with your reference number instead."
            />
            <Link component={RouterLink} to="/complaint-review" sx={{ color: "#1B5E20" }}>
              Track with a reference number
            </Link>
          </>
        )}

        {data && (
          <>
            <FormCardHeader title={data.case_id} subtitle="Complaint reference number" />
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 2 }}>
              <StatusChip status={data.status} />
            </Box>
            {data.status_description && (
              <Typography sx={{ fontSize: "14px", color: "#595959", mt: 1 }}>
                {data.status_description}
              </Typography>
            )}

            <Divider sx={{ my: 3 }} />
            <Row label="Complaint type" value={data.complaint_type} />
            <Row label="Issue" value={data.complaint_issue} />
            <Row label="Against" value={data.respondent} />
            <Row label="State" value={data.state} />
            <Row label="Submitted" value={formatDate(data.submitted_at)} />
            <Row label="Last updated" value={formatDate(data.last_updated_at)} />
            {data.resolved_at && <Row label="Resolved" value={formatDate(data.resolved_at)} />}
            {data.closed_at && <Row label="Closed" value={formatDate(data.closed_at)} />}

            <Divider sx={{ my: 3 }} />
            <Typography sx={{ fontWeight: 600, mb: 1.5 }}>Progress</Typography>
            <Box sx={{ borderLeft: "2px solid #C8E6C9", pl: 2 }}>
              <Box sx={{ mb: 1.5 }}>
                <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>Submitted</Typography>
                <Typography sx={{ fontSize: "12px", color: "#595959" }}>
                  {formatDate(data.submitted_at)}
                </Typography>
              </Box>
              {data.timeline.map((step, index) => (
                <Box key={`${step.status}-${index}`} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
                    {step.status_display}
                  </Typography>
                  <Typography sx={{ fontSize: "12px", color: "#595959" }}>
                    {formatDate(step.date)}
                  </Typography>
                </Box>
              ))}
            </Box>

            {data.replies.length > 0 && (
              <>
                <Divider sx={{ my: 3 }} />
                <Typography sx={{ fontWeight: 600, mb: 1.5 }}>Messages from NHIA</Typography>
                {data.replies.map((reply, index) => (
                  <Box
                    key={index}
                    sx={{ p: 2, mb: 1.5, backgroundColor: "#E8F5E9", borderLeft: "4px solid #1B5E20" }}
                  >
                    <Typography sx={{ fontSize: "14px", whiteSpace: "pre-wrap" }}>
                      {reply.message}
                    </Typography>
                    <Typography sx={{ fontSize: "12px", color: "#595959", mt: 1 }}>
                      {formatDate(reply.date)}
                    </Typography>
                  </Box>
                ))}
              </>
            )}
          </>
        )}
      </Card>
    </TwoColumnLayout>
  );
};

export default TrackComplaintPage;
