import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { Pencil } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { Avatar } from "../components/Avatar";
import { ImageUploadButton } from "../components/ImageUploadButton";

export function RegisterPage() {
  useDocumentTitle("Register");
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(username, password, displayName, avatarUrl ?? undefined);
      const redirect = searchParams.get("redirect");
      navigate(redirect && redirect.startsWith("/") ? redirect : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-viewport">
      <div className="auth-page">
        <div className="brand-mark">
          <img src="/favicon.svg" alt="" />
          <h1>Create account</h1>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="register-avatar-row">
            <ImageUploadButton
              onImage={setAvatarUrl}
              aspect={1}
              round
              renderTrigger={(open) => (
                <button type="button" className="avatar-edit-trigger" onClick={open} title="Set profile picture">
                  <Avatar name={displayName || username || "?"} avatarUrl={avatarUrl} size={72} />
                  <span className="avatar-edit-overlay"><Pencil size={16} /></span>
                </button>
              )}
            />
          </div>
          <label>
            Username
            <input
              type="text"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={32}
            />
          </label>
          <label>
            Display name
            <input
              type="text"
              name="display-name"
              autoComplete="nickname"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              minLength={1}
              maxLength={60}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="new-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Register"}
          </button>
        </form>
        <p>
          Already have an account? <Link to={`/login${searchParams.get("redirect") ? `?redirect=${searchParams.get("redirect")}` : ""}`}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
