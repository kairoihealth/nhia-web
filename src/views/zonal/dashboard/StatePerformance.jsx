import { Fragment, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Card,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getStatePerformance } from "../../../services/general";
import FormCardHeader from "../../enrolees/ComplaintForm/FormCardHeader";

const COLUMNS = [
  { field: "officer_count", label: "Officers" },
  { field: "total", label: "Complaints" },
  { field: "not_assigned", label: "Not Assigned" },
  { field: "pending", label: "Pending" },
  { field: "escalated", label: "Escalated" },
  { field: "overdue", label: "Overdue" },
  { field: "resolved", label: "Resolved" },
  { field: "closed", label: "Closed" },
  { field: "avg_resolution_days", label: "Avg. days to resolve" },
];

const Row = ({ row, indent = false }) => (
  <TableRow>
    <TableCell sx={indent ? { pl: 4, color: "#595959" } : { fontWeight: 600 }}>
      {indent ? `${row.name} office` : row.name}
    </TableCell>
    {COLUMNS.map(({ field }) => (
      <TableCell
        key={field}
        align="right"
        sx={{
          color:
            field === "overdue" && row.overdue > 0
              ? "#C62828"
              : indent
                ? "#595959"
                : undefined,
        }}
      >
        {row[field] ?? "-"}
      </TableCell>
    ))}
  </TableRow>
);

Row.propTypes = {
  row: PropTypes.shape({
    name: PropTypes.string.isRequired,
    overdue: PropTypes.number,
  }).isRequired,
  indent: PropTypes.bool,
};

const StatePerformance = () => {
  const [dates, setDates] = useState({ start_date: "", end_date: "" });
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["statePerformance", dates],
    queryFn: () => getStatePerformance(dates),
    placeholderData: (previous) => previous,
  });
  const states = data?.states || [];

  return (
    <Card
      sx={{
        m: 2,
        p: { xs: 1, md: 2 },
        borderRadius: "12px",
        boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
      }}
    >
      <FormCardHeader
        title="State Performance"
        subtitle="Complaints and officers in each state of your zone"
      />
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, my: 3 }}>
        {[
          ["start_date", "Received from"],
          ["end_date", "Received to"],
        ].map(([name, label]) => (
          <TextField
            key={name}
            type="date"
            size="small"
            label={label}
            color="success"
            value={dates[name]}
            onChange={(e) => setDates((d) => ({ ...d, [name]: e.target.value }))}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        ))}
      </Box>
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress color="success" />
        </Box>
      ) : isError ? (
        <Typography color="error">Error: {error.message}</Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead sx={{ backgroundColor: "#E8F5E9" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>State</TableCell>
                {COLUMNS.map((c) => (
                  <TableCell key={c.field} align="right" sx={{ fontWeight: 600 }}>
                    {c.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {states.map((state) => (
                <Fragment key={state.id}>
                  <Row row={state} />
                  {state.offices.map((office) => (
                    <Row key={office.id} row={office} indent />
                  ))}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Card>
  );
};

export default StatePerformance;
