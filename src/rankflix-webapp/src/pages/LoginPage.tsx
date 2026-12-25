import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Modal } from "../components/Modal";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export function LoginPage() {
  useDocumentTitle("Login");
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      const redirect = searchParams.get("redirect");
      navigate(redirect && redirect.startsWith("/") ? redirect : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-viewport">
      <div className="auth-page">
        <div className="brand-mark">
          <img src="/favicon.svg" alt="" />
          <h1>Rankflix</h1>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <button type="button" className="link-btn" onClick={() => setShowForgot(true)}>
          Forgot password?
        </button>
        {showForgot && (
          <Modal modalClassName="media-modal forgot-password-modal" onClose={() => setShowForgot(false)}>
            {(requestClose) => (
              <>
                <button className="media-modal-close" title="Close" type="button" onClick={requestClose}>
                  <X size={18} />
                </button>
                <h2>Forgot password?</h2>
                <p className="muted">
                  Ask a system admin to reset your password for you — self-service reset isn't available yet.
                </p>
              </>
            )}
          </Modal>
        )}
        <p>
          No account? <Link to={`/register${searchParams.get("redirect") ? `?redirect=${searchParams.get("redirect")}` : ""}`}>Register</Link>
        </p>
      </div>
    </div>
  );
}
