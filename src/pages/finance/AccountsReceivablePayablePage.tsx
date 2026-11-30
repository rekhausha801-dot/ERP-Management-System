import React, { useState, useMemo, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Typography,
  Tabs,
  Modal,
  Form,
  InputNumber,
  DatePicker,
  Row,
  Col,
  message,
  Tooltip,
  Divider,
  Alert,
} from 'antd';
import {
  FileText,
  Clock,
  AlertCircle,
  Users,
  Search,
  Printer,
  Download,
  Eye,
  CreditCard,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Building,
  RefreshCw,
  PlusCircle,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
} from 'lucide-react';
import dayjs from 'dayjs';
import { KpiCard } from '../../components/KpiCard';
import { useReportsDatabase } from '../reports/reportsStore';
import { OutstandingReceivableItem, OutstandingPayableItem } from '../reports/reportsData';
import { usePurchaseStore } from '../../mock/purchaseManagementStore';

const { Text, Title } = Typography;

export interface UnifiedPaymentHistoryItem {
  id: string;
  paymentRef: string;
  transactionDate: string;
  partyType: 'Customer' | 'Supplier';
  partyName: string;
  partyCode?: string;
  relatedDocNumber: string; // Invoice # or Supplier Bill #
  poNumber?: string;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Cheque';
  amount: number;
  transactionRef: string;
  bankOrCashAccount: string;
  createdBy: string;
  status: 'Completed' | 'Pending' | 'Reconciled' | 'Cancelled';
  notes?: string;
}

const INITIAL_UNIFIED_PAYMENTS: UnifiedPaymentHistoryItem[] = [
  {
    id: 'UPH-001',
    paymentRef: 'REC-2026-901',
    transactionDate: '2026-11-20',
    partyType: 'Customer',
    partyName: 'Tata Steel Processing Ltd',
    partyCode: 'CUST-1001',
    relatedDocNumber: 'INV-2026-089',
    poNumber: 'PO-SO-4401',
    paymentMethod: 'Bank Transfer',
    amount: 150000,
    transactionRef: 'UTR-HDFC-9948201',
    bankOrCashAccount: 'HDFC Corporate Current A/C #5020',
    createdBy: 'Accounts Executive',
    status: 'Completed',
    notes: 'Partial settlement against plant machinery supplies',
  },
  {
    id: 'UPH-002',
    paymentRef: 'VOU-2026-801',
    transactionDate: '2026-11-19',
    partyType: 'Supplier',
    partyName: 'Bharat Electronics Ltd',
    partyCode: 'SUP-101',
    relatedDocNumber: 'BILL-2026-041',
    poNumber: 'PO-2026-001',
    paymentMethod: 'Bank Transfer',
    amount: 125000,
    transactionRef: 'NEFT-SBI-882910',
    bankOrCashAccount: 'SBI Industrial Branch A/C #1102',
    createdBy: 'Purchase Manager',
    status: 'Completed',
    notes: 'Advance & delivery installment cleared after GRN verification',
  },
  {
    id: 'UPH-003',
    paymentRef: 'REC-2026-902',
    transactionDate: '2026-11-18',
    partyType: 'Customer',
    partyName: 'Ashok Leyland Foundry Div',
    partyCode: 'CUST-1002',
    relatedDocNumber: 'INV-2026-088',
    poNumber: 'PO-SO-4402',
    paymentMethod: 'UPI',
    amount: 85000,
    transactionRef: 'UPI-AXIS-9921029',
    bankOrCashAccount: 'HDFC Corporate Current A/C #5020',
    createdBy: 'Cashier / POS desk',
    status: 'Completed',
    notes: 'Settled via BharatQR counter payment',
  },
  {
    id: 'UPH-004',
    paymentRef: 'VOU-2026-802',
    transactionDate: '2026-11-17',
    partyType: 'Supplier',
    partyName: 'Larsen & Toubro Heavy Engg',
    partyCode: 'SUP-102',
    relatedDocNumber: 'BILL-2026-042',
    poNumber: 'PO-2026-002',
    paymentMethod: 'Bank Transfer',
    amount: 210000,
    transactionRef: 'RTGS-HDFC-3329101',
    bankOrCashAccount: 'HDFC Corporate Current A/C #5020',
    createdBy: 'Finance Controller',
    status: 'Completed',
    notes: 'Second tranche after 5% negotiated discount deduction',
  },
  {
    id: 'UPH-005',
    paymentRef: 'REC-2026-903',
    transactionDate: '2026-11-16',
    partyType: 'Customer',
    partyName: 'Lucas TVS Components Ltd',
    partyCode: 'CUST-1003',
    relatedDocNumber: 'INV-2026-087',
    poNumber: 'PO-SO-4403',
    paymentMethod: 'Cheque',
    amount: 100000,
    transactionRef: 'CHQ-ICICI-441829',
    bankOrCashAccount: 'ICICI Operations A/C #9914',
    createdBy: 'Accounts Executive',
    status: 'Completed',
    notes: 'Cleared through clearing house',
  },
];

