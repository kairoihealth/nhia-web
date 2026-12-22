import { useState } from "react";
import PropTypes from "prop-types";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import OfficeSelect from "./OfficeSelect";
import { updateAdmin } from "../services/adminSettings";
import { useHandleError, useHandleSuccess } from "../hooks/useToastHandler";

/** Change an officer's designation or branch office, or switch their access off. */
const ManageOfficerDialog = ({ officer, onClose, onSaved }) => {
  const handleError = useHandleError();
  const handleSuccess = useHandleSuccess();
  const [designation, setDesignation] = useState(officer.designation || "");
  const [office, setOffice] = useState(officer.office?.id || "");
  const [isActive, setIsActive] = useState(officer.is_active);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAdmin(officer.id, {
        designation,
        is_active: isActive,
        ...(officer.role === "StateAdmin" && { office: office || null }),
      });
      handleSuccess("Officer updated.");
      onSaved();
      onClose();
    } catch (error) {
      handleError(error, "Could not update the officer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Manage officer</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {officer.email}
          </Typography>
          <TextField
            label="Designation"
            color="success"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            fullWidth
          />
          {officer.role === "StateAdmin" && (
            <OfficeSelect
              stateId={officer.state?.id}
              value={office}
              onChange={setOffice}
            />
          )}
          <FormControlLabel
            control={
              <Switch
                color="success"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
            }
            label={isActive ? "Can sign in" : "Access switched off"}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          Cancel
        </Button>
        <Button color="success" onClick={handleSave} loading={saving}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ManageOfficerDialog.propTypes = {
  officer: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

export default ManageOfficerDialog;
