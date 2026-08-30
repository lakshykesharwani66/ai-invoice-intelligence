import express from "express";
import ExcelJS from "exceljs";

import Invoice from "../models/Invoice.js";
import Customer from "../models/Customer.js";

import {
  auth,
  allowRoles
} from "../middleware/auth.js";

const router = express.Router();

/* =========================================
   EXPORT ACCESS

   Owner       ✅
   Accountant  ✅
   Sales       ❌
   Viewer      ❌
========================================= */

router.use(
  auth,
  allowRoles("accountant")
);

/* =========================================
   EXPORT INVOICES AS CSV
========================================= */

router.get(
  "/invoices.csv",
  async (req, res) => {
    try {
      const rows =
        await Invoice.find({
          companyId:
            req.user.companyId
        })
          .populate(
            "customerId",
            "name"
          )
          .lean();

      const header = [
        "invoiceNumber",
        "customer",
        "issueDate",
        "dueDate",
        "status",
        "subtotal",
        "taxTotal",
        "grandTotal"
      ];

      const escapeCsv = value => {
        return `"${String(
          value ?? ""
        ).replaceAll(
          '"',
          '""'
        )}"`;
      };

      const csvRows =
        rows.map(invoice => {
          return [
            invoice.invoiceNumber,
            invoice.customerId?.name,
            invoice.issueDate
              ? new Date(
                  invoice.issueDate
                ).toISOString()
              : "",
            invoice.dueDate
              ? new Date(
                  invoice.dueDate
                ).toISOString()
              : "",
            invoice.status,
            invoice.subtotal,
            invoice.taxTotal,
            invoice.grandTotal
          ]
            .map(escapeCsv)
            .join(",");
        });

      const csv = [
        header.join(","),
        ...csvRows
      ].join("\n");

      res.setHeader(
        "Content-Type",
        "text/csv; charset=utf-8"
      );

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="invoices.csv"'
      );

      return res.send(csv);
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   EXPORT INVOICES AS XLSX
========================================= */

router.get(
  "/invoices.xlsx",
  async (req, res) => {
    try {
      const rows =
        await Invoice.find({
          companyId:
            req.user.companyId
        })
          .populate(
            "customerId",
            "name"
          )
          .lean();

      const workbook =
        new ExcelJS.Workbook();

      const worksheet =
        workbook.addWorksheet(
          "Invoices"
        );

      worksheet.columns = [
        {
          header:
            "Invoice",
          key:
            "invoiceNumber",
          width:
            18
        },
        {
          header:
            "Customer",
          key:
            "customer",
          width:
            24
        },
        {
          header:
            "Status",
          key:
            "status",
          width:
            14
        },
        {
          header:
            "Issue Date",
          key:
            "issueDate",
          width:
            16
        },
        {
          header:
            "Due Date",
          key:
            "dueDate",
          width:
            16
        },
        {
          header:
            "Total",
          key:
            "grandTotal",
          width:
            16
        }
      ];

      rows.forEach(
        invoice => {
          worksheet.addRow({
            invoiceNumber:
              invoice.invoiceNumber,

            customer:
              invoice.customerId?.name ||
              "",

            status:
              invoice.status,

            issueDate:
              invoice.issueDate
                ? new Date(
                    invoice.issueDate
                  )
                : null,

            dueDate:
              invoice.dueDate
                ? new Date(
                    invoice.dueDate
                  )
                : null,

            grandTotal:
              invoice.grandTotal
          });
        }
      );

      /* Header styling */

      worksheet.getRow(1).font = {
        bold: true
      };

      worksheet.views = [
        {
          state:
            "frozen",
          ySplit:
            1
        }
      ];

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="invoices.xlsx"'
      );

      await workbook.xlsx.write(
        res
      );

      return res.end();
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

/* =========================================
   FULL JSON BACKUP

   Contains:
   - customers
   - invoices

   Owner       ✅
   Accountant  ✅
========================================= */

router.get(
  "/backup.json",
  async (req, res) => {
    try {
      const [
        invoices,
        customers
      ] =
        await Promise.all([
          Invoice.find({
            companyId:
              req.user.companyId
          }).lean(),

          Customer.find({
            companyId:
              req.user.companyId
          }).lean()
        ]);

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="invoice-ai-backup.json"'
      );

      return res.json({
        exportedAt:
          new Date().toISOString(),

        companyId:
          req.user.companyId,

        customers,

        invoices
      });
    } catch (error) {
      return res
        .status(500)
        .json({
          message:
            error.message
        });
    }
  }
);

export default router;