export const AccountsReceivablePayablePage: React.FC = () => {
  const { receivables: rawReceivables, payables: rawPayables, recordCustomerPayment, recordSupplierPayment } = useReportsDatabase();
  const { bills, setBills, suppliers } = usePurchaseStore();

  const [receivablesList, setReceivablesList] = useState<OutstandingReceivableItem[]>(rawReceivables);
  const [payablesList, setPayablesList] = useState<OutstandingPayableItem[]>(rawPayables);

  useEffect(() => {
    setReceivablesList(rawReceivables);
  }, [rawReceivables]);

  useEffect(() => {
    setPayablesList(rawPayables);
  }, [rawPayables]);

  const [activeTab, setActiveTab] = useState<'receivables' | 'payables' | 'history'>('receivables');
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');

  // Unified Payment History State
  const [paymentHistory, setPaymentHistory] = useState<UnifiedPaymentHistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem('erp_unified_payment_history_db');
      return raw ? JSON.parse(raw) : INITIAL_UNIFIED_PAYMENTS;
    } catch {
      return INITIAL_UNIFIED_PAYMENTS;
    }
  });

  useEffect(() => {
    localStorage.setItem('erp_unified_payment_history_db', JSON.stringify(paymentHistory));
  }, [paymentHistory]);

  // Modals
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [selectedReceivable, setSelectedReceivable] = useState<OutstandingReceivableItem | null>(null);

  const [makePaymentModalOpen, setMakePaymentModalOpen] = useState(false);
  const [selectedPayable, setSelectedPayable] = useState<OutstandingPayableItem | null>(null);

  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [voucherData, setVoucherData] = useState<any>(null);

  const [docViewModalOpen, setDocViewModalOpen] = useState(false);
  const [docViewData, setDocViewData] = useState<any>(null);

  const [receiveForm] = Form.useForm();
  const [payForm] = Form.useForm();

  // Watch dynamic discount and payment on Pay form
  const watchedBillAmount = Form.useWatch('originalBillAmount', payForm) || 0;
  const watchedDiscount = Form.useWatch('supplierDiscount', payForm) || 0;
  const adjustedPayable = Math.max(0, watchedBillAmount - watchedDiscount);

  // -------------------------------------------------------------
  // KPI CALCULATIONS (Customer Payments & Supplier Payments)
  // -------------------------------------------------------------
  const summaryMetrics = useMemo(() => {
    // Receivables (Customer)
    const totalReceivables = receivablesList.reduce((sum, r) => sum + r.invoiceAmount, 0);
    const totalReceived = receivablesList.reduce((sum, r) => sum + (r.amountReceived || 0), 0);
    const outstandingReceivables = receivablesList.reduce((sum, r) => sum + (r.outstandingAmount || 0), 0);
    const overdueReceivables = receivablesList
      .filter((r) => r.daysOverdue > 0 && r.outstandingAmount > 0)
      .reduce((sum, r) => sum + r.outstandingAmount, 0);

    // Payables (Supplier)
    const totalPayables = payablesList.reduce((sum, p) => sum + p.billAmount, 0);
    const totalPaid = payablesList.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
    const outstandingPayables = payablesList.reduce((sum, p) => sum + (p.outstandingAmount || 0), 0);
    const overduePayables = payablesList
      .filter((p) => p.daysOverdue > 0 && p.outstandingAmount > 0)
      .reduce((sum, p) => sum + p.outstandingAmount, 0);

    return {
      totalReceivables,
      totalReceived,
      outstandingReceivables,
      overdueReceivables,
      totalPayables,
      totalPaid,
      outstandingPayables,
      overduePayables,
    };
  }, [receivablesList, payablesList]);

  // -------------------------------------------------------------
  // FILTERED LISTS
  // -------------------------------------------------------------
  const filteredReceivables = useMemo(() => {
    return receivablesList.filter((item) => {
      const matchSearch =
        item.customerName.toLowerCase().includes(searchText.toLowerCase()) ||
        item.invoiceNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.customerCode.toLowerCase().includes(searchText.toLowerCase());

      const computedStatus =
        item.outstandingAmount <= 0
          ? 'Paid'
          : item.daysOverdue > 0
          ? 'Overdue'
          : item.amountReceived > 0
          ? 'Partially Paid'
          : 'Unpaid';

      const matchStatus = statusFilter === 'ALL' || computedStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [receivablesList, searchText, statusFilter]);

  const filteredPayables = useMemo(() => {
    return payablesList.filter((item) => {
      const matchSearch =
        item.supplierName.toLowerCase().includes(searchText.toLowerCase()) ||
        item.billNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.supplierCode.toLowerCase().includes(searchText.toLowerCase());

      const computedStatus =
        item.outstandingAmount <= 0
          ? 'Paid'
          : item.daysOverdue > 0
          ? 'Overdue'
          : item.amountPaid > 0
          ? 'Partially Paid'
          : 'Unpaid';

      const matchStatus = statusFilter === 'ALL' || computedStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [payablesList, searchText, statusFilter]);

  const filteredHistory = useMemo(() => {
    return paymentHistory.filter((item) => {
      const matchSearch =
        item.paymentRef.toLowerCase().includes(searchText.toLowerCase()) ||
        item.partyName.toLowerCase().includes(searchText.toLowerCase()) ||
        item.relatedDocNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.transactionRef.toLowerCase().includes(searchText.toLowerCase()) ||
        (item.poNumber && item.poNumber.toLowerCase().includes(searchText.toLowerCase()));

      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;
      const matchMethod = methodFilter === 'ALL' || item.paymentMethod === methodFilter;

      return matchSearch && matchStatus && matchMethod;
    });
  }, [paymentHistory, searchText, statusFilter, methodFilter]);

  // -------------------------------------------------------------
  // HANDLERS: RECEIVE CUSTOMER PAYMENT
  // -------------------------------------------------------------
  const handleOpenReceivePayment = (record: OutstandingReceivableItem) => {
    setSelectedReceivable(record);
    receiveForm.resetFields();
    receiveForm.setFieldsValue({
      customerName: record.customerName,
      customerCode: record.customerCode,
      invoiceNumber: record.invoiceNumber,
      outstandingAmount: record.outstandingAmount,
      paymentDate: dayjs(),
      paymentMethod: 'Bank Transfer',
      amountReceived: record.outstandingAmount,
      bankAccount: 'HDFC Corporate Current A/C #5020',
      notes: `Received payment towards ${record.invoiceNumber}`,
    });
    setReceiveModalOpen(true);
  };

  const handleSubmitReceivePayment = (values: any) => {
    if (!selectedReceivable) return;
    const amount = Number(values.amountReceived) || 0;

    if (amount <= 0) {
      message.error('Please enter a valid amount greater than 0');
      return;
    }
    if (amount > selectedReceivable.outstandingAmount) {
      message.error(`Amount cannot exceed outstanding balance of ₹${selectedReceivable.outstandingAmount.toLocaleString('en-IN')}`);
      return;
    }

    const newAmountReceived = (selectedReceivable.amountReceived || 0) + amount;
    const newOutstanding = Math.max(0, selectedReceivable.invoiceAmount - newAmountReceived - (selectedReceivable.creditAdjustments || 0));
    const newStatus: OutstandingReceivableItem['collectionStatus'] =
      newOutstanding === 0 ? 'Paid' : newAmountReceived > 0 ? 'Partially Paid' : 'Unpaid';

    // Update Receivables store
    const updatedReceivables = receivablesList.map((r) =>
      r.id === selectedReceivable.id
        ? {
            ...r,
            amountReceived: newAmountReceived,
            outstandingAmount: newOutstanding,
            collectionStatus: newStatus,
          }
        : r
    );
    setReceivablesList(updatedReceivables);
    recordCustomerPayment(selectedReceivable.id, amount);

    // Create Payment History entry
    const newRef = `REC-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newHistoryItem: UnifiedPaymentHistoryItem = {
      id: `UPH-${Date.now()}`,
      paymentRef: newRef,
      transactionDate: values.paymentDate ? values.paymentDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      partyType: 'Customer',
      partyName: selectedReceivable.customerName,
      partyCode: selectedReceivable.customerCode,
      relatedDocNumber: selectedReceivable.invoiceNumber,
      poNumber: `SO-REF-${selectedReceivable.invoiceNumber.replace('INV-', '')}`,
      paymentMethod: values.paymentMethod,
      amount,
      transactionRef: values.transactionRef || `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      bankOrCashAccount: values.bankAccount,
      createdBy: 'Finance Officer',
      status: 'Completed',
      notes: values.notes,
    };
    setPaymentHistory([newHistoryItem, ...paymentHistory]);

    message.success(`Payment of ₹${amount.toLocaleString('en-IN')} received successfully! Receipt: ${newRef}`);
    setReceiveModalOpen(false);

    // Prompt voucher preview
    setVoucherData({
      voucherType: 'CUSTOMER RECEIPT VOUCHER',
      receiptNumber: newRef,
      partyName: selectedReceivable.customerName,
      partyCode: selectedReceivable.customerCode,
      docNumber: selectedReceivable.invoiceNumber,
      poNumber: newHistoryItem.poNumber,
      paymentDate: newHistoryItem.transactionDate,
      paymentMethod: values.paymentMethod,
      amount,
      balanceRemaining: newOutstanding,
      transactionRef: newHistoryItem.transactionRef,
      bankAccount: values.bankAccount,
      notes: values.notes,
    });
    setVoucherModalOpen(true);
  };

  // -------------------------------------------------------------
  // HANDLERS: MAKE SUPPLIER PAYMENT
  // -------------------------------------------------------------
  const handleOpenMakePayment = (record: OutstandingPayableItem) => {
    setSelectedPayable(record);
    payForm.resetFields();

    // Look for matching PO & GRN in purchase bills store
    const matchedBill = bills.find((b) => b.billNumber === record.billNumber) as any;
    const poNum = matchedBill?.purchaseOrderNumber || matchedBill?.poNumber || `PO-2026-${record.billNumber.replace(/\D/g, '').slice(-3) || '101'}`;
    const grnNum = matchedBill?.grnNumber || `GRN-2026-${record.billNumber.replace(/\D/g, '').slice(-3) || '201'}`;

    payForm.setFieldsValue({
      supplierName: record.supplierName,
      supplierCode: record.supplierCode,
      purchaseOrderNumber: poNum,
      grnNumber: grnNum,
      billNumber: record.billNumber,
      originalBillAmount: record.billAmount,
      supplierDiscount: record.debitAdjustments || 0,
      outstandingAmount: record.outstandingAmount,
      paymentDate: dayjs(),
      paymentMethod: 'Bank Transfer',
      amountToPay: record.outstandingAmount,
      bankAccount: 'HDFC Corporate Current A/C #5020',
      notes: `Payment towards bill ${record.billNumber} after GRN approval`,
    });
    setMakePaymentModalOpen(true);
  };

  const handleSubmitMakePayment = (values: any) => {
    if (!selectedPayable) return;
    const amount = Number(values.amountToPay) || 0;
    const discount = Number(values.supplierDiscount) || 0;

    if (amount <= 0) {
      message.error('Please enter a valid disbursement amount');
      return;
    }

    const currentPayableBalance = Math.max(0, selectedPayable.billAmount - discount - (selectedPayable.amountPaid || 0));
    if (amount > currentPayableBalance) {
      message.error(`Payment cannot exceed payable balance of ₹${currentPayableBalance.toLocaleString('en-IN')}`);
      return;
    }

    const newAmountPaid = (selectedPayable.amountPaid || 0) + amount;
    const newOutstanding = Math.max(0, selectedPayable.billAmount - discount - newAmountPaid);
    const newStatus: OutstandingPayableItem['paymentStatus'] =
      newOutstanding === 0 ? 'Paid' : newAmountPaid > 0 ? 'Partially Paid' : 'Unpaid';

    // Update Payables store
    const updatedPayables = payablesList.map((p) =>
      p.id === selectedPayable.id
        ? {
            ...p,
            debitAdjustments: discount,
            amountPaid: newAmountPaid,
            outstandingAmount: newOutstanding,
            paymentStatus: newStatus,
          }
        : p
    );
    setPayablesList(updatedPayables);
    recordSupplierPayment(selectedPayable.id, amount);

    // Update purchase bills store if matched
    const updatedBills = bills.map((b) => {
      if (b.billNumber === selectedPayable.billNumber) {
        return {
          ...b,
          paidAmount: (b.paidAmount || 0) + amount,
          outstandingBalance: newOutstanding,
          status: (newOutstanding === 0 ? 'Paid' : 'Partially Paid') as any,
        };
      }
      return b;
    });
    setBills(updatedBills);

    // Create Payment History entry
    const newVoucherRef = `VOU-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newHistoryItem: UnifiedPaymentHistoryItem = {
      id: `UPH-${Date.now()}`,
      paymentRef: newVoucherRef,
      transactionDate: values.paymentDate ? values.paymentDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      partyType: 'Supplier',
      partyName: selectedPayable.supplierName,
      partyCode: selectedPayable.supplierCode,
      relatedDocNumber: selectedPayable.billNumber,
      poNumber: values.purchaseOrderNumber,
      paymentMethod: values.paymentMethod,
      amount,
      transactionRef: values.transactionRef || `UTR-${Math.floor(10000000 + Math.random() * 90000000)}`,
      bankOrCashAccount: values.bankAccount,
      createdBy: 'Accounts Payable Specialist',
      status: 'Completed',
      notes: values.notes,
    };
    setPaymentHistory([newHistoryItem, ...paymentHistory]);

    message.success(`Disbursed ₹${amount.toLocaleString('en-IN')} to ${selectedPayable.supplierName}! Voucher: ${newVoucherRef}`);
    setMakePaymentModalOpen(false);

    // Prompt voucher preview
    setVoucherData({
      voucherType: 'SUPPLIER PAYMENT DISBURSEMENT VOUCHER',
      receiptNumber: newVoucherRef,
      partyName: selectedPayable.supplierName,
      partyCode: selectedPayable.supplierCode,
      docNumber: selectedPayable.billNumber,
      poNumber: values.purchaseOrderNumber,
      grnNumber: values.grnNumber,
      paymentDate: newHistoryItem.transactionDate,
      paymentMethod: values.paymentMethod,
      amount,
      discount,
      balanceRemaining: newOutstanding,
      transactionRef: newHistoryItem.transactionRef,
      bankAccount: values.bankAccount,
      notes: values.notes,
    });
    setVoucherModalOpen(true);
  };

  // -------------------------------------------------------------
  // STATUS BADGE HELPER
  // -------------------------------------------------------------
  const getStatusBadge = (status: string, daysOverdue = 0) => {
    if (status === 'Paid' || status === 'Completed') {
      return (
        <Tag color="success" style={{ fontWeight: 700, borderRadius: 12, padding: '2px 10px' }}>
          ● Paid
        </Tag>
      );
    }
    if (status === 'Overdue' || daysOverdue > 0) {
      return (
        <Tag color="error" style={{ fontWeight: 700, borderRadius: 12, padding: '2px 10px' }}>
          ● Overdue {daysOverdue > 0 ? `(${daysOverdue}d)` : ''}
        </Tag>
      );
    }
    if (status === 'Partially Paid') {
      return (
        <Tag color="warning" style={{ fontWeight: 700, borderRadius: 12, padding: '2px 10px' }}>
          ● Partially Paid
        </Tag>
      );
    }
    return (
      <Tag color="default" style={{ fontWeight: 700, borderRadius: 12, padding: '2px 10px', color: '#64748B' }}>
        ● Unpaid
      </Tag>
    );
  };

  // -------------------------------------------------------------
  // AR (CUSTOMER PAYMENTS) COLUMNS
  // -------------------------------------------------------------
  const receivableColumns = [
    {
      title: 'Invoice & SO #',
      key: 'invPo',
      width: 170,
      render: (_: any, r: OutstandingReceivableItem) => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E3A8A', fontSize: 13 }}>{r.invoiceNumber}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>SO: SO-440{r.invoiceNumber.replace(/\D/g, '').slice(-2) || '1'}</div>
        </div>
      ),
    },
    {
      title: 'Customer Name',
      key: 'cust',
      render: (_: any, r: OutstandingReceivableItem) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.customerName}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>Code: {r.customerCode} • {r.branch}</div>
        </div>
      ),
    },
    {
      title: 'Invoice / Due Date',
      key: 'dates',
      width: 150,
      render: (_: any, r: OutstandingReceivableItem) => (
        <div style={{ fontSize: 11.5 }}>
          <div>Inv: <span style={{ fontWeight: 600 }}>{r.invoiceDate}</span></div>
          <div style={{ color: r.daysOverdue > 0 ? '#EF4444' : '#64748B', fontWeight: 600 }}>
            Due: {r.dueDate}
          </div>
        </div>
      ),
    },
    {
      title: 'Invoice Amount (₹)',
      dataIndex: 'invoiceAmount',
      key: 'invoiceAmount',
      align: 'right' as const,
      width: 130,
      render: (v: number) => <span style={{ fontWeight: 600 }}>₹{v.toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Paid Amount (₹)',
      dataIndex: 'amountReceived',
      key: 'amountReceived',
      align: 'right' as const,
      width: 130,
      render: (v: number) => (
        <span style={{ fontWeight: 700, color: '#10B981' }}>₹{(v || 0).toLocaleString('en-IN')}</span>
      ),
    },
    {
      title: 'Outstanding (₹)',
      dataIndex: 'outstandingAmount',
      key: 'outstandingAmount',
      align: 'right' as const,
      width: 140,
      render: (v: number) => (
        <span style={{ fontWeight: 800, color: v > 0 ? '#EF4444' : '#10B981', fontSize: 13 }}>
          ₹{(v || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Payment Status',
      key: 'status',
      width: 140,
      render: (_: any, r: OutstandingReceivableItem) => {
        const computed = r.outstandingAmount <= 0 ? 'Paid' : r.daysOverdue > 0 ? 'Overdue' : r.amountReceived > 0 ? 'Partially Paid' : 'Unpaid';
        return getStatusBadge(computed, r.daysOverdue);
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 220,
      align: 'center' as const,
      render: (_: any, r: OutstandingReceivableItem) => (
        <Space size={6} wrap orientation="horizontal">
          <Button
            type="primary"
            size="small"
            icon={<ArrowDownLeft size={13} />}
            disabled={r.outstandingAmount <= 0}
            onClick={() => handleOpenReceivePayment(r)}
            style={{
              background: r.outstandingAmount > 0 ? '#10B981' : undefined,
              borderColor: r.outstandingAmount > 0 ? '#059669' : undefined,
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            Receive Payment
          </Button>
          <Tooltip title="View Invoice details">
            <Button
              size="small"
              icon={<Eye size={13} />}
              onClick={() => {
                setDocViewData({
                  type: 'Sales Invoice',
                  number: r.invoiceNumber,
                  party: r.customerName,
                  date: r.invoiceDate,
                  dueDate: r.dueDate,
                  amount: r.invoiceAmount,
                  paid: r.amountReceived,
                  outstanding: r.outstandingAmount,
                });
                setDocViewModalOpen(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Download Receipt Voucher">
            <Button
              size="small"
              icon={<Download size={13} />}
              onClick={() => {
                setVoucherData({
                  voucherType: 'CUSTOMER RECEIPT VOUCHER',
                  receiptNumber: `REC-${r.invoiceNumber.replace('INV-', '')}`,
                  partyName: r.customerName,
                  partyCode: r.customerCode,
                  docNumber: r.invoiceNumber,
                  poNumber: `SO-440${r.invoiceNumber.replace(/\D/g, '').slice(-2) || '1'}`,
                  paymentDate: dayjs().format('YYYY-MM-DD'),
                  paymentMethod: 'Bank Transfer / Digital',
                  amount: r.amountReceived || r.invoiceAmount,
                  balanceRemaining: r.outstandingAmount,
                  transactionRef: `UTR-${Math.floor(100000 + Math.random() * 900000)}`,
                  bankAccount: 'HDFC Corporate Current A/C #5020',
                  notes: 'Official payment receipt from ERP Billing System',
                });
                setVoucherModalOpen(true);
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // -------------------------------------------------------------
  // AP (SUPPLIER PAYMENTS) COLUMNS
  // -------------------------------------------------------------
  const payableColumns = [
    {
      title: 'PO & GRN #',
      key: 'poGrn',
      width: 160,
      render: (_: any, p: OutstandingPayableItem) => {
        const matched = bills.find((b) => b.billNumber === p.billNumber) as any;
        const po = matched?.purchaseOrderNumber || matched?.poNumber || `PO-2026-${p.billNumber.replace(/\D/g, '').slice(-3) || '101'}`;
        const grn = matched?.grnNumber || `GRN-2026-${p.billNumber.replace(/\D/g, '').slice(-3) || '201'}`;
        return (
          <div>
            <div style={{ fontWeight: 800, color: '#4F46E5', fontSize: 12 }}>PO: {po}</div>
            <div style={{ fontSize: 11, color: '#059669', fontWeight: 600 }}>GRN: {grn}</div>
          </div>
        );
      },
    },
    {
      title: 'Supplier Bill #',
      dataIndex: 'billNumber',
      key: 'billNumber',
      width: 140,
      render: (v: string) => <span style={{ fontWeight: 800, color: '#0F172A' }}>{v}</span>,
    },
    {
      title: 'Supplier Name',
      key: 'supplier',
      render: (_: any, p: OutstandingPayableItem) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{p.supplierName}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>Code: {p.supplierCode} • {p.branch}</div>
        </div>
      ),
    },
    {
      title: 'Bill / Due Date',
      key: 'dates',
      width: 150,
      render: (_: any, p: OutstandingPayableItem) => (
        <div style={{ fontSize: 11.5 }}>
          <div>Bill: <span style={{ fontWeight: 600 }}>{p.billDate}</span></div>
          <div style={{ color: p.daysOverdue > 0 ? '#EF4444' : '#64748B', fontWeight: 600 }}>
            Due: {p.dueDate}
          </div>
        </div>
      ),
    },
    {
      title: 'Purchase Bill (₹)',
      dataIndex: 'billAmount',
      key: 'billAmount',
      align: 'right' as const,
      width: 130,
      render: (v: number) => <span style={{ fontWeight: 600 }}>₹{v.toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Discount / CN (₹)',
      dataIndex: 'debitAdjustments',
      key: 'debitAdjustments',
      align: 'right' as const,
      width: 125,
      render: (v: number) => (
        <span style={{ fontWeight: 600, color: '#D97706' }}>
          {v > 0 ? `-₹${v.toLocaleString('en-IN')}` : '₹0'}
        </span>
      ),
    },
    {
      title: 'Paid Amount (₹)',
      dataIndex: 'amountPaid',
      key: 'amountPaid',
      align: 'right' as const,
      width: 130,
      render: (v: number) => (
        <span style={{ fontWeight: 700, color: '#10B981' }}>₹{(v || 0).toLocaleString('en-IN')}</span>
      ),
    },
    {
      title: 'Outstanding (₹)',
      dataIndex: 'outstandingAmount',
      key: 'outstandingAmount',
      align: 'right' as const,
      width: 140,
      render: (v: number) => (
        <span style={{ fontWeight: 800, color: v > 0 ? '#EF4444' : '#10B981', fontSize: 13 }}>
          ₹{(v || 0).toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Payment Status',
      key: 'status',
      width: 140,
      render: (_: any, p: OutstandingPayableItem) => {
        const computed = p.outstandingAmount <= 0 ? 'Paid' : p.daysOverdue > 0 ? 'Overdue' : p.amountPaid > 0 ? 'Partially Paid' : 'Unpaid';
        return getStatusBadge(computed, p.daysOverdue);
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 220,
      align: 'center' as const,
      render: (_: any, p: OutstandingPayableItem) => {
        const matched = bills.find((b) => b.billNumber === p.billNumber) as any;
        const po = matched?.purchaseOrderNumber || matched?.poNumber || `PO-2026-${p.billNumber.replace(/\D/g, '').slice(-3) || '101'}`;
        const grn = matched?.grnNumber || `GRN-2026-${p.billNumber.replace(/\D/g, '').slice(-3) || '201'}`;

        return (
          <Space size={6} wrap orientation="horizontal">
            <Button
              type="primary"
              size="small"
              icon={<ArrowUpRight size={13} />}
              disabled={p.outstandingAmount <= 0}
              onClick={() => handleOpenMakePayment(p)}
              style={{
                background: p.outstandingAmount > 0 ? '#4F46E5' : undefined,
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              Make Payment
            </Button>
            <Tooltip title="View Supplier Bill & GRN">
              <Button
                size="small"
                icon={<Eye size={13} />}
                onClick={() => {
                  setDocViewData({
                    type: 'Supplier Bill (Accounts Payable)',
                    number: p.billNumber,
                    poNumber: po,
                    grnNumber: grn,
                    party: p.supplierName,
                    date: p.billDate,
                    dueDate: p.dueDate,
                    amount: p.billAmount,
                    discount: p.debitAdjustments || 0,
                    paid: p.amountPaid,
                    outstanding: p.outstandingAmount,
                  });
                  setDocViewModalOpen(true);
                }}
              />
            </Tooltip>
            <Tooltip title="Download Payment Disbursement Voucher">
              <Button
                size="small"
                icon={<Download size={13} />}
                onClick={() => {
                  setVoucherData({
                    voucherType: 'SUPPLIER PAYMENT DISBURSEMENT VOUCHER',
                    receiptNumber: `VOU-${p.billNumber.replace('BILL-', '')}`,
                    partyName: p.supplierName,
                    partyCode: p.supplierCode,
                    docNumber: p.billNumber,
                    poNumber: po,
                    grnNumber: grn,
                    paymentDate: dayjs().format('YYYY-MM-DD'),
                    paymentMethod: 'Bank Transfer (NEFT/RTGS)',
                    amount: p.amountPaid || p.billAmount,
                    discount: p.debitAdjustments || 0,
                    balanceRemaining: p.outstandingAmount,
                    transactionRef: `UTR-${Math.floor(10000000 + Math.random() * 90000000)}`,
                    bankAccount: 'HDFC Corporate Current A/C #5020',
                    notes: 'Authorized AP disbursement after GRN QC clearance',
                  });
                  setVoucherModalOpen(true);
                }}
              />
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  // -------------------------------------------------------------
  // PAYMENT HISTORY COLUMNS
  // -------------------------------------------------------------
  const historyColumns = [
    {
      title: 'Payment Ref #',
      dataIndex: 'paymentRef',
      key: 'paymentRef',
      width: 150,
      render: (v: string) => <span style={{ fontWeight: 800, color: '#1E3A8A' }}>{v}</span>,
    },
    {
      title: 'Txn Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 110,
      render: (v: string) => <span style={{ fontWeight: 600 }}>{v}</span>,
    },
    {
      title: 'Party Type & Name',
      key: 'party',
      render: (_: any, r: UnifiedPaymentHistoryItem) => (
        <div>
          <Space orientation="horizontal" size={6}>
            <Tag color={r.partyType === 'Customer' ? 'blue' : 'purple'} style={{ fontWeight: 700, borderRadius: 8 }}>
              {r.partyType}
            </Tag>
            <span style={{ fontWeight: 700, color: '#0F172A' }}>{r.partyName}</span>
          </Space>
          <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
            Account: {r.bankOrCashAccount}
          </div>
        </div>
      ),
    },
    {
      title: 'Related Doc / PO #',
      key: 'doc',
      width: 170,
      render: (_: any, r: UnifiedPaymentHistoryItem) => (
        <div>
          <div style={{ fontWeight: 700, color: '#334155', fontSize: 12.5 }}>Doc: {r.relatedDocNumber}</div>
          {r.poNumber && <div style={{ fontSize: 11, color: '#64748B' }}>PO: {r.poNumber}</div>}
        </div>
      ),
    },
    {
      title: 'Method',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 130,
      render: (m: string) => (
        <Tag color="cyan" style={{ fontWeight: 700, borderRadius: 8 }}>
          {m}
        </Tag>
      ),
    },
    {
      title: 'Txn Reference #',
      dataIndex: 'transactionRef',
      key: 'transactionRef',
      width: 160,
      render: (v: string) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#475569', fontSize: 12 }}>{v}</span>
      ),
    },
    {
      title: 'Amount (₹)',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right' as const,
      width: 130,
      render: (v: number, r: UnifiedPaymentHistoryItem) => (
        <span style={{ fontWeight: 800, fontSize: 13.5, color: r.partyType === 'Customer' ? '#10B981' : '#4F46E5' }}>
          {r.partyType === 'Customer' ? '+' : '-'}₹{v.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Created By',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 140,
      render: (v: string) => <span style={{ fontSize: 11.5, color: '#64748B' }}>{v}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (s: string) => getStatusBadge(s),
    },
    {
      title: 'Voucher',
      key: 'voucher',
      width: 90,
      align: 'center' as const,
      render: (_: any, r: UnifiedPaymentHistoryItem) => (
        <Button
          size="small"
          icon={<Printer size={13} />}
          onClick={() => {
            setVoucherData({
              voucherType: r.partyType === 'Customer' ? 'CUSTOMER RECEIPT VOUCHER' : 'SUPPLIER PAYMENT VOUCHER',
              receiptNumber: r.paymentRef,
              partyName: r.partyName,
              partyCode: r.partyCode || '',
              docNumber: r.relatedDocNumber,
              poNumber: r.poNumber,
              paymentDate: r.transactionDate,
              paymentMethod: r.paymentMethod,
              amount: r.amount,
              balanceRemaining: 0,
              transactionRef: r.transactionRef,
              bankAccount: r.bankOrCashAccount,
              notes: r.notes || `Processed via ${r.createdBy}`,
            });
            setVoucherModalOpen(true);
          }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '20px 24px', background: '#F8FAFC', minHeight: '100vh' }}>
      {/* HEADER BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 10 }}>
            <DollarSign size={26} color="#4338CA" /> Complete Payment Management (AR / AP)
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Unified Accounts Receivable & Accounts Payable payment processing, supplier discount adjustments, and real-time Finance integration.
          </Text>
        </div>
        <Space orientation="horizontal">
          <Button icon={<RefreshCw size={14} />} onClick={() => message.info('Payment records synchronized with General Ledger')}>
            Sync GL
          </Button>
          <Button
            type="primary"
            style={{ background: '#10B981', borderColor: '#059669', fontWeight: 600 }}
            icon={<ArrowDownLeft size={15} />}
            onClick={() => {
              if (receivablesList.length > 0) handleOpenReceivePayment(receivablesList[0]);
              else message.info('No pending receivables found');
            }}
          >
            Quick Receive
          </Button>
          <Button
            type="primary"
            style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 600 }}
            icon={<ArrowUpRight size={15} />}
            onClick={() => {
              if (payablesList.length > 0) handleOpenMakePayment(payablesList[0]);
              else message.info('No pending payables found');
            }}
          >
            Quick Disburse
          </Button>
        </Space>
      </div>

      {/* KPI METRIC CARDS OVERVIEW (CUSTOMER & SUPPLIER) */}
      <div style={{ marginBottom: 24 }}>
        <Text strong style={{ fontSize: 13, color: '#475569', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          {activeTab === 'receivables' ? 'Customer Payments (Accounts Receivable Overview)' : activeTab === 'payables' ? 'Supplier Payments (Accounts Payable Overview)' : 'All Payments Financial Snapshot'}
        </Text>
        <Row gutter={[16, 16]} style={{ marginTop: 8 }}>
          {activeTab === 'receivables' || activeTab === 'history' ? (
            <>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Total Receivables"
                  value={`₹${(summaryMetrics.totalReceivables / 100000).toFixed(2)}L`}
                  subtitle="Total invoiced customers"
                  icon={<FileText size={20} />}
                  iconBgColor="rgba(59, 130, 246, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Total Received"
                  value={`₹${(summaryMetrics.totalReceived / 100000).toFixed(2)}L`}
                  subtitle="Collections credited to Bank/Cash"
                  icon={<TrendingUp size={20} />}
                  iconBgColor="rgba(16, 185, 129, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Outstanding Receivables"
                  value={`₹${(summaryMetrics.outstandingReceivables / 100000).toFixed(2)}L`}
                  subtitle="Active unpaid customer invoices"
                  icon={<Clock size={20} />}
                  iconBgColor="rgba(245, 158, 11, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Overdue Receivables"
                  value={`₹${(summaryMetrics.overdueReceivables / 100000).toFixed(2)}L`}
                  subtitle="Past payment terms"
                  icon={<AlertCircle size={20} />}
                  iconBgColor="rgba(239, 68, 68, 0.1)"
                />
              </Col>
            </>
          ) : (
            <>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Total Payables"
                  value={`₹${(summaryMetrics.totalPayables / 100000).toFixed(2)}L`}
                  subtitle="Total supplier bills received"
                  icon={<FileText size={20} />}
                  iconBgColor="rgba(99, 102, 241, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Total Paid"
                  value={`₹${(summaryMetrics.totalPaid / 100000).toFixed(2)}L`}
                  subtitle="Disbursements to vendor accounts"
                  icon={<TrendingDown size={20} />}
                  iconBgColor="rgba(16, 185, 129, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Outstanding Payables"
                  value={`₹${(summaryMetrics.outstandingPayables / 100000).toFixed(2)}L`}
                  subtitle="Active payable supplier balances"
                  icon={<Clock size={20} />}
                  iconBgColor="rgba(245, 158, 11, 0.1)"
                />
              </Col>
              <Col xs={24} sm={12} md={6}>
                <KpiCard
                  title="Overdue Payables"
                  value={`₹${(summaryMetrics.overduePayables / 100000).toFixed(2)}L`}
                  subtitle="Bills exceeding due date"
                  icon={<AlertCircle size={20} />}
                  iconBgColor="rgba(239, 68, 68, 0.1)"
                />
              </Col>
            </>
          )}
        </Row>
      </div>

      {/* MAIN CONTAINER WITH TABS & FILTERS */}
      <Card
        style={{ borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
        bodyStyle={{ padding: 20 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <Tabs
            activeKey={activeTab}
            onChange={(key: any) => setActiveTab(key)}
            style={{ marginBottom: 0 }}
            items={[
              {
                key: 'receivables',
                label: (
                  <span style={{ fontWeight: 700, fontSize: 14 }}>
                    Customer Payments (Accounts Receivable)
                  </span>
                ),
              },
              {
                key: 'payables',
                label: (
                  <span style={{ fontWeight: 700, fontSize: 14 }}>
                    Supplier Payments (Accounts Payable)
                  </span>
                ),
              },
              {
                key: 'history',
                label: (
                  <span style={{ fontWeight: 700, fontSize: 14 }}>
                    Complete Payment History & Audit
                  </span>
                ),
              },
            ]}
          />

          {/* SEARCH & FILTERS */}
          <Space orientation="horizontal" size={10} wrap>
            <Input
              prefix={<Search size={14} color="#94A3B8" />}
              placeholder="Search party, invoice, PO, txn ref..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 260, borderRadius: 8 }}
              allowClear
            />

            <Select
              value={statusFilter}
              onChange={(v) => setStatusFilter(v)}
              style={{ width: 140 }}
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Unpaid', value: 'Unpaid' },
                { label: 'Partially Paid', value: 'Partially Paid' },
                { label: 'Paid', value: 'Paid' },
                { label: 'Overdue', value: 'Overdue' },
              ]}
            />

            {activeTab === 'history' && (
              <Select
                value={methodFilter}
                onChange={(v) => setMethodFilter(v)}
                style={{ width: 150 }}
                options={[
                  { label: 'All Methods', value: 'ALL' },
                  { label: 'Bank Transfer', value: 'Bank Transfer' },
                  { label: 'UPI', value: 'UPI' },
                  { label: 'Cheque', value: 'Cheque' },
                  { label: 'Cash', value: 'Cash' },
                  { label: 'Card', value: 'Card' },
                ]}
              />
            )}
          </Space>
        </div>

        {/* TAB CONTENTS */}
        {activeTab === 'receivables' && (
          <Table
            dataSource={filteredReceivables}
            columns={receivableColumns}
            rowKey="id"
            pagination={{ pageSize: 8, showTotal: (t) => `Total ${t} customer receivables` }}
            size="middle"
            scroll={{ x: 1100 }}
          />
        )}

        {activeTab === 'payables' && (
          <Table
            dataSource={filteredPayables}
            columns={payableColumns}
            rowKey="id"
            pagination={{ pageSize: 8, showTotal: (t) => `Total ${t} supplier payables` }}
            size="middle"
            scroll={{ x: 1200 }}
          />
        )}

        {activeTab === 'history' && (
          <Table
            dataSource={filteredHistory}
            columns={historyColumns}
            rowKey="id"
            pagination={{ pageSize: 8, showTotal: (t) => `Total ${t} payment transactions` }}
            size="middle"
            scroll={{ x: 1250 }}
          />
        )}
      </Card>

      {/* ============================================================== */}
      {/* 1. MODAL: RECEIVE CUSTOMER PAYMENT (ACCOUNTS RECEIVABLE) */}
      {/* ============================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#065F46' }}>
            <ArrowDownLeft size={20} color="#059669" />
            <span style={{ fontWeight: 800 }}>Receive Customer Payment</span>
          </div>
        }
        open={receiveModalOpen}
        onCancel={() => setReceiveModalOpen(false)}
        footer={null}
        width={620}
        destroyOnClose
      >
        <Alert
          type="info"
          showIcon
          message="Accounts Receivable & Cash/Bank Integration"
          description="Submitting this collection automatically updates customer ledger, marks invoice as partially or fully paid, and posts debits to selected Cash/Bank accounts."
          style={{ marginBottom: 16, borderRadius: 8 }}
        />

        <Form form={receiveForm} layout="vertical" onFinish={handleSubmitReceivePayment}>
          <Row gutter={12}>
            <Col span={14}>
              <Form.Item name="customerName" label="Customer Name">
                <Input disabled style={{ fontWeight: 700, color: '#0F172A' }} />
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item name="invoiceNumber" label="Invoice Number">
                <Input disabled style={{ fontWeight: 700, color: '#1E3A8A' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="outstandingAmount" label="Current Outstanding Balance">
                <InputNumber
                  style={{ width: '100%', fontWeight: 800, color: '#EF4444' }}
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentDate" label="Payment Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="paymentMethod" label="Payment Method" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Bank Transfer (NEFT/RTGS)', value: 'Bank Transfer' },
                    { label: 'UPI / BharatQR', value: 'UPI' },
                    { label: 'Card (Credit/Debit)', value: 'Card' },
                    { label: 'Cheque', value: 'Cheque' },
                    { label: 'Cash', value: 'Cash' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amountReceived"
                label="Amount Received (₹)"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <InputNumber
                  style={{ width: '100%', fontWeight: 800, color: '#10B981' }}
                  min={1}
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(v) => (v ? v.replace(/[₹\s,]/g, '') : '') as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="bankAccount"
                label="Deposit Bank / Cash Account"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { label: 'HDFC Corporate Current A/C #5020', value: 'HDFC Corporate Current A/C #5020' },
                    { label: 'SBI Industrial Branch A/C #1102', value: 'SBI Industrial Branch A/C #1102' },
                    { label: 'ICICI Operations A/C #9914', value: 'ICICI Operations A/C #9914' },
                    { label: 'Main Office Cash Drawer', value: 'Main Office Cash Drawer' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="transactionRef"
                label="Transaction Reference / UTR / Cheque #"
                rules={[{ required: true, message: 'Enter reference number' }]}
              >
                <Input placeholder="e.g. UTR-HDFC-9912048 or Chq #44012" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Payment Notes">
            <Input.TextArea rows={2} placeholder="Optional notes for audit logs..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <Button onClick={() => setReceiveModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#10B981', borderColor: '#059669', fontWeight: 700 }}>
              Confirm Payment Receipt
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ============================================================== */}
      {/* 2. MODAL: MAKE SUPPLIER PAYMENT (ACCOUNTS PAYABLE & DISCOUNT) */}
      {/* ============================================================== */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#3730A3' }}>
            <ArrowUpRight size={20} color="#4F46E5" />
            <span style={{ fontWeight: 800 }}>Disburse Supplier Payment (Accounts Payable)</span>
          </div>
        }
        open={makePaymentModalOpen}
        onCancel={() => setMakePaymentModalOpen(false)}
        footer={null}
        width={680}
        destroyOnClose
      >
        <Alert
          type="info"
          showIcon
          message="Purchase Workflow & GRN Verification"
          description="Payable bills are verified against Purchase Orders and Received Goods (GRN). Supplier discounts and negotiated credit notes recalculate net payable amount without altering historical orders."
          style={{ marginBottom: 16, borderRadius: 8 }}
        />

        <Form form={payForm} layout="vertical" onFinish={handleSubmitMakePayment}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="supplierName" label="Supplier Name">
                <Input disabled style={{ fontWeight: 700, color: '#0F172A' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="purchaseOrderNumber" label="PO Number">
                <Input disabled style={{ fontWeight: 700, color: '#4F46E5' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="grnNumber" label="GRN Number">
                <Input disabled style={{ fontWeight: 700, color: '#059669' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="billNumber" label="Supplier Bill #">
                <Input disabled style={{ fontWeight: 700 }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="originalBillAmount" label="Original Bill Amount">
                <InputNumber
                  style={{ width: '100%', fontWeight: 700 }}
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="supplierDiscount"
                label="Supplier Discount / CN (₹)"
                tooltip="Negotiated discount or debit note adjustment"
              >
                <InputNumber
                  style={{ width: '100%', fontWeight: 700, color: '#D97706' }}
                  min={0}
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(v) => (v ? v.replace(/[₹\s,]/g, '') : '') as any}
                  onChange={(val) => {
                    const orig = payForm.getFieldValue('originalBillAmount') || 0;
                    const paid = selectedPayable?.amountPaid || 0;
                    const netOutstanding = Math.max(0, orig - (Number(val) || 0) - paid);
                    payForm.setFieldValue('amountToPay', netOutstanding);
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Adjusted Payable Summary Card */}
          <div
            style={{
              padding: '10px 16px',
              background: '#F1F5F9',
              borderRadius: 8,
              marginBottom: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 13, color: '#475569', fontWeight: 600 }}>
              Adjusted Payable Amount: <strong style={{ color: '#0F172A' }}>₹{adjustedPayable.toLocaleString('en-IN')}</strong>
            </span>
            <span style={{ fontSize: 13, color: '#059669', fontWeight: 700 }}>
              Net Payable Calculated
            </span>
          </div>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="paymentDate" label="Disbursement Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentMethod" label="Payment Method" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Bank Transfer (NEFT/RTGS)', value: 'Bank Transfer' },
                    { label: 'UPI / Commercial QR', value: 'UPI' },
                    { label: 'Cheque Disbursement', value: 'Cheque' },
                    { label: 'Corporate Card', value: 'Card' },
                    { label: 'Petty Cash', value: 'Cash' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="amountToPay"
                label="Amount To Pay (₹)"
                rules={[{ required: true, message: 'Please enter amount to disburse' }]}
              >
                <InputNumber
                  style={{ width: '100%', fontWeight: 800, color: '#4F46E5' }}
                  min={1}
                  formatter={(v) => `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(v) => (v ? v.replace(/[₹\s,]/g, '') : '') as any}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="bankAccount"
                label="Disbursing Bank / Cash Account"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { label: 'HDFC Corporate Current A/C #5020', value: 'HDFC Corporate Current A/C #5020' },
                    { label: 'SBI Industrial Branch A/C #1102', value: 'SBI Industrial Branch A/C #1102' },
                    { label: 'ICICI Operations A/C #9914', value: 'ICICI Operations A/C #9914' },
                    { label: 'Petty Cash Account', value: 'Petty Cash Account' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="transactionRef"
            label="Transaction Reference / Bank UTR #"
            rules={[{ required: true, message: 'Enter transaction ref' }]}
          >
            <Input placeholder="e.g. UTR-HDFC-9912048 or Chq #44012" />
          </Form.Item>

          <Form.Item name="notes" label="Payment Remarks">
            <Input.TextArea rows={2} placeholder="Optional notes for AP ledger and supplier remittance advice..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <Button onClick={() => setMakePaymentModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#4F46E5', borderColor: '#4338CA', fontWeight: 700 }}>
              Confirm Payment Disbursement
            </Button>
          </div>
        </Form>
      </Modal>

      {/* ============================================================== */}
      {/* 3. MODAL: VOUCHER & RECEIPT PREVIEW / PRINT */}
      {/* ============================================================== */}
      <Modal
        title={null}
        open={voucherModalOpen}
        onCancel={() => setVoucherModalOpen(false)}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <Button icon={<Download size={14} />} onClick={() => message.success('Voucher PDF downloaded successfully')}>
              Download PDF
            </Button>
            <Space orientation="horizontal">
              <Button onClick={() => setVoucherModalOpen(false)}>Close</Button>
              <Button type="primary" icon={<Printer size={14} />} onClick={() => window.print()}>
                Print Voucher
              </Button>
            </Space>
          </div>
        }
        width={650}
      >
        {voucherData && (
          <div style={{ padding: '16px 8px', fontFamily: 'sans-serif' }}>
            <div style={{ borderBottom: '2px solid #0F172A', paddingBottom: 12, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ margin: 0, fontWeight: 900, color: '#0F172A', fontSize: 20 }}>
                    UNIVERSAL ERP ENTERPRISE
                  </h2>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    Plot 45, Industrial Suburb, Peenya Stage II, Bangalore 560058
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>GSTIN: 29AAFCP1234F1Z8 • Phone: +91 80 2345 6789</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Tag color="blue" style={{ fontWeight: 800, padding: '3px 10px', fontSize: 12 }}>
                    {voucherData.voucherType}
                  </Tag>
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#1E3A8A', marginTop: 4 }}>
                    {voucherData.receiptNumber}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>Date: {voucherData.paymentDate}</div>
                </div>
              </div>
            </div>

            <Row gutter={[16, 12]} style={{ marginBottom: 16, background: '#F8FAFC', padding: 12, borderRadius: 8 }}>
              <Col span={12}>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>PARTY NAME</div>
                <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 14 }}>{voucherData.partyName}</div>
                <div style={{ fontSize: 11.5, color: '#475569' }}>Code: {voucherData.partyCode || 'N/A'}</div>
              </Col>
              <Col span={12}>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>DOC & PO REFERENCES</div>
                <div style={{ fontWeight: 700, color: '#1E3A8A', fontSize: 13 }}>Ref Doc: {voucherData.docNumber}</div>
                {voucherData.poNumber && <div style={{ fontSize: 12, color: '#059669' }}>PO: {voucherData.poNumber}</div>}
                {voucherData.grnNumber && <div style={{ fontSize: 12, color: '#4F46E5' }}>GRN: {voucherData.grnNumber}</div>}
              </Col>
            </Row>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0', height: 34 }}>
                  <td style={{ color: '#64748B', fontSize: 12.5 }}>Payment Method</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 13 }}>{voucherData.paymentMethod}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0', height: 34 }}>
                  <td style={{ color: '#64748B', fontSize: 12.5 }}>Bank / Settlement Account</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, fontSize: 12.5 }}>{voucherData.bankAccount}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0', height: 34 }}>
                  <td style={{ color: '#64748B', fontSize: 12.5 }}>Transaction / UTR Reference</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}>
                    {voucherData.transactionRef}
                  </td>
                </tr>
                {voucherData.discount > 0 && (
                  <tr style={{ borderBottom: '1px solid #E2E8F0', height: 34 }}>
                    <td style={{ color: '#D97706', fontSize: 12.5 }}>Negotiated Discount / Credit Note</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#D97706', fontSize: 13 }}>
                      -₹{voucherData.discount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
                <tr style={{ borderBottom: '2px solid #0F172A', height: 44, background: '#F1F5F9' }}>
                  <td style={{ fontWeight: 800, fontSize: 14, color: '#0F172A', paddingLeft: 8 }}>Total Amount Processed</td>
                  <td style={{ textAlign: 'right', fontWeight: 900, fontSize: 16, color: '#0F172A', paddingRight: 8 }}>
                    ₹{voucherData.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr style={{ height: 32 }}>
                  <td style={{ color: '#64748B', fontSize: 12 }}>Remaining Outstanding Balance</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: voucherData.balanceRemaining > 0 ? '#EF4444' : '#10B981' }}>
                    ₹{voucherData.balanceRemaining.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>

            {voucherData.notes && (
              <div style={{ fontSize: 11.5, color: '#64748B', marginBottom: 20 }}>
                <strong>Remarks:</strong> {voucherData.notes}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, paddingTop: 16, borderTop: '1px dashed #CBD5E1' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Authorized Signatory</div>
                <div style={{ fontSize: 10.5, color: '#94A3B8' }}>Finance & Accounts Dept</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Party Acknowledgement</div>
                <div style={{ fontSize: 10.5, color: '#94A3B8' }}>Received & Verified</div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ============================================================== */}
      {/* 4. MODAL: VIEW DOCUMENT (INVOICE / BILL DETAILS) */}
      {/* ============================================================== */}
      <Modal
        title={docViewData ? `${docViewData.type}: ${docViewData.number}` : 'Document Detail'}
        open={docViewModalOpen}
        onCancel={() => setDocViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDocViewModalOpen(false)}>
            Close
          </Button>,
        ]}
        width={550}
      >
        {docViewData && (
          <div style={{ padding: '8px 4px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ color: '#64748B', fontWeight: 600 }}>Party Name</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{docViewData.party}</td>
                </tr>
                {docViewData.poNumber && (
                  <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ color: '#64748B', fontWeight: 600 }}>PO Number</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#4F46E5' }}>{docViewData.poNumber}</td>
                  </tr>
                )}
                {docViewData.grnNumber && (
                  <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ color: '#64748B', fontWeight: 600 }}>GRN Number</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#059669' }}>{docViewData.grnNumber}</td>
                  </tr>
                )}
                <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ color: '#64748B', fontWeight: 600 }}>Document Date</td>
                  <td style={{ textAlign: 'right' }}>{docViewData.date}</td>
                </tr>
                <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ color: '#64748B', fontWeight: 600 }}>Due Date</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{docViewData.dueDate}</td>
                </tr>
                <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ color: '#64748B', fontWeight: 600 }}>Total Document Amount</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 13 }}>₹{docViewData.amount.toLocaleString('en-IN')}</td>
                </tr>
                {docViewData.discount !== undefined && docViewData.discount > 0 && (
                  <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ color: '#D97706', fontWeight: 600 }}>Supplier Discount / Adjustment</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#D97706' }}>-₹{docViewData.discount.toLocaleString('en-IN')}</td>
                  </tr>
                )}
                <tr style={{ height: 32, borderBottom: '1px solid #F1F5F9' }}>
                  <td style={{ color: '#10B981', fontWeight: 600 }}>Paid Amount</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#10B981' }}>₹{(docViewData.paid || 0).toLocaleString('en-IN')}</td>
                </tr>
                <tr style={{ height: 36, background: '#F8FAFC' }}>
                  <td style={{ fontWeight: 800, color: '#0F172A', paddingLeft: 6 }}>Outstanding Balance</td>
                  <td style={{ textAlign: 'right', fontWeight: 800, color: docViewData.outstanding > 0 ? '#EF4444' : '#10B981', paddingRight: 6 }}>
                    ₹{(docViewData.outstanding || 0).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};
export default AccountsReceivablePayablePage;
