import PropTypes from "prop-types";
import { MenuItem, TextField } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { getOffices } from "../services/settings";

/** Branch office picker. Hidden for states without branch offices. */
const OfficeSelect = ({ stateId, value, onChange }) => {
  const { data: offices = [] } = useQuery({
    queryKey: ["offices", stateId],
    queryFn: () => getOffices({ state: stateId }),
    enabled: Boolean(stateId),
  });
  if (!stateId || offices.length === 0) return null;
  return (
    <TextField
      select
      fullWidth
      label="Office"
      color="success"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
    >
      <MenuItem value="">State office (no branch)</MenuItem>
      {offices.map((o) => (
        <MenuItem key={o.id} value={o.id}>
          {o.name}
        </MenuItem>
      ))}
    </TextField>
  );
};

OfficeSelect.propTypes = {
  stateId: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

export default OfficeSelect;
