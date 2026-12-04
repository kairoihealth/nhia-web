/** Validation errors for the PA fields (empty object when valid). */
export const validatePaDetails = (values) => {
  const errors = {};
  const issued = values.pa_code_issued_at ? new Date(values.pa_code_issued_at) : null;
  const provided = values.service_provided_at ? new Date(values.service_provided_at) : null;
  const now = new Date();
  if (!issued) errors.pa_code_issued_at = "Enter when the PA code was issued.";
  else if (issued > now) errors.pa_code_issued_at = "This cannot be in the future.";
  if (provided && provided > now) errors.service_provided_at = "This cannot be in the future.";
  if (issued && provided && provided < issued)
    errors.service_provided_at = "This cannot be before the PA code was issued.";
  return errors;
};

/** API fields for a TAT complaint; empty object for other issues. */
export const toPaPayload = (values, isTat) => {
  if (!isTat) return {};
  return {
    pa_code: values.pa_code || "",
    pa_code_issued_at: values.pa_code_issued_at
      ? new Date(values.pa_code_issued_at).toISOString()
      : null,
    service_provided_at: values.service_provided_at
      ? new Date(values.service_provided_at).toISOString()
      : null,
  };
};
