import {
  Box,
  Button,
  CircularProgress,
  MenuItem,
  TextField,
  Typography,
  Card,
} from "@mui/material";
import SuccessModal from "../../../shared/SuccessModal";
import { useMemo, useState } from "react";
import ReactSelect from "react-select";
import { selectStyles, textFieldStyles } from "../../../utils/style";
import { useHandleError } from "../../../hooks/useToastHandler";
// import useAuth from "../../../hooks/useAuth";
import { inviteStateUser } from "../../../services/central";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import FormCardHeader from "../../enrolees/ComplaintForm/FormCardHeader";
import { getAdminStatuses } from "../../../services/adminSettings";
import OfficeSelect from "../../../shared/OfficeSelect";
import useAreaStates from "../../../hooks/useAreaStates";
import { isHeadquarters, portalPath } from "../../../utils/portal";

const StateInvitationForm = () => {
  const navigate = useNavigate();
  const handleError = useHandleError();
  // const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const {
    data: statuses,
    // isLoading,
    // isError,
    // error,
  } = useQuery({
    queryKey: ["statuses"],
    queryFn: () => getAdminStatuses({ page: 1, pageSize: 100 }),
  });

  const activeStatus = statuses?.results?.filter(
    (status) => status?.is_active && status?.permissions?.length >= 5,
  )[0];

  // Headquarters invites Zonal and State Offices; a Zonal Office invites the
  // State Offices of its zone.
  const canInviteZones = isHeadquarters();
  const [level, setLevel] = useState("StateAdmin");
  const [zone, setZone] = useState(null);
  const [office, setOffice] = useState("");
  const invitingZone = canInviteZones && level === "ZonalAdmin";

  const { states: areaStates, isLoading: statesLoading } = useAreaStates();
  const states = areaStates.map((s) => ({ value: s.id, label: s.name }));
  const zones = useMemo(
    () =>
      [...new Map(areaStates.map((s) => [s.region?.id, s.region])).values()]
        .filter(Boolean)
        .map((r) => ({ value: r.id, label: r.name }))
        .sort((x, y) => x.label.localeCompare(y.label)),
    [areaStates],
  );

  const handleStateChange = (selectedOption) => {
    setSelectedState(selectedOption);
    setOffice("");
  };

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
  };

  const validateFields = () => {
    const newErrors = {};

    if (!email?.trim()) newErrors.email = "Email is required.";
    if (invitingZone && !zone) newErrors.state = "Zone is required.";
    if (!invitingZone && !selectedState)
      newErrors.state = "State is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (!validateFields()) {
        return;
      }

      const payload = {
        email: email,
        ...(invitingZone
          ? { role: "ZonalAdmin", zone: zone.value }
          : {
              role: "StateAdmin",
              state: selectedState.value,
              ...(office && { office }),
            }),
        admin_status: activeStatus?.id,
      };

      await inviteStateUser(payload);
      setModalOpen(true);
      setTimeout(() => {
        navigate(canInviteZones ? "/admin/state/invite" : portalPath("/offices"));
        setEmail("");
        setSelectedState(null);
      }, 4000);
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card
      sx={{
        m: 2,
        p: { xs: 2, md: 4 },
        borderRadius: "12px",
        boxShadow: "0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A",
        maxWidth: "550px",
        width: "100%",
        overflow: "visible",
      }}
    >
      <FormCardHeader title="Send Invite" />

      {/* Form */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "100%",
          py: 4,
        }}
      >
        <Box flex={1} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Typography
            sx={{
              color: "#595959",
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: "24px",
            }}
          >
            Official Email Address
            <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>
          </Typography>
          <TextField
            fullWidth
            variant="outlined"
            required
            placeholder="enter@gmail.com"
            sx={textFieldStyles}
            value={email}
            onChange={handleEmailChange}
            error={!!errors.email}
            helperText={errors.email}
          />
        </Box>

        {canInviteZones && (
          <TextField
            select
            fullWidth
            label="Invite a"
            color="success"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setErrors({});
            }}
          >
            <MenuItem value="ZonalAdmin">Zonal Office</MenuItem>
            <MenuItem value="StateAdmin">State Office</MenuItem>
          </TextField>
        )}

        <Box flex={1} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Typography
            sx={{
              color: "#595959",
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: "24px",
            }}
          >
            {invitingZone ? "Zone" : "State"}
            <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>
          </Typography>
          {statesLoading ? (
            <CircularProgress size={24} />
          ) : (
            <Box>
              <ReactSelect
                styles={selectStyles}
                key={level}
                value={invitingZone ? zone : selectedState}
                onChange={invitingZone ? setZone : handleStateChange}
                options={invitingZone ? zones : states}
                placeholder={invitingZone ? "Select Zone" : "Select State"}
              />
              {errors.state && (
                <Typography sx={{ color: "red", fontSize: "13px", mt: 0.5 }}>
                  {errors.state}
                </Typography>
              )}
            </Box>
          )}
        </Box>

        {!invitingZone && (
          <OfficeSelect
            stateId={selectedState?.value}
            value={office}
            onChange={setOffice}
          />
        )}

        {/* Button */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Button
            variant="contained"
            size="medium"
            onClick={handleSubmit}
            sx={{
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: "21.6px",
              borderRadius: "8px",
              backgroundColor: "#1B5E20",
              color: "#FFFFFF",
              width: { xs: "100%", sm: "347px" },
              py: "12px",
              px: "8px",
              textTransform: "none",
              "&:hover": { backgroundColor: "#027A3B" },
            }}
            loading={isSubmitting}
          >
            Send Invitation
          </Button>
        </Box>
      </Box>

      {/* Modal */}
      <SuccessModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Invite Sent"
        message={"You have successfully sent an invite to"}
        recipient={`${email}`}
      />
    </Card>
  );
};

export default StateInvitationForm;
