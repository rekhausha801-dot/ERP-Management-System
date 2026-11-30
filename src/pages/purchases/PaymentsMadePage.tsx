import React, { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Typography,
  message,
  Tabs,
  Tooltip,
  Dropdown,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Printer,
  Download,
  Eye,
  Layers,
  BookOpen,
  Building,
  RotateCcw,
  CheckCircle,
  XCircle,
  FileText,
  BadgePercent,
  MoreVertical,
} from 'lucide-react';
import dayjs from 'dayjs';
import { KpiCard } from '../../components/KpiCard';
import {
  usePurchaseStore,
  SupplierRecord,
  PurchaseBillRecord,
  PaymentMadeVoucher,
} from '../../mock/purchaseManagementStore';
import { SupplierBillPaymentModal } from '../../components/SupplierBillPaymentModal';
import { SupplierLedgerDrawer, LedgerEntry } from '../../components/SupplierLedgerDrawer';
import { PaymentVoucherPrintModal, PaymentVoucherDoc } from '../../components/PaymentVoucherPrintModal';

const { Text, Title } = Typography;

export const PaymentsMadePage: React.FC = () => {
  const { suppliers, setSuppliers, bills, setBills, payments, setPayments, returns } = usePurchaseStore();

  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'Completed' | 'Pending' | 'Scheduled'>('all');
  const [supplierFilter, setSupplierFilter] = useState('ALL');

  // Modals & Drawers
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [targetSupplierForPayment, setTargetSupplierForPayment] = useState<string | undefined>(undefined);

  const [selectedVoucherForPrint, setSelectedVoucherForPrint] = useState<PaymentVoucherDoc | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const [selectedSupplierForLedger, setSelectedSupplierForLedger] = useState<SupplierRecord | null>(null);
  const [isLedgerDrawerOpen, setIsLedgerDrawerOpen] = useState(false);

  const [selectedVoucherRecord, setSelectedVoucherRecord] = useState<PaymentMadeVoucher | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Filtered Payments List
  const filteredData = useMemo(() => {
    return payments.filter((item) => {
      if (!item) return false;
      const vNum = (item.voucherNumber || '').toLowerCase();
      const sName = (item.supplierName || '').toLowerCase();
      const bNum = (item.billNumber || '').toLowerCase();
      const uRef = (item.utrTransactionRef || '').toLowerCase();
      const q = (searchText || '').toLowerCase();

      const matchSearch =
        vNum.includes(q) ||
        sName.includes(q) ||
        bNum.includes(q) ||
        uRef.includes(q);

      const matchTab = activeTab === 'all' || item.status === activeTab;
      const matchSup = supplierFilter === 'ALL' || item.supplierName === supplierFilter;

      return matchSearch && matchTab && matchSup;
    });
  }, [payments, searchText, activeTab, supplierFilter]);

  // Exactly 4 Meaningful Summary Cards
  const summaryMetrics = useMemo(() => {
    const totalDisbursed = payments
      .filter((p) => p.status === 'Completed')
      .reduce((acc, curr) => acc + curr.amountPaid, 0);
    const completedCount = payments.filter((p) => p.status === 'Completed').length;
    const scheduledDisbursements = payments
      .filter((p) => p.status === 'Scheduled')
      .reduce((acc, curr) => acc + curr.amountPaid, 0);
    const totalOutstanding = bills.reduce((acc, b) => acc + (b.outstandingBalance || 0), 0);

    return {
      totalDisbursed,
      completedCount,
      scheduledDisbursements,
      totalOutstanding,
    };
  }, [payments, bills]);

  // Transform Voucher to Printable Document
  const handleOpenVoucherPrint = (v: PaymentMadeVoucher) => {
    const matchedSupplier = suppliers.find((s) => s.id === v.supplierId || s.supplierName === v.supplierName);
    
    // Find matching bills
    const billNumbers = v.billNumber.split(',').map((s) => s.trim());
    const matchedBills = bills.filter((b) => billNumbers.includes(b.billNumber));

    const voucherDoc: PaymentVoucherDoc = {
      voucherNumber: v.voucherNumber,
      paymentDate: v.paymentDate,
      supplierName: v.supplierName,
      supplierCode: matchedSupplier?.supplierCode || 'SUP-001',
      supplierGstin: matchedSupplier?.gstin || '33AAACB1209Q1Z4',
      supplierPhone: matchedSupplier?.phone || '+91 98401 99221',
      supplierAddress: matchedSupplier?.address || 'Chennai Central Industrial Area',
      paymentMode: v.paymentMode,
      bankAccount: v.bankAccount,
      transactionRef: v.utrTransactionRef,
      amountPaid: v.amountPaid,
      totalPurchaseDiscounts: matchedBills.reduce((s, b) => s + Math.round(b.subtotal * 0.05), 0),
      totalPaymentDiscounts: Math.round(v.amountPaid * 0.02),
      paymentDiscountType: 'Prompt Settlement Cash Discount (2%)',
      paymentDiscountReason: 'Disbursed within agreed early credit terms',
      notes: v.notes,
      status: v.status,
      approvedBy: 'Devi Admin (Finance Director)',
      approvalDate: v.paymentDate,
      selectedBills: matchedBills.length > 0 ? matchedBills.map((b) => ({
        billNumber: b.billNumber,
        supplierInvoiceNumber: `INV-${b.billNumber.slice(-4)}`,
        poNumber: b.poNumber,
        grnNumber: b.grnNumber,
        billDate: b.billDate,
        dueDate: b.dueDate,
        originalBillAmount: b.grossAmount,
        purchaseDiscount: Math.round(b.subtotal * 0.05),
        gstAmount: (b.cgst || 0) + (b.sgst || 0) + (b.igst || 0),
        previouslyPaid: b.paidAmount,
        paymentDiscount: Math.round(b.grossAmount * 0.02),
        outstandingAmount: b.outstandingBalance,
        allocatedPayment: Math.min(b.grossAmount, v.amountPaid),
        remainingBalance: b.outstandingBalance,
        status: b.paymentStatus,
      })) : [
        {
          billNumber: v.billNumber,
          supplierInvoiceNumber: 'INV-AP-091',
          poNumber: v.poNumber || 'PO-2026-0891',
          grnNumber: 'GRN-2026-0481',
          billDate: v.paymentDate,
          dueDate: dayjs(v.paymentDate).add(30, 'day').format('YYYY-MM-DD'),
          originalBillAmount: v.amountPaid,
          purchaseDiscount: 0,
          gstAmount: Math.round(v.amountPaid * 0.18),
          previouslyPaid: 0,
          paymentDiscount: 0,
          outstandingAmount: 0,
          allocatedPayment: v.amountPaid,
          remainingBalance: 0,
          status: 'Paid',
        },
      ],
    };

    setSelectedVoucherForPrint(voucherDoc);
    setIsPrintModalOpen(true);
  };

  // Open Supplier Ledger
  const handleOpenSupplierLedger = (supplier: SupplierRecord) => {
    setSelectedSupplierForLedger(supplier);
    setIsLedgerDrawerOpen(true);
  };

  // Compute Ledger Entries for Selected Supplier
  const currentSupplierLedgerEntries = useMemo((): LedgerEntry[] => {
    if (!selectedSupplierForLedger) return [];

    const supBills = bills.filter(
      (b) => b.supplierId === selectedSupplierForLedger.id || b.supplierName === selectedSupplierForLedger.supplierName
    );
    const supPayments = payments.filter(
      (p) => p.supplierId === selectedSupplierForLedger.id || p.supplierName === selectedSupplierForLedger.supplierName
    );
    const supReturns = returns.filter(
      (r) => (r.supplierName || '').toLowerCase() === (selectedSupplierForLedger.supplierName || '').toLowerCase()
    );

    const billEntries: LedgerEntry[] = supBills.map((b) => ({
      id: `led-b-${b.id}`,
      date: b.billDate,
      transactionType: 'Purchase Bill',
      refNumber: b.billNumber,
      poNumber: b.poNumber,
      grnNumber: b.grnNumber,
      narration: `Inward purchase bill booked (Taxable: ₹${b.subtotal.toLocaleString('en-IN')})`,
      debit: 0,
      credit: b.grossAmount,
      runningBalance: 0,
    }));

    const paymentEntries: LedgerEntry[] = supPayments.map((p) => ({
      id: `led-p-${p.id}`,
      date: p.paymentDate,
      transactionType: 'Payment Voucher',
      refNumber: p.voucherNumber,
      poNumber: p.poNumber,
      narration: `Bank disbursement via ${p.paymentMode}. UTR: ${p.utrTransactionRef}`,
      debit: p.amountPaid,
      credit: 0,
      runningBalance: 0,
    }));

    const returnEntries: LedgerEntry[] = supReturns.map((r) => ({
      id: `led-r-${r.id}`,
      date: r.returnDate,
      transactionType: 'Debit Note',
      refNumber: r.debitNoteNumber || r.returnNumber,
      poNumber: r.poNumber,
      grnNumber: r.grnNumber,
      narration: `Purchase return debit note adjustment (${r.items?.[0]?.reason || 'Quality rejection'})`,
      debit: r.totalReturnAmount,
      credit: 0,
      runningBalance: 0,
    }));

    return [...billEntries, ...paymentEntries, ...returnEntries];
  }, [selectedSupplierForLedger, bills, payments, returns]);

  // Main Payments Table Columns
  const columns = [
    {
      title: 'Voucher # & Date',
      key: 'vchDate',
      width: 160,
      render: (_: any, r: PaymentMadeVoucher) => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E3A8A', fontSize: 13.5 }}>{r.voucherNumber}</div>
          <div style={{ fontSize: 11, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4, marginTop: 1 }}>
            <Clock size={11} /> {r.paymentDate}
          </div>
        </div>
      ),
    },
    {
      title: 'Supplier & Settled Bills',
      key: 'supBill',
      render: (_: any, r: PaymentMadeVoucher) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.supplierName}</div>
          <div style={{ fontSize: 11, color: '#4338CA', fontWeight: 600 }}>
            Bills: {r.billNumber}
          </div>
          {r.poNumber && (
            <div style={{ fontSize: 10.5, color: '#64748B' }}>Ref: {r.poNumber}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Disbursed Amount (₹)',
      dataIndex: 'amountPaid',
      key: 'amountPaid',
      align: 'right' as const,
      width: 160,
      render: (v: number) => (
        <div>
          <div style={{ fontWeight: 900, color: '#0F766E', fontSize: 14 }}>
            ₹{v.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: 10.5, color: '#16A34A', fontWeight: 600 }}>Cleared Net of Disc</div>
        </div>
      ),
    },
    {
      title: 'Bank Mode & Clearing UTR',
      key: 'modeRef',
      render: (_: any, r: PaymentMadeVoucher) => (
        <div>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 700,
              backgroundColor: '#EFF6FF',
              color: '#1E40AF',
              border: '1px solid #DBEAFE',
            }}
          >
            {r.paymentMode}
          </span>
          <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#334155', fontWeight: 600, marginTop: 2 }}>
            UTR: {r.utrTransactionRef}
          </div>
          <div style={{ fontSize: 10.5, color: '#64748B' }}>{r.bankAccount}</div>
        </div>
      ),
    },
    {
      title: 'Reconciliation',
      dataIndex: 'reconciliationStatus',
      key: 'reconciliationStatus',
      width: 140,
      render: (status: string) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 10px',
            borderRadius: 9999,
            fontSize: 11,
            fontWeight: 700,
            backgroundColor: status === 'Reconciled' ? '#ECFDF5' : '#FFFBEB',
            color: status === 'Reconciled' ? '#047857' : '#B45309',
            border: `1px solid ${status === 'Reconciled' ? '#A7F3D0' : '#FDE68A'}`,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: status === 'Reconciled' ? '#10B981' : '#F59E0B',
            }}
          />
          {status}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => {
        const color = status === 'Completed' ? 'success' : status === 'Scheduled' ? 'blue' : 'warning';
        return <Tag color={color} style={{ fontWeight: 700, borderRadius: 6 }}>{status}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: 80,
      align: 'center' as const,
      render: (_: any, r: PaymentMadeVoucher) => {
        const matchedSup = suppliers.find((s) => s.id === r.supplierId || s.supplierName === r.supplierName);

        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Payment Dossier',
            icon: <Eye size={14} style={{ color: '#2563EB' }} />,
            onClick: () => {
              setSelectedVoucherRecord(r);
              setIsDetailModalOpen(true);
            },
          },
          {
            key: 'voucher',
            label: 'Download / Print Voucher (PDF)',
            icon: <Printer size={14} style={{ color: '#1E3A8A' }} />,
            onClick: () => handleOpenVoucherPrint(r),
          },
          {
            key: 'ledger',
            label: 'View Supplier Ledger',
            icon: <BookOpen size={14} style={{ color: '#047857' }} />,
            onClick: () => {
              if (matchedSup) handleOpenSupplierLedger(matchedSup);
              else message.info(`Ledger for ${r.supplierName}`);
            },
          },
          {
            key: 'disburse',
            label: 'Pay More Bills for Supplier',
            icon: <CreditCard size={14} style={{ color: '#7C3AED' }} />,
            onClick: () => {
              setTargetSupplierForPayment(matchedSup?.id || undefined);
              setIsPaymentModalOpen(true);
            },
          },
        ];

        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
              <Button
                type="text"
                size="middle"
                icon={<MoreVertical size={16} />}
                style={{
                  color: '#475569',
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                  cursor: 'pointer',
                }}
              />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  return (
    <div style={{ padding: '0 0 40px' }}>
      {/* 1. Header Bar - Single Unified Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          flexWrap: 'nowrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#1E3A8A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(30, 58, 138, 0.28)',
              flexShrink: 0,
            }}
          >
            <CreditCard size={22} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0, color: '#1E3A8A', fontWeight: 800 }}>
              Supplier Bill Payment & Discount Settlement
            </Title>
            <Text style={{ color: '#64748B', fontSize: 12 }}>
              Manage multi-bill supplier disbursements, early cash settlement discounts, bank UTRs, and ledger reconciliation.
            </Text>
          </div>
        </div>

        <Space wrap style={{ flexShrink: 0 }}>
          <Button
            icon={<BookOpen size={14} />}
            onClick={() => {
              if (suppliers[0]) handleOpenSupplierLedger(suppliers[0]);
            }}
            style={{ borderRadius: 8, height: 38, fontWeight: 600, borderColor: '#CBD5E1' }}
          >
            Supplier Ledger
          </Button>
          <Button
            icon={<Download size={14} />}
            onClick={() => message.success('Exporting payment vouchers report...')}
            style={{ borderRadius: 8, height: 38, fontWeight: 600, borderColor: '#CBD5E1' }}
          >
            Export Register
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            style={{
              borderRadius: 8,
              height: 38,
              fontWeight: 700,
              background: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 100%)',
              borderColor: '#1E3A8A',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
            }}
            onClick={() => {
              setTargetSupplierForPayment(undefined);
              setIsPaymentModalOpen(true);
            }}
          >
            Pay Supplier Bills
          </Button>
        </Space>
      </div>

      {/* 2. Top 4 High-Impact KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <KpiCard
          title="Total Cleared Disbursements"
          value={`₹${summaryMetrics.totalDisbursed.toLocaleString('en-IN')}`}
          subtitle="Net settled vendor disbursements"
          trend={{ value: '100% matched with PO/GRN', isPositive: true }}
          icon={<CreditCard size={20} color="#1E3A8A" />}
          iconBgColor="#EEF2FF"
        />
        <KpiCard
          title="Completed Payment Vouchers"
          value={summaryMetrics.completedCount}
          subtitle="Cleared bank vouchers"
          trend={{ value: 'RTGS / NEFT verified', isPositive: true }}
          icon={<CheckCircle2 size={20} color="#10B981" />}
          iconBgColor="#ECFDF5"
        />
        <KpiCard
          title="Scheduled Future Outflows"
          value={`₹${summaryMetrics.scheduledDisbursements.toLocaleString('en-IN')}`}
          subtitle="Awaiting automated batch run"
          trend={{ value: 'Cash flow reserved', isPositive: true }}
          icon={<Clock size={20} color="#EA580C" />}
          iconBgColor="#FFF7ED"
        />
        <KpiCard
          title="Outstanding Payable Balance"
          value={`₹${summaryMetrics.totalOutstanding.toLocaleString('en-IN')}`}
          subtitle="Unpaid supplier invoices"
          trend={{ value: 'Accounts Payable Live', isPositive: false }}
          icon={<AlertCircle size={20} color="#0D9488" />}
          iconBgColor="#F0FDFA"
        />
      </div>

      {/* 3. Filter Toolbar & Tabs */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          padding: '12px 18px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Tabs
            activeKey={activeTab}
            onChange={(k: any) => setActiveTab(k)}
            style={{ marginBottom: 0 }}
            items={[
              { key: 'all', label: <span style={{ fontWeight: 700 }}>All Disbursements ({payments.length})</span> },
              { key: 'Completed', label: <span style={{ fontWeight: 700, color: '#10B981' }}>Cleared (Completed)</span> },
              { key: 'Scheduled', label: <span style={{ fontWeight: 700, color: '#2563EB' }}>Scheduled Batches</span> },
            ]}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Input
            prefix={<Search size={14} color="#64748B" />}
            placeholder="Search voucher, supplier, UTR..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 230, borderRadius: 8 }}
          />

          <Select
            value={supplierFilter}
            onChange={setSupplierFilter}
            style={{ width: 200, borderRadius: 8 }}
            options={[
              { label: 'All Suppliers', value: 'ALL' },
              ...suppliers.map((s) => ({ label: s.supplierName, value: s.supplierName })),
            ]}
          />

          {(searchText || supplierFilter !== 'ALL' || activeTab !== 'all') && (
            <Button
              size="small"
              icon={<RotateCcw size={12} />}
              onClick={() => {
                setSearchText('');
                setSupplierFilter('ALL');
                setActiveTab('all');
              }}
              style={{
                borderRadius: 8,
                height: 32,
                color: '#E11D48',
                borderColor: '#FECDD3',
                background: '#FFF1F2',
                fontWeight: 600,
              }}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* 4. Main Vouchers Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
        }}
      >
        <Table
          dataSource={filteredData}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8 }}
          size="middle"
        />
      </div>

      {/* 5. Complete Multi-Bill Payment Settlement Modal */}
      <SupplierBillPaymentModal
        open={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        suppliers={suppliers}
        allBills={bills}
        initialSupplierId={targetSupplierForPayment}
        onOpenLedger={(sup) => {
          setSelectedSupplierForLedger(sup);
          setIsLedgerDrawerOpen(true);
        }}
        onPaymentSuccess={(newVoucher, updatedBills) => {
          setPayments([newVoucher, ...payments]);
          setBills(updatedBills);
          // Also automatically prompt printable voucher
          handleOpenVoucherPrint(newVoucher);
        }}
      />

      {/* 6. Printable Payment Voucher Modal */}
      <PaymentVoucherPrintModal
        open={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        voucher={selectedVoucherForPrint}
      />

      {/* 7. Supplier Ledger Drawer */}
      <SupplierLedgerDrawer
        open={isLedgerDrawerOpen}
        onClose={() => setIsLedgerDrawerOpen(false)}
        supplier={selectedSupplierForLedger}
        ledgerEntries={currentSupplierLedgerEntries}
        onOpenDocRef={(type, ref) => {
          message.info(`Navigating to ${type}: ${ref}`);
        }}
      />

      {/* 8. Quick Dossier Modal */}
      <Modal
        open={isDetailModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1E3A8A', fontWeight: 800 }}>
            <Layers size={18} />
            <span>Disbursement Voucher Dossier &bull; {selectedVoucherRecord?.voucherNumber}</span>
          </div>
        }
        onCancel={() => setIsDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<Printer size={14} />}
            onClick={() => {
              if (selectedVoucherRecord) handleOpenVoucherPrint(selectedVoucherRecord);
              setIsDetailModalOpen(false);
            }}
            style={{ background: '#1E3A8A', borderColor: '#1E3A8A' }}
          >
            Print Voucher
          </Button>,
        ]}
        width={620}
      >
        {selectedVoucherRecord && (
          <div style={{ padding: '8px 0' }}>
            <div
              style={{
                padding: '12px 14px',
                background: '#F8FAFC',
                borderRadius: 8,
                border: '1px solid #E2E8F0',
                marginBottom: 16,
              }}
            >
              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 15 }}>
                {selectedVoucherRecord.supplierName}
              </div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                Bills: <strong>{selectedVoucherRecord.billNumber}</strong> &bull; Date: {selectedVoucherRecord.paymentDate}
              </div>
            </div>

            <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Total Cleared Amount:</span>
                <span style={{ fontWeight: 800, color: '#0F766E', fontSize: 16 }}>
                  ₹{selectedVoucherRecord.amountPaid.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Payment Mode:</span>
                <span style={{ fontWeight: 600 }}>{selectedVoucherRecord.paymentMode}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Bank Reference (UTR):</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1E3A8A' }}>
                  {selectedVoucherRecord.utrTransactionRef}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Debited Bank Account:</span>
                <span style={{ fontWeight: 600 }}>{selectedVoucherRecord.bankAccount}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                <span style={{ color: '#64748B' }}>Audit Remarks:</span>
                <span style={{ fontSize: 12, color: '#334155', maxWidth: 350, textAlign: 'right' }}>
                  {selectedVoucherRecord.notes || 'Full settlement completed.'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
