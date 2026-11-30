import type { MenuGroupConfig } from './menuConfig';

/**
 * COMPLETE ADMIN SIDEBAR CONFIGURATION
 * Finalized 16-Module Universal ERP Enterprise Navigation Structure
 */
export const ADMIN_FULL_SIDEBAR_GROUPS: MenuGroupConfig[] = [
  // 1. Dashboard
  {
    key: 'dash-overview',
    label: 'Dashboard',
    iconName: 'LayoutDashboard',
    path: '/app/dashboard',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
  },

  // 2. Suppliers & Purchase Management
  {
    key: 'grp-purchase-mgmt',
    label: 'Suppliers & Purchase Management',
    iconName: 'ShoppingCart',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'pur-suppliers-master', label: 'Suppliers Master', path: '/app/sales/suppliers', iconName: 'Users' },
      { key: 'pur-overview', label: 'Purchase Overview', path: '/app/sales/purchases', iconName: 'BarChart3' },
      { key: 'pur-requisitions', label: 'Purchase Requisitions', path: '/app/sales/purchase-requisitions', iconName: 'FileText' },
      { key: 'pur-orders', label: 'Purchase Orders', path: '/app/sales/purchase-orders', iconName: 'ShoppingCart' },
      { key: 'pur-grn', label: 'Goods Received Notes (GRN)', path: '/app/sales/grn', iconName: 'FileCheck' },
      { key: 'pur-ledger', label: 'Supplier Ledger', path: '/app/sales/purchase-bills', iconName: 'BookOpen' },
      { key: 'pur-payments', label: 'Supplier Payments', path: '/app/purchases/payments', iconName: 'CreditCard' },
      { key: 'pur-returns', label: 'Purchase Returns', path: '/app/sales/purchase-returns', iconName: 'Undo2' },
      { key: 'pur-analytics', label: 'Purchase Analytics', path: '/app/sales/purchase-analytics', iconName: 'TrendingUp' },
    ],
  },

  // 3. Inventory & Stock
  {
    key: 'grp-inventory-mgmt',
    label: 'Inventory & Stock',
    iconName: 'Boxes',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'inv-overview', label: 'Inventory Overview', path: '/app/sales/inventory', iconName: 'BarChart3' },
      { key: 'inv-stock-mgmt', label: 'Stock Master', path: '/app/sales/stock-management', iconName: 'Boxes' },
      { key: 'inv-stock-in', label: 'Stock In', path: '/app/sales/stock-in', iconName: 'Layers' },
      { key: 'inv-stock-out', label: 'Stock Out', path: '/app/sales/stock-out', iconName: 'Layers' },
      { key: 'inv-stock-ledger', label: 'Stock Ledger', path: '/app/sales/stock-ledger', iconName: 'BookOpen' },
      { key: 'inv-adjustments', label: 'Stock Adjustments', path: '/app/sales/stock-adjustments', iconName: 'SlidersHorizontal' },
      { key: 'inv-transfers', label: 'Stock Transfers', path: '/app/sales/stock-transfers', iconName: 'Truck' },
      { key: 'inv-batch-serial', label: 'Batch & Serial Tracking', path: '/app/sales/batch-serial', iconName: 'Layers' },
      { key: 'inv-warehouses', label: 'Warehouse & Bin Management', path: '/app/sales/warehouses', iconName: 'Building2' },
      { key: 'inv-expiry', label: 'Expiry Tracking', path: '/app/sales/expiry-tracking', iconName: 'Clock' },
      { key: 'inv-reorder', label: 'Reorder Levels & Low Stock', path: '/app/sales/low-stock-alerts', iconName: 'ShieldAlert' },
      { key: 'inv-barcodes', label: 'Barcode & Labels', path: '/app/sales/barcodes', iconName: 'QrCode' },
      { key: 'inv-valuation-audits', label: 'Stock Valuation & Audits', path: '/app/sales/inventory-reports', iconName: 'FileSpreadsheet' },
    ],
  },

  // 4. Products & Pricing
  {
    key: 'grp-product-mgmt',
    label: 'Products & Pricing',
    iconName: 'Package',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'prod-all', label: 'All Products', path: '/app/sales/products', iconName: 'Package' },
      { key: 'prod-brands', label: 'Brand Management', path: '/app/sales/brands', iconName: 'Award' },
      { key: 'prod-categories', label: 'Product Categories', path: '/app/sales/product-categories', iconName: 'Boxes' },
      { key: 'prod-pricing-rules', label: 'Price Lists & Discount Rules', path: '/app/sales/price-lists', iconName: 'Receipt' },
      { key: 'prod-hsn-tax', label: 'HSN & Tax Mapping', path: '/app/settings/tax', iconName: 'Percent' },
    ],
  },

  // 5. Sales Management
  {
    key: 'grp-sales-mgmt',
    label: 'Sales Management',
    iconName: 'TrendingUp',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'sales-overview', label: 'Sales Overview', path: '/app/sales/overview', iconName: 'BarChart3' },
      { key: 'sales-pos', label: 'POS Billing', path: '/app/sales/pos', iconName: 'ShoppingCart' },
      { key: 'sales-pipeline', label: 'Sales Pipeline', path: '/app/crm/pipeline', iconName: 'TrendingUp' },
      { key: 'sales-quotations', label: 'Quotations', path: '/app/sales/quotations', iconName: 'FileText' },
      { key: 'sales-orders', label: 'Sales Orders', path: '/app/sales/orders', iconName: 'ShoppingBag' },
      { key: 'sales-delivery', label: 'Delivery Challans', path: '/app/delivery/overview', iconName: 'Truck' },
      { key: 'sales-returns', label: 'Sales Returns', path: '/app/sales/returns', iconName: 'Undo2' },
      { key: 'sales-credit-limits', label: 'Customer Credit Limits', path: '/app/customers', iconName: 'CreditCard' },
      { key: 'sales-targets', label: 'Sales Targets & Analytics', path: '/app/sales/targets', iconName: 'Target' },
    ],
  },

  // 6. Leads Management (Independent Module)
  {
    key: 'grp-leads-mgmt',
    label: 'Leads Management',
    path: '/app/crm/leads',
    iconName: 'Target',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'lead-overview', label: 'Leads Overview', path: '/app/sales/crm', iconName: 'BarChart3' },
      { key: 'lead-all', label: 'Leads & Enquiries', path: '/app/crm/leads', iconName: 'Users' },
      { key: 'lead-follow-ups', label: 'Lead Follow-ups', path: '/app/crm/follow-ups', iconName: 'Clock' },
      { key: 'lead-sources', label: 'Lead Sources', path: '/app/sales/lead-sources', iconName: 'Target' },
      { key: 'lead-conversion', label: 'Lead Conversion', path: '/app/sales/lead-conversion', iconName: 'TrendingUp' },
    ],
  },

  // 7. Customer Management (Independent Module)
  {
    key: 'grp-customer-mgmt',
    label: 'Customer Management',
    path: '/app/customers',
    iconName: 'Users',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'cust-overview', label: 'Customer Overview', path: '/app/customers', iconName: 'BarChart3' },
      { key: 'cust-list', label: 'Customer Master', path: '/app/customers', iconName: 'Users' },
      { key: 'cust-ledger', label: 'Customer Ledger', path: '/app/customers/activities', iconName: 'BookOpen' },
      { key: 'cust-follow-ups', label: 'Customer Follow-ups', path: '/app/customers/follow-ups', iconName: 'Clock' },
      { key: 'cust-groups', label: 'Customer Groups', path: '/app/customers/groups', iconName: 'Building2' },
    ],
  },

  // 8. Invoice Management
  {
    key: 'grp-invoices-mgmt',
    label: 'Invoice Management',
    iconName: 'Receipt',
    section: 'sales',
    allowedPackages: ['COMPLETE', 'SALES'],
    children: [
      { key: 'inv-sales-invoices', label: 'Sales Invoices', path: '/app/sales/invoices', iconName: 'Receipt' },
      { key: 'inv-proforma', label: 'Proforma Invoices', path: '/app/sales/proforma-invoices', iconName: 'FileSpreadsheet' },
      { key: 'inv-credit-notes', label: 'Credit Notes', path: '/app/finance/credit-notes', iconName: 'Undo2' },
      { key: 'inv-debit-notes', label: 'Debit Notes', path: '/app/finance/debit-notes', iconName: 'FileText' },
      { key: 'inv-templates', label: 'Invoice Templates', path: '/app/finance/invoice-templates', iconName: 'Palette' },
    ],
  },

  // 9. Payments & Banking
  {
    key: 'grp-payments-banking',
    label: 'Payments & Banking',
    iconName: 'CreditCard',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'pay-receipts', label: 'Customer Receipts', path: '/app/sales/payments-received', iconName: 'CreditCard' },
      { key: 'pay-cash-bank', label: 'Cash & Bank Balances', path: '/app/finance/bank-cash', iconName: 'Landmark' },
      { key: 'pay-bank-recon', label: 'Bank Reconciliation', path: '/app/finance/bank-reconciliation', iconName: 'CheckCircle' },
      { key: 'pay-reminders', label: 'Payment Reminders', path: '/app/finance/payment-reminders', iconName: 'Bell' },
    ],
  },

  // 10. HR & Employee Management (Salary Advance strictly inside Payroll Management)
  {
    key: 'grp-hr-mgmt',
    label: 'HR & Employee Management',
    iconName: 'UserCheck',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'hr-employees', label: 'Employees Master', path: '/app/hr/employees', iconName: 'Users' },
      { key: 'hr-attendance', label: 'Attendance, Shifts & Holidays', path: '/app/hr/attendance', iconName: 'Clock' },
      { key: 'hr-leave', label: 'Leave Management', path: '/app/hr/leave', iconName: 'Calendar' },
      { key: 'hr-payroll', label: 'Payroll Management', path: '/app/hr/payroll', iconName: 'CreditCard' },
      { key: 'hr-recruitment', label: 'Recruitment & Onboarding', path: '/app/hr/recruitment', iconName: 'Briefcase' },
      { key: 'hr-expenses', label: 'Expense Claims & Advances', path: '/app/hr/expenses', iconName: 'Receipt' },
      { key: 'hr-performance', label: 'Performance & KPI', path: '/app/hr/performance', iconName: 'Target' },
    ],
  },

  // 11. Finance & Accounting
  {
    key: 'grp-finance-accounts',
    label: 'Finance & Accounting',
    iconName: 'Building2',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'fin-overview', label: 'Finance Overview', path: '/app/finance/dashboard', iconName: 'BarChart3' },
      { key: 'fin-ar', label: 'Accounts Receivable (AR)', path: '/app/finance/receivables', iconName: 'TrendingUp' },
      { key: 'fin-ap', label: 'Accounts Payable (AP)', path: '/app/finance/payables', iconName: 'ShoppingBag' },
      { key: 'fin-debtors', label: 'Debtors Ageing', path: '/app/finance/debtors', iconName: 'TrendingUp' },
      { key: 'fin-creditors', label: 'Creditors Ageing', path: '/app/finance/creditors', iconName: 'ShoppingBag' },
      { key: 'fin-coa', label: 'Chart of Accounts', path: '/app/finance/chart-of-accounts', iconName: 'FileSpreadsheet' },
      { key: 'fin-journal', label: 'Journal & Transaction Entries', path: '/app/finance/journal-entries', iconName: 'BookOpen' },
      { key: 'fin-gl', label: 'General Ledger', path: '/app/finance/general-ledger', iconName: 'FileSpreadsheet' },
      { key: 'fin-notes-ledger', label: 'Credit & Debit Notes Ledger', path: '/app/finance/notes', iconName: 'Undo2' },
    ],
  },

  // 12. GST & Compliance
  {
    key: 'grp-gst-compliance',
    label: 'GST & Compliance',
    path: '/app/finance/tax',
    iconName: 'Receipt',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'gst-returns', label: 'GST Returns & Reports', path: '/app/finance/gst/reports', iconName: 'BarChart3' },
      { key: 'gst-itc-recon', label: 'ITC Reconciliation', path: '/app/finance/gst/itc-reconciliation', iconName: 'CheckCircle' },
      { key: 'gst-ewaybill', label: 'E-Way Bill', path: '/app/finance/gst/e-way-bill', iconName: 'Truck' },
      { key: 'gst-tds-tcs', label: 'TDS & TCS', path: '/app/finance/tax?tab=tds_tcs', iconName: 'Scale' },
    ],
  },

  // 13. Asset Management
  {
    key: 'grp-asset-mgmt',
    label: 'Asset Management',
    iconName: 'Layers',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'asset-overview', label: 'Asset Overview', path: '/app/assets/register', iconName: 'Boxes' },
      { key: 'asset-categories', label: 'Asset Categories', path: '/app/assets/categories', iconName: 'Layers' },
      { key: 'asset-allocation', label: 'Asset Allocation', path: '/app/assets/allocation', iconName: 'UserCheck' },
      { key: 'asset-transfers', label: 'Asset Transfers', path: '/app/assets/transfers', iconName: 'Truck' },
      { key: 'asset-maintenance', label: 'Asset Maintenance', path: '/app/assets/maintenance', iconName: 'SlidersHorizontal' },
      { key: 'asset-disposal', label: 'Depreciation & Disposal', path: '/app/assets/disposal', iconName: 'Undo2' },
    ],
  },

  // 14. Reports & Analytics
  {
    key: 'grp-reports',
    label: 'Reports & Analytics',
    iconName: 'BarChart3',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'rep-sales', label: 'Sales Reports', path: '/app/reports/sales', iconName: 'TrendingUp' },
      { key: 'rep-purchase', label: 'Purchase Reports', path: '/app/reports/purchase', iconName: 'ShoppingCart' },
      { key: 'rep-inventory', label: 'Inventory Reports', path: '/app/reports/inventory', iconName: 'Boxes' },
      { key: 'rep-customer', label: 'Customer Reports', path: '/app/reports/customers', iconName: 'Users' },
      { key: 'rep-financial', label: 'Financial Reports', path: '/app/reports/financial', iconName: 'CreditCard' },
      { key: 'rep-outstanding', label: 'Outstanding Reports', path: '/app/reports/outstanding', iconName: 'FileText' },
      { key: 'rep-hr', label: 'HR Reports', path: '/app/reports/hr', iconName: 'UserCheck' },
      { key: 'rep-custom', label: 'Custom Report Builder', path: '/app/reports/custom-builder', iconName: 'FileSpreadsheet' },
    ],
  },

  // 15. Operations & Desk
  {
    key: 'grp-operations-desk',
    label: 'Operations & Desk',
    iconName: 'ShieldCheck',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'dash-calendar', label: 'Company Calendar', path: '/app/calendar', iconName: 'Calendar' },
      { key: 'op-approvals', label: 'Approval Workflows', path: '/app/approvals', iconName: 'ShieldCheck' },
      { key: 'op-documents', label: 'Document Vault', path: '/app/documents', iconName: 'FolderLock' },
      { key: 'op-communication', label: 'Communication & Tasks', path: '/app/communication', iconName: 'MessageSquare' },
      { key: 'op-reminders', label: 'Notifications & Reminders', path: '/app/operations/notifications', iconName: 'Bell' },
    ],
  },

  // 16. Settings
  {
    key: 'grp-settings',
    label: 'Settings',
    iconName: 'SlidersHorizontal',
    section: 'common',
    allowedPackages: ['COMPLETE', 'SALES', 'SERVICE'],
    children: [
      { key: 'set-company', label: 'Company Profile', path: '/app/settings', iconName: 'Briefcase' },
      { key: 'set-branches', label: 'Branch Management', path: '/app/settings/branches', iconName: 'MapPin' },
      { key: 'set-users', label: 'User Management', path: '/app/settings/users', iconName: 'UserCheck' },
      { key: 'set-roles', label: 'Roles & Permissions', path: '/app/settings/roles', iconName: 'ShieldAlert' },
      { key: 'set-tax', label: 'Tax Settings (GST)', path: '/app/settings/tax', iconName: 'Receipt' },
      { key: 'set-payment', label: 'Payment Settings', path: '/app/settings/payments', iconName: 'CreditCard' },
      { key: 'set-notifications', label: 'Notification Settings', path: '/app/settings/notifications', iconName: 'MessageSquare' },
      { key: 'set-audit', label: 'Audit Logs', path: '/app/settings/audit-logs', iconName: 'History' },
    ],
  },
];
