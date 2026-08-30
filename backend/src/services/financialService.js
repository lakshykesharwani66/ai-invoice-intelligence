import Invoice from "../models/Invoice.js";
import Expense from "../models/Expense.js";

/* =========================================
   HELPERS
========================================= */

function dateFilter(
  field,
  startDate,
  endDate
) {
  if (
    !startDate &&
    !endDate
  ) {
    return {};
  }

  const range = {};

  if (startDate) {
    const start =
      new Date(
        startDate
      );

    if (
      !Number.isNaN(
        start.getTime()
      )
    ) {
      start.setHours(
        0,
        0,
        0,
        0
      );

      range.$gte =
        start;
    }
  }

  if (endDate) {
    const end =
      new Date(
        endDate
      );

    if (
      !Number.isNaN(
        end.getTime()
      )
    ) {
      /*
        Include the complete end date.
      */

      end.setHours(
        23,
        59,
        59,
        999
      );

      range.$lte =
        end;
    }
  }

  if (
    Object.keys(
      range
    ).length ===
    0
  ) {
    return {};
  }

  return {
    [field]:
      range
  };
}

function safeNumber(
  value
) {
  const parsed =
    Number(
      value
    );

  return Number.isFinite(
    parsed
  )
    ? parsed
    : 0;
}

function roundMoney(
  value
) {
  return Number(
    safeNumber(
      value
    ).toFixed(
      2
    )
  );
}

/* =========================================
   PAYMENT HELPERS
========================================= */

function getPayments(
  invoice
) {
  return Array.isArray(
    invoice?.payments
  )
    ? invoice.payments
    : [];
}

/* =========================================
   CALCULATE PAYMENT TOTAL DIRECTLY
   FROM PAYMENTS ARRAY
========================================= */

function getPaymentArrayTotal(
  invoice
) {
  return roundMoney(
    getPayments(
      invoice
    ).reduce(
      (
        sum,
        payment
      ) => {
        const amount =
          safeNumber(
            payment?.amount
          );

        return (
          sum +
          Math.max(
            0,
            amount
          )
        );
      },
      0
    )
  );
}

/* =========================================
   EFFECTIVE AMOUNT PAID

   Supports:

   1. New invoices with payments[]
   2. amountPaid field
   3. Old invoices marked "paid"
      before partial payments existed
========================================= */

function getAmountPaid(
  invoice
) {
  if (
    !invoice
  ) {
    return 0;
  }

  if (
    invoice.status ===
    "cancelled"
  ) {
    return 0;
  }

  const grandTotal =
    Math.max(
      0,
      safeNumber(
        invoice.grandTotal
      )
    );

  const paymentsTotal =
    getPaymentArrayTotal(
      invoice
    );

  /*
    Payments array is the strongest
    source of truth when it exists.
  */

  if (
    getPayments(
      invoice
    ).length >
    0
  ) {
    return roundMoney(
      Math.min(
        paymentsTotal,
        grandTotal
      )
    );
  }

  /*
    Newer invoices may have amountPaid
    even when payments are not populated.
  */

  const storedAmountPaid =
    Math.max(
      0,
      safeNumber(
        invoice.amountPaid
      )
    );

  if (
    storedAmountPaid >
    0
  ) {
    return roundMoney(
      Math.min(
        storedAmountPaid,
        grandTotal
      )
    );
  }

  /*
    Legacy invoice:

    Previously the application allowed
    status="paid" without a payments[] entry.

    Treat full grandTotal as paid.
  */

  if (
    invoice.status ===
    "paid"
  ) {
    return roundMoney(
      grandTotal
    );
  }

  return 0;
}

/* =========================================
   BALANCE DUE
========================================= */

function getBalanceDue(
  invoice
) {
  if (
    !invoice ||
    invoice.status ===
      "cancelled"
  ) {
    return 0;
  }

  const grandTotal =
    Math.max(
      0,
      safeNumber(
        invoice.grandTotal
      )
    );

  const amountPaid =
    getAmountPaid(
      invoice
    );

  return roundMoney(
    Math.max(
      grandTotal -
      amountPaid,
      0
    )
  );
}

/* =========================================
   PAYMENT DATE

   Priority:

   paidDate
   paidAt
   last payment date
========================================= */

