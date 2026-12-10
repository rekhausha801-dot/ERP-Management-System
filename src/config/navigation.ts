import {
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  ShoppingCart,
  FileCheck,
  Users,
  Undo2,
  Boxes,
  Layers,
  Truck,
  SlidersHorizontal,
  ShieldAlert,
  Building2,
  Package,
  Award,
  Receipt,
  TrendingUp,
  ShoppingBag,
  FileText,
  Target,
  UserCheck,
  CreditCard,
  CheckCircle,
  FileSpreadsheet,
  Briefcase,
  MapPin,
  MessageSquare,
  History,
  ShieldCheck,
  Palette,
  Bell,
  Headphones,
  LifeBuoy,
  FileBox,
  FolderLock,
  Landmark,
  Scale,
  Percent,
  QrCode,
  Archive,
  BarChart3,
  HelpCircle,
  BookOpen,
  Calculator,
  Wallet,
  Coins,
  DollarSign,
  CheckSquare,
  Cpu,
  Wrench,
  LucideIcon,
} from 'lucide-react';

export interface NavItemConfig {
  key: string;
  label: string;
  route?: string;
  icon?: LucideIcon;
  iconName?: string;
  permissionKey?: string;
  badge?: string;
  children?: NavItemConfig[];
}

export interface NavSectionConfig {
  key: string;
  label: string;
  icon: LucideIcon;
  iconName: string;
  route?: string;
  permissionKey?: string;
  children?: NavItemConfig[];
}

/**
 * =========================================================================
 * UNIVERSAL ERP – FINALIZED 16-MODULE SIDEBAR NAVIGATION STRUCTURE
 * 1. Dashboard (Dashboard, Company Calendar)
 * 2. Suppliers & Purchase Management
 * 3. Inventory & Stock
 * 4. Products & Pricing
 * 5. Sales Management
 * 6. Leads Management (Separate Main Module)
 * 7. Customer Management (Separate Main Module)
 * 8. Invoice Management
 * 9. Payments & Banking (Customer Receipts, Cash & Bank, Bank Recon, Payment Reminders)
 * 10. HR & Employee Management (Salary Advance strictly inside Payroll Management)
 * 11. Finance & Accounting
 * 12. GST & Compliance
 * 13. Asset Management
 * 14. Reports & Analytics
 * 15. Operations & Desk
 * 16. Settings
 * =========================================================================
 */
