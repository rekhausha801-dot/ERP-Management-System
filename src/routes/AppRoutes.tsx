import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { SuperAdminLayout } from '../layouts/SuperAdminLayout';

// Public & Auth Pages
import { SalesErpRegisterPage } from '../pages/auth/SalesErpRegisterPage';
import { SalesErpLoginPage } from '../pages/auth/SalesErpLoginPage';
import { SalesSuperAdminRegisterPage } from '../pages/auth/SalesSuperAdminRegisterPage';
import { Login } from '../pages/auth/Login';
import { ForgotPassword } from '../pages/auth/ForgotPassword';
import { ResetPassword } from '../pages/auth/ResetPassword';
import { FirstLoginChangePasswordPage } from '../pages/auth/FirstLoginChangePasswordPage';

// Super Admin Pages
import { SuperAdminDashboard } from '../pages/superadmin/SuperAdminDashboard';
import { CompanyManagementPage as CompanyList } from '../pages/superadmin/CompanyManagementPage';
import { ErpPackageMatrixPage as ERPPlans } from '../pages/superadmin/ErpPackageMatrixPage';
import { SubscriptionManagementPage } from '../pages/superadmin/SubscriptionManagementPage';
import { UserManagementPage } from '../pages/superadmin/UserManagementPage';
import { RolesPermissionsPage } from '../pages/superadmin/RolesPermissionsPage';
import { PlatformSettingsPage } from '../pages/superadmin/AuditAndSettingsPages';

// Dashboards
import { UnifiedDashboard } from '../modules/common/dashboard/BothDashboard';
import { SalesDashboard } from '../modules/sales-erp/dashboard/SalesDashboard';
import { ServicesDashboard } from '../modules/services-erp/dashboard/ServicesDashboard';

// Sales Pages
import { SalesQuotationsPage } from '../pages/sales/SalesQuotationsPage';
import { SalesProformaInvoicesPage } from '../pages/sales/SalesProformaInvoicesPage';
import {
  SalesQuotationTemplatesPage,
  SalesOrdersPage,
  SalesOrderTrackingPage,
  SalesCommissionsPage,
  SalesTeamPage,
  SalesInvoicesPage as InvoicesPage,
  SalesPaymentsPage as PaymentsPage,
  SalesCustomersPage as CustomersPage,
  SalesProductsPage,
} from '../pages/sales/SalesPages';
import { SalesTargetsPage } from '../pages/sales/SalesTargetsPage';
import { SalesReturnsPage } from '../pages/sales/SalesReturnsPage';
import { SalesOverviewPage } from '../pages/sales/SalesOverviewPage';
import { ConfirmedSalesOrdersPage } from '../pages/sales/ConfirmedSalesOrdersPage';
import { PosSalesPage } from '../pages/sales/PosSalesPage';
import { PurchaseOverviewPage } from '../pages/purchases/PurchaseOverviewPage';
import { PurchaseOrdersPage } from '../pages/purchases/PurchaseOrdersPage';
import { PurchaseRequisitionsPage } from '../pages/purchases/PurchaseRequisitionsPage';
import { GoodsReceivedPage } from '../pages/purchases/GoodsReceivedPage';
import { SuppliersPage } from '../pages/purchases/SuppliersPage';
import { SupplierGroupsPage } from '../pages/purchases/SupplierGroupsPage';
import { SupplierContactsPage } from '../pages/purchases/SupplierContactsPage';
import { SupplierQuotationsPage } from '../pages/purchases/SupplierQuotationsPage';
import { RfqManagementPage } from '../pages/purchases/RfqManagementPage';
import { PurchaseReturnsPage } from '../pages/purchases/PurchaseReturnsPage';
import { PurchaseAnalyticsPage } from '../pages/purchases/PurchaseAnalyticsPage';
import { InvoiceTemplatesPage } from '../pages/billing/InvoiceTemplatesPage';
import { PaymentRemindersPage } from '../pages/billing/PaymentRemindersPage';
import { HrRecruitmentPage } from '../pages/hr/HrRecruitmentPage';
import { CustomReportBuilderPage } from '../pages/reports/CustomReportBuilderPage';
import { NotificationsRemindersPage } from '../pages/operations/NotificationsRemindersPage';
import { RoleBasedDashboardsPage } from '../pages/dashboard/RoleBasedDashboardsPage';
import { ManufacturingProductionPage } from '../pages/mfg/ManufacturingProductionPage';

// Inventory Management Pages
import { InventoryOverviewPage } from '../pages/inventory/InventoryOverviewPage';
import { StockManagementPage } from '../pages/inventory/StockManagementPage';
import { StockInPage } from '../pages/inventory/StockInPage';
import { StockOutPage } from '../pages/inventory/StockOutPage';
import { StockLedgerPage } from '../pages/inventory/StockLedgerPage';
import { StockTransfersPage } from '../pages/inventory/StockTransfersPage';
import { StockAdjustmentsPage } from '../pages/inventory/StockAdjustmentsPage';
import { LowStockAlertsPage } from '../pages/inventory/LowStockAlertsPage';
import { WarehouseManagementPage } from '../pages/inventory/WarehouseManagementPage';
import { BatchSerialTrackingPage } from '../pages/inventory/BatchSerialTrackingPage';
import { StockValuationPage } from '../pages/inventory/StockValuationPage';
import { InventoryAuditsPage } from '../pages/inventory/InventoryAuditsPage';
import { InventoryAnalyticsReportsPage } from '../pages/inventory/InventoryAnalyticsReportsPage';
import { ExpiryTrackingPage } from '../pages/inventory/ExpiryTrackingPage';
import { BarcodeLabelsPage } from '../pages/inventory/BarcodeLabelsPage';

// Product & Brand Management Pages
import { AllProductsPage } from '../pages/products/AllProductsPage';
import { BrandManagementPage } from '../pages/products/BrandManagementPage';
import { BrandWiseProductsPage } from '../pages/products/BrandWiseProductsPage';
import { ProductCategoriesPage } from '../pages/products/ProductCategoriesPage';
import { ProductPricingPage } from '../pages/products/ProductPricingPage';

