import {
  Box,
  Button,
  Card,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import SuccessModal from "../../../shared/SuccessModal";
import { useState } from "react";
import ReactSelect from "react-select";
import { selectStyles, textFieldStyles } from "../../../utils/style";
import { useQuery } from "@tanstack/react-query";
import { addHmo, addProvider } from "../../../services/settings";
import { useHandleError } from "../../../hooks/useToastHandler";
import { inviteStateUser } from "../../../services/central";
import { useNavigate } from "react-router-dom";
import { getAdminStatuses } from "../../../services/adminSettings";
import FormCardHeader from "../../enrolees/ComplaintForm/FormCardHeader";
import useAreaStates from "../../../hooks/useAreaStates";
import { isZonalOfficer, ownStateId, portalPath } from "../../../utils/portal";

const accountType = [
  { id: "HMO", label: "HMO", value: "HMO" },
  { id: "Provider", label: "Provider", value: "Provider" },
];
const InvitationForm = () => {
  const zonal = isZonalOfficer();
  const [zoneState, setZoneState] = useState("");
  const stateId = ownStateId() || zoneState;
  const { states } = useAreaStates({ enabled: zonal });
  const navigate = useNavigate();
  const handleError = useHandleError();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [hmo, setHmo] = useState("");
  const [provider, setProvider] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [errors, setErrors] = useState({});

  const { data: statuses } = useQuery({
    queryKey: ["statuses"],
    queryFn: () => getAdminStatuses({ page: 1, pageSize: 10 }),
  });

  const activeStatuses = statuses?.results?.filter(
    (status) => status?.is_active,
  );

  const activeStatus = activeStatuses?.find(
    (status) => status?.is_active && status?.permissions?.length >= 5,
  );

  const handleInputChange = (event) => {
    console.log(event.target.name, event.target.value, "event");
    if (event.target.name === "email") setEmail(event.target.value);
    else if (event.target.name === "hmo") setHmo(event.target.value);
    else if (event.target.name === "provider") setProvider(event.target.value);

    // setEmail(event.target.value);
  };

  const handleTypeChange = (selectedOption) => {
    setSelectedType(selectedOption);
  };

  const validateFields = () => {
    const newErrors = {};

    if (!email?.trim()) newErrors.email = "Email is required.";
    if (!stateId) newErrors.state = "State is required.";
    if (!selectedType) newErrors.type = "Account type is required.";
    if (selectedType.value === "HMO" && !hmo)
      newErrors.hmo = "Please select an HMO";
    if (selectedType.value === "Provider" && !provider)
      newErrors.provider = "Please select a Provider";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (!validateFields()) {
        return;
      }

      let res;

      if (selectedType.value === "HMO")
        res = await addHmo({ name: hmo, state: stateId });
      if (selectedType.value === "Provider")
        res = await addProvider({ name: provider, state: stateId });
      console.log(res, "restt");
      const payload = {
        email: email,
        role: selectedType.value === "HMO" ? "HMO" : "Provider",
        ...(selectedType.value === "HMO" && { hmo: res.id }),
        ...(selectedType.value === "Provider" && {
          provider: res.id,
        }),
        admin_status: activeStatus?.id,
      };

      await inviteStateUser(payload);
      // await inviteUser(payload);

      setModalOpen(true);
      setTimeout(() => {
        navigate(portalPath("/invitations"));
        setEmail("");
        setSelectedType(null);
        setHmo(null);
        setProvider(null);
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
            name="email"
            value={email}
            onChange={handleInputChange}
            error={!!errors.email}
            helperText={errors.email}
          />
        </Box>

        {zonal && (
          <TextField
            select
            fullWidth
            label="State"
            color="success"
            value={zoneState}
            onChange={(e) => setZoneState(e.target.value)}
            error={!!errors.state}
            helperText={errors.state}
          >
            {states.map((state) => (
              <MenuItem key={state.id} value={state.id}>
                {state.name}
              </MenuItem>
            ))}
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
            Select account type
            <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>
          </Typography>

          <Box>
            <ReactSelect
              styles={selectStyles}
              value={selectedType}
              onChange={handleTypeChange}
              options={accountType}
              placeholder="Select Account Type"
            />
            {errors.type && (
              <Typography sx={{ color: "red", fontSize: "13px", mt: 0.5 }}>
                {errors.type}
              </Typography>
            )}
          </Box>
        </Box>

        {selectedType?.value === "HMO" ? (
          <Box
            flex={1}
            sx={{ display: "flex", flexDirection: "column", gap: 1 }}
          >
            <Typography
              sx={{
                color: "#595959",
                fontSize: "16px",
                fontWeight: 500,
                lineHeight: "24px",
              }}
            >
              HMO Name
              <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>
            </Typography>
            <Box>
              <TextField
                fullWidth
                variant="outlined"
                required
                placeholder="Enter HMO Name"
                sx={textFieldStyles}
                name="hmo"
                value={hmo}
                onChange={handleInputChange}
                error={!!errors.hmo}
                helperText={errors.hmo}
              />
              {errors.hmo && (
                <Typography sx={{ color: "red", fontSize: "13px", mt: 0.5 }}>
                  {errors.hmo}
                </Typography>
              )}
            </Box>
          </Box>
        ) : (
          <Box
            flex={1}
            sx={{ display: "flex", flexDirection: "column", gap: 1 }}
          >
            <Typography
              sx={{
                color: "#595959",
                fontSize: "16px",
                fontWeight: 500,
                lineHeight: "24px",
              }}
            >
              Providers Name
              <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>
            </Typography>
            <Box>
              <TextField
                fullWidth
                variant="outlined"
                required
                placeholder="Enter Provider Name"
                sx={textFieldStyles}
                name="provider"
                value={provider}
                onChange={handleInputChange}
                error={!!errors.provider}
                helperText={errors.provider}
              />
              {errors.provider && (
                <Typography sx={{ color: "red", fontSize: "13px", mt: 0.5 }}>
                  {errors.provider}
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* Button */}
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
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
        message="You have successfully sent an invite to"
        recipient={`${email}`}
      />
    </Card>
  );
};

export default InvitationForm;