function getPaidDate(
  invoice
) {
  if (
    invoice?.paidDate
  ) {
    return invoice.paidDate;
  }

  if (
    invoice?.paidAt
  ) {
    return invoice.paidAt;
  }

  const payments =
    getPayments(
      invoice
    );

  if (
    payments.length ===
    0
  ) {
    return null;
  }

  const validPaymentDates =
    payments
      .map(
        payment =>
          payment?.paymentDate ||
          payment?.createdAt ||
          null
      )
      .filter(
        Boolean
      )
      .map(
        value =>
          new Date(
            value
          )
      )
      .filter(
        date =>
          !Number.isNaN(
            date.getTime()
          )
      )
      .sort(
        (
          a,
          b
        ) =>
          b.getTime() -
          a.getTime()
      );

  return (
    validPaymentDates[0] ||
    null
  );
}

/* =========================================
   OUTSTANDING
========================================= */

function isOutstandingInvoice(
  invoice
) {
  if (
    !invoice
  ) {
    return false;
  }

  if (
    invoice.status ===
      "cancelled"
  ) {
    return false;
  }

  return (
    getBalanceDue(
      invoice
    ) >
    0
  );
}

/* =========================================
   FULLY PAID
========================================= */

function isFullyPaid(
  invoice
) {
  if (
    !invoice ||
    invoice.status ===
      "cancelled"
  ) {
    return false;
  }

  const grandTotal =
    safeNumber(
      invoice.grandTotal
    );

  if (
    grandTotal <=
    0
  ) {
    return false;
  }

  return (
    getBalanceDue(
      invoice
    ) <=
    0
  );
}

/* =========================================
   PARTIALLY PAID
========================================= */

function isPartiallyPaid(
  invoice
) {
  if (
    !invoice ||
    invoice.status ===
      "cancelled"
  ) {
    return false;
  }

  const paid =
    getAmountPaid(
      invoice
    );

  const balance =
    getBalanceDue(
      invoice
    );

  return (
    paid >
      0 &&
    balance >
      0
  );
}

/* =========================================
   OVERDUE

   Uses remaining balance instead of the
   original full invoice amount.
========================================= */

function isOverdueInvoice(
  invoice
) {
  if (
    !invoice ||
    invoice.status ===
      "cancelled"
  ) {
    return false;
  }

  if (
    getBalanceDue(
      invoice
    ) <=
    0
  ) {
    return false;
  }

  /*
    Respect explicit overdue status.
  */

  if (
    invoice.status ===
    "overdue"
  ) {
    return true;
  }

  if (
    !invoice.dueDate
  ) {
    return false;
  }

  const due =
    new Date(
      invoice.dueDate
    );

  if (
    Number.isNaN(
      due.getTime()
    )
  ) {
    return false;
  }

  const today =
    new Date();

  today.setHours(
    0,
    0,
    0,
    0
  );

  due.setHours(
    0,
    0,
    0,
    0
  );

  return (
    due <
    today
  );
}

/* =========================================
   FINANCIAL SUMMARY
========================================= */

