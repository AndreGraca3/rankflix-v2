import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { X, Pencil, Trash2, Crown, Globe, Clapperboard, FileSpreadsheet, MoreHorizontal } from "lucide-react";
import { api } from "../api/client";
import type { Group } from "../api/types";
import { NavBar } from "../components/NavBar";
import { Toast } from "../components/Toast";
import { GroupPoster, GroupPosterEditor, GroupEditForm } from "../components/GroupEditor";
import { GroupCardSkeleton } from "../components/GroupCardSkeleton";
import { InfiniteScrollLoader } from "../components/InfiniteScrollLoader";
import { EmptyState } from "../components/EmptyState";
import { Modal } from "../components/Modal";
import { useAuth } from "../auth/AuthContext";
import { useServerEvent } from "../hooks/useServerEvent";
import { useInfiniteList } from "../hooks/useInfiniteList";

export function DashboardPage() {
  useDocumentTitle("My Groups");
  const { user, adminViewEnabled } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupImageUrl, setNewGroupImageUrl] = useState("");
  const [newGroupImportFile, setNewGroupImportFile] = useState<File | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [cardMenu, setCardMenu] = useState<number | null>(null);
  const [viewFilter, setViewFilter] = useState<"all" | "owner" | "system">("all");

  const load = (filter: "all" | "owner" | "system") => {
    setLoading(true);
    const url = filter === "system" ? "/api/groups/all" : "/api/groups";
    api
      .get<Group[]>(url)
      .then(setGroups)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load groups"))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(viewFilter), [viewFilter]);

  // If the admin switches to "User view" mid-session while on the admin-only "system" tab,
  // fall back to "all" so the (now hidden) tab's data isn't left showing.
  useEffect(() => {
    if (viewFilter === "system" && !(user?.role === "admin" && adminViewEnabled)) setViewFilter("all");
  }, [adminViewEnabled, user?.role, viewFilter]);

  // A group was created/renamed for us, or our discord id got attached to new group
  // history - refetch the list so it shows up without a manual page reload.
  useServerEvent("groups-changed", () => load(viewFilter));
  useServerEvent("group-updated", () => load(viewFilter));

  // Pick up a toast handed to us from another page (e.g. GroupPage navigating here after an
  // optimistic group deletion), then clear it from history state so it doesn't reappear on
  // back/forward navigation or a refresh.
  useEffect(() => {
    const toast = (location.state as { toast?: { variant: "success" | "error"; title: string } } | null)?.toast;
    if (!toast) return;
    if (toast.variant === "error") setError(toast.title);
    else setSuccessToast(toast.title);
    navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || !user) return;
    setError(null);

    const trimmedName = newGroupName.trim();
    const trimmedImageUrl = newGroupImageUrl.trim() || null;
    const importFile = newGroupImportFile;
    const tempId = -Date.now();
    const optimisticGroup: Group = {
      id: tempId,
      name: trimmedName,
      ownerId: user.id,
      imageUrl: trimmedImageUrl,
      spinsDisabledForMembers: false,
      members: [{ userId: user.id, displayName: user.displayName, avatarUrl: user.avatarUrl, discordId: user.discordId, isOwner: true }],
      pendingMembers: [],
    };

    // Optimistic: show the new group card right away instead of waiting for the round-trip
    // (plus, when importing, the follow-up import call too).
    setGroups((cur) => [optimisticGroup, ...cur]);
    setNewGroupName("");
    setNewGroupImageUrl("");
    setNewGroupImportFile(null);
    setShowCreateForm(false);

    (async () => {
      try {
        const created = await api.post<Group>("/api/groups", { name: trimmedName, imageUrl: trimmedImageUrl });
        if (importFile) {
          const form = new FormData();
          form.append("file", importFile);
          await api.postForm(`/api/groups/${created.id}/excel/import`, form);
        }
        setGroups((cur) => cur.map((g) => (g.id === tempId ? created : g)));
        if (importFile) load(viewFilter); // pick up members/pending members the import added
      } catch (err) {
        setGroups((cur) => cur.filter((g) => g.id !== tempId));
        setError(err instanceof Error ? err.message : "Failed to create group");
      }
    })();
  };

  const isAdmin = user?.role === "admin" && adminViewEnabled;
  const isGroupOwner = (g: Group) => isAdmin || g.members.some((m) => m.userId === user?.id && m.isOwner);
  const displayedGroups = viewFilter === "owner" ? groups.filter(isGroupOwner) : groups;
  const editingGroup = editingId != null ? groups.find((g) => g.id === editingId) ?? null : null;
  const deletingGroup = deletingId != null ? groups.find((g) => g.id === deletingId) ?? null : null;

  const deleteGroup = () => {
    if (deletingId == null) return;
    const prevGroups = groups;
    const id = deletingId;
    const name = deletingGroup?.name;

    // Optimistic: remove the card immediately; restore it (and show an error) if the delete
    // turns out to have failed.
    setGroups((cur) => cur.filter((g) => g.id !== id));
    setDeletingId(null);

    api
      .delete(`/api/groups/${id}`)
      .then(() => setSuccessToast(name ? `"${name}" deleted` : "Group deleted"))
      .catch((err) => {
        setGroups(prevGroups);
        setError(err instanceof Error ? err.message : "Failed to delete group");
      });
  };

  const {
    visibleItems: visibleGroups,
    sentinelRef: groupsSentinelRef,
    hasMore: hasMoreGroups,
  } = useInfiniteList(displayedGroups, viewFilter);

  return (
    <div>
      <NavBar />
      <main className="page groups-page">
        <div className="page-header-row">
          <h1>Groups</h1>
          {!showCreateForm && (
            <button type="button" onClick={() => setShowCreateForm(true)}>
              + New group
            </button>
          )}
        </div>
        <div className="voting-filter-toggle" role="tablist" aria-label="Filter groups">
          <button type="button" className={viewFilter === "all" ? "active" : ""} onClick={() => setViewFilter("all")} title="All groups you belong to">
            All
          </button>
          <button type="button" className={viewFilter === "owner" ? "active" : ""} onClick={() => setViewFilter("owner")} title="Groups you own">
            <Crown size={13} fill="currentColor" strokeWidth={0} /> Owner
          </button>
          {isAdmin && (
            <button type="button" className={viewFilter === "system" ? "active" : ""} onClick={() => setViewFilter("system")} title="Every group in the system, including ones you don't belong to">
              <Globe size={13} /> All groups (system)
            </button>
          )}
        </div>
        {showCreateForm && (
          <Modal
            modalClassName="media-modal group-edit-modal"
            onClose={() => {
              setShowCreateForm(false);
              setNewGroupName("");
              setNewGroupImageUrl("");
              setNewGroupImportFile(null);
            }}
          >
            {(requestClose) => (
              <>
                <button className="media-modal-close" title="Close" type="button" onClick={requestClose}>
                  <X size={18} />
                </button>
                <form className="new-group-card" onSubmit={createGroup}>
                  <h2>New group</h2>
                  <div className="group-edit-poster-row">
                    <GroupPosterEditor imageUrl={newGroupImageUrl} name={newGroupName || "New group"} onChange={setNewGroupImageUrl} />
                  </div>
                  <div className="row">
                    <input
                      placeholder="New group name"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      autoFocus
                    />
                    <button type="submit">Create group</button>
                  </div>
                  <label className="file-input-label excel-btn new-group-import-label">
                    {newGroupImportFile
                      ? <><FileSpreadsheet size={14} /> {newGroupImportFile.name} (import on create)</>
                      : "Or import from legacy .xlsx"}
                    <input
                      type="file"
                      accept=".xlsx"
                      onChange={(e) => setNewGroupImportFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </form>
              </>
            )}
          </Modal>
        )}
        {!loading && (
          <p className="muted list-count-text">
            {displayedGroups.length} group{displayedGroups.length === 1 ? "" : "s"}
          </p>
        )}
        {loading && (
          <div className="group-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <GroupCardSkeleton key={i} />
            ))}
          </div>
        )}
        {!loading && displayedGroups.length === 0 && (
          <EmptyState
            icon={<Clapperboard size={48} strokeWidth={1.5} />}
            title={viewFilter === "owner" ? "No groups owned" : "No groups yet"}
            subtitle={
              viewFilter === "owner"
                ? "You don't own any groups yet."
                : "You're not part of any group yet. Create one, or ask a friend to add you."
            }
          />
        )}
        <div className="group-grid">
          {!loading && visibleGroups.map((g) => (
            <div className="group-card" key={g.id} style={{ position: "relative" }}>
              <Link to={`/groups/${g.id}`} className="group-card-link">
                <div className="group-poster-wrap">
                  <GroupPoster imageUrl={g.imageUrl} name={g.name} />
                  {isGroupOwner(g) && (
                    <>
                      <button
                        type="button"
                        className="group-edit-btn"
                        title="Edit group"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setEditingId(g.id);
                        }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="group-delete-overlay-btn"
                        title="Delete group"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDeletingId(g.id);
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>
                <div className="group-card-info">
                  <span className="group-card-name">{g.name}</span>
                  <span className="muted">{g.members.length + g.pendingMembers.length} members</span>
                </div>
              </Link>

              {/* Mobile-only 3-dots trigger (opens bottom action sheet) */}
              {isGroupOwner(g) && (
                <div className="group-card-menu-wrap" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="group-card-menu-trigger"
                    aria-label="Group actions"
                    onClick={(e) => { e.preventDefault(); setCardMenu(g.id); }}
                  >
                    <MoreHorizontal size={15} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        {hasMoreGroups && <InfiniteScrollLoader sentinelRef={groupsSentinelRef} />}
        {editingGroup && (
          <Modal modalClassName="media-modal group-edit-modal" onClose={() => setEditingId(null)}>
            {(requestClose) => (
              <>
                <button className="media-modal-close" title="Close" type="button" onClick={requestClose}>
                  <X size={18} />
                </button>
                <GroupEditForm
                  group={editingGroup}
                  onSaved={(patch) => {
                    setGroups((cur) => cur.map((g) => (g.id === editingGroup.id ? { ...g, ...patch } : g)));
                    setEditingId(null);
                  }}
                  onError={(message) => {
                    setError(message);
                    load(viewFilter);
                  }}
                  onCancel={requestClose}
                  onDeleteRequested={() => { setEditingId(null); setDeletingId(editingGroup.id); }}
                />
              </>
            )}
          </Modal>
        )}
        {deletingGroup && (
          <Modal
            overlayClassName="comment-modal-overlay"
            modalClassName="comment-modal confirm-modal"
            onClose={() => setDeletingId(null)}
          >
            {(requestClose) => (
              <>
                <button className="media-modal-close" onClick={requestClose} title="Close" type="button">
                  <X size={18} />
                </button>
                <p className="confirm-modal-message">
                  Delete <strong>{deletingGroup.name}</strong>? This can't be undone.
                </p>
                <div className="media-modal-confirm-delete confirm-modal-actions">
                  <button className="danger" onClick={deleteGroup}>
                    Yes, delete
                  </button>
                  <button className="secondary" onClick={requestClose}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </Modal>
        )}
      </main>

      {/* Mobile bottom action sheet for group card 3-dots menu */}
      {cardMenu !== null && (() => {
        const menuGroup = groups.find((g) => g.id === cardMenu);
        if (!menuGroup) return null;
        return (
          <>
            <div className="action-sheet-backdrop" onClick={() => setCardMenu(null)} />
            <div className="action-sheet">
              <div className="action-sheet-handle" />
              <p className="action-sheet-title">{menuGroup.name}</p>
              <button type="button" className="action-sheet-item" onClick={() => { setEditingId(cardMenu); setCardMenu(null); }}>
                <Pencil size={16} /> Edit
              </button>
              <button type="button" className="action-sheet-item action-sheet-item-danger" onClick={() => { setDeletingId(cardMenu); setCardMenu(null); }}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </>
        );
      })()}

      {error && <Toast variant="error" title={error} duration={7000} onClose={() => setError(null)} />}
      {successToast && (
        <Toast variant="success" title={successToast} duration={4000} onClose={() => setSuccessToast(null)} style={{ top: 24 + (error ? 86 : 0) }} />
      )}
    </div>
  );
}
