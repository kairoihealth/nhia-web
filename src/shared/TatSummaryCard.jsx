import PropTypes from "prop-types";
import { useQuery } from "@tanstack/react-query";
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { getTatSummary } from "../services/general";

const hours = (value) => {
  if (value == null) return "-";
  return value >= 24 ? `${(value / 24).toFixed(1)} days` : `${value} h`;
};

/**
 * Facilities with turnaround-time (TAT) complaints: enrollees who waited for
 * a service after their PA code was issued. Recurring facilities come first.
 */
const TatSummaryCard = ({ stateId }) => {
  const { data, isLoading } = useQuery({
    queryKey: ["tat-summary", stateId || ""],
    queryFn: () => getTatSummary(stateId ? { state_id: stateId } : {}),
  });
  const facilities = data?.facilities || [];

  return (
    <Card
      sx={{
        mt: 3,
        p: { xs: 2, md: 3 },
        borderRadius: "12px",
        boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
      }}
    >
      <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
        Turnaround time (TAT) delays by facility
      </Typography>
      <Typography sx={{ fontSize: "13px", color: "#595959", mb: 2 }}>
        Complaints about delayed service after a PA code was issued.
        {data ? ` ${data.total_tat_complaints} in total.` : ""}
      </Typography>
      {isLoading ? (
        <Typography sx={{ fontSize: "14px" }}>Loading...</Typography>
      ) : facilities.length === 0 ? (
        <Typography sx={{ fontSize: "14px", color: "#595959" }}>
          No turnaround-time complaints yet.
        </Typography>
      ) : (
        <Box sx={{ overflowX: "auto" }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Facility</TableCell>
                <TableCell>State</TableCell>
                <TableCell align="right">TAT complaints</TableCell>
                <TableCell align="right">Open</TableCell>
                <TableCell align="right">Service not provided</TableCell>
                <TableCell align="right">Average delay</TableCell>
                <TableCell align="right">Longest delay</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {facilities.map((f) => (
                <TableRow key={f.provider_id}>
                  <TableCell>
                    {f.provider_name}
                    {f.recurring && (
                      <Typography
                        component="span"
                        sx={{ ml: 1, fontSize: "11px", color: "#B71C1C", fontWeight: 600 }}
                      >
                        RECURRING
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{f.state || "-"}</TableCell>
                  <TableCell align="right">{f.tat_complaints}</TableCell>
                  <TableCell align="right">{f.open_complaints}</TableCell>
                  <TableCell align="right">{f.service_not_provided}</TableCell>
                  <TableCell align="right">{hours(f.average_delay_hours)}</TableCell>
                  <TableCell align="right">{hours(f.max_delay_hours)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Card>
  );
};

TatSummaryCard.propTypes = {
  stateId: PropTypes.string,
};

export default TatSummaryCard;
