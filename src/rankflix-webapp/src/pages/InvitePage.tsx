import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Users, Film } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { NavBar } from "../components/NavBar";
import { Spinner } from "../components/Spinner";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface InviteInfo {
  groupName: string;
  groupImageUrl: string | null;
  memberCount: number;
}

export function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  useDocumentTitle(info ? `Join ${info.groupName}` : "Join Group");

  useEffect(() => {
    if (!token) return;
    api.get<InviteInfo>(`/api/invites/${token}`)
      .then(setInfo)
      .catch(() => setError("This invite link is invalid or has expired."))
      .finally(() => setLoading(false));
  }, [token]);

  const handleJoin = async () => {
    if (!user) {
      navigate(`/login?redirect=/invite/${token}`);
      return;
    }
    setJoining(true);
    try {
      const res = await api.post<{ groupId: number }>(`/api/invites/${token}/accept`);
      setJoined(true);
      setTimeout(() => navigate(`/groups/${res.groupId}`), 1800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to join group");
      setJoining(false);
    }
  };

  return (
    <div>
      <NavBar />
      <main style={{
        maxWidth: 440, margin: "80px auto", padding: "0 20px",
        textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 0,
      }}>
        {loading ? (
          <Spinner />
        ) : error ? (
          <>
            <p style={{ fontSize: 56, margin: "0 0 16px" }}>🔗</p>
            <h2 style={{ margin: "0 0 10px" }}>Invalid invite</h2>
            <p className="muted" style={{ margin: 0 }}>{error}</p>
          </>
        ) : joined ? (
          <>
            <p style={{ fontSize: 56, margin: "0 0 16px" }}>🎉</p>
            <h2 style={{ margin: "0 0 10px" }}>You're in!</h2>
            <p className="muted" style={{ margin: 0 }}>Redirecting to the group…</p>
          </>
        ) : info ? (
          <>
            {info.groupImageUrl ? (
              <img src={info.groupImageUrl} alt={info.groupName}
                style={{ width: 96, height: 96, borderRadius: 20, objectFit: "cover", marginBottom: 20 }} />
            ) : (
              <div style={{
                width: 96, height: 96, borderRadius: 20, background: "var(--surface)",
                display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20,
              }}>
                <Film size={40} color="var(--text-dim)" />
              </div>
            )}
            <h1 style={{ margin: "0 0 8px", fontSize: 24 }}>{info.groupName}</h1>
            <p className="muted" style={{ margin: "0 0 24px", display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
              <Users size={14} />
              {info.memberCount} member{info.memberCount !== 1 ? "s" : ""}
            </p>
            <p style={{ margin: "0 0 24px", color: "var(--text-dim)" }}>You've been invited to join this group.</p>
            <button
              className="btn btn-primary"
              style={{ width: "100%", padding: "13px 0", fontSize: 15, fontWeight: 600 }}
              onClick={handleJoin}
              disabled={joining}
            >
              {joining ? "Joining…" : user ? "Join Group" : "Sign in to Join"}
            </button>
          </>
        ) : null}
      </main>
    </div>
  );
}