// Invoicing, Billing, Creditors & Debtors Pages
import { AllInvoicesPage } from '../pages/billing/AllInvoicesPage';
import { CreateInvoicePage } from '../pages/billing/CreateInvoicePage';
import { CreditNotesPage } from '../pages/billing/CreditNotesPage';
import { DebitNotesPage } from '../pages/billing/DebitNotesPage';
import { UnifiedNotesPage } from '../pages/billing/UnifiedNotesPage';
import { PaymentsReceivedPage } from '../pages/billing/PaymentsReceivedPage';
import { PaymentsHubPage } from '../pages/billing/PaymentsHubPage';
import { PurchaseInvoicesBillsPage } from '../pages/purchases/PurchaseInvoicesBillsPage';
import { PaymentsMadePage } from '../pages/purchases/PaymentsMadePage';
import { ChartOfAccountsPage } from '../pages/finance/ChartOfAccountsPage';
import { BankReconciliationPage } from '../pages/finance/BankReconciliationPage';
import { AccountsReceivablePayablePage } from '../pages/finance/AccountsReceivablePayablePage';
import { EInvoicePage } from '../pages/gst/EInvoicePage';
import { EWayBillPage } from '../pages/gst/EWayBillPage';
import { GstReportsPage } from '../pages/gst/GstReportsPage';
import { ItcReconciliationPage } from '../pages/gst/ItcReconciliationPage';
import { HsnSummaryPage } from '../pages/gst/HsnSummaryPage';
import { GstDashboardPage } from '../pages/gst/GstDashboardPage';
import { InputTaxCreditPage } from '../pages/gst/InputTaxCreditPage';
import { GstRatesPage } from '../pages/gst/GstRatesPage';
import { CreditorsPage } from '../pages/billing/CreditorsPage';
import { DebtorsPage } from '../pages/billing/DebtorsPage';
import { OutstandingPayablesPage } from '../pages/billing/OutstandingPayablesPage';
import { OutstandingReceivablesPage } from '../pages/billing/OutstandingReceivablesPage';
import { CompanyProfileSettingsPage as SettingsPage } from '../pages/settings/CompanySettingsPages';
import { AdminProfilePage } from '../pages/profile/AdminProfilePage';
import { TaxConfigurationPage } from '../pages/settings/TaxConfigurationPage';
import { NotificationSettingsPage } from '../pages/settings/NotificationSettingsPage';
import { BranchManagementPage } from '../pages/settings/BranchManagementPage';
import { CompanyCalendarPage } from '../pages/calendar/CompanyCalendarPage';
import { CustomerManagementPage } from '../pages/customers/CustomerManagementPage';
import { CustomerGroupsPage } from '../pages/customers/CustomerGroupsPage';
import { CustomerContactsPage } from '../pages/customers/CustomerContactsPage';
import { CustomerActivitiesHistoryPage } from '../pages/customers/CustomerActivitiesHistoryPage';
import { CrmDashboardPage } from '../pages/crm/CrmDashboardPage';
import { CrmPipelinePage } from '../pages/crm/CrmPipelinePage';
import { LeadsListPage } from '../pages/crm/LeadsListPage';
import { LeadSourcesPage } from '../pages/crm/LeadSourcesPage';
import { LeadAssignmentsPage } from '../pages/crm/LeadAssignmentsPage';
import { EnquiriesListPage } from '../pages/crm/EnquiriesListPage';
import { SalesActivitiesPage } from '../pages/crm/SalesActivitiesPage';
import { CentralFollowUpsPage } from '../pages/crm/CentralFollowUpsPage';
import { JournalAndEntriesPage } from '../pages/finance/JournalAndEntriesPage';


// Service Pages
import {
  ServiceTicketsPage,
  ServiceOrdersPage,
  ServiceJobsPage,
  ServiceTechniciansPage,
  ServiceSchedulingPage,
  ServiceAmcPage,
  ServiceWarrantyPage,
  ServiceSparesPage,
  ServiceBillingPage,
  ServiceFeedbackPage,
  ServiceReportsPage,
} from '../pages/service/ServicePages';
import { ServiceQuotationsPage } from '../pages/service/ServiceQuotationsPage';
import { CustomerServiceRequestsPage } from '../pages/service/CustomerServiceRequestsPage';
import { ServiceEnquiriesPage } from '../pages/service/ServiceEnquiriesPage';
import { ComplaintManagementPage } from '../pages/service/ComplaintManagementPage';
import { ServiceTrackingPage } from '../pages/service/ServiceTrackingPage';
import { SlaManagementPage } from '../pages/service/SlaManagementPage';
import { OfficeStaffPortalPage } from '../pages/service/OfficeStaffPortalPage';
import {
  ServiceAllEmployeesPage,
  ServiceAddEmployeePage,
  ServiceDepartmentsPage,
  ServiceDesignationsPage,
  ServiceLeaveManagementPage,
  ServicePfManagementPage,
  ServiceAttendancePage,
  ServicePayrollPage,
} from '../pages/service/employee';
import {
  ServiceInventoryDashboardPage,
  ServiceStockInOutPage,
  ServiceStockAdjustmentPage,
  ServiceLowStockAlertsPage,
  ServiceSuppliersPage,
  ServicePurchaseOrdersPage,
  ServiceStockHistoryPage,
  ServiceWisePartsUsagePage,
} from '../pages/service/inventory';

import {
  ServicePurchaseDashboardPage,
  ServicePurchaseRequisitionPage,
  ServicePurchaseApprovalsPage,
  ServiceGoodsReceivedPage,
  ServicePurchaseReturnsPage,
  ServiceSupplierPaymentsPage,
  ServicePurchaseReportsPage,
} from '../pages/service/purchases';

// Generic Active Module Viewer for dynamic features
import { GenericModuleView } from '../pages/GenericModuleView';

// Dedicated Sub-Portals
import { CustomerPortal } from '../pages/portals/CustomerPortal';
import { SupplierPortal } from '../pages/portals/SupplierPortal';
import { EmployeePortal } from '../pages/portals/EmployeePortal';
import { FinanceBillingPage } from '../pages/finance/FinanceBillingPage';
import { FinanceDashboardPage } from '../pages/finance/FinanceDashboardPage';
import { ServiceIncomePage } from '../pages/finance/ServiceIncomePage';
import { ProfitLossPage } from '../pages/finance/ProfitLossPage';

// Reports & Analytics Suite (All 7 Dedicated Pages)
import {
  SalesReportsPage,
  PurchaseReportsPage,
  InventoryReportsPage,
  CustomerReportsPage,
  FinancialReportsPage,
  OutstandingReportsPage,
  HrReportsPage,
} from '../pages/reports';

// Asset Management Suite (All 8 Dedicated Pages)
import {
  AssetOverviewPage,
  AllAssetsPage,
  AssetCategoriesPage,
  AssetAllocationPage,
  AssetTransfersPage,
  AssetMaintenancePage,
  AssetDisposalPage,
  AssetHistoryPage,
} from '../pages/assets';

// Additional Enterprise Suite Pages
import { DeliveryManagementPage } from '../pages/delivery/DeliveryManagementPage';
import { ApprovalManagementPage } from '../pages/approvals/ApprovalManagementPage';
import { DocumentManagementPage } from '../pages/documents/DocumentManagementPage';
import { CommunicationTaskManagementPage } from '../pages/communication/CommunicationTaskManagementPage';

// Consolidated Employee & HR Management Pages
import { HrDashboardPage } from '../pages/hr/HrDashboardPage';
import { EmployeeManagementPage } from '../pages/hr/EmployeeManagementPage';
import { AddEmployeePage } from '../pages/hr/AddEmployeePage';
import { DepartmentsPage } from '../pages/hr/DepartmentsPage';
import { DesignationsPage } from '../pages/hr/DesignationsPage';
import { PfManagementPage } from '../pages/hr/PfManagementPage';
import { AttendanceManagementPage } from '../pages/hr/AttendanceManagementPage';
import { LeaveManagementPage } from '../pages/hr/LeaveManagementPage';
import { PayrollManagementPage as PayrollModuleManagementPage } from '../pages/payroll/PayrollManagementPage';
import { EmployeePayslipsPage } from '../pages/hr/EmployeePayslipsPage';
import { PayrollManagementPage as HrPayrollManagementPage } from '../pages/hr/PayrollManagementPage';
import { PayslipManagementPage } from '../pages/hr/PayslipManagementPage';
import { TaskManagementPage } from '../pages/hr/TaskManagementPage';
import { PerformanceManagementPage } from '../pages/hr/PerformanceManagementPage';
import { ExpenseManagementPage } from '../pages/hr/ExpenseManagementPage';
import { ExitManagementPage } from '../pages/hr/ExitManagementPage';
import { ServiceEmployeeExpensesPage } from '../pages/service/employee/ServiceEmployeeExpensesPage';
import { ServiceEmployeePersonalAttendancePage } from '../pages/service/employee/ServiceEmployeePersonalAttendancePage';
import { ServiceEmployeeSalaryPage } from '../pages/service/employee/ServiceEmployeeSalaryPage';
import { ServiceEmployeeLeavePage } from '../pages/service/employee/ServiceEmployeeLeavePage';
import { ServiceEmployeeRequestsPage } from '../pages/service/employee/ServiceEmployeeRequestsPage';
import { ServiceEmployeeAssignedServicesPage } from '../pages/service/employee/ServiceEmployeeAssignedServicesPage';
import { ServiceEmployeeReportsPage } from '../pages/service/employee/ServiceEmployeeReportsPage';
import { ServiceEmployeeProgressPage } from '../pages/service/employee/ServiceEmployeeProgressPage';