export const SIDEBAR_NAVIGATION_CONFIG: NavSectionConfig[] = [
  // 1. Dashboard
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    iconName: 'LayoutDashboard',
    route: '/app/dashboard',
    permissionKey: 'dashboard.view',
  },

  // 2. Suppliers & Purchase Management
  {
    key: 'suppliers-purchase-management',
    label: 'Suppliers & Purchase Management',
    icon: ShoppingCart,
    iconName: 'ShoppingCart',
    permissionKey: 'purchases.view',
    children: [
      { key: 'pur-suppliers-master', label: 'Suppliers Master', route: '/app/sales/suppliers', icon: Users, permissionKey: 'purchases.suppliers' },
      { key: 'pur-overview', label: 'Purchase Overview', route: '/app/sales/purchases', icon: BarChart3, permissionKey: 'purchases.overview' },
      { key: 'pur-requisitions', label: 'Purchase Requisitions', route: '/app/sales/purchase-requisitions', icon: FileText, permissionKey: 'purchases.requisitions' },
      { key: 'pur-orders', label: 'Purchase Orders', route: '/app/sales/purchase-orders', icon: ShoppingCart, permissionKey: 'purchases.orders' },
      { key: 'pur-grn', label: 'Goods Received Notes (GRN)', route: '/app/sales/grn', icon: FileCheck, permissionKey: 'purchases.grn' },
      { key: 'pur-ledger', label: 'Supplier Ledger', route: '/app/sales/purchase-bills', icon: BookOpen, permissionKey: 'purchases.bills' },
      { key: 'pur-payments', label: 'Supplier Payments', route: '/app/purchases/payments', icon: CreditCard, permissionKey: 'purchases.payments' },
      { key: 'pur-returns', label: 'Purchase Returns', route: '/app/sales/purchase-returns', icon: Undo2, permissionKey: 'purchases.returns' },
      { key: 'pur-analytics', label: 'Purchase Analytics', route: '/app/sales/purchase-analytics', icon: TrendingUp, permissionKey: 'purchases.analytics' },
    ],
  },

  // 3. Inventory & Stock
  {
    key: 'inventory-management',
    label: 'Inventory & Stock',
    icon: Boxes,
    iconName: 'Boxes',
    permissionKey: 'inventory.view',
    children: [
      { key: 'inv-overview', label: 'Inventory Overview', route: '/app/sales/inventory', icon: BarChart3, permissionKey: 'inventory.overview' },
      { key: 'inv-stock-mgmt', label: 'Stock Master', route: '/app/sales/stock-management', icon: Boxes, permissionKey: 'inventory.stock' },
      { key: 'inv-stock-in', label: 'Stock In', route: '/app/sales/stock-in', icon: Layers, permissionKey: 'inventory.stock_in' },
      { key: 'inv-stock-out', label: 'Stock Out', route: '/app/sales/stock-out', icon: Layers, permissionKey: 'inventory.stock_out' },
      { key: 'inv-stock-ledger', label: 'Stock Ledger', route: '/app/sales/stock-ledger', icon: BookOpen, permissionKey: 'inventory.ledger' },
      { key: 'inv-adjustments', label: 'Stock Adjustments', route: '/app/sales/stock-adjustments', icon: SlidersHorizontal, permissionKey: 'inventory.adjustments' },
      { key: 'inv-transfers', label: 'Stock Transfers', route: '/app/sales/stock-transfers', icon: Truck, permissionKey: 'inventory.transfers' },
      { key: 'inv-batch-serial', label: 'Batch & Serial Tracking', route: '/app/sales/batch-serial', icon: Layers, permissionKey: 'inventory.batch' },
      { key: 'inv-warehouses', label: 'Warehouse & Bin Management', route: '/app/sales/warehouses', icon: Building2, permissionKey: 'inventory.warehouses' },
      { key: 'inv-expiry', label: 'Expiry Tracking', route: '/app/sales/expiry-tracking', icon: Clock, permissionKey: 'inventory.expiry' },
      { key: 'inv-reorder', label: 'Reorder Levels & Low Stock', route: '/app/sales/low-stock-alerts', icon: ShieldAlert, permissionKey: 'inventory.reorder' },
      { key: 'inv-barcodes', label: 'Barcode & Labels', route: '/app/sales/barcodes', icon: QrCode, permissionKey: 'inventory.barcodes' },
      { key: 'inv-valuation-audits', label: 'Stock Valuation & Audits', route: '/app/sales/inventory-reports', icon: FileSpreadsheet, permissionKey: 'inventory.valuation' },
    ],
  },

  // 4. Products & Pricing
  {
    key: 'products-pricing',
    label: 'Products & Pricing',
    icon: Package,
    iconName: 'Package',
    permissionKey: 'products.view',
    children: [
      { key: 'products-all', label: 'All Products', route: '/app/sales/products', icon: Package, permissionKey: 'products.all' },
      { key: 'products-brands', label: 'Brand Management', route: '/app/sales/brands', icon: Award, permissionKey: 'products.brands' },
      { key: 'products-categories', label: 'Product Categories', route: '/app/sales/product-categories', icon: Boxes, permissionKey: 'products.categories' },
      { key: 'products-pricing-rules', label: 'Price Lists & Discount Rules', route: '/app/sales/price-lists', icon: Receipt, permissionKey: 'products.pricing' },
      { key: 'products-hsn-tax', label: 'HSN & Tax Mapping', route: '/app/settings/tax?tab=hsn', icon: Percent, permissionKey: 'products.hsn' },
    ],
  },

  // 5. Sales Management
  {
    key: 'sales-management',
    label: 'Sales Management',
    icon: TrendingUp,
    iconName: 'TrendingUp',
    permissionKey: 'sales.view',
    children: [
      { key: 'sales-overview', label: 'Sales Overview', route: '/app/sales/overview', icon: BarChart3, permissionKey: 'sales.overview' },
      { key: 'sales-pos', label: 'POS Billing', route: '/app/sales/pos', icon: ShoppingCart, permissionKey: 'sales.pos' },
      { key: 'sales-pipeline', label: 'Sales Pipeline', route: '/app/crm/pipeline', icon: TrendingUp, permissionKey: 'crm.pipeline' },
      { key: 'sales-quotations', label: 'Quotations', route: '/app/sales/quotations', icon: FileText, permissionKey: 'sales.quotations' },
      { key: 'sales-orders', label: 'Sales Orders', route: '/app/sales/orders', icon: ShoppingBag, permissionKey: 'sales.orders' },
      { key: 'sales-delivery', label: 'Delivery Challans', route: '/app/delivery/overview', icon: Truck, permissionKey: 'sales.delivery' },
      { key: 'sales-returns', label: 'Sales Returns', route: '/app/sales/returns', icon: Undo2, permissionKey: 'sales.returns' },
      { key: 'sales-credit-limits', label: 'Customer Credit Limits', route: '/app/customers?tab=credit', icon: CreditCard, permissionKey: 'customers.credit' },
      { key: 'sales-targets', label: 'Sales Targets & Analytics', route: '/app/sales/targets', icon: Target, permissionKey: 'sales.targets' },
    ],
  },

  // 6. Leads Management (Independent Module)
  {
    key: 'leads-management',
    label: 'Leads Management',
    route: '/app/crm/leads',
    icon: Target,
    iconName: 'Target',
    permissionKey: 'crm.leads',
    children: [
      { key: 'lead-overview', label: 'Leads Overview', route: '/app/sales/crm', icon: BarChart3, permissionKey: 'crm.leads' },
      { key: 'lead-all', label: 'Leads & Enquiries', route: '/app/crm/leads', icon: Users, permissionKey: 'crm.leads' },
      { key: 'lead-follow-ups', label: 'Lead Follow-ups', route: '/app/crm/follow-ups', icon: Clock, permissionKey: 'crm.leads' },
      { key: 'lead-sources', label: 'Lead Sources', route: '/app/sales/lead-sources', icon: Target, permissionKey: 'crm.leads' },
      { key: 'lead-conversion', label: 'Lead Conversion', route: '/app/sales/lead-conversion', icon: TrendingUp, permissionKey: 'crm.leads' },
    ],
  },

  // 7. Customer Management (Independent Module)
  {
    key: 'customer-management',
    label: 'Customer Management',
    route: '/app/customers',
    icon: Users,
    iconName: 'Users',
    permissionKey: 'customers.view',
    children: [
      { key: 'cust-overview', label: 'Customer Overview', route: '/app/customers?tab=overview', icon: BarChart3, permissionKey: 'customers.view' },
      { key: 'cust-list', label: 'Customer Master', route: '/app/customers', icon: Users, permissionKey: 'customers.view' },
      { key: 'cust-ledger', label: 'Customer Ledger', route: '/app/customers/activities', icon: BookOpen, permissionKey: 'customers.history' },
      { key: 'cust-follow-ups', label: 'Customer Follow-ups', route: '/app/customers/follow-ups', icon: Clock, permissionKey: 'customers.view' },
      { key: 'cust-groups', label: 'Customer Groups', route: '/app/customers/groups', icon: Building2, permissionKey: 'customers.view' },
    ],
  },

  // 8. Invoice Management
  {
    key: 'invoices-management',
    label: 'Invoice Management',
    icon: Receipt,
    iconName: 'Receipt',
    permissionKey: 'sales.invoices',
    children: [
      { key: 'inv-all-sales', label: 'Sales Invoices', route: '/app/sales/invoices', icon: Receipt, permissionKey: 'sales.invoices' },
      { key: 'inv-proforma', label: 'Proforma Invoices', route: '/app/sales/proforma-invoices', icon: FileSpreadsheet, permissionKey: 'sales.proforma' },
      { key: 'inv-credit-notes', label: 'Credit Notes', route: '/app/finance/credit-notes', icon: Undo2, permissionKey: 'sales.credit_notes' },
      { key: 'inv-debit-notes', label: 'Debit Notes', route: '/app/finance/debit-notes', icon: FileText, permissionKey: 'sales.debit_notes' },
      { key: 'inv-templates', label: 'Invoice Templates', route: '/app/finance/invoice-templates', icon: Palette, permissionKey: 'sales.templates' },
    ],
  },

  // 9. Payments (Dashboard, Money Receivable, Money Payable, Cash & Bank)
  {
    key: 'payments-banking',
    label: 'Payments',
    icon: CreditCard,
    iconName: 'CreditCard',
    permissionKey: 'sales.receipts',
    children: [
      { key: 'pay-dashboard', label: 'Payments Dashboard', route: '/app/payments/dashboard', icon: LayoutDashboard, permissionKey: 'sales.receipts' },
      { key: 'pay-receivable', label: 'Money Receivable', route: '/app/payments/receivable', icon: ArrowDownLeft, permissionKey: 'sales.receipts' },
      { key: 'pay-payable', label: 'Money Payable', route: '/app/payments/payable', icon: ArrowUpRight, permissionKey: 'purchases.payments' },
      { key: 'pay-cash-bank', label: 'Cash & Bank Balances', route: '/app/finance/bank-cash', icon: Landmark, permissionKey: 'finance.cash_bank' },
      { key: 'pay-bank-recon', label: 'Bank Reconciliation', route: '/app/finance/bank-reconciliation', icon: CheckCircle, permissionKey: 'finance.bank_recon' },
    ],
  },

  // 10. HR & Employee Management (Salary Advance strictly inside Payroll Management)
  {
    key: 'hr-employee-management',
    label: 'HR & Employee Management',
    icon: UserCheck,
    iconName: 'UserCheck',
    permissionKey: 'hr.view',
    children: [
      { key: 'hr-employees', label: 'Employees Master', route: '/app/hr/employees', icon: Users, permissionKey: 'hr.employees' },
      { key: 'hr-attendance', label: 'Attendance, Shifts & Holidays', route: '/app/hr/attendance', icon: CheckCircle, permissionKey: 'hr.attendance' },
      { key: 'hr-employee-attendance', label: 'Employee Attendance', route: '/app/hr/employee-attendance', icon: UserCheck, permissionKey: 'hr.attendance' },
      { key: 'hr-payroll', label: 'Payroll Management', route: '/app/hr/payroll', icon: CreditCard, permissionKey: 'hr.payroll' },
      { key: 'hr-recruitment', label: 'Recruitment & Onboarding', route: '/app/hr/recruitment', icon: Briefcase, permissionKey: 'hr.recruitment' },
      { key: 'hr-expenses', label: 'Expense Claims & Advances', route: '/app/hr/expenses', icon: Receipt, permissionKey: 'hr.expenses' },
      { key: 'hr-performance', label: 'Performance & KPI', route: '/app/hr/performance', icon: Target, permissionKey: 'hr.performance' },
      { key: 'hr-tasks', label: 'Task Management', route: '/app/hr/tasks', icon: CheckSquare, permissionKey: 'hr.employees' },
    ],
  },

  // 11. Finance & Accounting
  {
    key: 'finance-accounting',
    label: 'Finance & Accounting',
    icon: Building2,
    iconName: 'Building2',
    permissionKey: 'finance.view',
    children: [
      { key: 'fin-overview', label: 'Finance Overview', route: '/app/finance/dashboard', icon: BarChart3, permissionKey: 'finance.overview' },
      { key: 'fin-ar', label: 'Accounts Receivable (AR)', route: '/app/finance/receivables', icon: TrendingUp, permissionKey: 'finance.ar' },
      { key: 'fin-ap', label: 'Accounts Payable (AP)', route: '/app/finance/payables', icon: ShoppingBag, permissionKey: 'finance.ap' },
      { key: 'fin-debtors', label: 'Debtors Ageing', route: '/app/finance/debtors', icon: TrendingUp, permissionKey: 'finance.debtors' },
      { key: 'fin-creditors', label: 'Creditors Ageing', route: '/app/finance/creditors', icon: ShoppingBag, permissionKey: 'finance.creditors' },
      { key: 'fin-coa', label: 'Chart of Accounts', route: '/app/finance/chart-of-accounts', icon: FileSpreadsheet, permissionKey: 'finance.coa' },
      { key: 'fin-journal', label: 'Journal & Transaction Entries', route: '/app/finance/journal-entries', icon: BookOpen, permissionKey: 'finance.journal' },
      { key: 'fin-gl', label: 'General Ledger', route: '/app/finance/general-ledger', icon: FileSpreadsheet, permissionKey: 'finance.gl' },
      { key: 'fin-notes-ledger', label: 'Credit & Debit Notes Ledger', route: '/app/finance/notes', icon: Undo2, permissionKey: 'finance.notes' },
    ],
  },

  // 12. GST & Compliance
  {
    key: 'gst-compliance',
    label: 'GST & Compliance',
    route: '/app/finance/tax',
    icon: Receipt,
    iconName: 'Receipt',
    permissionKey: 'gst.view',
    children: [
      { key: 'gst-returns', label: 'GST Returns & Reports', route: '/app/finance/gst/reports', icon: BarChart3, permissionKey: 'gst.reports' },
      { key: 'gst-itc-recon', label: 'ITC Reconciliation', route: '/app/finance/gst/itc-reconciliation', icon: CheckCircle, permissionKey: 'gst.itc' },
      { key: 'gst-ewaybill', label: 'E-Way Bill', route: '/app/finance/gst/e-way-bill', icon: Truck, permissionKey: 'gst.ewaybill' },
      { key: 'gst-tds-tcs', label: 'TDS & TCS', route: '/app/finance/tax?tab=tds_tcs', icon: Scale, permissionKey: 'gst.tds_tcs' },
    ],
  },

  // 13. Asset Management
  {
    key: 'asset-management',
    label: 'Asset Management',
    icon: Layers,
    iconName: 'Layers',
    permissionKey: 'assets.view',
    children: [
      { key: 'asset-overview', label: 'Asset Overview', route: '/app/assets/register', icon: Boxes, permissionKey: 'assets.overview' },
      { key: 'asset-categories', label: 'Asset Categories', route: '/app/assets/categories', icon: Layers, permissionKey: 'assets.categories' },
      { key: 'asset-allocation', label: 'Asset Allocation', route: '/app/assets/allocation', icon: UserCheck, permissionKey: 'assets.allocation' },
      { key: 'asset-transfers', label: 'Asset Transfers', route: '/app/assets/transfers', icon: Truck, permissionKey: 'assets.transfers' },
      { key: 'asset-maintenance', label: 'Asset Maintenance', route: '/app/assets/maintenance', icon: SlidersHorizontal, permissionKey: 'assets.maintenance' },
      { key: 'asset-disposal', label: 'Depreciation & Disposal', route: '/app/assets/disposal', icon: Undo2, permissionKey: 'assets.disposal' },
    ],
  },

  // 14. Reports & Analytics
  {
    key: 'reports-analytics',
    label: 'Reports & Analytics',
    icon: BarChart3,
    iconName: 'BarChart3',
    permissionKey: 'reports.view',
    children: [
      { key: 'rep-sales', label: 'Sales Reports', route: '/app/reports/sales', icon: TrendingUp, permissionKey: 'reports.sales' },
      { key: 'rep-purchase', label: 'Purchase Reports', route: '/app/reports/purchase', icon: ShoppingCart, permissionKey: 'reports.purchase' },
      { key: 'rep-inventory', label: 'Inventory Reports', route: '/app/reports/inventory', icon: Boxes, permissionKey: 'reports.inventory' },
      { key: 'rep-customers', label: 'Customer Reports', route: '/app/reports/customers', icon: Users, permissionKey: 'reports.customers' },
      { key: 'rep-financial', label: 'Financial Reports', route: '/app/reports/financial', icon: CreditCard, permissionKey: 'reports.financial' },
      { key: 'rep-outstanding', label: 'Outstanding Reports', route: '/app/reports/outstanding', icon: FileText, permissionKey: 'reports.outstanding' },
      { key: 'rep-hr', label: 'HR Reports', route: '/app/reports/hr', icon: UserCheck, permissionKey: 'reports.hr' },
      { key: 'rep-custom', label: 'Custom Report Builder', route: '/app/reports/custom-builder', icon: FileSpreadsheet, permissionKey: 'reports.custom' },
    ],
  },

  // 15. Operations & Desk
  {
    key: 'operations-desk',
    label: 'Operations & Desk',
    icon: ShieldCheck,
    iconName: 'ShieldCheck',
    permissionKey: 'operations.view',
    children: [
      { key: 'dash-calendar', label: 'Company Calendar', route: '/app/calendar', icon: Calendar, permissionKey: 'calendar.view' },
      { key: 'op-approvals', label: 'Approval Workflows', route: '/app/approvals', icon: ShieldCheck, permissionKey: 'operations.approvals' },
      { key: 'op-documents', label: 'Document Vault', route: '/app/documents', icon: FolderLock, permissionKey: 'operations.documents' },
    ],
  },

  // 16. Settings
  {
    key: 'settings',
    label: 'Settings',
    icon: SlidersHorizontal,
    iconName: 'SlidersHorizontal',
    permissionKey: 'settings.view',
    children: [
      { key: 'set-company', label: 'Company Profile', route: '/app/settings', icon: Briefcase, permissionKey: 'settings.company' },
      { key: 'set-branches', label: 'Branch Management', route: '/app/settings/branches', icon: MapPin, permissionKey: 'settings.branches' },
      { key: 'set-users', label: 'User Management', route: '/app/settings/users', icon: UserCheck, permissionKey: 'settings.users' },
      { key: 'set-roles', label: 'Roles & Permissions', route: '/app/settings/roles', icon: ShieldAlert, permissionKey: 'settings.roles' },
      { key: 'set-tax', label: 'Tax Settings (GST)', route: '/app/settings/tax', icon: Receipt, permissionKey: 'settings.tax' },
      { key: 'set-payment', label: 'Payment Settings', route: '/app/settings/payments', icon: CreditCard, permissionKey: 'settings.payments' },
      { key: 'set-notifications', label: 'Notification Settings', route: '/app/settings/notifications', icon: MessageSquare, permissionKey: 'settings.notifications' },
      { key: 'set-audit', label: 'Audit Logs', route: '/app/settings/audit-logs', icon: History, permissionKey: 'settings.audit' },
    ],
  },
];

