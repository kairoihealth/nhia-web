import PropTypes from "prop-types";
import { Box, TextField, Typography } from "@mui/material";

import { textFieldStyles } from "../utils/style";

/**
 * Pre-Authorisation (PA) details for a turnaround-time (TAT) complaint: the
 * enrollee got a PA code but the facility kept delaying the service.
 *
 * Values are kept as `datetime-local` strings ("2026-12-01T10:30") in form
 * state; use `toPaPayload` when submitting.
 */
const label = (text, required) => (
  <Typography
    sx={{ color: "#595959", fontSize: "16px", fontWeight: 500, lineHeight: "24px" }}
  >
    {text}
    {required && <span style={{ color: "#099243", marginLeft: "6px" }}>*</span>}
  </Typography>
);

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const PaDetailsFields = ({ values, onChange, errors = {} }) => {
  const handle = (e) => onChange(e.target.name, e.target.value);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        mt: 2,
        p: 2,
        borderRadius: "8px",
        border: "1px solid #C8E6C9",
        backgroundColor: "#F6FBF6",
      }}
    >
      <Typography sx={{ fontSize: "14px", color: "#1B5E20", fontWeight: 600 }}>
        Turnaround time details
      </Typography>
      <Typography sx={{ fontSize: "13px", color: "#595959", mt: -1.5 }}>
        Tell us when your PA code was issued and, if it has happened, when you
        finally got the service.
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {label("PA code (optional)")}
        <TextField
          name="pa_code"
          value={values.pa_code || ""}
          onChange={handle}
          placeholder="e.g. PA-123456"
          sx={textFieldStyles}
          fullWidth
        />
      </Box>

      <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column", md: "row" } }}>
        <Box flex={1} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {label("Date and time the PA code was issued", true)}
          <TextField
            type="datetime-local"
            name="pa_code_issued_at"
            value={values.pa_code_issued_at || ""}
            onChange={handle}
            inputProps={{ max: nowLocal() }}
            sx={textFieldStyles}
            fullWidth
            error={Boolean(errors.pa_code_issued_at)}
          />
          {errors.pa_code_issued_at && (
            <Typography sx={{ color: "red", fontSize: "13px" }}>
              {errors.pa_code_issued_at}
            </Typography>
          )}
        </Box>
        <Box flex={1} sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {label("When the service was provided (leave empty if not yet)")}
          <TextField
            type="datetime-local"
            name="service_provided_at"
            value={values.service_provided_at || ""}
            onChange={handle}
            inputProps={{ min: values.pa_code_issued_at || undefined, max: nowLocal() }}
            sx={textFieldStyles}
            fullWidth
            error={Boolean(errors.service_provided_at)}
          />
          {errors.service_provided_at && (
            <Typography sx={{ color: "red", fontSize: "13px" }}>
              {errors.service_provided_at}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

PaDetailsFields.propTypes = {
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  errors: PropTypes.object,
};

export default PaDetailsFields;
