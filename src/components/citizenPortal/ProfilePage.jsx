import { API_URL, getApiHeaders, checkApiResponse } from "../../services/apiClient";
import { useCallback, useEffect, useState } from "react";
import { Card, Col, Row } from "react-bootstrap";
import PageHeader from "../../components/shared/PageHeader";
import { ErrorState, LoadingState } from "../../components/shared/PageState";
import { useApiRequest } from "../../hooks/useApiRequest";
import { fullName } from "../../utils/data";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const { execute, isLoading, error } = useApiRequest();
  const loadProfile = useCallback(async () => {
    try { setProfile(await execute((signal) => fetch(`${API_URL}/api/citizens/me`, {
      method: "GET",
      headers: getApiHeaders(),
      signal,
    }).then(async (res) => {
      const data = res.status === 204 ? null : await (
        res.headers.get("content-type")?.includes("json") ? res.json() : res.text()
      );
      return checkApiResponse(res, data === "" ? null : data);
    }))); }
    catch (requestError) { if (requestError.name === "AbortError") return; }
  }, [execute]);
  useEffect(() => { loadProfile(); }, [loadProfile]);
  if (isLoading && !profile) return <LoadingState />;
  if (error && !profile) return <ErrorState error={error} onRetry={loadProfile} />;
  if (!profile) return null;
  return <>
    <PageHeader title="Mi perfil"
                description="Información asociada a tu cuenta ciudadana." />
      <Card className="content-card">
        <Card.Body>
          <h2 className="h4 mb-4">{fullName(profile)}</h2>
          <Row className="gy-4">
            <Col md={6}>
              <span className="detail-label">DNI</span>
              <div>{profile.dni}</div>
            </Col>
            <Col md={6}>
              <span className="detail-label">Email</span>
              <div>{profile.email || "—"}</div>
            </Col>
            <Col md={6}>
              <span className="detail-label">Teléfono</span>
              <div>{profile.phone || "—"}</div></Col>
            <Col md={6}>
              <span className="detail-label">Dirección</span>
              <div>{profile.address || "—"}</div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </>;
};

export default ProfilePage;
