import React from "react";

import {
  NavLink,
  useNavigate
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  ReceiptText,
  WalletCards,
  Repeat2,
  BarChart3,
  Bot,
  Sparkles,
  Bell,
  UsersRound,
  LogOut,
  ShieldCheck,
  ScanLine
} from "lucide-react";

export default function Sidebar() {
  const navigate =
    useNavigate();

  /* =========================================
     READ LOGGED-IN USER
  ========================================= */

  const storedUser =
    localStorage.getItem(
      "user"
    );

  let user = {};

  try {
    user =
      storedUser
        ? JSON.parse(
            storedUser
          )
        : {};
  } catch {
    user = {};
  }

  /*
    Owner login should normally
    already store role: "owner".

    Viewer is only the safe fallback
    if user information is missing.
  */

  const role =
    user?.role ||
    localStorage.getItem(
      "role"
    ) ||
    "viewer";

  /* =========================================
     ROLE LABELS
  ========================================= */

  const roleLabels = {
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

  /* =========================================
     SIDEBAR PERMISSIONS

     IMPORTANT:
     This only controls what is visible.

     Backend allowRoles() is still
     responsible for actual security.
  ========================================= */

  const rolePermissions = {
    /* OWNER = EVERYTHING */

    owner: [
      "dashboard",
      "customers",
      "invoices",
      "bill-scanner",
      "expenses",
      "recurring",
      "reports",
      "ai",
      "ai-intelligence",
      "notifications",
      "team"
    ],

    /* ADMIN = ALMOST EVERYTHING */

    admin: [
      "dashboard",
      "customers",
      "invoices",
      "bill-scanner",
      "expenses",
      "recurring",
      "reports",
      "ai",
      "ai-intelligence",
      "notifications",
      "team"
    ],

    /* ACCOUNTANT */

    accountant: [
      "dashboard",
      "customers",
      "invoices",
      "bill-scanner",
      "expenses",
      "recurring",
      "reports",
      "ai",
      "ai-intelligence",
      "notifications"
    ],

    /* STAFF */

    staff: [
      "dashboard",
      "customers",
      "invoices",
      "bill-scanner",
      "notifications"
    ],

    /* VIEWER */

    viewer: [
      "dashboard",
      "reports",
      "notifications"
    ]
  };

  /* =========================================
     NAVIGATION ITEMS
  ========================================= */

  const items = [
    {
      name:
        "Dashboard",

      path:
        "/",

      icon:
        LayoutDashboard,

      permission:
        "dashboard"
    },

    {
      name:
        "Customers",

      path:
        "/customers",

      icon:
        Users,

      permission:
        "customers"
    },

    {
      name:
        "Invoices",

      path:
        "/invoices",

      icon:
        ReceiptText,

      permission:
        "invoices"
    },

    {
      name:
        "Bill Scanner",

      path:
        "/bill-scanner",

      icon:
        ScanLine,

      permission:
        "bill-scanner"
    },

    {
      name:
        "Expenses",

      path:
        "/expenses",

      icon:
        WalletCards,

      permission:
        "expenses"
    },

    {
      name:
        "Recurring",

      path:
        "/recurring",

      icon:
        Repeat2,

      permission:
        "recurring"
    },

    {
      name:
        "Reports",

      path:
        "/reports",

      icon:
        BarChart3,

      permission:
        "reports"
    },

    {
      name:
        "AI Copilot",

      path:
        "/ai",

      icon:
        Bot,

      permission:
        "ai"
    },

    {
      name:
        "AI Intelligence",

      path:
        "/ai-intelligence",

      icon:
        Sparkles,

      permission:
        "ai-intelligence"
    },

    {
      name:
        "Notifications",

      path:
        "/notifications",

      icon:
        Bell,

      permission:
        "notifications"
    },

    {
      name:
        "Team",

      path:
        "/team",

      icon:
        UsersRound,

      permission:
        "team"
    }
  ];

  const allowedPermissions =
    rolePermissions[role] ||
    rolePermissions.viewer;

  const visibleItems =
    items.filter(
      item =>
        allowedPermissions.includes(
          item.permission
        )
    );

  /* =========================================
     LOGOUT
  ========================================= */

  function logout() {
    localStorage.clear();

    navigate(
      "/login"
    );
  }

  return (
    <aside className="sidebar">

      {/* =====================================
          BRAND
      ===================================== */}

      <div className="brand">

        <div className="brand-icon">

          <Sparkles
            size={20}
          />

        </div>

        <div>

          <h2>
            Invoice AI
          </h2>

          <span>
            Financial Intelligence
          </span>

        </div>

      </div>

      {/* =====================================
          NAVIGATION
      ===================================== */}

      <nav className="sidebar-nav">

        {visibleItems.map(
          item => {
            const Icon =
              item.icon;

            return (
              <NavLink
                key={
                  item.path
                }
                to={
                  item.path
                }
                end={
                  item.path === "/"
                }
                className={({
                  isActive
                }) =>
                  `nav-item ${
                    isActive
                      ? "nav-item-active"
                      : ""
                  }`
                }
              >

                <Icon
                  size={18}
                />

                <span>
                  {item.name}
                </span>

              </NavLink>
            );
          }
        )}

      </nav>

      {/* =====================================
          BOTTOM AREA
      ===================================== */}

      <div className="sidebar-bottom">

        {/* ROLE */}

        <div className="sidebar-role-card">

          <div className="sidebar-role-icon">

            <ShieldCheck
              size={17}
            />

          </div>

          <div className="sidebar-role-info">

            <span>
              Signed in as
            </span>

            <strong>
              {roleLabels[role] ||
                role}
            </strong>

            {user?.email && (
              <small>
                {user.email}
              </small>
            )}

          </div>

        </div>

        {/* AI QUICK CARD */}

        {(
          role === "owner" ||
          role === "admin" ||
          role === "accountant"
        ) && (
          <button
            type="button"
            className="ai-mini-card sidebar-ai-button"
            onClick={() =>
              navigate(
                "/ai"
              )
            }
          >

            <div className="ai-mini-icon">

              <Bot
                size={18}
              />

            </div>

            <div>

              <strong>
                AI Assistant
              </strong>

              <p>
                Ask about your business
              </p>

            </div>

          </button>
        )}

        {/* LOGOUT */}

        <button
          type="button"
          className="logout-button"
          onClick={
            logout
          }
        >

          <LogOut
            size={18}
          />

          Logout

        </button>

      </div>

    </aside>
  );
}