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
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Inbox
} from "lucide-react";

import {
  api
} from "../api.js";

import PageHeader
  from "../components/PageHeader.jsx";

export default function Notifications() {
  const [
    rows,
    setRows
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  async function load() {
    setLoading(true);

    try {
      const data =
        await api(
          "/notifications"
        );

      setRows(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to load notifications."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function read(id) {
    try {
      await api(
        `/notifications/${id}/read`,
        {
          method: "PATCH"
        }
      );

      setRows(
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

      toast.success(
        "Notification marked as read."
      );

    } catch (error) {
      toast.error(
        error.message ||
        "Unable to update notification."
      );
    }
  }

  async function readAll() {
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

      setRows(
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

  const unreadCount =
    rows.filter(
      item =>
        !item.read
    ).length;

  return (
    <div className="notifications-page">

      <PageHeader
        eyebrow="ACTIVITY CENTER"
        title="Notifications"
        description="Review important invoice, payment and business alerts."
        icon={Bell}
        action={
          unreadCount > 0 ? (
            <button
              type="button"
              className="notification-read-all-button"
              onClick={
                readAll
              }
            >
              <CheckCheck
                size={15}
              />

              Mark all read
            </button>
          ) : null
        }
      />

      <div className="notification-summary-grid">

        <motion.div
          className="notification-summary-card"
          whileHover={{
            y: -4
          }}
        >
          <div className="notification-summary-icon purple">
            <Bell size={18} />
          </div>

          <div>
            <span>
              Total
            </span>

            <strong>
              {rows.length}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="notification-summary-card"
          whileHover={{
            y: -4
          }}
        >
          <div className="notification-summary-icon amber">
            <Clock3 size={18} />
          </div>

          <div>
            <span>
              Unread
            </span>

            <strong>
              {unreadCount}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="notification-summary-card"
          whileHover={{
            y: -4
          }}
        >
          <div className="notification-summary-icon green">
            <CheckCircle2 size={18} />
          </div>

          <div>
            <span>
              Read
            </span>

            <strong>
              {
                rows.length -
                unreadCount
              }
            </strong>
          </div>
        </motion.div>

      </div>

      <motion.section
        className="dashboard-card notification-list-card"
        initial={{
          opacity: 0,
          y: 15
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
      >

        <div className="notification-list-header">

          <div>
            <span className="section-eyebrow">
              RECENT ACTIVITY
            </span>

            <h2>
              Notification Feed
            </h2>

            <p>
              Your latest system and financial alerts.
            </p>
          </div>

          <button
            type="button"
            className="secondary"
            onClick={load}
          >
            <RefreshCw
              size={14}
            />

            Refresh
          </button>

        </div>

        {loading ? (

          <div className="notification-empty">

            <RefreshCw
              size={27}
              className="spin-icon"
            />

            <h3>
              Loading notifications...
            </h3>

          </div>

        ) : rows.length === 0 ? (

          <div className="notification-empty">

            <div className="notification-empty-icon">
              <Inbox size={28} />
            </div>

            <h3>
              No notifications
            </h3>

            <p>
              You're all caught up.
            </p>

          </div>

        ) : (

          <div className="notification-list">

            <AnimatePresence>

              {rows.map(
                (
                  item,
                  index
                ) => (
                  <motion.div
                    className={
                      `notification-card ${
                        item.read
                          ? "notification-card-read"
                          : "notification-card-unread"
                      }`
                    }
                    key={
                      item._id
                    }
                    initial={{
                      opacity: 0,
                      x: -14
                    }}
                    animate={{
                      opacity: 1,
                      x: 0
                    }}
                    transition={{
                      delay:
                        index *
                        0.035
                    }}
                    whileHover={{
                      y: -2
                    }}
                  >

                    <div className="notification-card-indicator" />

                    <div className="notification-card-main">

                      <strong>
                        {item.title}
                      </strong>

                      <p>
                        {item.message}
                      </p>

                      {item.createdAt && (
                        <span>
                          <Clock3
                            size={11}
                          />

                          {new Date(
                            item.createdAt
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                      )}

                    </div>

                    {!item.read ? (
                      <motion.button
                        type="button"
                        className="notification-mark-button"
                        onClick={() =>
                          read(
                            item._id
                          )
                        }
                        whileHover={{
                          scale: 1.03
                        }}
                        whileTap={{
                          scale: 0.96
                        }}
                      >
                        <CheckCircle2
                          size={14}
                        />

                        Mark Read
                      </motion.button>
                    ) : (
                      <div className="notification-read-badge">
                        <CheckCircle2
                          size={13}
                        />

                        Read
                      </div>
                    )}

                  </motion.div>
                )
              )}

            </AnimatePresence>

          </div>
        )}

      </motion.section>

    </div>
  );
}