// Error Pages & Route Guard
import { ImportExportPage } from '../pages/settings/ImportExportPage';
import { NotFoundPage, UnauthorizedPage, ForbiddenPage } from '../pages/errors/ErrorPages';
import { ModuleAccessRoute } from './ModuleAccessRoute';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const SuperAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isSuperAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isSuperAdmin) return <Navigate to="/forbidden" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 0. Default Root & Sales Super Admin Login (Removed)
      <Route path="/" element={<Navigate to="/sales/login" replace />} />
      <Route path="/sales/login" element={<SalesSuperAdminLoginPage />} />
      <Route path="/sales/register" element={<SalesSuperAdminRegisterPage />} />
      <Route path="/sales/dashboard" element={<SuperAdminRoute><SuperAdminLayout /></SuperAdminRoute>}>
        <Route index element={<SuperAdminDashboard />} />
      </Route>
      */}
      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/sales/register" element={<SalesErpRegisterPage />} />
      <Route path="/sales/login" element={<SalesErpLoginPage />} />
      <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />

      {/* 1. Public Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/app/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/set-new-password" element={<FirstLoginChangePasswordPage />} />
      </Route>

      {/* 2. Error Routes */}
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      {/* 3. Super Admin Routes */}
      <Route
        path="/super-admin"
        element={
          <SuperAdminRoute>
            <SuperAdminLayout />
          </SuperAdminRoute>
        }
      >
        <Route index element={<Navigate to="/super-admin/dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="companies" element={<CompanyList />} />
        <Route path="packages" element={<ERPPlans />} />
        <Route path="subscriptions" element={<SubscriptionManagementPage />} />
        <Route path="users" element={<UserManagementPage />} />
        <Route path="roles" element={<RolesPermissionsPage />} />
        <Route path="reports" element={<GenericModuleView title="Platform Reports" />} />
        <Route path="audit-logs" element={<PlatformSettingsPage />} />
        <Route path="settings" element={<PlatformSettingsPage />} />
      </Route>

      {/* 4. Unified Company ERP Routes */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />

        {/* 01. BUSINESS OVERVIEW */}
        <Route path="dashboard" element={<UnifiedDashboard />} />
        <Route path="dashboard-overview" element={<UnifiedDashboard />} />
        <Route path="notifications" element={<GenericModuleView title="Notifications" />} />
        <Route path="calendar" element={<CompanyCalendarPage />} />

        {/* 02. CUSTOMER MANAGEMENT */}
        <Route path="customers" element={<CustomerManagementPage />} />
        <Route path="customers/groups" element={<CustomerGroupsPage />} />
        <Route path="customers/contacts" element={<CustomerContactsPage />} />
        <Route path="customers/activities" element={<CustomerActivitiesHistoryPage />} />
        <Route path="customers/follow-ups" element={<Navigate to="/app/sales/lead-follow-ups" replace />} />

        {/* 03. COMMUNICATION */}
        <Route path="communication/messages" element={<GenericModuleView title="Messages" />} />
        <Route path="communication/emails" element={<GenericModuleView title="Email History" />} />
        <Route path="communication/announcements" element={<GenericModuleView title="Announcements" />} />
        <Route path="communication/tasks" element={<Navigate to="/app/hr/tasks" replace />} />

        {/* 04. DOCUMENT MANAGEMENT */}
        <Route path="documents" element={<GenericModuleView title="Documents" />} />
        <Route path="documents/templates" element={<GenericModuleView title="Document Templates" />} />
        <Route path="documents/attachments" element={<GenericModuleView title="Attachments" />} />
        <Route path="documents/history" element={<GenericModuleView title="Document History" />} />

        {/* 05. SALES MANAGEMENT (SALES & COMPLETE) */}
        <Route path="sales/overview" element={<ModuleAccessRoute><SalesOverviewPage /></ModuleAccessRoute>} />
        <Route path="sales/dashboard" element={<ModuleAccessRoute><SalesDashboard /></ModuleAccessRoute>} />
        <Route path="sales/targets" element={<ModuleAccessRoute><SalesTargetsPage /></ModuleAccessRoute>} />
        <Route path="sales/performance" element={<ModuleAccessRoute><SalesTargetsPage /></ModuleAccessRoute>} />
        <Route path="sales/team" element={<ModuleAccessRoute><SalesTeamPage /></ModuleAccessRoute>} />
        <Route path="sales/commissions" element={<ModuleAccessRoute><SalesCommissionsPage /></ModuleAccessRoute>} />
        <Route path="sales/activities" element={<ModuleAccessRoute><SalesActivitiesPage /></ModuleAccessRoute>} />
        <Route path="sales/follow-ups" element={<ModuleAccessRoute><CentralFollowUpsPage /></ModuleAccessRoute>} />
        <Route path="sales/proforma-invoices" element={<ModuleAccessRoute><SalesProformaInvoicesPage /></ModuleAccessRoute>} />

        {/* 06. CRM MANAGEMENT (SALES & COMPLETE) */}
        <Route path="crm/leads" element={<ModuleAccessRoute><LeadsListPage /></ModuleAccessRoute>} />
        <Route path="crm/pipeline" element={<ModuleAccessRoute><CrmPipelinePage /></ModuleAccessRoute>} />
        <Route path="crm/follow-ups" element={<ModuleAccessRoute><CentralFollowUpsPage /></ModuleAccessRoute>} />
        <Route path="sales/crm" element={<ModuleAccessRoute><CrmDashboardPage /></ModuleAccessRoute>} />
        <Route path="sales/crm-pipeline" element={<ModuleAccessRoute><CrmPipelinePage /></ModuleAccessRoute>} />
        <Route path="sales/pipeline" element={<ModuleAccessRoute><CrmPipelinePage /></ModuleAccessRoute>} />
        <Route path="sales/leads" element={<ModuleAccessRoute><LeadsListPage /></ModuleAccessRoute>} />
        <Route path="sales/lead-sources" element={<ModuleAccessRoute><LeadSourcesPage /></ModuleAccessRoute>} />
        <Route path="sales/lead-assignments" element={<ModuleAccessRoute><LeadAssignmentsPage /></ModuleAccessRoute>} />
        <Route path="sales/lead-follow-ups" element={<ModuleAccessRoute><CentralFollowUpsPage /></ModuleAccessRoute>} />
        <Route path="sales/lead-conversion" element={<ModuleAccessRoute><CrmPipelinePage /></ModuleAccessRoute>} />

        <Route path="sales/enquiries" element={<ModuleAccessRoute><EnquiriesListPage /></ModuleAccessRoute>} />
        <Route path="sales/enquiry-assignments" element={<ModuleAccessRoute><GenericModuleView title="Enquiry Assignments" /></ModuleAccessRoute>} />
        <Route path="sales/enquiry-follow-ups" element={<ModuleAccessRoute><Navigate to="/app/sales/lead-follow-ups" replace /></ModuleAccessRoute>} />
        <Route path="sales/enquiry-status" element={<ModuleAccessRoute><GenericModuleView title="Enquiry Status" /></ModuleAccessRoute>} />

        <Route path="sales/quotations" element={<ModuleAccessRoute><SalesQuotationsPage /></ModuleAccessRoute>} />
        <Route path="sales/quotation-templates" element={<ModuleAccessRoute><SalesQuotationTemplatesPage /></ModuleAccessRoute>} />
        <Route path="sales/quotation-approvals" element={<ModuleAccessRoute><SalesQuotationsPage /></ModuleAccessRoute>} />
        <Route path="sales/quotation-history" element={<ModuleAccessRoute><SalesQuotationsPage /></ModuleAccessRoute>} />

        <Route path="sales/orders" element={<ModuleAccessRoute><ConfirmedSalesOrdersPage /></ModuleAccessRoute>} />
        <Route path="sales/order-approvals" element={<ModuleAccessRoute><SalesOrdersPage /></ModuleAccessRoute>} />
        <Route path="sales/order-tracking" element={<ModuleAccessRoute><SalesOrderTrackingPage /></ModuleAccessRoute>} />
        <Route path="sales/customers-mgmt" element={<ModuleAccessRoute><CustomerManagementPage /></ModuleAccessRoute>} />
        <Route path="payments/dashboard" element={<PaymentsHubPage defaultSection="dashboard" />} />
        <Route path="payments/receivable" element={<PaymentsHubPage defaultSection="receivable" />} />
        <Route path="payments/payable" element={<PaymentsHubPage defaultSection="payable" />} />
        <Route path="sales/payments-received" element={<ModuleAccessRoute><PaymentsReceivedPage /></ModuleAccessRoute>} />
        <Route path="sales/delivery-management" element={<ModuleAccessRoute><GenericModuleView title="Delivery Management" /></ModuleAccessRoute>} />
        <Route path="sales/returns" element={<ModuleAccessRoute><SalesReturnsPage /></ModuleAccessRoute>} />

        {/* 05. DELIVERY MANAGEMENT */}
        <Route path="delivery/overview" element={<ModuleAccessRoute><DeliveryManagementPage /></ModuleAccessRoute>} />
        <Route path="delivery/orders" element={<ModuleAccessRoute><GenericModuleView title="Delivery Orders" /></ModuleAccessRoute>} />
        <Route path="delivery/tracking" element={<ModuleAccessRoute><GenericModuleView title="Delivery Tracking" /></ModuleAccessRoute>} />
        <Route path="delivery/shipments" element={<ModuleAccessRoute><GenericModuleView title="Shipment Management" /></ModuleAccessRoute>} />
        <Route path="delivery/returns" element={<ModuleAccessRoute><GenericModuleView title="Delivery Returns" /></ModuleAccessRoute>} />

        {/* 06. CRM EXTENDED */}
        <Route path="sales/crm-pipeline" element={<ModuleAccessRoute><GenericModuleView title="CRM Pipeline" /></ModuleAccessRoute>} />
        <Route path="sales/supplier-groups" element={<ModuleAccessRoute><GenericModuleView title="Supplier Groups" /></ModuleAccessRoute>} />
        <Route path="sales/supplier-contacts" element={<ModuleAccessRoute><GenericModuleView title="Supplier Contacts" /></ModuleAccessRoute>} />

        {/* 09. FINANCE EXTENDED */}
        <Route path="finance/dashboard" element={<FinanceDashboardPage />} />
        <Route path="finance/billing" element={<FinanceBillingPage />} />

        {/* 14. REPORTS EXTENDED */}
        <Route path="reports/revenue" element={<GenericModuleView title="Revenue Reports" />} />
        <Route path="reports/quotations" element={<GenericModuleView title="Quotation Reports" />} />
        <Route path="reports/orders" element={<GenericModuleView title="Order Reports" />} />
        <Route path="reports/products" element={<GenericModuleView title="Product Reports" />} />
        <Route path="reports/inventory" element={<GenericModuleView title="Inventory Reports" />} />
        <Route path="reports/purchase" element={<GenericModuleView title="Purchase Reports" />} />

        {/* 07. SERVICE MANAGEMENT (SERVICE & COMPLETE) */}
        <Route path="services/dashboard" element={<ModuleAccessRoute><ServicesDashboard /></ModuleAccessRoute>} />
        <Route path="services/requests" element={<ModuleAccessRoute><CustomerServiceRequestsPage /></ModuleAccessRoute>} />
        <Route path="services/customer-request" element={<ModuleAccessRoute><CustomerServiceRequestsPage /></ModuleAccessRoute>} />
        <Route path="services/tickets" element={<ModuleAccessRoute><ServiceTicketsPage /></ModuleAccessRoute>} />
        <Route path="services/ticket-categories" element={<ModuleAccessRoute><GenericModuleView title="Ticket Categories" /></ModuleAccessRoute>} />
        <Route path="services/ticket-assignments" element={<ModuleAccessRoute><GenericModuleView title="Ticket Assignments" /></ModuleAccessRoute>} />
        <Route path="services/ticket-status" element={<ModuleAccessRoute><GenericModuleView title="Ticket Status" /></ModuleAccessRoute>} />
        <Route path="services/ticket-priorities" element={<ModuleAccessRoute><GenericModuleView title="Ticket Priorities" /></ModuleAccessRoute>} />
        <Route path="services/enquiries" element={<ModuleAccessRoute><ServiceEnquiriesPage /></ModuleAccessRoute>} />
        <Route path="services/quotations" element={<ModuleAccessRoute><ServiceQuotationsPage /></ModuleAccessRoute>} />
        <Route path="services/orders" element={<ModuleAccessRoute><ServiceOrdersPage /></ModuleAccessRoute>} />
        <Route path="services/jobs" element={<ModuleAccessRoute><ServiceJobsPage /></ModuleAccessRoute>} />
        <Route path="services/work-orders" element={<ModuleAccessRoute><ServiceJobsPage /></ModuleAccessRoute>} />
        <Route path="services/scheduling" element={<ModuleAccessRoute><ServiceSchedulingPage /></ModuleAccessRoute>} />
        <Route path="services/technicians" element={<ModuleAccessRoute><ServiceTechniciansPage /></ModuleAccessRoute>} />
        <Route path="services/technician-assignments" element={<ModuleAccessRoute><GenericModuleView title="Technician Assignment" /></ModuleAccessRoute>} />
        <Route path="services/visit-management" element={<ModuleAccessRoute><GenericModuleView title="Service Visits" /></ModuleAccessRoute>} />
        <Route path="services/job-cards" element={<ModuleAccessRoute><ServiceEmployeeProgressPage /></ModuleAccessRoute>} />
        <Route path="services/employee/work-progress" element={<ModuleAccessRoute><ServiceEmployeeProgressPage /></ModuleAccessRoute>} />
        <Route path="services/employee/progress" element={<ModuleAccessRoute><ServiceEmployeeProgressPage /></ModuleAccessRoute>} />
        <Route path="services/warranty" element={<ModuleAccessRoute><ServiceWarrantyPage /></ModuleAccessRoute>} />
        <Route path="services/amc" element={<ModuleAccessRoute><ServiceAmcPage /></ModuleAccessRoute>} />
        <Route path="services/service-contracts" element={<ModuleAccessRoute><GenericModuleView title="Service Contracts" /></ModuleAccessRoute>} />
        <Route path="services/preventive-maintenance" element={<ModuleAccessRoute><GenericModuleView title="Preventive Maintenance" /></ModuleAccessRoute>} />
        <Route path="services/complaints" element={<ModuleAccessRoute><ComplaintManagementPage /></ModuleAccessRoute>} />
        <Route path="services/tracking" element={<ModuleAccessRoute><ServiceTrackingPage /></ModuleAccessRoute>} />
        <Route path="services/completion" element={<ModuleAccessRoute><GenericModuleView title="Service Completion" /></ModuleAccessRoute>} />
        <Route path="services/sla-management" element={<ModuleAccessRoute><SlaManagementPage /></ModuleAccessRoute>} />
        <Route path="services/feedback" element={<ModuleAccessRoute><ServiceFeedbackPage /></ModuleAccessRoute>} />
        <Route path="services/history" element={<ModuleAccessRoute><GenericModuleView title="Service History" /></ModuleAccessRoute>} />
        <Route path="services/parts-consumption" element={<ModuleAccessRoute><ServiceWisePartsUsagePage /></ModuleAccessRoute>} />
        <Route path="services/spare-parts" element={<ModuleAccessRoute><ServiceSparesPage /></ModuleAccessRoute>} />
        <Route path="services/spares-parts" element={<ModuleAccessRoute><ServiceSparesPage /></ModuleAccessRoute>} />
        <Route path="services/billing" element={<ModuleAccessRoute><ServiceBillingPage /></ModuleAccessRoute>} />
        <Route path="services/service-invoices" element={<ModuleAccessRoute><GenericModuleView title="Service Invoices" /></ModuleAccessRoute>} />

        {/* Service Inventory Routes (Using service/inventory folder components) */}
        <Route path="services/inventory" element={<ModuleAccessRoute><ServiceInventoryDashboardPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/dashboard" element={<ModuleAccessRoute><ServiceInventoryDashboardPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/stock-in-out" element={<ModuleAccessRoute><ServiceStockInOutPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/stock-adjustments" element={<ModuleAccessRoute><ServiceStockAdjustmentPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/low-stock-alerts" element={<ModuleAccessRoute><ServiceLowStockAlertsPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/suppliers" element={<ModuleAccessRoute><ServiceSuppliersPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/purchase-orders" element={<ModuleAccessRoute><ServicePurchaseOrdersPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/stock-history" element={<ModuleAccessRoute><ServiceStockHistoryPage /></ModuleAccessRoute>} />
        <Route path="services/inventory/parts-usage" element={<ModuleAccessRoute><ServiceWisePartsUsagePage /></ModuleAccessRoute>} />
        <Route path="services/inventory/service-wise-parts" element={<ModuleAccessRoute><ServiceWisePartsUsagePage /></ModuleAccessRoute>} />

        {/* Service Purchase Management Routes (Dedicated 8 Suite Pages) */}
        <Route path="services/purchases" element={<ModuleAccessRoute><ServicePurchaseDashboardPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/dashboard" element={<ModuleAccessRoute><ServicePurchaseDashboardPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/requisitions" element={<ModuleAccessRoute><ServicePurchaseRequisitionPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/orders" element={<ModuleAccessRoute><ServicePurchaseOrdersPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/approvals" element={<ModuleAccessRoute><ServicePurchaseApprovalsPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/grn" element={<ModuleAccessRoute><ServiceGoodsReceivedPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/returns" element={<ModuleAccessRoute><ServicePurchaseReturnsPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/payments" element={<ModuleAccessRoute><ServiceSupplierPaymentsPage /></ModuleAccessRoute>} />
        <Route path="services/purchases/reports" element={<ModuleAccessRoute><ServicePurchaseReportsPage /></ModuleAccessRoute>} />

        {/* Dedicated Service HR Management Routes (Original HR Pages Restored for Service Admin) */}
        <Route path="services/employees" element={<Navigate to="/app/services/employee/all" replace />} />
        <Route path="services/employee" element={<Navigate to="/app/services/employee/all" replace />} />
        <Route path="services/employee/all" element={<ModuleAccessRoute><EmployeeManagementPage /></ModuleAccessRoute>} />
        <Route path="services/employee/add" element={<ModuleAccessRoute><AddEmployeePage /></ModuleAccessRoute>} />
        <Route path="services/employee/departments" element={<ModuleAccessRoute><DepartmentsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/designations" element={<ModuleAccessRoute><DesignationsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/leave" element={<ModuleAccessRoute><LeaveManagementPage /></ModuleAccessRoute>} />
        <Route path="services/employee/leaves" element={<ModuleAccessRoute><ServiceEmployeeLeavePage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-leave" element={<ModuleAccessRoute><ServiceEmployeeLeavePage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-leaves" element={<ModuleAccessRoute><ServiceEmployeeLeavePage /></ModuleAccessRoute>} />
        <Route path="services/employee/requests" element={<ModuleAccessRoute><ServiceEmployeeRequestsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-requests" element={<ModuleAccessRoute><ServiceEmployeeRequestsPage /></ModuleAccessRoute>} />
        <Route path="services/tasks" element={<ModuleAccessRoute><ServiceEmployeeAssignedServicesPage /></ModuleAccessRoute>} />
        <Route path="services/employee/assigned-services" element={<ModuleAccessRoute><ServiceEmployeeAssignedServicesPage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-assigned-services" element={<ModuleAccessRoute><ServiceEmployeeAssignedServicesPage /></ModuleAccessRoute>} />
        <Route path="services/reports" element={<ModuleAccessRoute><ServiceEmployeeReportsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/reports" element={<ModuleAccessRoute><ServiceEmployeeReportsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-reports" element={<ModuleAccessRoute><ServiceEmployeeReportsPage /></ModuleAccessRoute>} />
        <Route path="services/employee/pf" element={<ModuleAccessRoute><PfManagementPage /></ModuleAccessRoute>} />
        <Route path="services/employee/attendance" element={<ModuleAccessRoute><AttendanceManagementPage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-attendance" element={<ModuleAccessRoute><ServiceEmployeePersonalAttendancePage /></ModuleAccessRoute>} />
        <Route path="services/employee/payroll" element={<ModuleAccessRoute><ServicePayrollPage /></ModuleAccessRoute>} />
        <Route path="services/employee/payslips" element={<ModuleAccessRoute><PayslipManagementPage /></ModuleAccessRoute>} />
        <Route path="services/employee/payroll-processing" element={<ModuleAccessRoute><ServicePayrollPage /></ModuleAccessRoute>} />
        <Route path="services/employee/my-salary" element={<ModuleAccessRoute><ServiceEmployeeSalaryPage /></ModuleAccessRoute>} />
        <Route path="services/employee/expenses" element={<ModuleAccessRoute><ServiceEmployeeExpensesPage /></ModuleAccessRoute>} />
        <Route path="services/employee-management" element={<Navigate to="/app/services/employee/all" replace />} />
        <Route path="services/employeemanagement" element={<Navigate to="/app/services/employee/all" replace />} />
        <Route path="servics/employeemangement" element={<Navigate to="/app/services/employee/all" replace />} />
        <Route path="employee" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="employee/management" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="employees" element={<Navigate to="/app/hr/employees" replace />} />

        {/* 08. PROJECT MANAGEMENT */}
        <Route path="projects/overview" element={<GenericModuleView title="Project Overview" />} />
        <Route path="projects/list" element={<GenericModuleView title="Projects" />} />
        <Route path="projects/tasks" element={<GenericModuleView title="Project Tasks" />} />
        <Route path="projects/task-assignment" element={<GenericModuleView title="Task Assignment" />} />
        <Route path="projects/milestones" element={<GenericModuleView title="Project Milestones" />} />
        <Route path="projects/progress" element={<GenericModuleView title="Project Progress" />} />

        {/* 09. ASSET MANAGEMENT (ALL 8 DEDICATED SUITE PAGES) */}
        <Route path="assets" element={<Navigate to="/app/assets/overview" replace />} />
        <Route path="assets/overview" element={<AssetOverviewPage />} />
        <Route path="assets/register" element={<AllAssetsPage />} />
        <Route path="assets/categories" element={<AssetCategoriesPage />} />
        <Route path="assets/allocation" element={<AssetAllocationPage />} />
        <Route path="assets/transfers" element={<AssetTransfersPage />} />
        <Route path="assets/maintenance" element={<AssetMaintenancePage />} />
        <Route path="assets/disposal" element={<AssetDisposalPage />} />
        <Route path="assets/history" element={<AssetHistoryPage />} />

        {/* 08. PRODUCT MANAGEMENT */}
        <Route path="sales/products" element={<ModuleAccessRoute><AllProductsPage /></ModuleAccessRoute>} />
        <Route path="sales/brands" element={<ModuleAccessRoute><BrandManagementPage /></ModuleAccessRoute>} />
        <Route path="sales/brand-products" element={<ModuleAccessRoute><BrandWiseProductsPage /></ModuleAccessRoute>} />
        <Route path="sales/product-categories" element={<ModuleAccessRoute><ProductCategoriesPage /></ModuleAccessRoute>} />
        <Route path="sales/price-lists" element={<ModuleAccessRoute><ProductPricingPage /></ModuleAccessRoute>} />
        <Route path="sales/pricing" element={<ModuleAccessRoute><ProductPricingPage /></ModuleAccessRoute>} />
        <Route path="sales/rate-contracts" element={<ModuleAccessRoute><ProductPricingPage /></ModuleAccessRoute>} />
        <Route path="sales/discounts" element={<ModuleAccessRoute><ProductPricingPage /></ModuleAccessRoute>} />
        <Route path="sales/uom" element={<ModuleAccessRoute><GenericModuleView title="Units of Measurement" /></ModuleAccessRoute>} />

        {/* 11. INVENTORY MANAGEMENT (INTEGRATED ENTERPRISE SUITE) */}
        <Route path="mfg/production" element={<ModuleAccessRoute><ManufacturingProductionPage /></ModuleAccessRoute>} />
        <Route path="mfg/bom" element={<ModuleAccessRoute><ManufacturingProductionPage /></ModuleAccessRoute>} />
        <Route path="mfg/work-orders" element={<ModuleAccessRoute><ManufacturingProductionPage /></ModuleAccessRoute>} />
        <Route path="mfg/quality-control" element={<ModuleAccessRoute><ManufacturingProductionPage /></ModuleAccessRoute>} />
        <Route path="sales/inventory" element={<ModuleAccessRoute><InventoryOverviewPage /></ModuleAccessRoute>} />
        <Route path="inventory/dashboard" element={<ModuleAccessRoute><InventoryOverviewPage /></ModuleAccessRoute>} />
        <Route path="inventory/stock-in-out" element={<ModuleAccessRoute><ServiceStockInOutPage /></ModuleAccessRoute>} />
        <Route path="inventory/stock-adjustments" element={<ModuleAccessRoute><ServiceStockAdjustmentPage /></ModuleAccessRoute>} />
        <Route path="inventory/low-stock-alerts" element={<ModuleAccessRoute><ServiceLowStockAlertsPage /></ModuleAccessRoute>} />
        <Route path="inventory/suppliers" element={<ModuleAccessRoute><ServiceSuppliersPage /></ModuleAccessRoute>} />
        <Route path="inventory/purchase-orders" element={<ModuleAccessRoute><ServicePurchaseOrdersPage /></ModuleAccessRoute>} />
        <Route path="inventory/stock-history" element={<ModuleAccessRoute><ServiceStockHistoryPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-management" element={<ModuleAccessRoute><StockManagementPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-in" element={<ModuleAccessRoute><StockInPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-out" element={<ModuleAccessRoute><StockOutPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-ledger" element={<ModuleAccessRoute><StockLedgerPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-in-out" element={<ModuleAccessRoute><StockLedgerPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-transfers" element={<ModuleAccessRoute><StockTransfersPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-adjustments" element={<ModuleAccessRoute><StockAdjustmentsPage /></ModuleAccessRoute>} />
        <Route path="sales/warehouses" element={<ModuleAccessRoute><WarehouseManagementPage /></ModuleAccessRoute>} />
        <Route path="sales/batch-serial" element={<ModuleAccessRoute><BatchSerialTrackingPage /></ModuleAccessRoute>} />
        <Route path="sales/reorder-levels" element={<ModuleAccessRoute><LowStockAlertsPage /></ModuleAccessRoute>} />
        <Route path="sales/low-stock-alerts" element={<ModuleAccessRoute><LowStockAlertsPage /></ModuleAccessRoute>} />
        <Route path="sales/barcodes" element={<ModuleAccessRoute><BarcodeLabelsPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-valuation" element={<ModuleAccessRoute><StockValuationPage /></ModuleAccessRoute>} />
        <Route path="sales/inventory-audits" element={<ModuleAccessRoute><InventoryAuditsPage /></ModuleAccessRoute>} />
        <Route path="sales/inventory-reports" element={<ModuleAccessRoute><InventoryAnalyticsReportsPage /></ModuleAccessRoute>} />
        <Route path="sales/stock-history" element={<ModuleAccessRoute><StockLedgerPage /></ModuleAccessRoute>} />
        <Route path="sales/expiry-tracking" element={<ModuleAccessRoute><ExpiryTrackingPage /></ModuleAccessRoute>} />

        {/* 01. DASHBOARD */}
        <Route path="sales/dashboard" element={<SalesDashboard />} />
        <Route path="sales/dashboard/roles" element={<RoleBasedDashboardsPage />} />

        {/* 04. SALES MANAGEMENT */}
        <Route path="sales/pos" element={<ModuleAccessRoute><PosSalesPage /></ModuleAccessRoute>} />

        {/* 12. PURCHASE MANAGEMENT & SUPPLIERS */}
        <Route path="sales/purchases" element={<ModuleAccessRoute><PurchaseOverviewPage /></ModuleAccessRoute>} />
        <Route path="sales/purchase-orders" element={<ModuleAccessRoute><PurchaseOrdersPage /></ModuleAccessRoute>} />
        <Route path="sales/purchase-bills" element={<ModuleAccessRoute><PurchaseInvoicesBillsPage /></ModuleAccessRoute>} />
        <Route path="sales/payments-made" element={<ModuleAccessRoute><PaymentsMadePage /></ModuleAccessRoute>} />
        <Route path="sales/grn" element={<ModuleAccessRoute><GoodsReceivedPage /></ModuleAccessRoute>} />
        <Route path="sales/suppliers" element={<ModuleAccessRoute><SuppliersPage /></ModuleAccessRoute>} />
        <Route path="sales/supplier-groups" element={<ModuleAccessRoute><SupplierGroupsPage /></ModuleAccessRoute>} />
        <Route path="sales/supplier-contacts" element={<ModuleAccessRoute><SupplierContactsPage /></ModuleAccessRoute>} />
        <Route path="sales/purchase-requisitions" element={<ModuleAccessRoute><PurchaseRequisitionsPage /></ModuleAccessRoute>} />
        <Route path="sales/rfqs" element={<ModuleAccessRoute><RfqManagementPage /></ModuleAccessRoute>} />
        <Route path="sales/supplier-quotations" element={<ModuleAccessRoute><SupplierQuotationsPage /></ModuleAccessRoute>} />
        <Route path="sales/purchase-returns" element={<ModuleAccessRoute><PurchaseReturnsPage /></ModuleAccessRoute>} />
        <Route path="sales/purchase-analytics" element={<ModuleAccessRoute><PurchaseAnalyticsPage /></ModuleAccessRoute>} />
        <Route path="sales/supplier-payments" element={<ModuleAccessRoute><PaymentsMadePage /></ModuleAccessRoute>} />
        <Route path="purchases/payments" element={<ModuleAccessRoute><PaymentsMadePage /></ModuleAccessRoute>} />

        {/* 13. FINANCE & ACCOUNTS */}
        <Route path="billing" element={<AllInvoicesPage />} />
        <Route path="finance/invoices" element={<AllInvoicesPage />} />
        <Route path="finance/create-invoice" element={<CreateInvoicePage />} />
        <Route path="sales/create-invoice" element={<CreateInvoicePage />} />
        <Route path="sales/invoices" element={<AllInvoicesPage />} />
        <Route path="finance/chart-of-accounts" element={<ChartOfAccountsPage />} />
        <Route path="finance/bank-reconciliation" element={<BankReconciliationPage />} />
        <Route path="finance/ar-ap" element={<AccountsReceivablePayablePage />} />
        <Route path="finance/notes" element={<UnifiedNotesPage />} />
        <Route path="finance/credit-debit-notes" element={<UnifiedNotesPage />} />
        <Route path="finance/gst/e-invoice" element={<EInvoicePage />} />
        <Route path="finance/gst/e-way-bill" element={<EWayBillPage />} />
        <Route path="finance/gst/dashboard" element={<GstDashboardPage />} />
        <Route path="finance/gst/rates" element={<GstRatesPage />} />
        <Route path="finance/gst/itc" element={<InputTaxCreditPage />} />
        <Route path="finance/gst/itc-reconciliation" element={<ItcReconciliationPage />} />
        <Route path="finance/gst/hsn-summary" element={<Navigate to="/app/finance/gst/reports?tab=hsn" replace />} />
        <Route path="finance/gst/reports" element={<GstReportsPage />} />
        <Route path="finance/gst/returns" element={<Navigate to="/app/finance/gst/reports" replace />} />
        <Route path="finance/gst/gstr9" element={<Navigate to="/app/finance/gst/reports?tab=gstr9" replace />} />
        <Route path="finance/proforma-invoices" element={<GenericModuleView title="Proforma Invoices" />} />
        <Route path="finance/credit-notes" element={<CreditNotesPage />} />
        <Route path="finance/debit-notes" element={<DebitNotesPage />} />
        <Route path="finance/creditors" element={<CreditorsPage />} />
        <Route path="finance/debtors" element={<DebtorsPage />} />
        <Route path="finance/general-ledger" element={<GenericModuleView title="General Ledger" />} />
        <Route path="finance/journal-entries" element={<JournalAndEntriesPage />} />
        <Route path="finance/cash-flow" element={<GenericModuleView title="Cash Flow" />} />
        <Route path="finance/income" element={<ServiceIncomePage />} />
        <Route path="finance/balance-sheet" element={<GenericModuleView title="Balance Sheet" />} />
        <Route path="finance/invoice-templates" element={<InvoiceTemplatesPage />} />
        <Route path="finance/payment-reminders" element={<PaymentRemindersPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="finance/payment-history" element={<PaymentsReceivedPage />} />
        <Route path="finance/refunds" element={<GenericModuleView title="Refund Management" />} />
        <Route path="finance/reconciliation" element={<GenericModuleView title="Payment Reconciliation" />} />
        <Route path="finance/receivables" element={<OutstandingReceivablesPage />} />
        <Route path="finance/payables" element={<OutstandingPayablesPage />} />
        <Route path="finance/expenses" element={<ExpenseManagementPage />} />
        <Route path="finance/tax" element={<TaxConfigurationPage />} />
        <Route path="finance/bank-cash" element={<GenericModuleView title="Cash & Bank" />} />
        <Route path="finance/profit-loss" element={<ProfitLossPage />} />
        <Route path="billing/payments-received" element={<PaymentsReceivedPage />} />
        <Route path="billing/outstanding-receivables" element={<OutstandingReceivablesPage />} />
        <Route path="billing/history" element={<PaymentsReceivedPage />} />

        {/* 12. APPROVAL MANAGEMENT */}
        <Route path="approvals" element={<ApprovalManagementPage />} />
        <Route path="approvals/pending" element={<ApprovalManagementPage />} />
        <Route path="approvals/workflows" element={<ApprovalManagementPage />} />
        <Route path="approvals/history" element={<ApprovalManagementPage />} />

        {/* 14. ENTERPRISE DELIVERY, DOCUMENTS & COMMUNICATION */}
        <Route path="delivery" element={<DeliveryManagementPage />} />
        <Route path="delivery/overview" element={<DeliveryManagementPage />} />
        <Route path="documents" element={<DocumentManagementPage />} />
        <Route path="documents/overview" element={<DocumentManagementPage />} />
        <Route path="communication" element={<CommunicationTaskManagementPage />} />
        <Route path="communication/tasks" element={<CommunicationTaskManagementPage />} />
        <Route path="operations/notifications" element={<NotificationsRemindersPage />} />

        {/* 13. REPORTS & ANALYTICS (7 DEDICATED SUITE PAGES + CUSTOM BUILDER) */}
        <Route path="reports" element={<Navigate to="/app/reports/sales" replace />} />
        <Route path="reports/sales" element={<SalesReportsPage />} />
        <Route path="reports/purchase" element={<PurchaseReportsPage />} />
        <Route path="reports/inventory" element={<InventoryReportsPage />} />
        <Route path="reports/customers" element={<CustomerReportsPage />} />
        <Route path="reports/financial" element={<FinancialReportsPage />} />
        <Route path="reports/outstanding" element={<OutstandingReportsPage />} />
        <Route path="reports/hr" element={<HrReportsPage />} />
        <Route path="reports/custom-builder" element={<CustomReportBuilderPage />} />
        <Route path="reports/service" element={<GenericModuleView title="Service Reports" />} />
        <Route path="reports/activities" element={<GenericModuleView title="Activity Reports" />} />
        <Route path="reports/custom" element={<CustomReportBuilderPage />} />
        <Route path="reports/service-income" element={<ServiceIncomePage />} />
        <Route path="reports/expense" element={<ExpenseManagementPage />} />
        <Route path="reports/payment" element={<PaymentsReceivedPage />} />
        <Route path="reports/pending-payment" element={<OutstandingReceivablesPage />} />
        <Route path="reports/profit-loss" element={<ProfitLossPage />} />
        <Route path="reports/gst" element={<GstReportsPage />} />

        {/* 14. ENTERPRISE PORTALS */}
        <Route path="portal/customer" element={<CustomerPortal />} />
        <Route path="portal/office-staff" element={<OfficeStaffPortalPage />} />
        <Route path="portal/supplier" element={<SupplierPortal />} />
        <Route path="portal/technician" element={<EmployeePortal />} />

        {/* 15. EMPLOYEE & HR MANAGEMENT */}
        <Route path="hr/dashboard" element={<HrDashboardPage />} />
        <Route path="hr/employees" element={<EmployeeManagementPage />} />
        <Route path="hr/recruitment" element={<HrRecruitmentPage />} />
        <Route path="hr/attendance" element={<AttendanceManagementPage />} />
        <Route path="hr/employee-attendance" element={<AttendanceManagementPage defaultViewRole="employee" />} />
        <Route path="hr/leave" element={<LeaveManagementPage />} />
        <Route path="hr/payroll" element={<HrPayrollManagementPage />} />
        <Route path="hr/salary-advance" element={<Navigate to="/app/hr/payroll?tab=loans" replace />} />
        <Route path="payroll" element={<PayrollModuleManagementPage />} />
        <Route path="payroll/dashboard" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="payroll/processing" element={<Navigate to="/app/hr/payroll?tab=processing" replace />} />
        <Route path="payroll/payslips" element={<Navigate to="/app/hr/payroll?tab=payslips" replace />} />
        <Route path="hr/payslips" element={<EmployeePayslipsPage />} />
        <Route path="hr/tasks" element={<TaskManagementPage />} />
        <Route path="hr/performance" element={<PerformanceManagementPage />} />
        <Route path="hr/expenses" element={<ExpenseManagementPage />} />
        <Route path="hr/exit" element={<ExitManagementPage />} />

        {/* Backward-Compatible Submenu Aliases & Redirects for HR */}
        <Route path="hr/all-employees" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="hr/add-employee" element={<AddEmployeePage />} />
        <Route path="hr/employee-profiles" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="hr/departments" element={<DepartmentsPage />} />
        <Route path="hr/designations" element={<DesignationsPage />} />
        <Route path="hr/tax-statutory-deductions" element={<PfManagementPage />} />
        <Route path="hr/branch-allocation" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="hr/employee-documents" element={<Navigate to="/app/hr/employees" replace />} />
        <Route path="hr/employee-status" element={<Navigate to="/app/hr/employees" replace />} />

        <Route path="hr/attendance-dashboard" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/daily-attendance" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/checkin-checkout" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/manual-attendance" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/biometric-attendance" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/late-arrivals" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/early-checkouts" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/half-day-records" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/absentees" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/overtime-tracking" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/attendance-regularization" element={<Navigate to="/app/hr/attendance" replace />} />
        <Route path="hr/attendance-reports" element={<Navigate to="/app/hr/attendance" replace />} />

        <Route path="hr/apply-leave" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/leave-requests" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/leave-approval" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/leave-types" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/leave-balance" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/holiday-calendar" element={<Navigate to="/app/hr/leave" replace />} />
        <Route path="hr/leave-reports" element={<Navigate to="/app/hr/leave" replace />} />

        <Route path="hr/payroll-dashboard" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/salary-structure" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/employee-salary-setup" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/allowances" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/deductions" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/overtime-calculation" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/payroll-processing" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/monthly-salary-generation" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/payslip-generation" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/salary-payment" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/bonus-incentives" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/advance-salary" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/loan-management" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/arrears-adjustments" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/payroll-approval" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/tax-statutory-deductions" element={<Navigate to="/app/hr/payroll" replace />} />
        <Route path="hr/payroll-reports" element={<Navigate to="/app/hr/payroll" replace />} />

        <Route path="hr/task-dashboard" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/create-task" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/assign-tasks" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/my-tasks" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/team-tasks" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-priorities" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-categories" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-deadlines" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-progress" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-comments" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-reassignment" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/task-approval" element={<Navigate to="/app/hr/tasks" replace />} />
        <Route path="hr/completed-tasks" element={<Navigate to="/app/hr/tasks" replace />} />

        <Route path="hr/performance-dashboard" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/individual-performance" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/team-performance" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/sales-target-achievement" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/technician-job-performance" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/productivity-reports" element={<Navigate to="/app/hr/performance" replace />} />
        <Route path="hr/performance-reviews" element={<Navigate to="/app/hr/performance" replace />} />

        <Route path="hr/expense-claims" element={<Navigate to="/app/hr/expenses" replace />} />
        <Route path="hr/travel-allowances" element={<Navigate to="/app/hr/expenses" replace />} />
        <Route path="hr/fuel-expenses" element={<Navigate to="/app/hr/expenses" replace />} />
        <Route path="hr/reimbursements" element={<Navigate to="/app/hr/expenses" replace />} />
        <Route path="hr/expense-approvals" element={<Navigate to="/app/hr/expenses" replace />} />

        <Route path="hr/resignation-requests" element={<Navigate to="/app/hr/exit" replace />} />
        <Route path="hr/exit-approval" element={<Navigate to="/app/hr/exit" replace />} />
        <Route path="hr/notice-period-tracking" element={<Navigate to="/app/hr/exit" replace />} />
        <Route path="hr/fnf-settlement" element={<Navigate to="/app/hr/exit" replace />} />
        <Route path="hr/employee-history" element={<Navigate to="/app/hr/exit" replace />} />

        {/* 16. SETTINGS */}
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="settings/company" element={<SettingsPage />} />
        <Route path="settings/profile" element={<SettingsPage />} />
        <Route path="settings/company-profile" element={<SettingsPage />} />
        <Route path="settings/branches" element={<BranchManagementPage />} />
        <Route path="settings/users" element={<UserManagementPage />} />
        <Route path="settings/roles" element={<RolesPermissionsPage />} />
        <Route path="settings/modules" element={<ERPPlans />} />
        <Route path="settings/subscription" element={<SubscriptionManagementPage />} />
        <Route path="settings/tax" element={<TaxConfigurationPage />} />
        <Route path="settings/payments" element={<GenericModuleView title="Payment Settings" />} />
        <Route path="settings/notifications" element={<NotificationSettingsPage />} />
        <Route path="settings/integrations" element={<GenericModuleView title="Integrations" />} />
        <Route path="settings/import-export" element={<ImportExportPage />} />
        <Route path="settings/audit-logs" element={<GenericModuleView title="Audit Logs" />} />
        <Route path="settings/system" element={<PlatformSettingsPage />} />
      </Route>

      {/* Redirects & 404 */}
      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/sales/register" element={<SalesErpRegisterPage />} />
      <Route path="/sales/login" element={<SalesErpLoginPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
