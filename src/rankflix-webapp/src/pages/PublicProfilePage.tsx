import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, Film, Tv, BarChart2, List } from "lucide-react";
import { api } from "../api/client";
import { Avatar } from "../components/Avatar";
import { NavBar } from "../components/NavBar";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface TopMedia {
  tmdbId: number;
  title: string;
  posterUrl: string | null;
  rating: number;
}

interface PublicProfile {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  stats: {
    totalGroups: number;
    moviesWatched: number;
    tvWatched: number;
    totalRatingsGiven: number;
    averageRatingGiven: number | null;
    topRated: TopMedia | null;
  };
}

export function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useDocumentTitle(profile ? profile.displayName : username ?? "Profile");

  useEffect(() => {
    if (!username) return;
    api
      .get<PublicProfile>(`/api/users/${username}/public`)
      .then(setProfile)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [username]);

  const totalWatched = profile ? profile.stats.moviesWatched + profile.stats.tvWatched : 0;

  return (
    <div>
      <NavBar />
      <main className="public-profile-page">
        {loading ? (
          <div className="public-profile-loading">
            <div className="skeleton" style={{ width: 80, height: 80, borderRadius: "50%" }} />
            <div className="skeleton" style={{ width: 160, height: 22, borderRadius: 6 }} />
            <div className="skeleton" style={{ width: 100, height: 14, borderRadius: 6 }} />
          </div>
        ) : notFound ? (
          <div className="public-profile-not-found">
            <p style={{ fontSize: 48, margin: "0 0 16px" }}>👤</p>
            <h2>User not found</h2>
            <p className="muted">No one goes by <strong>@{username}</strong> here.</p>
            <Link to="/" className="link-btn" style={{ marginTop: 20, display: "inline-block" }}>Go home</Link>
          </div>
        ) : profile ? (
          <>
            <div className="public-profile-header">
              <Avatar name={profile.displayName} avatarUrl={profile.avatarUrl} size={80} />
              <div className="public-profile-identity">
                <h1 className="public-profile-name">{profile.displayName}</h1>
                <p className="public-profile-username muted">@{profile.username}</p>
              </div>
            </div>

            <div className="public-profile-stats-grid">
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">{totalWatched}</span>
                <span className="public-profile-stat-label">
                  <Film size={12} /> Watched
                </span>
              </div>
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">{profile.stats.moviesWatched}</span>
                <span className="public-profile-stat-label">
                  <Film size={12} /> Movies
                </span>
              </div>
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">{profile.stats.tvWatched}</span>
                <span className="public-profile-stat-label">
                  <Tv size={12} /> Shows
                </span>
              </div>
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">{profile.stats.totalRatingsGiven}</span>
                <span className="public-profile-stat-label">
                  <BarChart2 size={12} /> Rated
                </span>
              </div>
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">
                  {profile.stats.averageRatingGiven != null
                    ? profile.stats.averageRatingGiven.toFixed(1)
                    : "—"}
                </span>
                <span className="public-profile-stat-label">
                  <Star size={12} fill="currentColor" strokeWidth={0} /> Avg. rating
                </span>
              </div>
              <div className="public-profile-stat">
                <span className="public-profile-stat-value">{profile.stats.totalGroups}</span>
                <span className="public-profile-stat-label">
                  <List size={12} /> Lists
                </span>
              </div>
            </div>

            {profile.stats.topRated && (
              <div className="public-profile-top-rated">
                <p className="public-profile-top-rated-label muted">Top rated</p>
                <div className="public-profile-top-rated-card">
                  {profile.stats.topRated.posterUrl && (
                    <img
                      src={profile.stats.topRated.posterUrl}
                      alt={profile.stats.topRated.title}
                      className="public-profile-top-rated-poster"
                    />
                  )}
                  <div className="public-profile-top-rated-info">
                    <p className="public-profile-top-rated-title">{profile.stats.topRated.title}</p>
                    <p className="public-profile-top-rated-rating">
                      <Star size={13} fill="currentColor" strokeWidth={0} style={{ color: "var(--accent)" }} />
                      {profile.stats.topRated.rating.toFixed(1)} / 10
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
