import React from "react";

import {
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  ShieldX,
  ArrowLeft,
  Home
} from "lucide-react";

import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Customers from "./pages/Customers.jsx";
import Invoices from "./pages/Invoices.jsx";
import InvoiceDetails from "./pages/InvoiceDetails.jsx";
import BillScanner from "./pages/BillScanner.jsx";
import Expenses from "./pages/Expenses.jsx";
import Recurring from "./pages/Recurring.jsx";
import Reports from "./pages/Reports.jsx";
import AiCopilot from "./pages/AiCopilot.jsx";
import AiIntelligence from "./pages/AiIntelligence.jsx";
import Notifications from "./pages/Notifications.jsx";
import Team from "./pages/Team.jsx";
import PublicInvoice from "./pages/PublicInvoice.jsx";

import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";
import CosmicBackground from "./components/CosmicBackground.jsx";

/* =========================================
   ROLE PERMISSIONS
========================================= */

const rolePermissions = {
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

  staff: [
    "dashboard",
    "customers",
    "invoices",
    "bill-scanner",
    "notifications"
  ],

  viewer: [
    "dashboard",
    "reports",
    "notifications"
  ]
};

/* =========================================
   GET STORED USER
========================================= */

function getStoredUser() {
  const storedUser =
    localStorage.getItem(
      "user"
    );

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(
      storedUser
    );
  } catch {
    return null;
  }
}

/* =========================================
   GET ROLE
========================================= */

function getStoredRole() {
  const user =
    getStoredUser();

  return (
    user?.role ||
    localStorage.getItem(
      "role"
    ) ||
    "viewer"
  );
}

/* =========================================
   TOKEN PROTECTION
========================================= */

function Protected({
  children
}) {
  const token =
    localStorage.getItem(
      "token"
    );

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return children;
}

/* =========================================
   ACCESS DENIED PAGE
========================================= */

function AccessDenied({
  permission
}) {
  const navigate =
    useNavigate();

  const role =
    getStoredRole();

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

  return (
    <div className="access-denied-page">

      <div className="access-denied-card">

        <div className="access-denied-icon">

          <ShieldX
            size={30}
          />

        </div>

        <span className="section-eyebrow">
          ACCESS RESTRICTED
        </span>

        <h1>
          You don't have access to this page
        </h1>

        <p>
          Your current role is{" "}

          <strong>
            {roleLabels[role] ||
              role}
          </strong>.

          {" "}This section requires additional
          permissions.
        </p>

        <div className="access-denied-actions">

          <button
            type="button"
            className="secondary"
            onClick={() =>
              navigate(
                -1
              )
            }
          >

            <ArrowLeft
              size={15}
            />

            Go Back

          </button>

          <button
            type="button"
            className="primary-button"
            onClick={() =>
              navigate(
                "/"
              )
            }
          >

            <Home
              size={15}
            />

            Dashboard

          </button>

        </div>

      </div>

    </div>
  );
}

/* =========================================
   ROLE PROTECTION
========================================= */

function RoleProtected({
  permission,
  children
}) {
  const token =
    localStorage.getItem(
      "token"
    );

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  const role =
    getStoredRole();

  const allowed =
    rolePermissions[role] ||
    rolePermissions.viewer;

  if (
    !allowed.includes(
      permission
    )
  ) {
    return (
      <Layout>

        <AccessDenied
          permission={
            permission
          }
        />

      </Layout>
    );
  }

  return children;
}

/* =========================================
   MAIN LAYOUT
========================================= */

function Layout({
  children
}) {
  return (
    <div className="dashboard-layout">

      <CosmicBackground />

      <Sidebar />

      <div className="main-area">

        <Header />

        <main className="page-content">

          {children}

        </main>

      </div>

    </div>
  );
}

/* =========================================
   PROTECTED PAGE
========================================= */

function ProtectedPage({
  children
}) {
  return (
    <Protected>

      <Layout>

        {children}

      </Layout>

    </Protected>
  );
}

/* =========================================
   ROLE-PROTECTED PAGE
========================================= */

function RoleProtectedPage({
  permission,
  children
}) {
  return (
    <RoleProtected
      permission={
        permission
      }
    >

      <Layout>

        {children}

      </Layout>

    </RoleProtected>
  );
}

/* =========================================
   APP
========================================= */

export default function App() {
  return (
    <Routes>

      {/* =====================================
          LOGIN
      ===================================== */}

      <Route
        path="/login"
        element={
          <Login />
        }
      />

      {/* =====================================
          PUBLIC INVOICE
      ===================================== */}

      <Route
        path="/public/invoice/:token"
        element={
          <PublicInvoice />
        }
      />

      {/* =====================================
          DASHBOARD
      ===================================== */}

      <Route
        path="/"
        element={
          <RoleProtectedPage
            permission="dashboard"
          >
            <Dashboard />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          CUSTOMERS
      ===================================== */}

      <Route
        path="/customers"
        element={
          <RoleProtectedPage
            permission="customers"
          >
            <Customers />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          INVOICES
      ===================================== */}

      <Route
        path="/invoices"
        element={
          <RoleProtectedPage
            permission="invoices"
          >
            <Invoices />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          SINGLE INVOICE DETAILS
      ===================================== */}

      <Route
        path="/invoices/:id"
        element={
          <RoleProtectedPage
            permission="invoices"
          >
            <InvoiceDetails />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          BILL SCANNER
      ===================================== */}

      <Route
        path="/bill-scanner"
        element={
          <RoleProtectedPage
            permission="bill-scanner"
          >
            <BillScanner />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          EXPENSES
      ===================================== */}

      <Route
        path="/expenses"
        element={
          <RoleProtectedPage
            permission="expenses"
          >
            <Expenses />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          RECURRING
      ===================================== */}

      <Route
        path="/recurring"
        element={
          <RoleProtectedPage
            permission="recurring"
          >
            <Recurring />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          REPORTS
      ===================================== */}

      <Route
        path="/reports"
        element={
          <RoleProtectedPage
            permission="reports"
          >
            <Reports />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          AI COPILOT
      ===================================== */}

      <Route
        path="/ai"
        element={
          <RoleProtectedPage
            permission="ai"
          >
            <AiCopilot />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          AI INTELLIGENCE
      ===================================== */}

      <Route
        path="/ai-intelligence"
        element={
          <RoleProtectedPage
            permission="ai-intelligence"
          >
            <AiIntelligence />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          NOTIFICATIONS
      ===================================== */}

      <Route
        path="/notifications"
        element={
          <RoleProtectedPage
            permission="notifications"
          >
            <Notifications />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          TEAM
      ===================================== */}

      <Route
        path="/team"
        element={
          <RoleProtectedPage
            permission="team"
          >
            <Team />
          </RoleProtectedPage>
        }
      />

      {/* =====================================
          FALLBACK
      ===================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}