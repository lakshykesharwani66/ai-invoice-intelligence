import React, {
  useEffect,
  useState
} from "react";

import {
  motion,
  AnimatePresence
} from "motion/react";

import toast from "react-hot-toast";

import {
  UserPlus,
  Mail,
  User,
  LockKeyhole,
  ShieldCheck,
  UsersRound,
  RefreshCw,
  KeyRound,
  X,
  Eye,
  EyeOff,
  Trash2,
  UserCheck,
  UserX
} from "lucide-react";

import {
  api
} from "../api.js";

import ConfirmModal
  from "../components/ConfirmModal.jsx";

import PageHeader
  from "../components/PageHeader.jsx";

const ROLE_OPTIONS = [
  {
    value: "admin",
    label: "Administrator"
  },
  {
    value: "accountant",
    label: "Accountant"
  },
  {
    value: "staff",
    label: "Staff"
  },
  {
    value: "viewer",
    label: "Viewer"
  }
];

export default function Team() {
  const [
    rows,
    setRows
  ] = useState([]);

  const [
    form,
    setForm
  ] = useState({
    name: "",
    email: "",
    password: "",
    role: "staff"
  });

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    adding,
    setAdding
  ] = useState(false);

  const [
    updatingMemberId,
    setUpdatingMemberId
  ] = useState(null);

  /* RESET PASSWORD */

  const [
    resetMember,
    setResetMember
  ] = useState(null);

  const [
    newPassword,
    setNewPassword
  ] = useState("");

  const [
    resetting,
    setResetting
  ] = useState(false);

  const [
    showResetPassword,
    setShowResetPassword
  ] = useState(false);

  /* DELETE MEMBER */

  const [
    deleteMemberData,
    setDeleteMemberData
  ] = useState(null);

  const [
    deleting,
    setDeleting
  ] = useState(false);

  /* =========================================
     LOAD TEAM
  ========================================= */

  async function load() {
    setLoading(true);

    try {
      const data =
        await api(
          "/team"
        );

      setRows(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {
      console.error(
        "Team load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load team members."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* =========================================
     FORM HELPER
  ========================================= */

  function updateField(
    field,
    value
  ) {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  }

  /* =========================================
     ADD MEMBER
  ========================================= */

  async function add(e) {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password.trim()
    ) {
      toast.error(
        "Name, email and password are required."
      );

      return;
    }

    if (
      form.password.length < 6
    ) {
      toast.error(
        "Password must be at least 6 characters."
      );

      return;
    }

    setAdding(true);

    const toastId =
      toast.loading(
        "Adding team member..."
      );

    try {
      const created =
        await api(
          "/team",
          {
            method: "POST",

            body:
              JSON.stringify({
                name:
                  form.name.trim(),

                email:
                  form.email.trim(),

                password:
                  form.password,

                role:
                  form.role
              })
          }
        );

      toast.success(
        `${created.name || form.name} added successfully.`,
        {
          id: toastId
        }
      );

      setForm({
        name: "",
        email: "",
        password: "",
        role: "staff"
      });

      await load();

    } catch (error) {
      console.error(
        "Add team member error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to add team member.",
        {
          id: toastId
        }
      );

    } finally {
      setAdding(false);
    }
  }

  /* =========================================
     UPDATE MEMBER ROLE
  ========================================= */

  async function updateRole(
    member,
    nextRole
  ) {
    const memberId =
      member._id ||
      member.id;

    if (
      !memberId ||
      nextRole ===
        member.role
    ) {
      return;
    }

    setUpdatingMemberId(
      memberId
    );

    const toastId =
      toast.loading(
        `Updating ${member.name}'s role...`
      );

    try {
      const updated =
        await api(
          `/team/${memberId}`,
          {
            method: "PATCH",

            body:
              JSON.stringify({
                role:
                  nextRole
              })
          }
        );

      setRows(prev =>
        prev.map(
          current => {
            const currentId =
              current._id ||
              current.id;

            return currentId ===
              memberId
              ? {
                  ...current,
                  ...updated
                }
              : current;
          }
        )
      );

      toast.success(
        `${member.name}'s role updated.`,
        {
          id: toastId
        }
      );

    } catch (error) {
      console.error(
        "Update role error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to update member role.",
        {
          id: toastId
        }
      );

    } finally {
      setUpdatingMemberId(
        null
      );
    }
  }

  /* =========================================
     ACTIVATE / DEACTIVATE MEMBER
  ========================================= */

  async function toggleActive(
    member
  ) {
    const memberId =
      member._id ||
      member.id;

    if (!memberId) {
      return;
    }

    const nextActive =
      member.active === false;

    setUpdatingMemberId(
      memberId
    );

    const toastId =
      toast.loading(
        nextActive
          ? `Activating ${member.name}...`
          : `Deactivating ${member.name}...`
      );

    try {
      const updated =
        await api(
          `/team/${memberId}`,
          {
            method: "PATCH",

            body:
              JSON.stringify({
                active:
                  nextActive
              })
          }
        );

      setRows(prev =>
        prev.map(
          current => {
            const currentId =
              current._id ||
              current.id;

            return currentId ===
              memberId
              ? {
                  ...current,
                  ...updated
                }
              : current;
          }
        )
      );

      toast.success(
        nextActive
          ? `${member.name} activated successfully.`
          : `${member.name} deactivated successfully.`,
        {
          id: toastId
        }
      );

    } catch (error) {
      console.error(
        "Update status error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to update member status.",
        {
          id: toastId
        }
      );

    } finally {
      setUpdatingMemberId(
        null
      );
    }
  }

  /* =========================================
     RESET PASSWORD
  ========================================= */

  function openReset(
    member
  ) {
    setResetMember(
      member
    );

    setNewPassword("");

    setShowResetPassword(
      false
    );
  }

  function closeReset() {
    if (resetting) {
      return;
    }

    setResetMember(null);

    setNewPassword("");

    setShowResetPassword(
      false
    );
  }

  async function resetPassword(
    e
  ) {
    e.preventDefault();

    if (!resetMember) {
      return;
    }

    if (!newPassword) {
      toast.error(
        "Please enter a new password."
      );

      return;
    }

    if (
      newPassword.length < 6
    ) {
      toast.error(
        "Password must be at least 6 characters."
      );

      return;
    }

    setResetting(true);

    const toastId =
      toast.loading(
        "Updating password..."
      );

    try {
      await api(
        `/team/${
          resetMember._id ||
          resetMember.id
        }/reset-password`,
        {
          method: "PATCH",

          body:
            JSON.stringify({
              password:
                newPassword
            })
        }
      );

      toast.success(
        `Password for ${resetMember.name} updated successfully.`,
        {
          id: toastId
        }
      );

      setResetMember(null);

      setNewPassword("");

      setShowResetPassword(
        false
      );

    } catch (error) {
      console.error(
        "Reset password error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to reset password.",
        {
          id: toastId
        }
      );

    } finally {
      setResetting(false);
    }
  }

  /* =========================================
     DELETE MEMBER
  ========================================= */

  function openDelete(
    member
  ) {
    setDeleteMemberData(
      member
    );
  }

  function closeDelete() {
    if (deleting) {
      return;
    }

    setDeleteMemberData(
      null
    );
  }

  async function confirmDelete() {
    if (!deleteMemberData) {
      return;
    }

    const memberId =
      deleteMemberData._id ||
      deleteMemberData.id;

    setDeleting(true);

    const toastId =
      toast.loading(
        "Deleting team member..."
      );

    try {
      await api(
        `/team/${memberId}`,
        {
          method: "DELETE"
        }
      );

      setRows(prev =>
        prev.filter(
          member => {
            const id =
              member._id ||
              member.id;

            return id !==
              memberId;
          }
        )
      );

      toast.success(
        `${deleteMemberData.name} removed successfully.`,
        {
          id: toastId
        }
      );

      setDeleteMemberData(
        null
      );

    } catch (error) {
      console.error(
        "Delete member error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to delete team member.",
        {
          id: toastId
        }
      );

    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="team-page">

      {/* HEADER */}

      <PageHeader
        eyebrow="COMPANY ACCESS"
        title="Team & Roles"
        description="Add company members, change roles and control workspace access."
        icon={UsersRound}
        action={
          <div className="team-member-count">

            <UsersRound
              size={16}
            />

            <span>
              {rows.length} member
              {rows.length === 1
                ? ""
                : "s"}
            </span>

          </div>
        }
      />

      {/* ADD MEMBER */}

      <motion.form
        className="dashboard-card team-form-card"
        onSubmit={add}
        initial={{
          opacity: 0,
          y: 15
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.08
        }}
      >

        <div className="card-header">

          <div>

            <span className="section-eyebrow">
              ADD TEAM MEMBER
            </span>

            <h2>
              Create staff access
            </h2>

            <p>
              Each member gets their own
              email, password and role while
              remaining inside the same company.
            </p>

          </div>

          <div className="team-form-icon">
            <UserPlus size={20} />
          </div>

        </div>

        <div className="team-form-grid">

          <div className="team-field">

            <label>
              Name
            </label>

            <div className="team-input-wrap">

              <User size={16} />

              <input
                type="text"
                placeholder="Member name"
                value={form.name}
                onChange={e =>
                  updateField(
                    "name",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="team-field">

            <label>
              Email
            </label>

            <div className="team-input-wrap">

              <Mail size={16} />

              <input
                type="email"
                placeholder="member@company.com"
                value={form.email}
                onChange={e =>
                  updateField(
                    "email",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="team-field">

            <label>
              Temporary Password
            </label>

            <div className="team-input-wrap">

              <LockKeyhole
                size={16}
              />

              <input
                type="password"
                placeholder="Temporary password"
                value={form.password}
                onChange={e =>
                  updateField(
                    "password",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="team-field">

            <label>
              Role
            </label>

            <div className="team-input-wrap">

              <ShieldCheck
                size={16}
              />

              <select
                value={form.role}
                onChange={e =>
                  updateField(
                    "role",
                    e.target.value
                  )
                }
              >

                {ROLE_OPTIONS.map(
                  option => (
                    <option
                      key={
                        option.value
                      }
                      value={
                        option.value
                      }
                    >
                      {option.label}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

        </div>

        <div className="team-form-actions">

          <motion.button
            type="submit"
            className="primary-button"
            disabled={adding}
            whileHover={{
              y: -2,
              scale: 1.02
            }}
            whileTap={{
              scale: 0.98
            }}
          >

            {adding ? (
              <>
                <RefreshCw
                  size={16}
                  className="spin-icon"
                />

                Adding member...
              </>
            ) : (
              <>
                <UserPlus
                  size={16}
                />

                Add Member
              </>
            )}

          </motion.button>

        </div>

      </motion.form>

      {/* TEAM LIST */}

      <motion.section
        className="dashboard-card"
        initial={{
          opacity: 0,
          y: 15
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.14
        }}
      >

        <div className="card-header">

          <div>

            <span className="section-eyebrow">
              TEAM MEMBERS
            </span>

            <h2>
              Company members
            </h2>

            <p>
              Change roles, activate or deactivate
              accounts, reset passwords or remove members.
            </p>

          </div>

          <motion.button
            type="button"
            onClick={load}
            className="secondary"
            whileHover={{
              y: -2
            }}
            whileTap={{
              scale: 0.96
            }}
          >

            <RefreshCw
              size={15}
            />

            Refresh

          </motion.button>

        </div>

        {loading ? (

          <div className="empty-state">

            <RefreshCw
              size={24}
              className="spin-icon"
            />

            <h3>
              Loading team members
            </h3>

          </div>

        ) : rows.length === 0 ? (

          <div className="empty-state">

            <UsersRound
              size={30}
            />

            <h3>
              No team members yet
            </h3>

            <p>
              Add your first staff member above.
            </p>

          </div>

        ) : (

          <div className="team-list">

            <AnimatePresence>

              {rows.map(
                (
                  member,
                  index
                ) => {
                  const memberId =
                    member._id ||
                    member.id;

                  const updating =
                    updatingMemberId ===
                    memberId;

                  return (
                    <motion.div
                      className="team-member-card team-member-card-editable"
                      key={
                        memberId ||
                        member.email
                      }
                      initial={{
                        opacity: 0,
                        x: -15
                      }}
                      animate={{
                        opacity: 1,
                        x: 0
                      }}
                      exit={{
                        opacity: 0,
                        x: 18
                      }}
                      transition={{
                        delay:
                          index *
                          0.04
                      }}
                      whileHover={{
                        y: -3,
                        scale: 1.004
                      }}
                    >

                      <div className="team-avatar">

                        {member.name
                          ?.charAt(0)
                          ?.toUpperCase() ||
                          "U"}

                      </div>

                      <div className="team-member-main">

                        <strong>
                          {member.name}
                        </strong>

                        <span>
                          {member.email}
                        </span>

                      </div>

                      {/* EDIT ROLE */}

                      <div className="team-member-control">

                        <label>
                          Role
                        </label>

                        <div className="team-member-role-select">

                          <ShieldCheck
                            size={13}
                          />

                          <select
                            value={
                              member.role
                            }
                            disabled={
                              updating
                            }
                            onChange={e =>
                              updateRole(
                                member,
                                e.target.value
                              )
                            }
                          >

                            {ROLE_OPTIONS.map(
                              option => (
                                <option
                                  key={
                                    option.value
                                  }
                                  value={
                                    option.value
                                  }
                                >
                                  {option.label}
                                </option>
                              )
                            )}

                          </select>

                        </div>

                      </div>

                      {/* STATUS */}

                      <div className="team-member-control">

                        <label>
                          Status
                        </label>

                        <button
                          type="button"
                          disabled={
                            updating
                          }
                          className={
                            member.active ===
                            false
                              ? "team-status-toggle inactive"
                              : "team-status-toggle active"
                          }
                          onClick={() =>
                            toggleActive(
                              member
                            )
                          }
                        >

                          {updating ? (
                            <RefreshCw
                              size={13}
                              className="spin-icon"
                            />
                          ) : member.active ===
                            false ? (
                            <UserX
                              size={13}
                            />
                          ) : (
                            <UserCheck
                              size={13}
                            />
                          )}

                          {member.active ===
                          false
                            ? "Inactive"
                            : "Active"}

                        </button>

                      </div>

                      {/* ACTIONS */}

                      <div className="team-member-actions">

                        <motion.button
                          type="button"
                          className="team-reset-button"
                          onClick={() =>
                            openReset(
                              member
                            )
                          }
                          disabled={
                            updating
                          }
                          whileHover={{
                            y: -2
                          }}
                          whileTap={{
                            scale: 0.96
                          }}
                        >
                          <KeyRound
                            size={14}
                          />

                          Reset Password
                        </motion.button>

                        <motion.button
                          type="button"
                          className="team-delete-button"
                          onClick={() =>
                            openDelete(
                              member
                            )
                          }
                          disabled={
                            updating
                          }
                          whileHover={{
                            y: -2,
                            scale: 1.02
                          }}
                          whileTap={{
                            scale: 0.96
                          }}
                        >
                          <Trash2
                            size={14}
                          />

                          Delete
                        </motion.button>

                      </div>

                    </motion.div>
                  );
                }
              )}

            </AnimatePresence>

          </div>
        )}

      </motion.section>

      {/* RESET PASSWORD MODAL */}

      <AnimatePresence>

        {resetMember && (

          <motion.div
            className="team-modal-backdrop"
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            exit={{
              opacity: 0
            }}
            onMouseDown={
              closeReset
            }
          >

            <motion.div
              className="team-modal"
              initial={{
                opacity: 0,
                y: 20,
                scale: 0.96
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1
              }}
              exit={{
                opacity: 0,
                y: 15,
                scale: 0.96
              }}
              onMouseDown={e =>
                e.stopPropagation()
              }
            >

              <div className="team-modal-header">

                <div>

                  <span className="section-eyebrow">
                    SECURITY
                  </span>

                  <h2>
                    Reset Password
                  </h2>

                  <p>
                    Set a new temporary
                    password for{" "}

                    <strong>
                      {
                        resetMember.name
                      }
                    </strong>.
                  </p>

                </div>

                <button
                  type="button"
                  className="team-modal-close"
                  onClick={
                    closeReset
                  }
                >
                  <X size={17} />
                </button>

              </div>

              <form
                onSubmit={
                  resetPassword
                }
              >

                <div className="team-field">

                  <label>
                    New Temporary Password
                  </label>

                  <div className="team-input-wrap team-password-wrap">

                    <LockKeyhole
                      size={16}
                    />

                    <input
                      type={
                        showResetPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        newPassword
                      }
                      placeholder="At least 6 characters"
                      onChange={e =>
                        setNewPassword(
                          e.target.value
                        )
                      }
                      autoFocus
                    />

                    <button
                      type="button"
                      className="team-password-eye"
                      onClick={() =>
                        setShowResetPassword(
                          prev =>
                            !prev
                        )
                      }
                    >
                      {showResetPassword
                        ? (
                          <EyeOff
                            size={15}
                          />
                        )
                        : (
                          <Eye
                            size={15}
                          />
                        )
                      }
                    </button>

                  </div>

                </div>

                <div className="team-modal-actions">

                  <button
                    type="button"
                    className="secondary"
                    onClick={
                      closeReset
                    }
                    disabled={
                      resetting
                    }
                  >
                    Cancel
                  </button>

                  <motion.button
                    type="submit"
                    className="primary-button"
                    disabled={
                      resetting
                    }
                    whileTap={{
                      scale: 0.97
                    }}
                  >

                    {resetting ? (
                      <>
                        <RefreshCw
                          size={15}
                          className="spin-icon"
                        />

                        Updating...
                      </>
                    ) : (
                      <>
                        <KeyRound
                          size={15}
                        />

                        Update Password
                      </>
                    )}

                  </motion.button>

                </div>

              </form>

            </motion.div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* DELETE CONFIRMATION */}

      <ConfirmModal
        open={
          !!deleteMemberData
        }
        title="Delete team member?"
        description={
          deleteMemberData
            ? `You are about to permanently remove ${deleteMemberData.name} from this company. Their login access will be removed immediately.`
            : ""
        }
        confirmText="Delete Member"
        danger
        loading={deleting}
        icon={Trash2}
        onCancel={
          closeDelete
        }
        onConfirm={
          confirmDelete
        }
      >

        {deleteMemberData && (

          <div className="team-delete-member-preview">

            <div className="team-avatar">

              {deleteMemberData.name
                ?.charAt(0)
                ?.toUpperCase() ||
                "U"}

            </div>

            <div>

              <strong>
                {
                  deleteMemberData.name
                }
              </strong>

              <span>
                {
                  deleteMemberData.email
                }
              </span>

            </div>

          </div>

        )}

      </ConfirmModal>

    </div>
  );
}