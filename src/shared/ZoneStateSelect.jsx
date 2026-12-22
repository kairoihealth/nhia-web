import PropTypes from "prop-types";
import { MenuItem, TextField } from "@mui/material";
import useAreaStates from "../hooks/useAreaStates";
import { isZonalOfficer } from "../utils/portal";

/** Narrows a screen to one state of the zone. Only zonal officers see it. */
const ZoneStateSelect = ({ value, onChange }) => {
  const zonal = isZonalOfficer();
  const { states } = useAreaStates({ enabled: zonal });
  if (!zonal) return null;
  return (
    <TextField
      select
      size="small"
      label="State"
      color="success"
      value={states.length ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 220 }}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
    >
      <MenuItem value="">All states in my zone</MenuItem>
      {states.map((s) => (
        <MenuItem key={s.id} value={s.id}>
          {s.name}
        </MenuItem>
      ))}
    </TextField>
  );
};

ZoneStateSelect.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

export default ZoneStateSelect;