/**
 * Filter navigation items based on user role, granular permissions, dynamic applicability settings,
 * and business type (Retail, Wholesale, IT Sales, Manufacturing).
 */
export function getFilteredNavigation(userRole?: string, userPermissions?: string[]): NavSectionConfig[] {
  // Read business type from storage or selected company
  let activeBusinessType = 'Complete';
  try {
    const stored = localStorage.getItem('universal_erp_selected_business_type');
    if (stored) {
      activeBusinessType = stored;
    } else {
      const compId = localStorage.getItem('universal_erp_company_id_v2');
      const compsStr = localStorage.getItem('universal_erp_companies_v2');
      if (compsStr) {
        const comps = JSON.parse(compsStr);
        const comp = comps.find((c: any) => c.id === compId) || comps[0];
        const bType = (comp?.businessType || '').toLowerCase();
        if (bType.includes('retail')) activeBusinessType = 'Retail';
        else if (bType.includes('wholesale')) activeBusinessType = 'Wholesale';
        else if (bType.includes('manufacturing')) activeBusinessType = 'Manufacturing';
        else if (bType.includes('it')) activeBusinessType = 'IT Sales';
      }
    }
  } catch {
    // fallback
  }

  // Read GST dynamic module toggles from storage
  let isEInvoiceOn = false;
  let isEWayBillOn = true;
  try {
    const einv = localStorage.getItem('erp_gst_einvoice_applicable');
    if (einv !== null) isEInvoiceOn = JSON.parse(einv);

    const eway = localStorage.getItem('erp_gst_eway_applicable');
    if (eway !== null) {
      isEWayBillOn = JSON.parse(eway);
    } else {
      isEWayBillOn = !activeBusinessType.toLowerCase().includes('retail');
    }
  } catch {
    // fallback
  }

  const applyBusinessAndGstFilters = (sections: NavSectionConfig[]): NavSectionConfig[] => {
    const bTypeLower = activeBusinessType.toLowerCase();

    return sections
      .filter((sec) => {
        // Manufacturing section is permanently removed per user request
        if (sec.key === 'manufacturing-management') {
          return false;
        }

        return true;
      })
      .map((sec) => {
        if (!sec.children) return sec;

        // Dynamic child filtering per business type:
        let filteredChildren = sec.children;

        if (sec.key === 'sales-management') {
          if (bTypeLower.includes('wholesale')) {
            // Wholesale prioritizes quotations, bulk orders, invoices, receipts; hide POS
            filteredChildren = filteredChildren.filter((ch) => ch.key !== 'sales-pos');
          }
        }

        if (sec.key === 'gst-compliance') {
          filteredChildren = filteredChildren.filter((ch) => {
            if (ch.key === 'gst-einvoice' && !isEInvoiceOn) return false;
            if (ch.key === 'gst-ewaybill' && !isEWayBillOn) return false;
            return true;
          });
        }

        return { ...sec, children: filteredChildren };
      })
      .filter((sec) => !sec.children || sec.children.length > 0);
  };

  // Super Admins or Admins have access to permitted modules
  if (!userRole || userRole === 'SUPER_ADMIN' || userRole === 'Admin') {
    return applyBusinessAndGstFilters(SIDEBAR_NAVIGATION_CONFIG);
  }

  // Filter based on assigned permission keys if available
  if (userPermissions && userPermissions.length > 0) {
    const roleFiltered = SIDEBAR_NAVIGATION_CONFIG.filter((section) => {
      if (section.permissionKey && !userPermissions.includes(section.permissionKey)) {
        return false;
      }
      return true;
    }).map((section) => {
      if (!section.children) return section;
      const validChildren = section.children.filter((item) => {
        return !item.permissionKey || userPermissions.includes(item.permissionKey);
      });
      return { ...section, children: validChildren };
    }).filter((section) => !section.children || section.children.length > 0);

    return applyBusinessAndGstFilters(roleFiltered);
  }

  return applyBusinessAndGstFilters(SIDEBAR_NAVIGATION_CONFIG);
}
