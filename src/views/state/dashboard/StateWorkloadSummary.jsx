import { Box, Typography, Card, CircularProgress, Button } from "@mui/material";
import ReusableTable from "../../../shared/Table";
import TatSummaryCard from "../../../shared/TatSummaryCard";
import { useQuery } from "@tanstack/react-query";
import { getWorkloadSummary } from "../../../services/general";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ZoneStateSelect from "../../../shared/ZoneStateSelect";
import { isZonalOfficer, ownStateId } from "../../../utils/portal";

const StateWorkloadSummary = () => {
  const navigate = useNavigate();
  const zonal = isZonalOfficer();
  const [zoneState, setZoneState] = useState("");
  const stateId = ownStateId() || zoneState || undefined;

  const {
    data: workload,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["workloadSummary", stateId],
    queryFn: () => getWorkloadSummary({ state_id: stateId }),
  });

  const hasOffices = workload?.admins?.some((admin) => admin.office);
  const columns = [
    { label: "Officer Name", field: "name" },
    { label: "Officer Code", field: "officer_code" },
    ...(zonal ? [{ label: "State", field: "state" }] : []),
    ...(hasOffices ? [{ label: "Office", field: "office" }] : []),
    { label: "Active Cases", field: "active_case_count" },
    { label: "Overdue", field: "overdue_case_count" },
    { label: "Lifetime Assigned", field: "assigned_count" },
  ];

  // The API returns { admins: [...] }, one entry per officer in the state.
  const rows = (workload?.admins || []).map((admin) => ({
    ...admin,
    name: `${admin.firstname || ""} ${admin.lastname || ""}`.trim() || admin.email,
    officer_code: admin.officer_code || "-",
    state: admin.state || (admin.role === "ZonalAdmin" ? "Zonal office" : "-"),
    office: admin.office || "-",
  }));

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
          color: "red",
        }}
      >
        <Typography>Error: {error.message}</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2, color: "#1B5E20", textTransform: "none" }}
      >
        Back
      </Button>
      <Card
        sx={{
          m: 2,
          p: { xs: 1, md: 2 },
          borderRadius: "12px",
          boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
        }}
      >
        <Typography variant="h5" gutterBottom>
          Team Workload Summary
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          An overview of case distribution across your team members.
        </Typography>

        <Box sx={{ mb: 2 }}>
          <ZoneStateSelect value={zoneState} onChange={setZoneState} />
        </Box>
        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <ReusableTable
            columns={columns}
            rows={rows}
            showActions={false}
            showStatus={false}
            pagination={true}
            // headerBackgroundColor="#20201E"
            totalPages={1}
            page={1}
            setPage={() => {}}
            pageSize={10}
            setPageSize={() => {}}
          />
        </Box>
      </Card>
      <TatSummaryCard stateId={zoneState} />
    </Box>
  );
};

export default StateWorkloadSummary;
