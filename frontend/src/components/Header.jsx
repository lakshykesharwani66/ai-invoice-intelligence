import React, {
  useEffect,
  useRef,
  useState
} from "react";

import {
  motion,
  AnimatePresence
} from "motion/react";

import {
  Bell,
  Search,
  ChevronDown,
  Building2,
  UsersRound,
  LogOut,
  ShieldCheck,
  Settings,
  CheckCheck,
  ArrowRight,
  RefreshCw
} from "lucide-react";

import {
  useNavigate
} from "react-router-dom";

import toast from "react-hot-toast";

import {
  api
} from "../api.js";

export default function Header() {
  const navigate =
    useNavigate();

  const profileRef =
    useRef(null);

  const notificationRef =
    useRef(null);

  const [
    profileOpen,
    setProfileOpen
  ] = useState(false);

  const [
    notificationOpen,
    setNotificationOpen
  ] = useState(false);

  const [
    search,
    setSearch
  ] = useState("");

  const [
    notifications,
    setNotifications
  ] = useState([]);

  const [
    notificationLoading,
    setNotificationLoading
  ] = useState(false);

  const storedUser =
    localStorage.getItem(
      "user"
    );

  let user = null;

  try {
    user =
      storedUser
        ? JSON.parse(
            storedUser
          )
        : null;
  } catch {
    user = null;
  }

  const companyName =
    user?.companyName ||
    user?.company?.name ||
    "My Company";

  const displayName =
    user?.name ||
    user?.email ||
    companyName;

  const role =
    user?.role ||
    localStorage.getItem(
      "role"
    ) ||
    "owner";

  const unreadCount =
    notifications.filter(
      item =>
        !item.read
    ).length;

  function formatRole(value) {
    const roles = {
      owner:
        "Owner / Administrator",

      admin:
        "Administrator",

      accountant:
        "Accountant",

      staff:
        "Staff",

      viewer:
        "Viewer"
    };

    return (
      roles[value] ||
      value ||
      "User"
    );
  }

  function initials() {
    const source =
      displayName ||
      companyName ||
      "AI";

    const parts =
      source
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (
      parts.length >= 2
    ) {
      return (
        parts[0][0] +
        parts[1][0]
      ).toUpperCase();
    }

    return source
      .slice(0, 2)
      .toUpperCase();
  }

  async function loadNotifications() {
    setNotificationLoading(
      true
    );

    try {
      const data =
        await api(
          "/notifications"
        );

      setNotifications(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {
      console.error(
        "Header notification error:",
        error
      );

    } finally {
      setNotificationLoading(
        false
      );
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markRead(
    id
  ) {
    try {
      await api(
        `/notifications/${id}/read`,
        {
          method: "PATCH"
        }
      );

      setNotifications(
        prev =>
          prev.map(
            item =>
              item._id === id
                ? {
                    ...item,
                    read: true
                  }
                : item
          )
      );

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to mark notification as read."
      );
    }
  }

  async function markAllRead() {
    const toastId =
      toast.loading(
        "Updating notifications..."
      );

    try {
      await api(
        "/notifications/read-all",
        {
          method: "POST"
        }
      );

      setNotifications(
        prev =>
          prev.map(
            item => ({
              ...item,
              read: true
            })
          )
      );

      toast.success(
        "All notifications marked as read.",
        {
          id: toastId
        }
      );

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to update notifications.",
        {
          id: toastId
        }
      );
    }
  }

  function logout() {
    localStorage.clear();

    navigate(
      "/login"
    );
  }

  function handleSearchSubmit(
    e
  ) {
    e.preventDefault();

    const query =
      search.trim();

    if (!query) {
      return;
    }

    console.log(
      "Global search:",
      query
    );
  }

  useEffect(() => {
    function handleClickOutside(
      event
    ) {
      if (
        profileRef.current &&
        !profileRef.current.contains(
          event.target
        )
      ) {
        setProfileOpen(
          false
        );
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(
          event.target
        )
      ) {
        setNotificationOpen(
          false
        );
      }
    }

    function handleEscape(
      event
    ) {
      if (
        event.key === "Escape"
      ) {
        setProfileOpen(
          false
        );

        setNotificationOpen(
          false
        );
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <header className="top-header">

      {/* SEARCH */}

      <form
        className="search-box"
        onSubmit={
          handleSearchSubmit
        }
      >
        <Search size={18} />

        <input
          placeholder="Search anything..."
          value={search}
          onChange={e =>
            setSearch(
              e.target.value
            )
          }
        />
      </form>

      <div className="header-actions">

        {/* NOTIFICATIONS */}

        <div
          className="header-notification-wrapper"
          ref={notificationRef}
        >

          <motion.button
            type="button"
            className="icon-button header-notification-button"
            whileHover={{
              y: -2,
              scale: 1.04
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={() => {
              setNotificationOpen(
                prev => !prev
              );

              setProfileOpen(
                false
              );

              if (
                !notificationOpen
              ) {
                loadNotifications();
              }
            }}
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="header-notification-count">
                {unreadCount > 9
                  ? "9+"
                  : unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>

            {notificationOpen && (
              <motion.div
                className="header-notification-menu"
                initial={{
                  opacity: 0,
                  y: -8,
                  scale: 0.97
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                  scale: 0.97
                }}
                transition={{
                  duration: 0.18
                }}
              >

                <div className="header-notification-menu-header">

                  <div>
                    <span>
                      NOTIFICATIONS
                    </span>

                    <h3>
                      Recent activity
                    </h3>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={
                        markAllRead
                      }
                    >
                      <CheckCheck
                        size={14}
                      />

                      Mark all
                    </button>
                  )}

                </div>

                <div className="header-notification-list">

                  {notificationLoading ? (

                    <div className="header-notification-loading">
                      <RefreshCw
                        size={20}
                        className="spin-icon"
                      />

                      <span>
                        Loading...
                      </span>
                    </div>

                  ) : notifications.length === 0 ? (

                    <div className="header-notification-empty">

                      <Bell size={24} />

                      <strong>
                        No notifications
                      </strong>

                      <span>
                        You're all caught up.
                      </span>

                    </div>

                  ) : (

                    notifications
                      .slice(
                        0,
                        5
                      )
                      .map(
                        item => (
                          <button
                            type="button"
                            key={
                              item._id
                            }
                            className={
                              `header-notification-item ${
                                item.read
                                  ? "read"
                                  : "unread"
                              }`
                            }
                            onClick={() =>
                              markRead(
                                item._id
                              )
                            }
                          >

                            <div className="header-notification-item-dot" />

                            <div>
                              <strong>
                                {item.title}
                              </strong>

                              <p>
                                {item.message}
                              </p>

                              {item.createdAt && (
                                <span>
                                  {new Date(
                                    item.createdAt
                                  ).toLocaleString(
                                    "en-IN"
                                  )}
                                </span>
                              )}
                            </div>

                          </button>
                        )
                      )
                  )}

                </div>

                <button
                  type="button"
                  className="header-view-all-notifications"
                  onClick={() => {
                    setNotificationOpen(
                      false
                    );

                    navigate(
                      "/notifications"
                    );
                  }}
                >
                  View all notifications

                  <ArrowRight
                    size={14}
                  />
                </button>

              </motion.div>
            )}

          </AnimatePresence>

        </div>

        {/* PROFILE */}

        <div
          className="header-profile-wrapper"
          ref={profileRef}
        >

          <motion.button
            type="button"
            className={
              `profile-box ${
                profileOpen
                  ? "profile-box-open"
                  : ""
              }`
            }
            onClick={() => {
              setProfileOpen(
                prev => !prev
              );

              setNotificationOpen(
                false
              );
            }}
            whileTap={{
              scale: 0.98
            }}
          >

            <div className="profile-avatar">
              {initials()}
            </div>

            <div className="profile-text">

              <strong>
                {displayName}
              </strong>

              <span>
                {formatRole(
                  role
                )}
              </span>

            </div>

            <motion.div
              animate={{
                rotate:
                  profileOpen
                    ? 180
                    : 0
              }}
            >
              <ChevronDown
                size={16}
              />
            </motion.div>

          </motion.button>

          <AnimatePresence>

            {profileOpen && (
              <motion.div
                className="header-profile-menu"
                initial={{
                  opacity: 0,
                  y: -8,
                  scale: 0.97
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                  scale: 0.97
                }}
              >

                <div className="header-profile-menu-top">

                  <div className="header-profile-big-avatar">
                    {initials()}
                  </div>

                  <div>
                    <strong>
                      {displayName}
                    </strong>

                    <span>
                      {user?.email ||
                        "Signed in"}
                    </span>
                  </div>

                </div>

                <div className="header-role-card">

                  <ShieldCheck
                    size={16}
                  />

                  <div>
                    <span>
                      Current Role
                    </span>

                    <strong>
                      {formatRole(
                        role
                      )}
                    </strong>
                  </div>

                </div>

                <div className="header-profile-divider" />

                <button
                  type="button"
                  className="header-profile-menu-item"
                  onClick={() => {
                    setProfileOpen(
                      false
                    );

                    navigate(
                      "/team"
                    );
                  }}
                >
                  <UsersRound
                    size={16}
                  />

                  <div>
                    <strong>
                      Team & Roles
                    </strong>

                    <span>
                      Manage company access
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className="header-profile-menu-item"
                  onClick={() => {
                    setProfileOpen(
                      false
                    );

                    navigate(
                      "/"
                    );
                  }}
                >
                  <Building2
                    size={16}
                  />

                  <div>
                    <strong>
                      Company Workspace
                    </strong>

                    <span>
                      {companyName}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  className="header-profile-menu-item"
                >
                  <Settings
                    size={16}
                  />

                  <div>
                    <strong>
                      Settings
                    </strong>

                    <span>
                      Preferences & account
                    </span>
                  </div>
                </button>

                <div className="header-profile-divider" />

                <button
                  type="button"
                  className="header-profile-menu-item header-logout-item"
                  onClick={
                    logout
                  }
                >
                  <LogOut
                    size={16}
                  />

                  <div>
                    <strong>
                      Logout
                    </strong>

                    <span>
                      Sign out of this workspace
                    </span>
                  </div>
                </button>

              </motion.div>
            )}

          </AnimatePresence>

        </div>

      </div>

    </header>
  );
}