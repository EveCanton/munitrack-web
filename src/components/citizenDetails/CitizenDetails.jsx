import CitizenProfile from "./CitizenProfile";
import CitizenIncidents from "./CitizenIncidents";
import TopBar from "../topBar/TopBar.jsx";
import { useMemo } from "react";
import { Navigate, useParams } from "react-router-dom";

const CitizenDetails = ({ citizens, currentOperator }) => {
  const { id } = useParams();
  const ciudadano = useMemo(
    () => citizens.find((citizen) => citizen.dni === id),
    [citizens, id]
  );

  if (!ciudadano) {
    return <Navigate to="/UserNotFound" replace />;
  }

  return (
    <div id="fondo">
      <TopBar currentOperator={currentOperator} />
      <CitizenProfile ciudadano={ciudadano} />
      <CitizenIncidents ciudadano={ciudadano} />
    </div>
  );
};

export default CitizenDetails;