export async function getFinancialSummary(
  companyId,
  startDate,
  endDate
) {
  const invoiceQuery = {
    companyId,

    ...dateFilter(
      "issueDate",
      startDate,
      endDate
    )
  };

  const expenseQuery = {
    companyId,

    ...dateFilter(
      "expenseDate",
      startDate,
      endDate
    )
  };

  const [
    invoices,
    expenses
  ] =
    await Promise.all([
      Invoice.find(
        invoiceQuery
      ).lean(),

      Expense.find(
        expenseQuery
      ).lean()
    ]);

  /* =========================================
     ACTIVE INVOICES
  ========================================= */

  const activeInvoices =
    invoices.filter(
      invoice =>
        invoice.status !==
        "cancelled"
    );

  /* =========================================
     FULLY PAID INVOICES
  ========================================= */

  const paidInvoices =
    activeInvoices.filter(
      invoice =>
        isFullyPaid(
          invoice
        )
    );

  /* =========================================
     PARTIALLY PAID INVOICES
  ========================================= */

  const partiallyPaidInvoices =
    activeInvoices.filter(
      invoice =>
        isPartiallyPaid(
          invoice
        )
    );

  /* =========================================
     REVENUE / AMOUNT RECEIVED

     IMPORTANT:

     Partial payments are included.

     Example:

     Invoice = Rs. 10,000
     Paid    = Rs. 4,000

     Revenue received = Rs. 4,000
  ========================================= */

  const revenue =
    activeInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getAmountPaid(
          invoice
        ),
      0
    );

  /* =========================================
     TOTAL BILLED
  ========================================= */

  const totalBilled =
    activeInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        safeNumber(
          invoice.grandTotal
        ),
      0
    );

  /* =========================================
     OUTSTANDING INVOICES
  ========================================= */

  const outstandingInvoices =
    activeInvoices.filter(
      invoice =>
        isOutstandingInvoice(
          invoice
        )
    );

  /* =========================================
     OUTSTANDING BALANCE

     Uses balanceDue rather than grandTotal.
  ========================================= */

  const outstanding =
    outstandingInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getBalanceDue(
          invoice
        ),
      0
    );

  /* =========================================
     EXPENSES
  ========================================= */

  const totalExpenses =
    expenses.reduce(
      (
        sum,
        expense
      ) =>
        sum +
        safeNumber(
          expense.amount
        ),
      0
    );

  /* =========================================
     EXPENSE CATEGORY TOTALS
  ========================================= */

  const expenseByCategory =
    {};

  for (
    const expense
    of expenses
  ) {
    const category =
      String(
        expense.category ||
        "Other"
      ).trim() ||
      "Other";

    expenseByCategory[
      category
    ] =
      (
        expenseByCategory[
          category
        ] ||
        0
      ) +
      safeNumber(
        expense.amount
      );
  }

  /* =========================================
     OVERDUE
  ========================================= */

  const overdueInvoices =
    activeInvoices.filter(
      invoice =>
        isOverdueInvoice(
          invoice
        )
    );

  /* =========================================
     OVERDUE BALANCE

     Only remaining unpaid amount.
  ========================================= */

  const overdueAmount =
    overdueInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getBalanceDue(
          invoice
        ),
      0
    );

  /* =========================================
     PROFIT / LOSS

     Based on actual money received.
  ========================================= */

  const profitLoss =
    revenue -
    totalExpenses;

  /* =========================================
     MARGIN
  ========================================= */

  const marginPercent =
    revenue >
    0
      ? (
          profitLoss /
          revenue
        ) *
        100
      : null;

  /* =========================================
     RESPONSE
  ========================================= */

  return {
    invoiceCount:
      invoices.length,

    activeInvoiceCount:
      activeInvoices.length,

    paidInvoiceCount:
      paidInvoices.length,

    partiallyPaidInvoiceCount:
      partiallyPaidInvoices.length,

    outstandingInvoiceCount:
      outstandingInvoices.length,

    expenseCount:
      expenses.length,

    totalBilled:
      roundMoney(
        totalBilled
      ),

    /*
      Revenue now means actual amount
      received from customers.
    */

    revenue:
      roundMoney(
        revenue
      ),

    totalReceived:
      roundMoney(
        revenue
      ),

    totalExpenses:
      roundMoney(
        totalExpenses
      ),

    profitLoss:
      roundMoney(
        profitLoss
      ),

    marginPercent:
      marginPercent !==
        null
        ? roundMoney(
            marginPercent
          )
        : null,

    outstanding:
      roundMoney(
        outstanding
      ),

    overdueCount:
      overdueInvoices.length,

    overdueAmount:
      roundMoney(
        overdueAmount
      ),

    expenseByCategory:
      Object.fromEntries(
        Object.entries(
          expenseByCategory
        ).map(
          (
            [
              category,
              amount
            ]
          ) => [
            category,

            roundMoney(
              amount
            )
          ]
        )
      )
  };
}

/* =========================================
   CUSTOMER PAYMENT HISTORY
========================================= */

