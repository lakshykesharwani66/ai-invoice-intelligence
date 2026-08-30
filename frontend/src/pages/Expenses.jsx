import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  motion,
  AnimatePresence
} from "motion/react";

import toast from "react-hot-toast";

import {
  WalletCards,
  Plus,
  ReceiptText,
  IndianRupee,
  CalendarDays,
  Tag,
  Building2,
  FileText,
  Trash2,
  RefreshCw,
  Search,
  Layers3,
  CircleDollarSign
} from "lucide-react";

import {
  api
} from "../api.js";

import PageHeader
  from "../components/PageHeader.jsx";

import SkeletonCard
  from "../components/SkeletonCard.jsx";

import ConfirmModal
  from "../components/ConfirmModal.jsx";

const categories = [
  "rent",
  "salary",
  "cloud",
  "software",
  "travel",
  "utilities",
  "hardware",
  "marketing",
  "office",
  "tax",
  "other"
];

function getTodayLocal() {
  const now =
    new Date();

  const year =
    now.getFullYear();

  const month =
    String(
      now.getMonth() + 1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      now.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${year}-${month}-${day}`;
}

function formatMoney(value) {
  return `₹${Number(
    value || 0
  ).toLocaleString(
    "en-IN",
    {
      maximumFractionDigits: 2
    }
  )}`;
}

export default function Expenses() {
  const today =
    getTodayLocal();

  const [
    expenses,
    setExpenses
  ] = useState([]);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    adding,
    setAdding
  ] = useState(false);

  const [
    deleting,
    setDeleting
  ] = useState(false);

  const [
    deleteExpense,
    setDeleteExpense
  ] = useState(null);

  const [
    search,
    setSearch
  ] = useState("");

  const [
    categoryFilter,
    setCategoryFilter
  ] = useState("");

  const [
    form,
    setForm
  ] = useState({
    title: "",
    vendor: "",
    category: "other",
    amount: "",
    expenseDate: today,
    notes: ""
  });

  /* =========================================
     LOAD EXPENSES
  ========================================= */

  async function load() {
    setLoading(true);

    try {
      const data =
        await api(
          "/expenses"
        );

      setExpenses(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {
      console.error(
        "Expense load error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to load expenses."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* =========================================
     FORM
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
     ADD EXPENSE
  ========================================= */

  async function add(e) {
    e.preventDefault();

    if (
      !form.title.trim()
    ) {
      toast.error(
        "Expense title is required."
      );

      return;
    }

    if (
      !form.amount ||
      Number(form.amount) <= 0
    ) {
      toast.error(
        "Please enter a valid expense amount."
      );

      return;
    }

    if (
      !form.expenseDate
    ) {
      toast.error(
        "Please choose an expense date."
      );

      return;
    }

    setAdding(true);

    const toastId =
      toast.loading(
        "Adding expense..."
      );

    try {
      const created =
        await api(
          "/expenses",
          {
            method: "POST",

            body:
              JSON.stringify({
                ...form,

                title:
                  form.title.trim(),

                vendor:
                  form.vendor.trim(),

                notes:
                  form.notes.trim(),

                amount:
                  Number(
                    form.amount
                  )
              })
          }
        );

      toast.success(
        `${created.title || form.title} added successfully.`,
        {
          id: toastId
        }
      );

      setForm({
        title: "",
        vendor: "",
        category: "other",
        amount: "",
        expenseDate: today,
        notes: ""
      });

      await load();

    } catch (error) {
      console.error(
        "Add expense error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to add expense.",
        {
          id: toastId
        }
      );

    } finally {
      setAdding(false);
    }
  }

  /* =========================================
     DELETE EXPENSE
  ========================================= */

  function openDelete(
    expense
  ) {
    setDeleteExpense(
      expense
    );
  }

  function closeDelete() {
    if (deleting) {
      return;
    }

    setDeleteExpense(
      null
    );
  }

  async function confirmDelete() {
    if (!deleteExpense) {
      return;
    }

    setDeleting(true);

    const toastId =
      toast.loading(
        "Deleting expense..."
      );

    try {
      await api(
        `/expenses/${deleteExpense._id}`,
        {
          method: "DELETE"
        }
      );

      setExpenses(prev =>
        prev.filter(
          item =>
            item._id !==
            deleteExpense._id
        )
      );

      toast.success(
        `${deleteExpense.title} deleted successfully.`,
        {
          id: toastId
        }
      );

      setDeleteExpense(
        null
      );

    } catch (error) {
      console.error(
        "Delete expense error:",
        error
      );

      toast.error(
        error.message ||
        "Unable to delete expense.",
        {
          id: toastId
        }
      );

    } finally {
      setDeleting(false);
    }
  }

  /* =========================================
     SUMMARY
  ========================================= */

  const totalExpenses =
    useMemo(() => {
      return expenses.reduce(
        (sum, expense) =>
          sum +
          Number(
            expense.amount || 0
          ),
        0
      );
    }, [expenses]);

  const categoryTotals =
    useMemo(() => {
      return expenses.reduce(
        (
          result,
          expense
        ) => {
          const category =
            expense.category ||
            "other";

          result[category] =
            (
              result[category] ||
              0
            ) +
            Number(
              expense.amount ||
              0
            );

          return result;
        },
        {}
      );
    }, [expenses]);

  const topCategory =
    useMemo(() => {
      const entries =
        Object.entries(
          categoryTotals
        );

      if (
        entries.length === 0
      ) {
        return null;
      }

      return entries.sort(
        (
          a,
          b
        ) =>
          Number(b[1]) -
          Number(a[1])
      )[0];
    }, [categoryTotals]);

  const filteredExpenses =
    expenses.filter(
      expense => {
        const query =
          search
            .trim()
            .toLowerCase();

        const matchesSearch =
          !query ||
          expense.title
            ?.toLowerCase()
            .includes(query) ||
          expense.vendor
            ?.toLowerCase()
            .includes(query) ||
          expense.notes
            ?.toLowerCase()
            .includes(query);

        const matchesCategory =
          !categoryFilter ||
          expense.category ===
            categoryFilter;

        return (
          matchesSearch &&
          matchesCategory
        );
      }
    );

  return (
    <div className="expenses-page">

      {/* HEADER */}

      <PageHeader
        eyebrow="BUSINESS SPENDING"
        title="Expense Management"
        description="Record, review and organize business expenses from one workspace."
        icon={WalletCards}
        action={
          <div className="expense-count-badge">
            <ReceiptText size={15} />

            {expenses.length} expense
            {expenses.length === 1
              ? ""
              : "s"}
          </div>
        }
      />

      {/* SUMMARY */}

      <div className="expense-summary-grid">

        <motion.div
          className="expense-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.05
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="expense-summary-icon purple">
            <IndianRupee size={19} />
          </div>

          <div>
            <span>
              Total Expenses
            </span>

            <strong>
              {formatMoney(
                totalExpenses
              )}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="expense-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.1
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="expense-summary-icon green">
            <ReceiptText size={19} />
          </div>

          <div>
            <span>
              Recorded Expenses
            </span>

            <strong>
              {expenses.length}
            </strong>
          </div>
        </motion.div>

        <motion.div
          className="expense-summary-card"
          initial={{
            opacity: 0,
            y: 14
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          transition={{
            delay: 0.15
          }}
          whileHover={{
            y: -4,
            scale: 1.01
          }}
        >
          <div className="expense-summary-icon amber">
            <Layers3 size={19} />
          </div>

          <div>
            <span>
              Top Category
            </span>

            <strong className="expense-category-name">
              {topCategory
                ? topCategory[0]
                : "N/A"}
            </strong>
          </div>
        </motion.div>

      </div>

      {/* CREATE EXPENSE */}

      <motion.form
        className="dashboard-card expense-form-card"
        onSubmit={add}
        initial={{
          opacity: 0,
          y: 16
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.1
        }}
      >

        <div className="expense-section-header">

          <div>
            <span className="section-eyebrow">
              NEW EXPENSE
            </span>

            <h2>
              Record Business Expense
            </h2>

            <p>
              Enter the amount, category,
              vendor and date of the expense.
            </p>
          </div>

          <div className="expense-form-icon">
            <Plus size={20} />
          </div>

        </div>

        <div className="expense-form-grid">

          <div className="expense-field">

            <label>
              Expense Title
            </label>

            <div className="expense-input-wrap">

              <FileText size={16} />

              <input
                type="text"
                placeholder="Office supplies"
                value={
                  form.title
                }
                onChange={e =>
                  updateField(
                    "title",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="expense-field">

            <label>
              Vendor
            </label>

            <div className="expense-input-wrap">

              <Building2 size={16} />

              <input
                type="text"
                placeholder="Vendor name"
                value={
                  form.vendor
                }
                onChange={e =>
                  updateField(
                    "vendor",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="expense-field">

            <label>
              Category
            </label>

            <div className="expense-input-wrap">

              <Tag size={16} />

              <select
                value={
                  form.category
                }
                onChange={e =>
                  updateField(
                    "category",
                    e.target.value
                  )
                }
              >

                {categories.map(
                  category => (
                    <option
                      key={
                        category
                      }
                      value={
                        category
                      }
                    >
                      {category}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

          <div className="expense-field">

            <label>
              Amount
            </label>

            <div className="expense-input-wrap">

              <IndianRupee size={16} />

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={
                  form.amount
                }
                onChange={e =>
                  updateField(
                    "amount",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="expense-field">

            <label>
              Expense Date
            </label>

            <div className="expense-input-wrap">

              <CalendarDays size={16} />

              <input
                type="date"
                max={today}
                value={
                  form.expenseDate
                }
                onChange={e =>
                  updateField(
                    "expenseDate",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

          <div className="expense-field expense-notes-field">

            <label>
              Notes
            </label>

            <div className="expense-input-wrap">

              <FileText size={16} />

              <input
                type="text"
                placeholder="Optional notes"
                value={
                  form.notes
                }
                onChange={e =>
                  updateField(
                    "notes",
                    e.target.value
                  )
                }
              />

            </div>

          </div>

        </div>

        <div className="expense-form-actions">

          <motion.button
            type="submit"
            className="primary-button expense-add-button"
            disabled={adding}
            whileHover={{
              y: -2,
              scale: 1.02
            }}
            whileTap={{
              scale: 0.97
            }}
          >
            {adding ? (
              <>
                <RefreshCw
                  size={16}
                  className="spin-icon"
                />

                Adding Expense...
              </>
            ) : (
              <>
                <Plus size={16} />

                Add Expense
              </>
            )}
          </motion.button>

        </div>

      </motion.form>

      {/* EXPENSE HISTORY */}

      <motion.section
        className="dashboard-card expense-list-card"
        initial={{
          opacity: 0,
          y: 16
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          delay: 0.16
        }}
      >

        <div className="expense-section-header">

          <div>
            <span className="section-eyebrow">
              EXPENSE HISTORY
            </span>

            <h2>
              Recorded Expenses
            </h2>

            <p>
              Search and review your business
              spending records.
            </p>
          </div>

          <motion.button
            type="button"
            className="secondary"
            onClick={load}
            whileHover={{
              y: -2
            }}
            whileTap={{
              scale: 0.96
            }}
          >
            <RefreshCw size={14} />

            Refresh
          </motion.button>

        </div>

        <div className="expense-toolbar">

          <div className="expense-search">

            <Search size={16} />

            <input
              type="text"
              placeholder="Search title, vendor or notes..."
              value={search}
              onChange={e =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

          <div className="expense-category-filter">

            <Tag size={15} />

            <select
              value={
                categoryFilter
              }
              onChange={e =>
                setCategoryFilter(
                  e.target.value
                )
              }
            >

              <option value="">
                All categories
              </option>

              {categories.map(
                category => (
                  <option
                    key={
                      category
                    }
                    value={
                      category
                    }
                  >
                    {category}
                  </option>
                )
              )}

            </select>

          </div>

        </div>

        {loading ? (

          <div className="expense-skeleton-list">

            <SkeletonCard
              lines={2}
              compact
            />

            <SkeletonCard
              lines={2}
              compact
            />

            <SkeletonCard
              lines={2}
              compact
            />

          </div>

        ) : filteredExpenses.length === 0 ? (

          <div className="expense-empty">

            <div className="expense-empty-icon">
              <WalletCards size={29} />
            </div>

            <h3>
              {search ||
              categoryFilter
                ? "No matching expenses"
                : "No expenses recorded"
              }
            </h3>

            <p>
              {search ||
              categoryFilter
                ? "Try changing your search or category filter."
                : "Add your first business expense using the form above."
              }
            </p>

          </div>

        ) : (

          <div className="expense-list">

            <AnimatePresence>

              {filteredExpenses.map(
                (
                  expense,
                  index
                ) => (

                  <motion.div
                    className="expense-card"
                    key={
                      expense._id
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
                      x: 20
                    }}
                    transition={{
                      delay:
                        index *
                        0.035
                    }}
                    whileHover={{
                      y: -3,
                      scale: 1.004
                    }}
                  >

                    <div className="expense-card-icon">

                      <CircleDollarSign size={19} />

                    </div>

                    <div className="expense-card-main">

                      <strong>
                        {expense.title}
                      </strong>

                      <div className="expense-card-meta">

                        {expense.vendor && (
                          <span>
                            <Building2 size={11} />

                            {expense.vendor}
                          </span>
                        )}

                        <span>
                          <CalendarDays size={11} />

                          {new Date(
                            expense.expenseDate
                          ).toLocaleDateString(
                            "en-IN"
                          )}
                        </span>

                      </div>

                    </div>

                    <div className="expense-category-badge">

                      {expense.category ||
                        "other"}

                    </div>

                    <div className="expense-card-amount">

                      <span>
                        Amount
                      </span>

                      <strong>
                        {formatMoney(
                          expense.amount
                        )}
                      </strong>

                    </div>

                    <motion.button
                      type="button"
                      className="expense-delete-button"
                      onClick={() =>
                        openDelete(
                          expense
                        )
                      }
                      whileHover={{
                        scale: 1.04
                      }}
                      whileTap={{
                        scale: 0.96
                      }}
                    >
                      <Trash2 size={14} />

                      Delete
                    </motion.button>

                  </motion.div>

                )
              )}

            </AnimatePresence>

          </div>
        )}

      </motion.section>

      {/* DELETE CONFIRMATION */}

      <ConfirmModal
        open={
          !!deleteExpense
        }
        title="Delete expense?"
        description={
          deleteExpense
            ? `You are about to permanently delete "${deleteExpense.title}". This expense will be removed from your financial records.`
            : ""
        }
        confirmText="Delete Expense"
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

        {deleteExpense && (

          <div className="expense-delete-preview">

            <div className="expense-card-icon">
              <CircleDollarSign size={18} />
            </div>

            <div>

              <strong>
                {deleteExpense.title}
              </strong>

              <span>
                {formatMoney(
                  deleteExpense.amount
                )}

                {" • "}

                {deleteExpense.category ||
                  "other"}
              </span>

            </div>

          </div>

        )}

      </ConfirmModal>

    </div>
  );
}