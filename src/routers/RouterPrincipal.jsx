import { BrowserRouter, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import Login from "../components/login/Login";
import CreateOperador from "../components/createOperator/CreateOperator";
import CreateCitizen from "../components/createCitizen/CreateCitizen";
import CitizenDetails from "../components/citizenDetails/CitizenDetails";
import IncidenceDetails from "../components/incidenceDetails/IncidenceDetails";
import UserNotFound from "../components/usernotfound/UserNotFound";
import CitizenSearch from "../components/citizenSearch/CitizenSearch";
import ForgotPassword from "../components/forgotPassword/ForgotPassword";
import AreaDetails from "../components/areaDetails/AreaDetails";
import {
  ciudadanosIniciales,
  operadoresIniciales,
  areasIniciales,
} from "../Citizen";

const STORAGE_KEYS = {
  citizens: "munitrack-citizens",
  operators: "munitrack-operators",
  areas: "munitrack-areas",
};

const readStorage = (key, fallback) => {
  const storedValue = window.localStorage.getItem(key);

  if (!storedValue) {
    return fallback;
  }

  try {
    return JSON.parse(storedValue);
  } catch {
    return fallback;
  }
};

const AppRoutes = () => {
  const navigate = useNavigate();
  const [citizens, setCitizens] = useState(() =>
    readStorage(STORAGE_KEYS.citizens, ciudadanosIniciales)
  );
  const [operators, setOperators] = useState(() =>
    readStorage(STORAGE_KEYS.operators, operadoresIniciales)
  );
  const [areas, setAreas] = useState(() =>
    readStorage(STORAGE_KEYS.areas, areasIniciales)
  );
  const [currentOperator, setCurrentOperator] = useState(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.citizens, JSON.stringify(citizens));
  }, [citizens]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.operators, JSON.stringify(operators));
  }, [operators]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.areas, JSON.stringify(areas));
  }, [areas]);

  const citizensByDni = useMemo(
    () => Object.fromEntries(citizens.map((citizen) => [citizen.dni, citizen])),
    [citizens]
  );

  const handleLogin = (operator) => {
    setCurrentOperator(operator);
  };

  const handleSearchCitizen = (dni) => {
    const sanitizedDni = dni.trim();

    if (!sanitizedDni) {
      return;
    }

    if (citizensByDni[sanitizedDni]) {
      navigate(`/citizens/${sanitizedDni}`);
      return;
    }

    navigate("/UserNotFound", { state: { dni: sanitizedDni } });
  };

  const handleCreateCitizen = (citizenData) => {
    const citizenExists = citizens.some((citizen) => citizen.dni === citizenData.dni);

    if (citizenExists) {
      return { ok: false, message: "El ciudadano ya se encuentra registrado." };
    }

    const newCitizen = {
      ...citizenData,
      incidencias: [],
    };

    setCitizens((previousCitizens) => [...previousCitizens, newCitizen]);
    navigate(`/citizens/${newCitizen.dni}`);
    return { ok: true };
  };

  const handleCreateOperator = (operatorData) => {
    const operatorExists = operators.some(
      (operator) => operator.nLegajo === operatorData.nLegajo
    );

    if (operatorExists) {
      return { ok: false, message: "Ya existe un operador con ese legajo." };
    }

    const newOperator = {
      ...operatorData,
      password: operatorData.password || operatorData.nLegajo,
    };

    setOperators((previousOperators) => [...previousOperators, newOperator]);
    return { ok: true };
  };

  const handleDeleteArea = (areaId) => {
    const shouldDelete = window.confirm("¿Desea eliminar esta área?");

    if (!shouldDelete) {
      return;
    }

    setAreas((previousAreas) => previousAreas.filter((area) => area.id !== areaId));
  };

  const handleEditArea = (areaId) => {
    const areaToEdit = areas.find((area) => area.id === areaId);

    if (!areaToEdit) {
      return;
    }

    const newTitle = window.prompt("Nuevo nombre del área", areaToEdit.titulo);

    if (!newTitle || !newTitle.trim()) {
      return;
    }

    const newDescription = window.prompt(
      "Nueva descripción del área",
      areaToEdit.desc
    );

    if (!newDescription || !newDescription.trim()) {
      return;
    }

    setAreas((previousAreas) =>
      previousAreas.map((area) =>
        area.id === areaId
          ? {
              ...area,
              titulo: newTitle.trim(),
              desc: newDescription.trim(),
            }
          : area
      )
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route
        path="/login"
        element={<Login onLogin={handleLogin} operators={operators} />}
      />
      <Route
        path="/operators/new"
        element={
          <CreateOperador
            currentOperator={currentOperator}
            onCreateOperator={handleCreateOperator}
          />
        }
      />
      <Route
        path="/citizens/new"
        element={
          <CreateCitizen
            currentOperator={currentOperator}
            onCreateCitizen={handleCreateCitizen}
          />
        }
      />
      <Route
        path="/citizens/:id"
        element={
          <CitizenDetails
            citizens={citizens}
            currentOperator={currentOperator}
          />
        }
      />
      <Route path="/incidenceDetails" element={<IncidenceDetails />} />
      <Route path="/UserNotFound" element={<UserNotFound />} />
      <Route
        path="/CitizenSearch"
        element={
          <CitizenSearch
            currentOperator={currentOperator}
            onSubmitSearch={handleSearchCitizen}
          />
        }
      />
      <Route path="/ForgotPassword" element={<ForgotPassword />} />
      <Route
        path="/AreaDetails"
        element={
          <AreaDetails
            currentOperator={currentOperator}
            areas={areas}
            onDeleteArea={handleDeleteArea}
            onEditArea={handleEditArea}
          />
        }
      />
    </Routes>
  );
};

const RouterPrincipal = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default RouterPrincipal;