export async function customerPaymentHistory(
  companyId,
  customerId
) {
  const invoices =
    await Invoice.find({
      companyId,
      customerId
    })
      .sort({
        issueDate:
          -1
      })
      .lean();

  /* =========================================
     ACTIVE INVOICES
  ========================================= */

  const activeInvoices =
    invoices.filter(
      invoice =>
        invoice.status !==
        "cancelled"
    );

  /* =========================================
     COUNTS
  ========================================= */

  const totalInvoices =
    invoices.length;

  const paidInvoices =
    activeInvoices.filter(
      invoice =>
        isFullyPaid(
          invoice
        )
    );

  const partiallyPaidInvoices =
    activeInvoices.filter(
      invoice =>
        isPartiallyPaid(
          invoice
        )
    );

  const overdueInvoices =
    activeInvoices.filter(
      invoice =>
        isOverdueInvoice(
          invoice
        )
    );

  const unpaidInvoices =
    activeInvoices.filter(
      invoice =>
        isOutstandingInvoice(
          invoice
        )
    );

  const cancelledInvoices =
    invoices.filter(
      invoice =>
        invoice.status ===
        "cancelled"
    );

  /* =========================================
     TOTAL BILLED
  ========================================= */

  const totalBilled =
    activeInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        safeNumber(
          invoice.grandTotal
        ),
      0
    );

  /* =========================================
     TOTAL PAID

     Includes partial payments.
  ========================================= */

  const totalPaid =
    activeInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getAmountPaid(
          invoice
        ),
      0
    );

  /* =========================================
     OUTSTANDING

     Example:

     Invoice       Rs.10,000
     Paid          Rs.4,000
     Outstanding   Rs.6,000
  ========================================= */

  const outstandingAmount =
    activeInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getBalanceDue(
          invoice
        ),
      0
    );

  /* =========================================
     OVERDUE AMOUNT

     Only unpaid balance is counted.
  ========================================= */

  const overdueAmount =
    overdueInvoices.reduce(
      (
        sum,
        invoice
      ) =>
        sum +
        getBalanceDue(
          invoice
        ),
      0
    );

  /* =========================================
     TOTAL PAYMENT TRANSACTIONS
  ========================================= */

  const totalPaymentTransactions =
    activeInvoices.reduce(
      (
        count,
        invoice
      ) =>
        count +
        getPayments(
          invoice
        ).length,
      0
    );

  /* =========================================
     PAYMENT DELAYS

     Only FULLY PAID invoices with:

     due date
     paid date

     are included.
  ========================================= */

  const paidWithDates =
    paidInvoices.filter(
      invoice => {
        const paidDate =
          getPaidDate(
            invoice
          );

        if (
          !invoice.dueDate ||
          !paidDate
        ) {
          return false;
        }

        const due =
          new Date(
            invoice.dueDate
          );

        const paid =
          new Date(
            paidDate
          );

        return (
          !Number.isNaN(
            due.getTime()
          ) &&
          !Number.isNaN(
            paid.getTime()
          )
        );
      }
    );

  /* =========================================
     PAYMENT DELAY VALUES
  ========================================= */

  const paymentDelays =
    paidWithDates.map(
      invoice => {
        const dueDate =
          new Date(
            invoice.dueDate
          );

        const paidDate =
          new Date(
            getPaidDate(
              invoice
            )
          );

        /*
          Normalize dates so hours/minutes
          do not accidentally count as
          another whole day.
        */

        const dueDay =
          new Date(
            dueDate.getFullYear(),
            dueDate.getMonth(),
            dueDate.getDate()
          );

        const paidDay =
          new Date(
            paidDate.getFullYear(),
            paidDate.getMonth(),
            paidDate.getDate()
          );

        const difference =
          paidDay.getTime() -
          dueDay.getTime();

        const daysLate =
          Math.round(
            difference /
            (
              1000 *
              60 *
              60 *
              24
            )
          );

        return Math.max(
          0,
          daysLate
        );
      }
    );

  /* =========================================
     AVERAGE PAYMENT DELAY
  ========================================= */

  let averagePaymentDelay =
    0;

  if (
    paymentDelays.length >
    0
  ) {
    const totalDelay =
      paymentDelays.reduce(
        (
          sum,
          days
        ) =>
          sum +
          days,
        0
      );

    averagePaymentDelay =
      totalDelay /
      paymentDelays.length;
  }

  /* =========================================
     LATE PAYMENT RATE
  ========================================= */

  const latePayments =
    paymentDelays.filter(
      days =>
        days >
        0
    ).length;

  const latePaymentRate =
    paymentDelays.length >
      0
      ? (
          latePayments /
          paymentDelays.length
        ) *
        100
      : 0;

  /* =========================================
     ENRICH INVOICE HISTORY
  ========================================= */

  const invoiceHistory =
    invoices.map(
      invoice => {
        const grandTotal =
          roundMoney(
            invoice.grandTotal
          );

        const amountPaid =
          roundMoney(
            getAmountPaid(
              invoice
            )
          );

        const balanceDue =
          roundMoney(
            getBalanceDue(
              invoice
            )
          );

        const paidDate =
          isFullyPaid(
            invoice
          )
            ? getPaidDate(
                invoice
              )
            : null;

        let paymentDelayDays =
          null;

        if (
          isFullyPaid(
            invoice
          ) &&
          invoice.dueDate &&
          paidDate
        ) {
          const due =
            new Date(
              invoice.dueDate
            );

          const paid =
            new Date(
              paidDate
            );

          if (
            !Number.isNaN(
              due.getTime()
            ) &&
            !Number.isNaN(
              paid.getTime()
            )
          ) {
            const dueDay =
              new Date(
                due.getFullYear(),
                due.getMonth(),
                due.getDate()
              );

            const paidDay =
              new Date(
                paid.getFullYear(),
                paid.getMonth(),
                paid.getDate()
              );

            paymentDelayDays =
              Math.max(
                0,

                Math.round(
                  (
                    paidDay.getTime() -
                    dueDay.getTime()
                  ) /
                  (
                    1000 *
                    60 *
                    60 *
                    24
                  )
                )
              );
          }
        }

        /* ===================================
           DISPLAY PAYMENT STATE
        =================================== */

        let paymentStatus =
          "unpaid";

        if (
          invoice.status ===
          "cancelled"
        ) {
          paymentStatus =
            "cancelled";

        } else if (
          balanceDue <=
          0 &&
          grandTotal >
          0
        ) {
          paymentStatus =
            "paid";

        } else if (
          amountPaid >
          0 &&
          balanceDue >
          0
        ) {
          paymentStatus =
            "partially_paid";

        } else if (
          isOverdueInvoice(
            invoice
          )
        ) {
          paymentStatus =
            "overdue";
        }

        return {
          ...invoice,

          grandTotal,

          amountPaid,

          balanceDue,

          paymentStatus,

          isPartiallyPaid:
            paymentStatus ===
            "partially_paid",

          isFullyPaid:
            paymentStatus ===
            "paid",

          paidDate:
            paidDate ||
            null,

          paymentDelayDays,

          isLatePayment:
            paymentDelayDays !==
              null &&
            paymentDelayDays >
              0,

          paymentCount:
            getPayments(
              invoice
            ).length
        };
      }
    );

  /* =========================================
     PAYMENT TRANSACTION HISTORY
  ========================================= */

  const payments =
    [];

  for (
    const invoice
    of activeInvoices
  ) {
    const invoicePayments =
      getPayments(
        invoice
      );

    /*
      Normal new payment records.
    */

    for (
      const payment
      of invoicePayments
    ) {
      payments.push({
        _id:
          payment._id,

        invoiceId:
          invoice._id,

        invoiceNumber:
          invoice.invoiceNumber,

        amount:
          roundMoney(
            payment.amount
          ),

        paymentDate:
          payment.paymentDate ||
          payment.createdAt ||
          null,

        method:
          payment.method ||
          "other",

        reference:
          payment.reference ||
          "",

        notes:
          payment.notes ||
          "",

        legacy:
          false
      });
    }

    /*
      Legacy paid invoice:

      If it has no payment objects,
      expose one virtual payment so
      payment history remains useful.
    */

    if (
      invoice.status ===
        "paid" &&
      invoicePayments.length ===
        0 &&
      safeNumber(
        invoice.grandTotal
      ) >
        0
    ) {
      payments.push({
        _id:
          `legacy-${invoice._id}`,

        invoiceId:
          invoice._id,

        invoiceNumber:
          invoice.invoiceNumber,

        amount:
          roundMoney(
            invoice.grandTotal
          ),

        paymentDate:
          getPaidDate(
            invoice
          ) ||
          invoice.issueDate ||
          invoice.createdAt ||
          null,

        method:
          "other",

        reference:
          invoice.invoiceNumber,

        notes:
          "Legacy paid invoice",

        legacy:
          true
      });
    }
  }

  payments.sort(
    (
      a,
      b
    ) => {
      const aTime =
        a.paymentDate
          ? new Date(
              a.paymentDate
            ).getTime()
          : 0;

      const bTime =
        b.paymentDate
          ? new Date(
              b.paymentDate
            ).getTime()
          : 0;

      return (
        bTime -
        aTime
      );
    }
  );

  /* =========================================
     RESPONSE
  ========================================= */

  return {
    customerId,

    totalInvoices,

    paidInvoices:
      paidInvoices.length,

    partiallyPaidInvoices:
      partiallyPaidInvoices.length,

    unpaidInvoices:
      unpaidInvoices.length,

    overdueInvoices:
      overdueInvoices.length,

    cancelledInvoices:
      cancelledInvoices.length,

    totalPaymentTransactions,

    totalBilled:
      roundMoney(
        totalBilled
      ),

    totalPaid:
      roundMoney(
        totalPaid
      ),

    outstandingAmount:
      roundMoney(
        outstandingAmount
      ),

    overdueAmount:
      roundMoney(
        overdueAmount
      ),

    averagePaymentDelayDays:
      roundMoney(
        averagePaymentDelay
      ),

    latePaymentRatePercent:
      roundMoney(
        latePaymentRate
      ),

    payments,

    invoices:
      invoiceHistory
  };
}