import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStates } from "../services/settings";
import { isZonalOfficer, ownZoneId } from "../utils/portal";

/** The states the signed-in officer may work with: a zonal officer's zone,
 * otherwise all of them. */
const useAreaStates = ({ enabled = true } = {}) => {
  const { data, isLoading } = useQuery({
    queryKey: ["states"],
    queryFn: () => getStates(),
    enabled,
  });
  const states = useMemo(() => {
    const all = data?.results || [];
    return isZonalOfficer()
      ? all.filter((s) => s.region?.id === ownZoneId())
      : all;
  }, [data]);
  return { states, isLoading };
};

export default useAreaStates;
