import { Box, Typography, CircularProgress, Button, Card } from "@mui/material";
import ReusableTable from "../../../shared/Table";
import { useNavigate } from "react-router-dom";
import SearchFilter from "../../../shared/SearchAndFilter";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../../../services/central";
import FormCardHeader from "../../enrolees/ComplaintForm/FormCardHeader";
import ManageOfficerDialog from "../../../shared/ManageOfficerDialog";
import { isZonalOfficer } from "../../../utils/portal";

const StateInviteByCentral = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("StateAdmin");
  const [filteredUsers, setFilteredUsers] = useState([]);

  const {
    data: users,
    isLoading: isUsersLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["users", page, pageSize, filter],
    queryFn: () =>
      getUsers({
        page,
        pageSize,
        search: searchTerm,
        role: filter,
      }),
  });

  // const handleFilter = async (roleFilter = "") => {
  //   setIsLoading(true);
  //   const params = {
  //     page: 1,
  //     pageSize: 10,
  //     search: searchTerm,
  //     role: roleFilter,
  //   };
  //   const u = await getUsers(params);
  //   setFilteredUsers(u || []);
  //   setIsLoading(false);
  // };

  const [managing, setManaging] = useState(null);
  const zonal = isZonalOfficer();

  const filterOptions = [
    { value: "", label: "All" },
    ...(zonal ? [] : [{ value: "ZonalAdmin", label: "Zones" }]),
    { value: "StateAdmin", label: "States" },
    { value: "Provider", label: "Providers" },
    { value: "HMO", label: "HMO" },
  ];

  const handleAddUser = () => {
    navigate(`add-user`);
  };

  // Define table columns dynamically based on activeTab
  const getColumns = () => {
    return [
      { label: "Name", field: "name", align: "center" },
      { label: "Date added", field: "created_at", align: "center" },
      { label: "Email", field: "email", align: "center" },
      { label: "Location", field: "state", align: "center" },
    ];
  };

  const transformedRows =
    (filteredUsers?.results?.length ? filteredUsers : users)?.results
      ?.filter((u) =>
        ["Provider", "HMO", "StateAdmin", "ZonalAdmin"].includes(u.role),
      )
      ?.map((user) => ({
        user,
        name:
          user?.provider?.name ||
          user?.hmo?.name ||
          (user.role === "ZonalAdmin"
            ? `${user?.zone?.name} Zonal Office`
            : `${user?.state?.name} NHIA${user?.office ? ` - ${user.office.name}` : ""}`),
        created_at: new Date(user.created_at).toLocaleDateString(),
        id: user.id,
        email: user.email,
        state:
          user?.provider?.state?.name ||
          user?.hmo?.state?.name ||
          user?.state?.name ||
          user?.zone?.name ||
          "N/A",
        status: !user.is_active && user.verified
          ? "deactivated"
          : user.verified
            ? "active"
            : "request sent",
      })) || [];

  // console.log("Transformed Rows (Before Render):", transformedRows);

  if (isUsersLoading) {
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
      <Card
        sx={{
          m: 2,
          p: { xs: 1, md: 2 },
          borderRadius: "12px",
          boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: 2,
          }}
        >
          <FormCardHeader title={zonal ? "State Offices" : "Zonal & State Offices"} />
          <Button
            variant="contained"
            size="medium"
            onClick={handleAddUser}
            sx={{
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: "21.6px",
              borderRadius: "8px",
              backgroundColor: "#1B5E20",
              color: "#FFFFFF",
              py: "12px",
              px: "23px",
              textTransform: "none",
              "&:hover": { backgroundColor: "#027A3B" },
            }}
          >
            Send Invitation
          </Button>
        </Box>

        {/* Search and Sort */}
        <Box sx={{ py: { xs: 2, md: 4 } }}>
          <SearchFilter
            placeholder="Search by name or email"
            searchValue={searchTerm}
            width={"482px"}
            onSearchChange={(e) => {
              if (e.target.value === "") {
                refetch();
              }
              setSearchTerm(e.target.value);
            }}
            filterValue={filter}
            onFilterChange={(e) => {
              setFilter(e.target.value);
              // handleFilter(e.target.value);
            }}
            filterOptions={filterOptions}
            handleSearch={() => {
              setFilteredUsers([]);
              refetch();
            }}
            isLoading={isUsersLoading}
          />
        </Box>

        {/* Table */}
        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <ReusableTable
            columns={getColumns()}
            rows={transformedRows}
            showActions={true}
            actionButtonText="Manage"
            onViewClick={(row) => setManaging(row.user)}
            showStatus={true}
            statusLabel={"Status"}
            pagination={true}
            // headerBackgroundColor="#20201E"
            totalPages={users?.total_pages}
            page={page}
            setPage={(page) => {
              setPage(page);
            }}
            pageSize={pageSize}
            setPageSize={(pageSize) => {
              setPageSize(pageSize);
            }}
          />
        </Box>
      </Card>
      {managing && (
        <ManageOfficerDialog
          officer={managing}
          onClose={() => setManaging(null)}
          onSaved={refetch}
        />
      )}
    </Box>
  );
};

export default StateInviteByCentral;
