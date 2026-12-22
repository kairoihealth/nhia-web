// Which staff portal the signed-in user is in. State and zonal officers share
// the same screens; only the area they cover differs.
const role = () => localStorage.getItem("userRole") || "";

// "/stateadmin", "/zonaladmin", "/admin", "/hmo", ...
export const portalPath = (path = "") => `/${role().toLowerCase()}${path}`;

export const isZonalOfficer = () => role() === "ZonalAdmin";

export const isHeadquarters = () => role() === "Admin";

// A state officer's own state; null for everybody else.
export const ownStateId = () =>
  role() === "StateAdmin" ? localStorage.getItem("stateId") : null;

export const ownZoneId = () => localStorage.getItem("zoneId");

// Roles whose messages are shown as coming from an NHIA officer.
export const OFFICER_ROLES = ["Admin", "FedAdmin", "ZonalAdmin", "StateAdmin"];
