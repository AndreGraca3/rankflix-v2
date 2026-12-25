import { useState } from "react";
import { Link } from "react-router-dom";
import { X, Crown, Link2, Unlink2, ExternalLink } from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Avatar } from "./Avatar";
import { useScrollLock } from "../hooks/useScrollLock";
import { formatWatchTime } from "../utils/time";

interface MemberModalStats {
  moviesWatched: number;
  tvWatched: number;
  totalRatingsGiven: number;
  averageRatingGiven: number | null;
  watchTimeMinutes: number;
}

interface MemberDetailModalProps {
  kind: "real" | "pending";
  name: string;
  avatarUrl?: string | null;
  isOwner?: boolean;
  online?: boolean;
  discordId: string | null;
  canManage: boolean;
  userId?: number;
  username?: string;
  isSelf?: boolean;
  stats: MemberModalStats | undefined;
  onClose: () => void;
  onToggleOwnership?: (userId: number, makeOwner: boolean) => void;
}

export function MemberDetailModal({
  kind,
  name,
  avatarUrl,
  isOwner,
  online,
  discordId,
  canManage,
  userId,
  username,
  isSelf,
  stats,
  onClose,
  onToggleOwnership,
}: MemberDetailModalProps) {
  const [closing, setClosing] = useState(false);
  const [copied, setCopied] = useState(false);

  useScrollLock();

  const requestClose = () => {
    if (closing) return;
    setClosing(true);
  };

  const copyDiscordId = async () => {
    if (!discordId) return;
    try {
      await navigator.clipboard.writeText(discordId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable, ignore */
    }
  };

  return (
    <div className={`media-modal-overlay${closing ? " closing" : ""}`} onClick={requestClose}>
      <div
        className={`media-modal member-modal${closing ? " closing" : ""}`}
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={() => {
          if (closing) onClose();
        }}
      >
        <button className="media-modal-close" onClick={requestClose} title="Close" type="button">
          <X size={18} />
        </button>

        <div className="member-modal-header">
          {kind === "real" ? (
            <Avatar name={name} avatarUrl={avatarUrl ?? null} size={64} online={online} />
          ) : (
            <div className="avatar avatar-pending" style={{ width: 64, height: 64, fontSize: 24 }}>
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2>
              {name}
              {isOwner && <span className="member-owner-badge" title="Owner"><Crown size={13} /></span>}
              {kind === "pending" && <span className="member-pending-badge">Pending</span>}
            </h2>
            {username && (
              <Link to={`/u/${username}`} className="member-modal-profile-link muted" title="View public profile">
                <ExternalLink size={12} /> @{username}
              </Link>
            )}
            {canManage && (
              <p className="muted member-modal-discord">
                {discordId
                  ? <span className="discord-linked"><Link2 size={11} className="discord-linked-icon" />{discordId}</span>
                  : <span className="discord-unlinked"><Unlink2 size={11} className="discord-unlinked-icon" />Not linked</span>
                }
                {discordId && (
                  <button
                    type="button"
                    className="member-modal-copy-btn"
                    title="Copy Discord ID"
                    onClick={copyDiscordId}
                  >
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                )}
              </p>
            )}
          </div>
        </div>

        {kind === "pending" && (
          <p className="muted">No account has claimed this Discord ID yet.</p>
        )}

        {kind === "real" && canManage && !isSelf && userId != null && onToggleOwnership && (
          <button
            type="button"
            className="btn-secondary member-modal-ownership-btn"
            onClick={() => onToggleOwnership(userId, !isOwner)}
          >
            {isOwner ? "Remove ownership" : "Make owner"}
          </button>
        )}

        <p className="member-modal-stats-label muted">In this group</p>
        {!stats && kind === "real" ? (
          <SkeletonTheme baseColor="var(--surface)" highlightColor="var(--bg-elevated)">
            <div className="member-modal-stats">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="member-modal-stat" key={i}>
                  <Skeleton width={36} height={22} />
                  <Skeleton width="70%" height={10} style={{ marginTop: 4 }} />
                </div>
              ))}
            </div>
          </SkeletonTheme>
        ) : (
          <div className="member-modal-stats">
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">{stats ? stats.moviesWatched + stats.tvWatched : 0}</span>
              <span className="member-modal-stat-label">Watched</span>
            </div>
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">{stats?.moviesWatched ?? 0}</span>
              <span className="member-modal-stat-label">Movies</span>
            </div>
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">{stats?.tvWatched ?? 0}</span>
              <span className="member-modal-stat-label">Shows</span>
            </div>
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">{stats?.totalRatingsGiven ?? 0}</span>
              <span className="member-modal-stat-label">Rated</span>
            </div>
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">
                {stats?.averageRatingGiven != null ? stats.averageRatingGiven.toFixed(1) : "—"}
              </span>
              <span className="member-modal-stat-label">Avg. rating</span>
            </div>
            <div className="member-modal-stat">
              <span className="member-modal-stat-value">
                {stats && stats.watchTimeMinutes > 0 ? formatWatchTime(stats.watchTimeMinutes) : "—"}
              </span>
              <span className="member-modal-stat-label">Watch time</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
