import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Avatar } from "../components/Avatar";
import { ImageUploadButton } from "../components/ImageUploadButton";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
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
      navigate("/");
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
                  <span className="avatar-edit-overlay">
                    <span style={{ fontSize: 13, fontWeight: 700 }}>Photo</span>
                  </span>
                </button>
              )}
            />
            <span className="muted" style={{ fontSize: 12 }}>Optional</span>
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
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
