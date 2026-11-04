"use client";

import { useActionState, useRef, useState, useTransition, useEffect } from "react";
import {
  addOrgMemberAction,
  updateOrgMemberAction,
  removeOrgMemberAction,
  type OrgActionResult,
} from "@/app/actions/organisation";
import {
  UserPlus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Users,
  Save,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";

export interface OrgMemberItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAtLabel: string;
}

interface Props {
  members: OrgMemberItem[];
  currentUserId: string;
  isOrgAdmin: boolean;
}

const initialState: OrgActionResult = { success: false, error: "" };

export function OrgMembersManager({ members, currentUserId, isOrgAdmin }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isAdding] = useActionState(addOrgMemberAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [editingMember, setEditingMember] = useState<OrgMemberItem | null>(null);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState<OrgMemberItem | null>(null);
  const [isRemoving, startTransition] = useTransition();
  const [removeError, setRemoveError] = useState<string | null>(null);

  const [editState, editFormAction, isEditing] = useActionState(
    async (prev: OrgActionResult | null, formData: FormData) => {
      const res = await updateOrgMemberAction(prev, formData);
      if (res.success) {
        setEditingMember(null);
        setShowEditPassword(false);
        router.refresh();
      }
      return res;
    },
    initialState
  );

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  const handleRemove = (memberId: string) => {
    setRemoveError(null);
    startTransition(async () => {
      const res = await removeOrgMemberAction(memberId);
      if (!res.success) {
        setRemoveError(res.error || "Failed to remove member.");
      } else {
        setConfirmRemoveMember(null);
        router.refresh();
      }
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Current Members List */}
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "0.5rem",
          padding: "1.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Users size={20} color="var(--color-primary)" />
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Organisation Members ({members.length})</h2>
          </div>
        </div>

        {!isOrgAdmin && (
          <p
            style={{
              fontSize: "0.8125rem",
              color: "var(--color-text-muted)",
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border)",
              borderRadius: "4px",
              padding: "0.75rem 1rem",
              marginBottom: "1rem",
            }}
          >
            Only the admin who registered this organisation can add, edit, or remove members.
          </p>
        )}

        {removeError && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.75rem 1rem",
              backgroundColor: "var(--color-danger-bg)",
              color: "var(--color-danger)",
              fontSize: "0.875rem",
              borderRadius: "4px",
              marginBottom: "1rem",
            }}
          >
            <AlertCircle size={16} /> {removeError}
          </div>
        )}

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Login ID (Email)</th>
                <th>Role</th>
                <th>Added</th>
                {isOrgAdmin && <th style={{ textAlign: "right" }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isCreator = m.role === "ORG_ADMIN";
                const isSelf = m.id === currentUserId;
                return (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {m.name} {isSelf && <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>(You)</span>}
                      </div>
                      {m.phone && (
                        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{m.phone}</div>
                      )}
                    </td>
                    <td style={{ fontFamily: "monospace", fontSize: "0.875rem" }}>{m.email}</td>
                    <td>
                      {isCreator ? (
                        <span className="badge badge-org-user" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                          <ShieldCheck size={12} /> Admin
                        </span>
                      ) : (
                        <span className="badge badge-active">Member</span>
                      )}
                    </td>
                    <td style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>{m.createdAtLabel}</td>
                    {isOrgAdmin && (
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            id={`edit-member-${m.id}`}
                            onClick={() => {
                              setEditingMember(m);
                              setShowEditPassword(false);
                            }}
                            className="btn btn-secondary btn-sm"
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          {!isCreator && !isSelf && (
                            <button
                              type="button"
                              id={`remove-member-${m.id}`}
                              onClick={() => setConfirmRemoveMember(m)}
                              disabled={isRemoving}
                              className="btn btn-danger btn-sm"
                            >
                              <Trash2 size={14} /> Remove
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Form — visible only to ORG_ADMIN */}
      {isOrgAdmin && (
        <div
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.5rem",
            padding: "1.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
            <UserPlus size={20} color="var(--color-primary)" />
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Add Organisation Member</h2>
          </div>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>
            Create login credentials for a new team member. They can sign in immediately using the login email and password you set below.
          </p>

          {state?.success && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.875rem 1rem",
                backgroundColor: "var(--color-success-bg)",
                color: "var(--color-success)",
                border: "1px solid #bbf7d0",
                borderRadius: "4px",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginBottom: "1.25rem",
              }}
            >
              <CheckCircle2 size={16} /> Member added successfully!
            </div>
          )}

          {state?.error && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.875rem 1rem",
                backgroundColor: "var(--color-danger-bg)",
                color: "var(--color-danger)",
                border: "1px solid #fecaca",
                borderRadius: "4px",
                fontSize: "0.875rem",
                fontWeight: 500,
                marginBottom: "1.25rem",
              }}
            >
              <AlertCircle size={16} /> {state.error}
            </div>
          )}

          <form ref={formRef} action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div className="form-group">
                <label htmlFor="member-name" className="form-label">Member Name *</label>
                <input
                  id="member-name"
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Rahul Verma"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-phone" className="form-label">Phone (Optional)</label>
                <input
                  id="member-phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div className="form-group">
                <label htmlFor="member-email" className="form-label">Login ID (Email) *</label>
                <input
                  id="member-email"
                  name="email"
                  type="email"
                  required
                  placeholder="member@ngo.org"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="member-password" className="form-label">Password *</label>
                <div style={{ position: "relative" }}>
                  <input
                    id="member-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    placeholder="Min. 8 characters"
                    className="form-input"
                    style={{ paddingRight: "2.75rem" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    style={{
                      position: "absolute",
                      right: "0.75rem",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--color-text-muted)",
                      padding: 0,
                      display: "flex",
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.25rem" }}>
              <button type="submit" id="add-org-member-submit" className="btn btn-primary" disabled={isAdding}>
                <UserPlus size={16} />
                {isAdding ? "Adding Member…" : "Add Member"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-member-title">
          <div className="modal">
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Pencil size={18} color="var(--color-primary)" />
                <h2 id="edit-member-title" style={{ fontSize: "1.125rem", fontWeight: 700 }}>
                  Edit Member: {editingMember.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="btn btn-ghost btn-icon btn-sm"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form action={editFormAction}>
              <input type="hidden" name="memberId" value={editingMember.id} />
              <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {editState?.error && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.75rem",
                      backgroundColor: "var(--color-danger-bg)",
                      color: "var(--color-danger)",
                      borderRadius: "4px",
                      fontSize: "0.875rem",
                    }}
                  >
                    <AlertCircle size={16} /> {editState.error}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="edit-member-name" className="form-label">Member Name *</label>
                  <input
                    id="edit-member-name"
                    name="name"
                    type="text"
                    required
                    defaultValue={editingMember.name}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-member-email" className="form-label">Login ID (Email) *</label>
                  <input
                    id="edit-member-email"
                    name="email"
                    type="email"
                    required
                    defaultValue={editingMember.email}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-member-phone" className="form-label">Phone (Optional)</label>
                  <input
                    id="edit-member-phone"
                    name="phone"
                    type="tel"
                    defaultValue={editingMember.phone || ""}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-member-password" className="form-label">
                    New Password <span style={{ color: "var(--color-text-muted)", fontWeight: 400 }}>(leave blank to keep current)</span>
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      id="edit-member-password"
                      name="password"
                      type={showEditPassword ? "text" : "password"}
                      minLength={8}
                      placeholder="Min. 8 characters"
                      className="form-input"
                      style={{ paddingRight: "2.75rem" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      aria-label={showEditPassword ? "Hide password" : "Show password"}
                      style={{
                        position: "absolute",
                        right: "0.75rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--color-text-muted)",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      {showEditPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="edit-org-member-submit"
                  disabled={isEditing}
                  className="btn btn-primary btn-sm"
                >
                  <Save size={14} /> {isEditing ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Member Confirmation Modal */}
      {confirmRemoveMember && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="remove-member-title">
          <div className="modal">
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: "var(--color-danger-bg)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--color-danger)",
                    borderRadius: "4px",
                  }}
                >
                  <Trash2 size={20} />
                </div>
                <h2 id="remove-member-title" style={{ fontSize: "1.125rem", fontWeight: 700 }}>
                  Remove &ldquo;{confirmRemoveMember.name}&rdquo;?
                </h2>
              </div>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                Are you sure you want to remove <strong>{confirmRemoveMember.name}</strong> ({confirmRemoveMember.email}) from your organisation? Their login account will be permanently deleted.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setConfirmRemoveMember(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-remove-member-btn"
                onClick={() => handleRemove(confirmRemoveMember.id)}
                disabled={isRemoving}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={14} /> {isRemoving ? "Removing…" : "Yes, Remove Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
