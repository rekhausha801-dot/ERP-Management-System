import React, { useState, useMemo } from 'react';
import {
  Row,
  Col,
  Table,
  Button,
  Tag,
  Input,
  Select,
  Modal,
  Drawer,
  Form,
  InputNumber,
  DatePicker,
  Divider,
  message,
  Space,
  Tooltip,
  Dropdown,
  MenuProps,
  Tabs,
  Badge,
} from 'antd';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Filter,
  Plus,
  Eye,
  Download,
  Printer,
  CreditCard,
  ChevronRight,
  Send,
  XCircle,
  FileCheck,
  Building,
  User,
  Calendar,
  IndianRupee,
  RotateCcw,
  MoreVertical,
  Edit,
  ArrowRight,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  Hash,
  MapPin,
  CheckCircle,
  Package,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { CustomerInvoice } from './billingData';
import { INITIAL_INVOICES } from './billingMockData';
import { INITIAL_PRODUCTS, INITIAL_BRANDS, INITIAL_CATEGORIES } from '../products/productMockData';
import { INITIAL_CUSTOMERS } from '../../mock/customerData';

// Premium Purple Enterprise Color Palette
const ROYAL_PURPLE = '#441A87';
const PURPLE_LIGHT_BG = '#FAF5FF';
const PURPLE_BORDER = '#E9D5FF';
const TEXT_DARK = '#0F172A';

export const AllInvoicesPage: React.FC = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<CustomerInvoice[]>(() => {
    const raw = localStorage.getItem('erp_invoices_list_v2');
    return raw ? JSON.parse(raw) : INITIAL_INVOICES;
  });

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [customerFilter, setCustomerFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // Active Tab for Sections: All Invoices | Credit & Debit Notes | Reports
  const [activeTab, setActiveTab] = useState<'invoices' | 'notes' | 'reports'>('invoices');

  // Drawer & Modals state
  const [selectedInvoice, setSelectedInvoice] = useState<CustomerInvoice | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentInvoice, setPaymentInvoice] = useState<CustomerInvoice | null>(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState<'FULL' | 'PARTIAL' | 'CREDIT'>('FULL');
  const [selectedPayMethod, setSelectedPayMethod] = useState<string>('Bank Transfer');
  const [splitCash, setSplitCash] = useState<number>(0);
  const [splitUpi, setSplitUpi] = useState<number>(0);
  const [splitCard, setSplitCard] = useState<number>(0);
  const [splitBank, setSplitBank] = useState<number>(0);
  const [paymentForm] = Form.useForm();

  // Instant Sales Bill Generator Modal & A4 Preview state
  const [isBillGeneratorModalOpen, setIsBillGeneratorModalOpen] = useState(false);
  const [isA4BillPreviewOpen, setIsA4BillPreviewOpen] = useState(false);
  const [generatedA4Bill, setGeneratedA4Bill] = useState<any>(null);
  const [billGenForm] = Form.useForm();

  // Credit / Debit Notes state
  const [notes, setNotes] = useState([
    {
      id: 'CN-001',
      noteNumber: 'CN-2026-012',
      type: 'Credit Note',
      originalInvoiceNumber: 'INV-2026-0081',
      customerName: 'Apex Precision Tools Ltd',
      amount: 15000,
      reason: 'Defective Sensor Return during delivery inspection',
      issueDate: '2026-11-19',
      status: 'Applied to Balance',
    },
    {
      id: 'DN-001',
      noteNumber: 'DN-2026-004',
      type: 'Debit Note',
      originalInvoiceNumber: 'INV-2026-0082',
      customerName: 'Omni Infra Ventures Ltd',
      amount: 4500,
      reason: 'Freight & Express Crane Unloading Charge Adjustment',
      issueDate: '2026-11-18',
      status: 'Pending Collection',
    },
  ]);

  // Dynamic Calculation of exactly 7 required KPI cards from actual records
  const kpis = useMemo(() => {
    // 1. Total Invoices
    const totalCount = invoices.length;
    const totalValue = invoices.reduce((acc, i) => acc + i.grandTotal, 0);

    // 2. Draft Invoices
    const draftInvoices = invoices.filter((i) => i.status === 'Draft');
    const draftCount = draftInvoices.length;

    // 3. Sent Invoices
    const sentInvoices = invoices.filter((i) => i.status === 'Sent');
    const sentCount = sentInvoices.length;

    // 4. Paid Invoices (Fully settled invoices only)
    const paidInvoices = invoices.filter((i) => i.paymentStatus === 'Paid');
    const paidCount = paidInvoices.length;
    const paidValue = paidInvoices.reduce((acc, i) => acc + i.paidAmount, 0);
    const totalCollected = invoices.reduce((acc, i) => acc + i.paidAmount, 0);

    // 5. Partially Paid Invoices
    const partialInvoices = invoices.filter((i) => i.paymentStatus === 'Partially Paid');
    const partialCount = partialInvoices.length;
    const partialAmount = partialInvoices.reduce((acc, i) => acc + i.paidAmount, 0);

    // 6. Overdue Invoices
    const overdueInvoices = invoices.filter((i) => i.paymentStatus === 'Overdue');
    const overdueCount = overdueInvoices.length;
    const overdueAmount = overdueInvoices.reduce((acc, i) => acc + i.balanceDue, 0);

    // 7. Outstanding Amount (sum of all unpaid balances)
    const outstandingAmount = invoices.reduce((acc, i) => acc + i.balanceDue, 0);

    return {
      totalCount,
      totalValue,
      draftCount,
      sentCount,
      paidCount,
      paidValue,
      totalCollected,
      partialCount,
      partialAmount,
      overdueCount,
      overdueAmount,
      outstandingAmount,
    };
  }, [invoices]);

  // Unique filter sets
  const uniqueBranches = useMemo(() => Array.from(new Set(invoices.map((i) => i.branch).filter(Boolean))), [invoices]);
  const uniqueCustomers = useMemo(() => Array.from(new Set(invoices.map((i) => i.customerName))), [invoices]);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !searchTerm ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        (inv.salesOrderRef && inv.salesOrderRef.toLowerCase().includes(q));

      const matchType = typeFilter === 'ALL' || inv.invoiceType === typeFilter;
      const matchPayment = paymentFilter === 'ALL' || inv.paymentStatus === paymentFilter;
      const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      const matchBranch = branchFilter === 'ALL' || inv.branch === branchFilter;
      const matchCustomer = customerFilter === 'ALL' || inv.customerName === customerFilter;

      let matchDate = true;
      if (dateRange && dateRange[0] && dateRange[1]) {
        const invDate = dayjs(inv.invoiceDate);
        matchDate =
          (invDate.isAfter(dateRange[0], 'day') || invDate.isSame(dateRange[0], 'day')) &&
          (invDate.isBefore(dateRange[1], 'day') || invDate.isSame(dateRange[1], 'day'));
      }

      return matchSearch && matchType && matchPayment && matchStatus && matchBranch && matchCustomer && matchDate;
    });
  }, [invoices, searchTerm, typeFilter, paymentFilter, statusFilter, branchFilter, customerFilter, dateRange]);

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('ALL');
    setPaymentFilter('ALL');
    setStatusFilter('ALL');
    setBranchFilter('ALL');
    setCustomerFilter('ALL');
    setDateRange(null);
  };

  // Actions
  const handleRecordPayment = (invoice: CustomerInvoice) => {
    setPaymentInvoice(invoice);
    setSelectedPaymentType('FULL');
    setSelectedPayMethod('Bank Transfer');
    setSplitCash(0);
    setSplitUpi(0);
    setSplitCard(0);
    setSplitBank(0);
    paymentForm.setFieldsValue({
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      paymentType: 'FULL',
      balanceDue: invoice.balanceDue,
      amountToPay: invoice.balanceDue,
      paymentMethod: 'Bank Transfer',
      paymentDate: dayjs(),
      referenceNo: `CMS-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: 'Payment received against tax invoice.',
      splitCash: 0,
      splitUpi: 0,
      splitCard: 0,
      splitBank: 0,
      depositAccount: 'HDFC Corporate Operating A/c (502000182746)',
    });
    setIsPaymentModalOpen(true);
  };

  const submitRecordPayment = (values: any) => {
    if (!paymentInvoice) return;
    const pType = values.paymentType || selectedPaymentType;
    let payAmt = 0;

    if (pType === 'CREDIT') {
      payAmt = 0;
    } else if (values.paymentMethod === 'Split Payment') {
      payAmt = (Number(values.splitCash) || 0) + (Number(values.splitUpi) || 0) + (Number(values.splitCard) || 0) + (Number(values.splitBank) || 0);
    } else {
      payAmt = Number(values.amountToPay);
    }

    if (pType !== 'CREDIT' && (payAmt <= 0 || payAmt > paymentInvoice.balanceDue)) {
      message.error(`Payment amount must be greater than 0 and less than or equal to balance due (₹${paymentInvoice.balanceDue.toLocaleString('en-IN')}).`);
      return;
    }

    const newPaidAmount = paymentInvoice.paidAmount + payAmt;
    const newBalanceDue = Math.max(0, paymentInvoice.grandTotal - newPaidAmount);
    
    // Automatic Payment Status Updates
    let newPaymentStatus: 'Paid' | 'Partially Paid' | 'Unpaid' | 'Overdue' = 'Unpaid';
    if (newBalanceDue === 0 && newPaidAmount > 0) {
      newPaymentStatus = 'Paid';
    } else if (newPaidAmount > 0) {
      newPaymentStatus = 'Partially Paid';
    } else {
      // If overdue by date
      const isPastDue = dayjs().isAfter(dayjs(paymentInvoice.dueDate), 'day');
      newPaymentStatus = isPastDue ? 'Overdue' : 'Unpaid';
    }

    const newTransaction = {
      id: `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      invoiceId: paymentInvoice.id,
      invoiceNumber: paymentInvoice.invoiceNumber,
      paymentDate: values.paymentDate ? dayjs(values.paymentDate).format('YYYY-MM-DD HH:mm') : dayjs().format('YYYY-MM-DD HH:mm'),
      amount: payAmt,
      paymentMethod: values.paymentMethod as any,
      referenceNo: values.referenceNo || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      bankName: values.depositAccount || 'HDFC Corporate Operating A/c',
      notes: values.notes || (pType === 'CREDIT' ? 'Credit arrangement / Pay Later recorded' : 'Settlement recorded'),
      receivedBy: 'Current Cashier / Finance Exec',
      status: 'Completed' as const,
      splitDetails: values.paymentMethod === 'Split Payment' ? {
        cashAmount: Number(values.splitCash) || 0,
        upiAmount: Number(values.splitUpi) || 0,
        cardAmount: Number(values.splitCard) || 0,
        bankAmount: Number(values.splitBank) || 0,
      } : undefined,
    };

    const existingHistory = paymentInvoice.paymentHistory || [];
    const updatedHistory = [newTransaction, ...existingHistory];

    const updated = invoices.map((inv) =>
      inv.id === paymentInvoice.id
        ? {
            ...inv,
            paidAmount: newPaidAmount,
            balanceDue: newBalanceDue,
            paymentStatus: newPaymentStatus,
            status: (newPaymentStatus === 'Paid' ? 'Paid' : newPaymentStatus === 'Partially Paid' ? 'Partially Paid' : inv.status) as any,
            paymentHistory: updatedHistory,
          }
        : inv
    );

    setInvoices(updated);
    localStorage.setItem('erp_invoices_list_v2', JSON.stringify(updated));
    
    if (pType === 'CREDIT') {
      message.info(`Credit / Pay Later terms applied for ${paymentInvoice.invoiceNumber}. Outstanding: ₹${newBalanceDue.toLocaleString('en-IN')}`);
    } else {
      message.success(`Payment of ₹${payAmt.toLocaleString('en-IN')} via ${values.paymentMethod} posted to General Ledger & Cash/Bank account for ${paymentInvoice.invoiceNumber}`);
    }

    setIsPaymentModalOpen(false);
    if (selectedInvoice && selectedInvoice.id === paymentInvoice.id) {
      setSelectedInvoice(updated.find((i) => i.id === selectedInvoice.id) || null);
    }
  };

  // Status Badges (Clean Minimalist SaaS Dot Style)
  const getPaymentStatusTag = (st: string) => {
    switch (st) {
      case 'Paid':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#F0FDF4', color: '#166534', fontSize: 11.5, fontWeight: 700, border: '1px solid #BBF7D0' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} /> Paid
          </span>
        );
      case 'Partially Paid':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#FFFBEB', color: '#B45309', fontSize: 11.5, fontWeight: 700, border: '1px solid #FDE68A' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#D97706' }} /> Partially Paid
          </span>
        );
      case 'Unpaid':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#FEF2F2', color: '#B91C1C', fontSize: 11.5, fontWeight: 700, border: '1px solid #FECACA' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#DC2626' }} /> Unpaid
          </span>
        );
      case 'Overdue':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#FFF1F2', color: '#BE123C', fontSize: 11.5, fontWeight: 700, border: '1px solid #FDA4AF' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#E11D48' }} /> Overdue
          </span>
        );
      default:
        return <Tag>{st}</Tag>;
    }
  };

  const getInvoiceStatusTag = (st: string) => {
    switch (st) {
      case 'Draft':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#F8FAFC', color: '#475569', fontSize: 11.5, fontWeight: 600, border: '1px solid #E2E8F0' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#94A3B8' }} /> Draft
          </span>
        );
      case 'Sent':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#EFF6FF', color: '#1D4ED8', fontSize: 11.5, fontWeight: 600, border: '1px solid #BFDBFE' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563EB' }} /> Sent to Client
          </span>
        );
      case 'Approved':
      case 'Paid':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#F0FDF4', color: '#15803D', fontSize: 11.5, fontWeight: 600, border: '1px solid #BBF7D0' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} /> Approved
          </span>
        );
      case 'Cancelled':
      case 'Void':
        return (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: '#FEF2F2', color: '#B91C1C', fontSize: 11.5, fontWeight: 600, border: '1px solid #FECACA' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#DC2626' }} /> Cancelled
          </span>
        );
      default:
        return <Tag>{st}</Tag>;
    }
  };

  // Minimalist SaaS Columns matching user guidelines
  const columns = [
    {
      title: 'Invoice',
      dataIndex: 'invoiceNumber',
      key: 'invoiceNumber',
      width: 155,
      render: (val: string, record: CustomerInvoice) => (
        <div>
          <span
            onClick={() => {
              setSelectedInvoice(record);
              setIsDetailDrawerOpen(true);
            }}
            style={{
              fontWeight: 800,
              color: ROYAL_PURPLE,
              fontSize: 13,
              cursor: 'pointer',
              display: 'inline-block',
              letterSpacing: '-0.01em',
            }}
          >
            {val}
          </span>
          <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
            Issued {record.invoiceDate}
          </div>
        </div>
      ),
    },
    {
      title: 'Customer & Contact',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 250,
      render: (name: string, record: CustomerInvoice) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontWeight: 600, color: '#1E293B', fontSize: 13, lineHeight: 1.3 }}>{name}</div>
          <div style={{ fontSize: 11, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
            <span>{record.contactPerson || record.customerCode}</span>
            <span style={{ color: '#CBD5E1' }}>&bull;</span>
            <span style={{ color: '#475569', whiteSpace: 'nowrap', fontWeight: 500 }}>
              {record.customerPhone || record.customerEmail}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'Reference',
      dataIndex: 'salesOrderRef',
      key: 'salesOrderRef',
      width: 140,
      render: (ref: string, record: CustomerInvoice) => (
        <div>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
            {ref || record.serviceOrderRef || 'Direct Sale'}
          </span>
          <div style={{ fontSize: 10.5, color: '#94A3B8' }}>{record.invoiceType}</div>
        </div>
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (d: string, record: CustomerInvoice) => (
        <div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: record.paymentStatus === 'Overdue' ? '#DC2626' : '#334155',
            }}
          >
            {d}
          </div>
          <div style={{ fontSize: 10.5, color: record.paymentStatus === 'Overdue' ? '#EF4444' : '#16A34A' }}>
            {record.paymentStatus === 'Overdue' ? 'Past Due' : 'Active'}
          </div>
        </div>
      ),
    },
    {
      title: 'Amount (INR)',
      dataIndex: 'grandTotal',
      key: 'grandTotal',
      width: 145,
      align: 'right' as const,
      render: (amt: number, record: CustomerInvoice) => (
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13.5, fontVariantNumeric: 'tabular-nums' }}>
            ₹{Number(amt).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ fontSize: 10.5, color: '#94A3B8' }}>
            {record.balanceDue > 0 ? (
              <span style={{ color: '#DC2626', fontWeight: 600 }}>Due: ₹{Number(record.balanceDue).toLocaleString('en-IN')}</span>
            ) : (
              'Incl. GST'
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Payment Status',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 140,
      align: 'center' as const,
      render: (st: string) => getPaymentStatusTag(st),
    },
    {
      title: '',
      key: 'actions',
      width: 110,
      align: 'right' as const,
      render: (_: any, record: CustomerInvoice) => {
        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Invoice Details',
            icon: <Eye size={13} />,
            onClick: () => {
              setSelectedInvoice(record);
              setIsDetailDrawerOpen(true);
            },
          },
          {
            key: 'payment',
            label: 'Record Payment',
            icon: <CreditCard size={13} />,
            disabled: record.balanceDue === 0,
            onClick: () => handleRecordPayment(record),
          },
          {
            key: 'send',
            label: 'Send Invoice to Client',
            icon: <Send size={13} />,
            onClick: () => message.success(`Invoice ${record.invoiceNumber} emailed to ${record.customerEmail}`),
          },
          {
            key: 'pdf',
            label: 'Download PDF',
            icon: <Download size={13} />,
            onClick: () => message.info(`Downloading PDF for ${record.invoiceNumber}...`),
          },
          {
            key: 'print',
            label: 'Print Invoice',
            icon: <Printer size={13} />,
            onClick: () => window.print(),
          },
          { type: 'divider' },
          {
            key: 'cancel',
            label: 'Cancel Invoice',
            icon: <XCircle size={13} />,
            danger: true,
            disabled: record.status === 'Cancelled' || record.paidAmount > 0,
            onClick: () => {
              Modal.confirm({
                title: 'Confirm Invoice Cancellation',
                content: `Are you sure you want to cancel ${record.invoiceNumber}? This action cannot be reversed.`,
                okText: 'Yes, Cancel Invoice',
                okType: 'danger',
                onOk: () => {
                  setInvoices((prev) =>
                    prev.map((i) => (i.id === record.id ? { ...i, status: 'Cancelled' as any } : i))
                  );
                  message.warning(`Invoice ${record.invoiceNumber} has been Cancelled.`);
                },
              });
            },
          },
        ];

        return (
          <Space size={4} style={{ justifyContent: 'flex-end', width: '100%' }}>
            <Button
              size="small"
              onClick={() => {
                setSelectedInvoice(record);
                setIsDetailDrawerOpen(true);
              }}
              style={{
                borderRadius: 6,
                borderColor: '#E2E8F0',
                color: '#334155',
                fontSize: 11.5,
                fontWeight: 600,
                height: 28,
                padding: '0 8px',
              }}
            >
              View
            </Button>
            <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
              <Button
                size="small"
                type="text"
                style={{
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  color: '#64748B',
                }}
              >
                <MoreVertical size={14} />
              </Button>
            </Dropdown>
          </Space>
        );
      },
    },
  ];

  return (
    <div style={{ padding: '0 4px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. TOP HEADER BANNER (Single Row Layout matching user guidelines) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          padding: '12px 20px',
          backgroundColor: PURPLE_LIGHT_BG,
          borderRadius: 16,
          border: `1px solid ${PURPLE_BORDER}`,
          flexWrap: 'nowrap',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: '#EDE7F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: ROYAL_PURPLE,
              boxShadow: '0 2px 8px rgba(68, 26, 135, 0.12)',
              flexShrink: 0,
            }}
          >
            <FileSpreadsheet size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: TEXT_DARK, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              All Invoices & Billing Management
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: '#6B7280', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Manage customer invoices, sales billing, service invoices, GST tax invoices, and payment collections.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <Button
            type="primary"
            icon={<Printer size={15} />}
            onClick={() => {
              billGenForm.resetFields();
              billGenForm.setFieldsValue({
                dateRange: [dayjs().subtract(7, 'day'), dayjs()],
                billType: 'Tax Invoice (Standard Industrial)',
                paymentStatus: 'Paid',
                paymentMode: 'Bank Transfer (NEFT / RTGS)',
                gstType: 'Intra-State (CGST + SGST)',
              });
              setIsBillGeneratorModalOpen(true);
            }}
            style={{
              backgroundColor: '#5B21B6',
              borderColor: '#5B21B6',
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
              padding: '0 16px',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.25)',
            }}
          >
            Generate A4 Sales Bill
          </Button>

          <Button
            icon={<Download size={14} />}
            onClick={() => message.success('Exporting All Invoices registry to Excel...')}
            style={{
              borderRadius: 10,
              height: 38,
              fontWeight: 600,
              borderColor: '#CBD5E1',
              color: '#334155',
              padding: '0 14px',
              whiteSpace: 'nowrap',
            }}
          >
            Export Invoices
          </Button>

          <Button
            type="primary"
            onClick={() => navigate('/app/finance/create-invoice')}
            icon={<Plus size={15} />}
            style={{
              backgroundColor: ROYAL_PURPLE,
              borderColor: ROYAL_PURPLE,
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
              padding: '0 16px',
              whiteSpace: 'nowrap',
            }}
          >
            Create Invoice
          </Button>
        </div>
      </div>

      {/* 2. FOUR ESSENTIAL HERO CARDS (Each with its own distinct vibrant gradient theme matching Delivery & Quotations ERP style) */}
      <Row gutter={[16, 16]}>
        {/* Card 1: Total Invoices (Deep Royal Purple Gradient) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => clearFilters()}
            style={{
              background: 'linear-gradient(135deg, #441A87 0%, #311068 100%)',
              borderRadius: 22,
              padding: '18px 20px',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(68, 26, 135, 0.28)',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(68, 26, 135, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(68, 26, 135, 0.28)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#441A87',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  flexShrink: 0,
                }}
              >
                <FileText size={24} strokeWidth={2.4} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#D8B4FE', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Total Invoices
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: 1 }}>
                  {kpis.totalCount}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4ADE80', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                  ₹{(kpis.totalValue / 100000).toFixed(2)}L Value
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Card 2: Active / Sent Invoices (Clean Ice-Blue Gradient) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => {
              clearFilters();
              setStatusFilter('Sent');
            }}
            style={{
              background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
              borderRadius: 22,
              padding: '18px 20px',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(2, 132, 199, 0.28)',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(2, 132, 199, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(2, 132, 199, 0.28)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0284C7',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  flexShrink: 0,
                }}
              >
                <Send size={24} strokeWidth={2.4} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#BAE6FD', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Awaiting Payment
                </div>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: 1 }}>
                  {kpis.sentCount + kpis.draftCount}
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#E0F2FE', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                  {kpis.sentCount} Sent &bull; {kpis.draftCount} Drafts
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Card 3: Payments Collected (Vibrant Emerald Green Gradient) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => {
              clearFilters();
              setPaymentFilter('Paid');
            }}
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              borderRadius: 22,
              padding: '18px 20px',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(5, 150, 105, 0.28)',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(5, 150, 105, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(5, 150, 105, 0.28)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#059669',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  flexShrink: 0,
                }}
              >
                <IndianRupee size={24} strokeWidth={2.6} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#A7F3D0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Payments Collected
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: 1 }}>
                  ₹{(kpis.totalCollected / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#D1FAE5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                  {kpis.paidCount} Fully Paid &bull; {kpis.partialCount} Partial
                </div>
              </div>
            </div>
          </div>
        </Col>

        {/* Card 4: Outstanding & Overdue (High-Notice Crimson Red Gradient) */}
        <Col xs={24} sm={12} lg={6}>
          <div
            onClick={() => {
              clearFilters();
              setPaymentFilter('Overdue');
            }}
            style={{
              background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
              borderRadius: 22,
              padding: '18px 20px',
              color: '#FFFFFF',
              boxShadow: '0 8px 24px rgba(220, 38, 38, 0.28)',
              position: 'relative',
              overflow: 'hidden',
              minHeight: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 12px 28px rgba(220, 38, 38, 0.35)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(220, 38, 38, 0.28)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DC2626',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  flexShrink: 0,
                }}
              >
                <AlertCircle size={24} strokeWidth={2.4} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#FECDD3', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Outstanding Balance
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15, marginTop: 1 }}>
                  ₹{(kpis.outstandingAmount / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#FEE2E2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                  {kpis.overdueCount} Overdue (₹{(kpis.overdueAmount / 100000).toFixed(2)}L)
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Navigation Sub-Tabs: All Invoices | Credit & Debit Notes | Billing Reports */}
      <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid #E2E8F0', paddingBottom: 6 }}>
        <Button
          type={activeTab === 'invoices' ? 'primary' : 'text'}
          onClick={() => setActiveTab('invoices')}
          style={{
            backgroundColor: activeTab === 'invoices' ? ROYAL_PURPLE : 'transparent',
            borderColor: activeTab === 'invoices' ? ROYAL_PURPLE : 'transparent',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 12.5,
          }}
        >
          All Invoices ({invoices.length})
        </Button>
        <Button
          type={activeTab === 'notes' ? 'primary' : 'text'}
          onClick={() => setActiveTab('notes')}
          style={{
            backgroundColor: activeTab === 'notes' ? ROYAL_PURPLE : 'transparent',
            borderColor: activeTab === 'notes' ? ROYAL_PURPLE : 'transparent',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 12.5,
            color: activeTab === 'notes' ? '#FFFFFF' : '#64748B',
          }}
        >
          Credit & Debit Notes ({notes.length})
        </Button>
        <Button
          type={activeTab === 'reports' ? 'primary' : 'text'}
          onClick={() => setActiveTab('reports')}
          style={{
            backgroundColor: activeTab === 'reports' ? ROYAL_PURPLE : 'transparent',
            borderColor: activeTab === 'reports' ? ROYAL_PURPLE : 'transparent',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 12.5,
            color: activeTab === 'reports' ? '#FFFFFF' : '#64748B',
          }}
        >
          Billing & GST Reports
        </Button>
      </div>

      {activeTab === 'invoices' && (
        /* 3. CLEAN MINIMALIST SAAS DATA TABLE WITH INTEGRATED TOOLBAR */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
          }}
        >
          {/* Sleek Minimalist Toolbar */}
          <div
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid #F1F5F9',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              backgroundColor: '#FAFAFA',
            }}
          >
            {/* Left: Title & Count Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                All Invoices
              </span>
              <span
                style={{
                  backgroundColor: '#EDE7F6',
                  color: ROYAL_PURPLE,
                  padding: '1px 8px',
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {filteredInvoices.length}
              </span>
            </div>

            {/* Right: Clean Filters in Single Row */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <Input
                prefix={<Search size={14} color="#94A3B8" />}
                placeholder="Filter by customer, inv #, ref..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: 220, borderRadius: 8, height: 34, fontSize: 12 }}
                allowClear
              />
              <Select
                size="small"
                value={typeFilter}
                onChange={setTypeFilter}
                style={{ width: 130, height: 34 }}
                options={[
                  { value: 'ALL', label: 'All Types' },
                  { value: 'Sales Invoice', label: 'Sales Invoice' },
                  { value: 'Service Invoice', label: 'Service Invoice' },
                  { value: 'Tax Invoice', label: 'Tax Invoice' },
                  { value: 'Proforma Invoice', label: 'Proforma Invoice' },
                ]}
              />
              <Select
                size="small"
                value={paymentFilter}
                onChange={setPaymentFilter}
                style={{ width: 135, height: 34 }}
                options={[
                  { value: 'ALL', label: 'All Payments' },
                  { value: 'Paid', label: 'Paid' },
                  { value: 'Partially Paid', label: 'Partially Paid' },
                  { value: 'Unpaid', label: 'Unpaid' },
                  { value: 'Overdue', label: 'Overdue' },
                ]}
              />
              <Select
                size="small"
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 120, height: 34 }}
                options={[
                  { value: 'ALL', label: 'All Statuses' },
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Sent', label: 'Sent' },
                  { value: 'Approved', label: 'Approved' },
                  { value: 'Cancelled', label: 'Cancelled' },
                ]}
              />
              <Select
                size="small"
                value={branchFilter}
                onChange={setBranchFilter}
                style={{ width: 130, height: 34 }}
                options={[
                  { value: 'ALL', label: 'All Branches' },
                  ...uniqueBranches.map((b) => ({ value: b, label: b })),
                ]}
              />
              <Button
                size="small"
                icon={<Download size={13} />}
                onClick={() => message.success('Exporting invoices to CSV...')}
                style={{ borderRadius: 8, height: 34, fontWeight: 600, fontSize: 12, borderColor: '#CBD5E1' }}
              >
                Export
              </Button>
            </div>
          </div>

          {/* Minimalist SaaS Table */}
          <Table
            columns={columns}
            dataSource={filteredInvoices}
            rowKey="id"
            pagination={{
              pageSize: 8,
              showTotal: (total, range) => (
                <span style={{ fontSize: 12, color: '#64748B' }}>
                  Showing {range[0]}-{range[1]} of {total} customer invoices
                </span>
              ),
            }}
            size="middle"
          />
        </div>
      )}

      {/* PART 5: CREDIT & DEBIT NOTES VIEW */}
      {activeTab === 'notes' && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid #F1F5F9',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#FAFAFA',
            }}
          >
            <div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                Credit & Debit Notes Adjustments
              </span>
              <div style={{ fontSize: 11.5, color: '#64748B' }}>
                Manage invoice corrections, customer returns, price discrepancies, and debit adjustments
              </div>
            </div>
            <Space>
              <Button
                type="primary"
                size="small"
                icon={<Plus size={13} />}
                style={{ backgroundColor: ROYAL_PURPLE, borderColor: ROYAL_PURPLE, borderRadius: 6 }}
                onClick={() => message.info('Open new Credit Note modal')}
              >
                Issue Credit Note
              </Button>
              <Button
                size="small"
                icon={<Plus size={13} />}
                style={{ borderRadius: 6, borderColor: '#CBD5E1' }}
                onClick={() => message.info('Open new Debit Note modal')}
              >
                Issue Debit Note
              </Button>
            </Space>
          </div>

          <Table
            dataSource={notes}
            rowKey="id"
            pagination={false}
            size="middle"
            columns={[
              {
                title: 'Note Number',
                dataIndex: 'noteNumber',
                key: 'noteNumber',
                render: (v: string, r: any) => (
                  <div>
                    <span style={{ fontWeight: 800, color: ROYAL_PURPLE, fontSize: 13 }}>{v}</span>
                    <div style={{ fontSize: 11, color: '#64748B' }}>Ref: {r.originalInvoiceNumber}</div>
                  </div>
                ),
              },
              {
                title: 'Note Type',
                dataIndex: 'type',
                key: 'type',
                render: (v: string) => (
                  <Tag color={v === 'Credit Note' ? 'purple' : 'orange'}>{v}</Tag>
                ),
              },
              {
                title: 'Customer Name',
                dataIndex: 'customerName',
                key: 'customerName',
                render: (v: string) => <span style={{ fontWeight: 600, color: '#1E293B' }}>{v}</span>,
              },
              {
                title: 'Adjustment Amount',
                dataIndex: 'amount',
                key: 'amount',
                align: 'right',
                render: (v: number) => (
                  <span style={{ fontWeight: 800, color: '#0F172A' }}>
                    ₹{v.toLocaleString('en-IN')}
                  </span>
                ),
              },
              {
                title: 'Reason for Adjustment',
                dataIndex: 'reason',
                key: 'reason',
                render: (v: string) => <span style={{ fontSize: 12, color: '#475569' }}>{v}</span>,
              },
              {
                title: 'Issue Date',
                dataIndex: 'issueDate',
                key: 'issueDate',
                render: (v: string) => <span style={{ fontSize: 12, color: '#64748B' }}>{v}</span>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (v: string) => (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 20, background: '#F0FDF4', color: '#15803D', fontSize: 11.5, fontWeight: 700, border: '1px solid #BBF7D0' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#16A34A' }} /> {v}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* PART 6: INVOICE & GST REPORTS VIEW */}
      {activeTab === 'reports' && (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
            padding: 24,
          }}
        >
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontWeight: 800, color: TEXT_DARK, fontSize: 16 }}>
              Essential Billing & GST Reports
            </h3>
            <p style={{ margin: 0, color: '#64748B', fontSize: 12.5 }}>
              Export compliant financial and statutory billing reports in Excel and PDF formats
            </p>
          </div>

          <Row gutter={[16, 16]}>
            {[
              { title: 'Invoice Summary Report', desc: 'Aggregated view of all sales & tax invoices by period', icon: <FileSpreadsheet size={20} /> },
              { title: 'Customer-Wise Billing Report', desc: 'Breakdown of billings, receipts and balances by client', icon: <Building size={20} /> },
              { title: 'Monthly Sales Billing Report', desc: 'Monthly turnover analysis and revenue recognition', icon: <Calendar size={20} /> },
              { title: 'GST Summary Report (GSTR-1)', desc: 'HSN-wise taxable values, CGST, SGST, IGST totals', icon: <ShieldCheck size={20} /> },
              { title: 'Outstanding Receivables Report', desc: 'Aging report of unpaid customer balances (30/60/90 days)', icon: <IndianRupee size={20} /> },
              { title: 'Overdue Invoice Escalation', desc: 'High-priority overdue accounts requiring collections', icon: <AlertCircle size={20} /> },
            ].map((rep, idx) => (
              <Col xs={24} sm={12} md={8} key={idx}>
                <div
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: 16,
                    background: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 120,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: '#EDE7F6', color: ROYAL_PURPLE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {rep.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: TEXT_DARK }}>{rep.title}</div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{rep.desc}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
                    <Button size="small" onClick={() => message.info(`Generating PDF for ${rep.title}`)}>
                      PDF
                    </Button>
                    <Button
                      size="small"
                      type="primary"
                      style={{ backgroundColor: ROYAL_PURPLE, borderColor: ROYAL_PURPLE }}
                      onClick={() => message.success(`Exporting ${rep.title} to Excel...`)}
                    >
                      Export Excel
                    </Button>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* PART 3: INVOICE DETAILS RIGHT DRAWER (7 Comprehensive Sections) */}
      <Drawer
        title={
          selectedInvoice ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: '#EDE7F6', color: ROYAL_PURPLE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: TEXT_DARK }}>{selectedInvoice.invoiceNumber}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>
                    Type: <b style={{ color: ROYAL_PURPLE }}>{selectedInvoice.invoiceType}</b>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {getPaymentStatusTag(selectedInvoice.paymentStatus)}
                {getInvoiceStatusTag(selectedInvoice.status)}
              </div>
            </div>
          ) : (
            'Invoice Details'
          )
        }
        placement="right"
        width={740}
        onClose={() => setIsDetailDrawerOpen(false)}
        open={isDetailDrawerOpen}
        styles={{ body: { padding: '20px 24px', background: '#F8FAFC' } }}
        footer={
          selectedInvoice && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <Button onClick={() => setIsDetailDrawerOpen(false)}>Close</Button>
              <Space>
                <Button
                  icon={<Printer size={14} />}
                  onClick={() => window.print()}
                >
                  Print
                </Button>
                <Button
                  icon={<Download size={14} />}
                  onClick={() => message.success(`Downloading PDF for ${selectedInvoice.invoiceNumber}...`)}
                >
                  Download PDF
                </Button>
                {selectedInvoice.balanceDue > 0 && (
                  <Button
                    type="primary"
                    icon={<CreditCard size={14} />}
                    style={{ backgroundColor: '#10B981', borderColor: '#10B981' }}
                    onClick={() => {
                      setIsDetailDrawerOpen(false);
                      handleRecordPayment(selectedInvoice);
                    }}
                  >
                    Record Payment
                  </Button>
                )}
              </Space>
            </div>
          )
        }
      >
        {selectedInvoice && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* 1. Customer & Supplier Information */}
            <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: ROYAL_PURPLE, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Building size={15} />
                <span>Customer & Billing Details</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12.5 }}>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Customer Legal Name</span>
                  <span style={{ fontWeight: 700, color: '#0F172A' }}>{selectedInvoice.customerName}</span>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>GSTIN: {selectedInvoice.gstin}</div>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Contact Information</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.contactPerson}</span>
                  <div style={{ fontSize: 11, color: '#64748B' }}>{selectedInvoice.customerPhone} &bull; {selectedInvoice.customerEmail}</div>
                </div>
              </div>
              <div style={{ marginTop: 10, padding: '8px 12px', background: '#F8FAFC', borderRadius: 8, fontSize: 11.5, color: '#334155' }}>
                <b>Billing Address:</b> {selectedInvoice.billingAddress}
              </div>
            </div>

            {/* 2. Invoice Schedule & References */}
            <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: ROYAL_PURPLE, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={15} />
                <span>Invoice Schedule & References</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, fontSize: 12 }}>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Invoice Date</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.invoiceDate}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Payment Due Date</span>
                  <span style={{ fontWeight: 700, color: selectedInvoice.paymentStatus === 'Overdue' ? '#DC2626' : '#0284C7' }}>
                    {selectedInvoice.dueDate}
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Sales Order Ref</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.salesOrderRef || 'N/A'}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Billing Depot / Hub</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.branch}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Payment Terms</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.paymentTerms}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Assigned Salesperson</span>
                  <span style={{ fontWeight: 600, color: '#0F172A' }}>{selectedInvoice.salesperson}</span>
                </div>
              </div>
            </div>

            {/* 3. Product & Service Line Items */}
            <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: ROYAL_PURPLE, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Layers size={15} />
                <span>Line Items Specification</span>
              </div>
              <Table
                dataSource={selectedInvoice.items}
                rowKey="id"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: 'Item / Description',
                    key: 'name',
                    render: (_: any, it: any) => (
                      <div>
                        <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{it.name}</div>
                        <div style={{ fontSize: 10.5, color: '#64748B' }}>HSN: {it.hsnSac} &bull; SKU: {it.sku}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'Qty',
                    dataIndex: 'quantity',
                    key: 'quantity',
                    align: 'center',
                    width: 70,
                    render: (q: number, it: any) => `${q} ${it.unit}`,
                  },
                  {
                    title: 'Rate',
                    dataIndex: 'unitPrice',
                    key: 'unitPrice',
                    align: 'right',
                    width: 90,
                    render: (p: number) => `₹${p.toLocaleString('en-IN')}`,
                  },
                  {
                    title: 'GST',
                    dataIndex: 'taxRate',
                    key: 'taxRate',
                    align: 'center',
                    width: 60,
                    render: (t: number) => `${t}%`,
                  },
                  {
                    title: 'Total',
                    dataIndex: 'lineTotal',
                    key: 'lineTotal',
                    align: 'right',
                    width: 100,
                    render: (tot: number) => (
                      <span style={{ fontWeight: 700, color: '#0F172A' }}>
                        ₹{tot.toLocaleString('en-IN')}
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            {/* 4. Tax Summary & Grand Total Calculation */}
            <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: ROYAL_PURPLE, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={15} />
                <span>Tax Breakdown & Pricing Summary</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>Gross Item Subtotal:</span>
                  <span>₹{selectedInvoice.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A' }}>
                  <span>Total Discount:</span>
                  <span>- ₹{selectedInvoice.itemDiscount.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: '#0F172A' }}>
                  <span>Taxable Amount:</span>
                  <span>₹{selectedInvoice.taxableAmount.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>CGST (9%):</span>
                  <span>₹{selectedInvoice.cgst.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>SGST (9%):</span>
                  <span>₹{selectedInvoice.sgst.toLocaleString('en-IN')}</span>
                </div>
                {selectedInvoice.shippingCharges > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                    <span>Shipping & Freight:</span>
                    <span>₹{selectedInvoice.shippingCharges.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <Divider style={{ margin: '8px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800, color: ROYAL_PURPLE }}>
                  <span>Grand Total:</span>
                  <span>₹{selectedInvoice.grandTotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16A34A', fontWeight: 600 }}>
                  <span>Total Amount Paid:</span>
                  <span>₹{selectedInvoice.paidAmount.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: selectedInvoice.balanceDue > 0 ? '#DC2626' : '#64748B', fontWeight: 700 }}>
                  <span>Outstanding Balance Due:</span>
                  <span>₹{selectedInvoice.balanceDue.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* 5. Payment Transaction History & Ledger Audit */}
            <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: ROYAL_PURPLE, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CreditCard size={15} />
                  <span>Payment Transaction History & Ledger Records</span>
                </div>
                {selectedInvoice.balanceDue > 0 && (
                  <Button
                    size="small"
                    type="primary"
                    style={{ background: '#16A34A', borderColor: '#16A34A', fontSize: 11, height: 26, borderRadius: 6 }}
                    onClick={() => {
                      setIsDetailDrawerOpen(false);
                      handleRecordPayment(selectedInvoice);
                    }}
                  >
                    + Record Payment
                  </Button>
                )}
              </div>

              {selectedInvoice.paymentHistory && selectedInvoice.paymentHistory.length > 0 ? (
                <Table
                  dataSource={selectedInvoice.paymentHistory}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    {
                      title: 'Date & Time',
                      dataIndex: 'paymentDate',
                      key: 'paymentDate',
                      width: 140,
                      render: (d: string) => <span style={{ fontSize: 11, color: '#334155' }}>{d}</span>,
                    },
                    {
                      title: 'Method',
                      dataIndex: 'paymentMethod',
                      key: 'paymentMethod',
                      width: 130,
                      render: (m: string) => (
                        <Tag color="blue" style={{ fontSize: 11, borderRadius: 4, margin: 0 }}>
                          {m}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Reference / Bank',
                      key: 'ref',
                      render: (_: any, r: any) => (
                        <div style={{ fontSize: 11 }}>
                          <span style={{ fontWeight: 600, color: '#0F172A' }}>{r.referenceNo || 'N/A'}</span>
                          {r.bankName && <div style={{ color: '#64748B', fontSize: 10.5 }}>{r.bankName}</div>}
                          {r.splitDetails && (
                            <div style={{ color: '#0284C7', fontSize: 10 }}>
                              {r.splitDetails.cashAmount ? `Cash: ₹${r.splitDetails.cashAmount} ` : ''}
                              {r.splitDetails.upiAmount ? `UPI: ₹${r.splitDetails.upiAmount} ` : ''}
                              {r.splitDetails.cardAmount ? `Card: ₹${r.splitDetails.cardAmount} ` : ''}
                              {r.splitDetails.bankAmount ? `Bank: ₹${r.splitDetails.bankAmount}` : ''}
                            </div>
                          )}
                        </div>
                      ),
                    },
                    {
                      title: 'Amount (₹)',
                      dataIndex: 'amount',
                      key: 'amount',
                      align: 'right',
                      width: 110,
                      render: (a: number) => (
                        <span style={{ fontWeight: 800, color: '#16A34A', fontSize: 12 }}>
                          +₹{Number(a).toLocaleString('en-IN')}
                        </span>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'status',
                      key: 'status',
                      align: 'center',
                      width: 90,
                      render: (st: string) => (
                        <Tag color={st === 'Completed' ? 'green' : 'orange'} style={{ fontSize: 10.5, borderRadius: 4, margin: 0 }}>
                          {st || 'Completed'}
                        </Tag>
                      ),
                    },
                  ]}
                />
              ) : (
                <div style={{ padding: '16px', background: '#F8FAFC', borderRadius: 8, textAlign: 'center', color: '#64748B', fontSize: 12 }}>
                  {selectedInvoice.paidAmount > 0 ? (
                    <div>
                      <div style={{ fontWeight: 700, color: '#16A34A' }}>Settled Amount: ₹{selectedInvoice.paidAmount.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Original initial settlement at billing generation.</div>
                    </div>
                  ) : (
                    <div>No payments recorded yet. Status is {selectedInvoice.paymentStatus}.</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* PART 4: COMPREHENSIVE PAYMENT RECORDING MODAL */}
      <Modal
        open={isPaymentModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#16A34A', fontWeight: 800 }}>
            <CreditCard size={18} />
            <span>Record Payment Receipt — {paymentInvoice?.invoiceNumber}</span>
          </div>
        }
        onCancel={() => setIsPaymentModalOpen(false)}
        onOk={() => paymentForm.submit()}
        okText="Post Payment to Ledger"
        cancelText="Cancel"
        width={680}
      >
        <Form form={paymentForm} layout="vertical" onFinish={submitRecordPayment}>
          <div style={{ padding: '12px 16px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <span style={{ color: '#64748B' }}>Client Account:</span>
              <span style={{ fontWeight: 700, color: '#0F172A' }}>{paymentInvoice?.customerName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginTop: 4 }}>
              <span style={{ color: '#64748B' }}>Invoice Grand Total:</span>
              <span style={{ fontWeight: 600, color: '#334155' }}>₹{paymentInvoice?.grandTotal.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginTop: 4 }}>
              <span style={{ color: '#64748B' }}>Already Settled:</span>
              <span style={{ fontWeight: 600, color: '#16A34A' }}>₹{paymentInvoice?.paidAmount.toLocaleString('en-IN')}</span>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
              <span style={{ fontWeight: 700, color: '#0F172A' }}>Outstanding Balance Due:</span>
              <span style={{ fontWeight: 800, color: '#DC2626' }}>
                ₹{paymentInvoice?.balanceDue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* 1. Payment Type Selector: Full Payment, Partial Payment, Credit / Pay Later */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
              Payment Arrangement / Allocation
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { key: 'FULL', label: 'Full Payment', desc: 'Clear total balance', color: '#16A34A' },
                { key: 'PARTIAL', label: 'Partial Payment', desc: 'Custom receipt amount', color: '#0284C7' },
                { key: 'CREDIT', label: 'Credit / Pay Later', desc: 'Mark credit terms', color: '#D97706' },
              ].map((pt) => {
                const isSelected = selectedPaymentType === pt.key;
                return (
                  <button
                    key={pt.key}
                    type="button"
                    onClick={() => {
                      setSelectedPaymentType(pt.key as any);
                      paymentForm.setFieldsValue({ paymentType: pt.key });
                      if (paymentInvoice) {
                        if (pt.key === 'FULL') {
                          paymentForm.setFieldsValue({ amountToPay: paymentInvoice.balanceDue });
                        } else if (pt.key === 'CREDIT') {
                          paymentForm.setFieldsValue({ amountToPay: 0, paymentMethod: 'Credit / Pay Later' });
                          setSelectedPayMethod('Credit / Pay Later');
                        } else {
                          paymentForm.setFieldsValue({ amountToPay: Math.round(paymentInvoice.balanceDue / 2) });
                        }
                      }
                    }}
                    style={{
                      border: isSelected ? `2px solid ${pt.color}` : '1px solid #E2E8F0',
                      background: isSelected ? `${pt.color}10` : '#FFFFFF',
                      borderRadius: 8,
                      padding: '8px 10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 12, color: isSelected ? pt.color : '#0F172A' }}>{pt.label}</div>
                    <div style={{ fontSize: 10, color: '#64748B' }}>{pt.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <Form.Item name="paymentType" hidden initialValue="FULL">
            <Input />
          </Form.Item>

          {/* 2. Amount and Payment Method */}
          <div style={{ display: 'grid', gridTemplateColumns: selectedPaymentType === 'CREDIT' ? '1fr' : '1fr 1fr', gap: 12 }}>
            {selectedPaymentType !== 'CREDIT' && (
              <Form.Item
                name="amountToPay"
                label={
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>Receipt Amount (₹)</span>
                    <span style={{ fontSize: 11, color: '#64748B' }}>Max: ₹{paymentInvoice?.balanceDue.toLocaleString('en-IN')}</span>
                  </div>
                }
                rules={[{ required: selectedPaymentType === 'PARTIAL', message: 'Enter receipt amount' }]}
              >
                <InputNumber
                  min={1}
                  max={paymentInvoice?.balanceDue}
                  style={{ width: '100%', height: 38, borderRadius: 8 }}
                  formatter={(val) => `₹ ${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(val) => val!.replace(/₹\s?|(,*)/g, '') as any}
                  disabled={selectedPaymentType === 'FULL'}
                />
              </Form.Item>
            )}

            <Form.Item name="paymentMethod" label="Payment Instrument / Method" rules={[{ required: true }]}>
              <Select
                style={{ height: 38 }}
                value={selectedPayMethod}
                onChange={(val) => {
                  setSelectedPayMethod(val);
                  paymentForm.setFieldsValue({ paymentMethod: val });
                }}
              >
                <Select.Option value="Cash">Cash Receipt</Select.Option>
                <Select.Option value="UPI">UPI / Instant QR Payment</Select.Option>
                <Select.Option value="Debit / Credit Card">Debit / Credit Card (POS Terminal)</Select.Option>
                <Select.Option value="Bank Transfer">Bank Transfer (NEFT / RTGS / IMPS)</Select.Option>
                <Select.Option value="Cheque">Cheque / Demand Draft Deposit</Select.Option>
                <Select.Option value="Split Payment">Split Payment (Multi-Method)</Select.Option>
                <Select.Option value="Credit / Pay Later">Credit / Pay Later</Select.Option>
              </Select>
            </Form.Item>
          </div>

          {/* Split Payment Form Fields */}
          {selectedPayMethod === 'Split Payment' && selectedPaymentType !== 'CREDIT' && (
            <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: 12, marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 8 }}>
                Multi-Instrument Split Allocation (Sum must equal Receipt Amount)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                <Form.Item name="splitCash" label="Cash (₹)" initialValue={0} style={{ marginBottom: 0 }}>
                  <InputNumber min={0} style={{ width: '100%' }} onChange={(v) => setSplitCash(Number(v) || 0)} />
                </Form.Item>
                <Form.Item name="splitUpi" label="UPI (₹)" initialValue={0} style={{ marginBottom: 0 }}>
                  <InputNumber min={0} style={{ width: '100%' }} onChange={(v) => setSplitUpi(Number(v) || 0)} />
                </Form.Item>
                <Form.Item name="splitCard" label="Card (₹)" initialValue={0} style={{ marginBottom: 0 }}>
                  <InputNumber min={0} style={{ width: '100%' }} onChange={(v) => setSplitCard(Number(v) || 0)} />
                </Form.Item>
                <Form.Item name="splitBank" label="Bank Trf (₹)" initialValue={0} style={{ marginBottom: 0 }}>
                  <InputNumber min={0} style={{ width: '100%' }} onChange={(v) => setSplitBank(Number(v) || 0)} />
                </Form.Item>
              </div>
              <div style={{ fontSize: 11, color: '#15803D', marginTop: 6, fontWeight: 600 }}>
                Split Total: ₹{(splitCash + splitUpi + splitCard + splitBank).toLocaleString('en-IN')}
              </div>
            </div>
          )}

          {/* 3. Date, Account and Reference */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="paymentDate" label="Payment Receipt Date" initialValue={dayjs()}>
              <DatePicker style={{ width: '100%', height: 38, borderRadius: 8 }} />
            </Form.Item>

            <Form.Item name="depositAccount" label="Ledger / Cash-Bank Account" initialValue="HDFC Corporate Operating A/c (502000182746)">
              <Select style={{ height: 38 }}>
                <Select.Option value="HDFC Corporate Operating A/c (502000182746)">HDFC Corporate Operating A/c (502000182746)</Select.Option>
                <Select.Option value="ICICI Current A/c - Sales (000905001234)">ICICI Current A/c - Sales (000905001234)</Select.Option>
                <Select.Option value="State Bank of India - Collection A/c (33001122334)">SBI Collection A/c (33001122334)</Select.Option>
                <Select.Option value="Central Cash Drawer - Chennai Main">Central Cash Drawer - Chennai Main</Select.Option>
                <Select.Option value="Customer Credit Ledger">Customer Credit Ledger (Accounts Receivable)</Select.Option>
              </Select>
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="referenceNo" label="Bank UTR / Cheque / Cheque No">
              <Input placeholder="e.g. UTR-HDFC-992103 / CHQ-001245" style={{ height: 38, borderRadius: 8 }} />
            </Form.Item>

            <Form.Item name="notes" label="Payment Remarks / Reference">
              <Input placeholder="e.g. Cleared via RTGS, invoice fully cleared" style={{ height: 38, borderRadius: 8 }} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* =========================================================================
          3. SALES INVOICE GENERATOR MODAL (Date Range, Category, Brand, Product)
          ========================================================================= */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: '#EDE9FE',
                color: '#6D28D9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Printer size={20} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                Sales Bill & Invoice Generator
              </div>
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 500 }}>
                Select From/To Date, Category, Brand & Products to generate official A4 Sheet Bill
              </div>
            </div>
          </div>
        }
        open={isBillGeneratorModalOpen}
        onCancel={() => setIsBillGeneratorModalOpen(false)}
        width={760}
        footer={null}
        destroyOnClose
        style={{ top: 25 }}
      >
        <Form
          form={billGenForm}
          layout="vertical"
          initialValues={{
            dateRange: [dayjs().subtract(7, 'day'), dayjs()],
            billType: 'Tax Invoice (Standard Industrial)',
            paymentStatus: 'Paid',
            paymentMode: 'Bank Transfer (NEFT / RTGS)',
            gstType: 'Intra-State (CGST + SGST)',
            discountPercent: 5,
          }}
          onFinish={(values) => {
            const [fromDate, toDate] = values.dateRange || [dayjs().subtract(7, 'day'), dayjs()];
            const selectedCust = INITIAL_CUSTOMERS.find((c: any) => (c.name || c.companyName) === values.customer) || {
              name: values.customer || 'Bharat Bio Labs Ltd',
              companyName: values.customer || 'Bharat Bio Labs Ltd',
              gstNumber: '33AABCB1234F1Z8',
              address: 'Plot 42, SIDCO Industrial Estate, Ambattur, Chennai - 600058',
              phone: '+91 98401 55210',
              email: 'procurement@bharatbiolabs.com',
            };

            // Selected Products or Filtered Products based on Category & Brand
            let candidateProducts = INITIAL_PRODUCTS;
            if (values.category && values.category !== 'ALL') {
              candidateProducts = candidateProducts.filter((p) => p.category === values.category);
            }
            if (values.brand && values.brand !== 'ALL') {
              candidateProducts = candidateProducts.filter((p) => p.brand === values.brand);
            }
            if (values.products && values.products.length > 0) {
              candidateProducts = candidateProducts.filter((p) => values.products.includes(p.id));
            }
            if (candidateProducts.length === 0) {
              candidateProducts = INITIAL_PRODUCTS.slice(0, 3);
            }

            const lineItems = candidateProducts.slice(0, 5).map((prod, index) => {
              const qty = index === 0 ? (values.primaryQty || 2) : 1;
              const rate = prod.sellingPrice || 1250;
              const taxable = qty * rate;
              const gstRate = 18;
              const gstAmount = (taxable * gstRate) / 100;
              return {
                id: prod.id,
                name: prod.name,
                sku: prod.sku,
                brand: prod.brand,
                category: prod.category,
                hsn: prod.hsnCode || '8482',
                unit: prod.uom || 'Pcs',
                qty,
                rate,
                taxable,
                gstRate,
                gstAmount,
                total: taxable + gstAmount,
              };
            });

            const subtotal = lineItems.reduce((acc, item) => acc + item.taxable, 0);
            const discountPct = Number(values.discountPercent) || 0;
            const discountAmount = Math.round((subtotal * discountPct) / 100);
            const netTaxable = subtotal - discountAmount;
            const isInterState = values.gstType === 'Inter-State (IGST 18%)';
            const cgst = isInterState ? 0 : Math.round(netTaxable * 0.09);
            const sgst = isInterState ? 0 : Math.round(netTaxable * 0.09);
            const igst = isInterState ? Math.round(netTaxable * 0.18) : 0;
            const totalTax = cgst + sgst + igst;
            const grandTotal = netTaxable + totalTax;

            const billData = {
              invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
              invoiceDate: dayjs().format('DD MMM YYYY'),
              fromDate: fromDate.format('DD MMM YYYY'),
              toDate: toDate.format('DD MMM YYYY'),
              billType: values.billType,
              gstType: values.gstType,
              paymentStatus: values.paymentStatus,
              paymentMode: values.paymentMode,
              notes: values.notes || 'Goods once sold are covered under manufacturer industrial warranty.',
              customer: {
                name: selectedCust.name || selectedCust.companyName,
                gstNumber: (selectedCust as any).gstNumber || '33AABCB1234F1Z8',
                address: (selectedCust as any).address || 'Ambattur Industrial Estate, Chennai - 600058',
                phone: (selectedCust as any).phone || '+91 98401 55210',
                email: (selectedCust as any).email || 'accounts@clientcorp.in',
              },
              lineItems,
              subtotal,
              discountAmount,
              discountPct,
              netTaxable,
              cgst,
              sgst,
              igst,
              totalTax,
              grandTotal,
            };

            setGeneratedA4Bill(billData);
            setIsBillGeneratorModalOpen(false);
            setIsA4BillPreviewOpen(true);
            message.success('A4 Sheet Sales Bill generated successfully!');
          }}
        >
          {/* Section 1: Billing Period & Customer */}
          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: '16px 18px',
              border: '1px solid #E2E8F0',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#475569',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Calendar size={15} color="#6D28D9" /> 1. Billing Period & Customer Details
            </div>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="dateRange"
                  label={
                    <span style={{ fontWeight: 600, color: '#334155' }}>
                      Sales Period (From Date – To Date) <span style={{ color: '#EF4444' }}>*</span>
                    </span>
                  }
                  rules={[{ required: true, message: 'Please select From Date and To Date' }]}
                >
                  <DatePicker.RangePicker
                    style={{ width: '100%', height: 40, borderRadius: 8, borderColor: '#CBD5E1' }}
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="customer"
                  label={
                    <span style={{ fontWeight: 600, color: '#334155' }}>
                      Customer / Client Name <span style={{ color: '#EF4444' }}>*</span>
                    </span>
                  }
                  initialValue="Bharat Bio Labs Ltd"
                  rules={[{ required: true, message: 'Please select customer' }]}
                >
                  <Select
                    showSearch
                    placeholder="Select or Search Customer"
                    style={{ height: 40, width: '100%' }}
                    optionFilterProp="children"
                  >
                    <Select.Option value="Bharat Bio Labs Ltd">Bharat Bio Labs Ltd (GST: 33AABCB1234F1Z8)</Select.Option>
                    <Select.Option value="Apex Precision Tools Ltd">Apex Precision Tools Ltd (GST: 33AAICA9012J1Z3)</Select.Option>
                    <Select.Option value="Omni Infra Ventures Ltd">Omni Infra Ventures Ltd (GST: 33AAFCO8812D1Z5)</Select.Option>
                    <Select.Option value="Kaveri Heavy Engineering Works">Kaveri Heavy Engineering Works (GST: 33AALFK4451M1Z2)</Select.Option>
                    <Select.Option value="Sundaram Auto Components">Sundaram Auto Components (GST: 33AAACS7712E1Z8)</Select.Option>
                    <Select.Option value="Walk-in Cash Customer">Walk-in Counter Customer (Retail Cash Bill)</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Section 2: Category, Brand & Product Filter */}
          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: '16px 18px',
              border: '1px solid #E2E8F0',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#475569',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Package size={15} color="#6D28D9" /> 2. Category, Brand & Product Selection
            </div>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="category"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>Sales Product Category</span>}
                  initialValue="ALL"
                >
                  <Select
                    style={{ height: 40, width: '100%' }}
                    onChange={() => {
                      billGenForm.setFieldsValue({ products: [] });
                    }}
                  >
                    <Select.Option value="ALL">All Categories (Entire Catalog)</Select.Option>
                    {INITIAL_CATEGORIES.map((c) => (
                      <Select.Option key={c.id} value={c.name}>
                        {c.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="brand"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>Manufacturing Brand</span>}
                  initialValue="ALL"
                >
                  <Select
                    style={{ height: 40, width: '100%' }}
                    onChange={() => {
                      billGenForm.setFieldsValue({ products: [] });
                    }}
                  >
                    <Select.Option value="ALL">All Brands</Select.Option>
                    {INITIAL_BRANDS.map((b) => (
                      <Select.Option key={b.id} value={b.name}>
                        {b.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={18}>
                <Form.Item
                  name="products"
                  label={
                    <span style={{ fontWeight: 600, color: '#334155' }}>
                      Specific Product(s) (Optional - auto-includes matching products if empty)
                    </span>
                  }
                >
                  <Select
                    mode="multiple"
                    placeholder="Choose specific industrial products or leave empty to auto-populate"
                    style={{ width: '100%' }}
                    maxTagCount="responsive"
                    optionFilterProp="children"
                  >
                    {INITIAL_PRODUCTS.map((prod) => (
                      <Select.Option key={prod.id} value={prod.id}>
                        {prod.name} ({prod.brand}) - ₹{prod.sellingPrice?.toLocaleString('en-IN')}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="primaryQty"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>Primary Qty</span>}
                  initialValue={2}
                >
                  <InputNumber min={1} max={500} style={{ width: '100%', height: 40, borderRadius: 8 }} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Section 3: Taxation, Discount & Payment Options */}
          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: '16px 18px',
              border: '1px solid #E2E8F0',
              marginBottom: 20,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#475569',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <IndianRupee size={15} color="#6D28D9" /> 3. GST Taxation & Payment Terms
            </div>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="gstType"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>GST Tax Structure</span>}
                >
                  <Select style={{ height: 40, width: '100%' }}>
                    <Select.Option value="Intra-State (CGST + SGST)">Intra-State (CGST 9% + SGST 9%)</Select.Option>
                    <Select.Option value="Inter-State (IGST 18%)">Inter-State (IGST 18%)</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="paymentMode"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>Payment Method</span>}
                >
                  <Select style={{ height: 40, width: '100%' }}>
                    <Select.Option value="Bank Transfer (NEFT / RTGS)">Bank Transfer (NEFT / RTGS)</Select.Option>
                    <Select.Option value="UPI / Online QR">UPI / Online QR</Select.Option>
                    <Select.Option value="Cash Counter">Cash Counter</Select.Option>
                    <Select.Option value="Cheque / DD">Cheque / Demand Draft</Select.Option>
                    <Select.Option value="30 Days Industrial Credit">30 Days Industrial Credit</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="discountPercent"
                  label={<span style={{ fontWeight: 600, color: '#334155' }}>Customer Discount (%)</span>}
                >
                  <InputNumber min={0} max={50} addonAfter="%" style={{ width: '100%', height: 40, borderRadius: 8 }} />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="notes"
              label={<span style={{ fontWeight: 600, color: '#334155' }}>Terms & Remarks</span>}
              initialValue="Payment due within agreed credit schedule. Certified that the particulars given above are true and correct."
            >
              <Input.TextArea rows={2} style={{ borderRadius: 8 }} />
            </Form.Item>
          </div>

          {/* Modal Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 6 }}>
            <Button
              onClick={() => setIsBillGeneratorModalOpen(false)}
              style={{ height: 42, borderRadius: 10, padding: '0 20px', fontWeight: 600 }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              icon={<Zap size={16} />}
              style={{
                height: 42,
                borderRadius: 10,
                padding: '0 24px',
                fontWeight: 700,
                backgroundColor: '#5B21B6',
                borderColor: '#5B21B6',
                boxShadow: '0 4px 14px rgba(91, 33, 182, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              Start / Generate A4 Bill
            </Button>
          </div>
        </Form>
      </Modal>

      {/* =========================================================================
          4. A4 SHEET BILL PREVIEW MODAL (Exact Standard A4 Aspect Ratio + Print/Download)
          ========================================================================= */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  backgroundColor: '#EDE9FE',
                  color: '#6D28D9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FileCheck size={20} />
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
                  Official Tax Invoice Preview (A4 Sheet Format)
                </div>
                <div style={{ fontSize: 12, color: '#64748B' }}>
                  Standard 210mm × 297mm A4 Industrial Invoice • Ready to Print & Download
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Button
                icon={<Download size={14} />}
                onClick={() => {
                  const printContents = document.getElementById('a4-sales-bill-document')?.innerHTML;
                  if (!printContents) {
                    message.error('Unable to capture bill layout for download.');
                    return;
                  }
                  const iframe = document.createElement('iframe');
                  iframe.style.position = 'fixed';
                  iframe.style.right = '0';
                  iframe.style.bottom = '0';
                  iframe.style.width = '0';
                  iframe.style.height = '0';
                  iframe.style.border = 'none';
                  document.body.appendChild(iframe);

                  const doc = iframe.contentWindow?.document;
                  if (doc) {
                    doc.open();
                    doc.write(`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>Sri Thillai Traders - Sales Bill ${generatedA4Bill?.invoiceNumber || ''}</title>
                          <style>
                            @page { size: A4 portrait; margin: 10mm; }
                            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; padding: 0; color: #1e293b; background: #fff; }
                            * { box-sizing: border-box; }
                            table { width: 100%; border-collapse: collapse; }
                          </style>
                        </head>
                        <body>
                          ${printContents}
                        </body>
                      </html>
                    `);
                    doc.close();
                    setTimeout(() => {
                      iframe.contentWindow?.focus();
                      iframe.contentWindow?.print();
                      setTimeout(() => document.body.removeChild(iframe), 1500);
                    }, 500);
                  }
                  message.success('Opening system Print dialog (Choose "Save as PDF" to download)');
                }}
                style={{
                  borderRadius: 8,
                  height: 36,
                  fontWeight: 600,
                  borderColor: '#CBD5E1',
                  color: '#334155',
                }}
              >
                Download PDF
              </Button>
              <Button
                type="primary"
                icon={<Printer size={15} />}
                onClick={() => {
                  const printContents = document.getElementById('a4-sales-bill-document')?.innerHTML;
                  if (!printContents) return;
                  const win = window.open('', '', 'height=900,width=800');
                  if (win) {
                    win.document.write(`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <title>Tax Invoice - ${generatedA4Bill?.invoiceNumber || 'Sri Thillai Traders'}</title>
                          <style>
                            @page { size: A4 portrait; margin: 12mm; }
                            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; margin: 0; color: #1e293b; }
                            * { box-sizing: border-box; }
                            table { width: 100%; border-collapse: collapse; }
                          </style>
                        </head>
                        <body>
                          ${printContents}
                        </body>
                      </html>
                    `);
                    win.document.close();
                    win.focus();
                    win.print();
                    win.close();
                  }
                }}
                style={{
                  borderRadius: 8,
                  height: 36,
                  fontWeight: 700,
                  backgroundColor: '#5B21B6',
                  borderColor: '#5B21B6',
                }}
              >
                Print Bill (A4)
              </Button>
            </div>
          </div>
        }
        open={isA4BillPreviewOpen}
        onCancel={() => setIsA4BillPreviewOpen(false)}
        width={850}
        footer={null}
        style={{ top: 20 }}
      >
        {generatedA4Bill && (
          <div
            style={{
              maxHeight: '78vh',
              overflowY: 'auto',
              padding: '16px 20px',
              backgroundColor: '#64748B22',
              borderRadius: 12,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {/* A4 Document Container - standard A4 width proportion */}
            <div
              id="a4-sales-bill-document"
              style={{
                width: '794px',
                minHeight: '1080px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
                padding: '36px 42px',
                boxSizing: 'border-box',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
                color: '#1E293B',
                borderRadius: 4,
              }}
            >
              {/* Header: Company & Tax Invoice Badge */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '2.5px solid #5B21B6',
                  paddingBottom: 16,
                  marginBottom: 18,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        backgroundColor: '#5B21B6',
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        fontWeight: 900,
                        fontSize: 22,
                        letterSpacing: '-0.03em',
                      }}
                    >
                      ST
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#1E1B4B', letterSpacing: '-0.02em' }}>
                        SRI THILLAI TRADERS
                      </h2>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#6D28D9', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Industrial Supplies & Engineering Hardware
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 8, lineHeight: 1.45, maxWidth: 360 }}>
                    14/2, Cross Cut Road, Gandhipuram, Coimbatore, Tamil Nadu – 641012<br />
                    <strong>GSTIN:</strong> 33AAACT1298E1Z4 | <strong>PAN:</strong> AAACT1298E<br />
                    <strong>Phone:</strong> +91 422 2498112 / +91 98401 88231 | <strong>Email:</strong> sales@srithillaitraders.com
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      display: 'inline-block',
                      backgroundColor: '#5B21B6',
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 800,
                      padding: '5px 16px',
                      borderRadius: 4,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      marginBottom: 8,
                    }}
                  >
                    TAX INVOICE
                  </div>
                  <table style={{ marginLeft: 'auto', borderCollapse: 'collapse', fontSize: 11, textAlign: 'left' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '3px 8px', color: '#64748B', fontWeight: 600 }}>Invoice No:</td>
                        <td style={{ padding: '3px 8px', color: '#1E1B4B', fontWeight: 800 }}>{generatedA4Bill.invoiceNumber}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 8px', color: '#64748B', fontWeight: 600 }}>Invoice Date:</td>
                        <td style={{ padding: '3px 8px', color: '#1E1B4B', fontWeight: 700 }}>{generatedA4Bill.invoiceDate}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 8px', color: '#64748B', fontWeight: 600 }}>Sales Period:</td>
                        <td style={{ padding: '3px 8px', color: '#5B21B6', fontWeight: 700 }}>
                          {generatedA4Bill.fromDate} to {generatedA4Bill.toDate}
                        </td>
                      </tr>
                      <tr>
                        <td style={{ padding: '3px 8px', color: '#64748B', fontWeight: 600 }}>Payment Mode:</td>
                        <td style={{ padding: '3px 8px', color: '#047857', fontWeight: 700 }}>{generatedA4Bill.paymentMode}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Billed To & Shipped To Section */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16,
                  backgroundColor: '#F8FAFC',
                  borderRadius: 6,
                  padding: '12px 16px',
                  marginBottom: 18,
                  border: '1px solid #E2E8F0',
                }}
              >
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#6D28D9', textTransform: 'uppercase', marginBottom: 4 }}>
                    Billed To (Customer Details):
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>{generatedA4Bill.customer.name}</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 3, lineHeight: 1.4 }}>
                    {generatedA4Bill.customer.address}<br />
                    <strong>GSTIN:</strong> {generatedA4Bill.customer.gstNumber}<br />
                    <strong>Phone:</strong> {generatedA4Bill.customer.phone} | <strong>Email:</strong> {generatedA4Bill.customer.email}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#6D28D9', textTransform: 'uppercase', marginBottom: 4 }}>
                    Delivery & Consignee Location:
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>Industrial Delivery Site / Warehouse</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 3, lineHeight: 1.4 }}>
                    Same as Billing Address<br />
                    <strong>Place of Supply:</strong> Tamil Nadu (State Code: 33)<br />
                    <strong>Dispatch Through:</strong> Surface Freight / Express Logistics<br />
                    <strong>Payment Status:</strong> <span style={{ color: '#047857', fontWeight: 700 }}>{generatedA4Bill.paymentStatus}</span>
                  </div>
                </div>
              </div>

              {/* Itemized Table */}
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  marginBottom: 18,
                  fontSize: 11,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#5B21B6', color: '#FFFFFF', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px', borderRadius: '4px 0 0 0', width: 32 }}>#</th>
                    <th style={{ padding: '8px 10px' }}>Item Description</th>
                    <th style={{ padding: '8px 10px', width: 75 }}>Brand</th>
                    <th style={{ padding: '8px 10px', width: 65 }}>HSN</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', width: 45 }}>Qty</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', width: 75 }}>Rate (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', width: 55 }}>GST %</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', borderRadius: '0 4px 0 0', width: 90 }}>
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {generatedA4Bill.lineItems.map((item: any, idx: number) => (
                    <tr
                      key={item.id}
                      style={{
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F9FAFB',
                        borderBottom: '1px solid #E2E8F0',
                      }}
                    >
                      <td style={{ padding: '9px 10px', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                      <td style={{ padding: '9px 10px' }}>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.name}</div>
                        <div style={{ fontSize: 10, color: '#64748B' }}>
                          SKU: {item.sku} • Category: {item.category}
                        </div>
                      </td>
                      <td style={{ padding: '9px 10px', color: '#475569', fontWeight: 600 }}>{item.brand}</td>
                      <td style={{ padding: '9px 10px', color: '#475569', fontFamily: 'monospace' }}>{item.hsn}</td>
                      <td style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#0F172A' }}>
                        {item.qty} {item.unit}
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'right', color: '#334155' }}>
                        {item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'center', color: '#6D28D9', fontWeight: 700 }}>
                        {item.gstRate}%
                      </td>
                      <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>
                        {item.taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Summary, Calculations & Bank Details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr', gap: 20, marginBottom: 20 }}>
                {/* Left: Bank Details & Amount In Words */}
                <div>
                  <div
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: 6,
                      padding: '10px 14px',
                      backgroundColor: '#F8FAFC',
                      marginBottom: 12,
                      fontSize: 10.5,
                      lineHeight: 1.5,
                    }}
                  >
                    <div style={{ fontWeight: 800, color: '#6D28D9', textTransform: 'uppercase', marginBottom: 4 }}>
                      Bank Account Details for Wire / RTGS:
                    </div>
                    <div><strong>Bank:</strong> HDFC Bank Ltd, Industrial Estate Branch</div>
                    <div><strong>A/C Name:</strong> SRI THILLAI TRADERS</div>
                    <div><strong>A/C No:</strong> 50200067891234 (Current A/C)</div>
                    <div><strong>IFSC Code:</strong> HDFC0001842 | <strong>UPI ID:</strong> srithillai@hdfcbank</div>
                  </div>

                  <div style={{ fontSize: 11, color: '#334155' }}>
                    <strong>Amount in Words:</strong><br />
                    <span style={{ fontStyle: 'italic', color: '#1E1B4B', fontWeight: 700 }}>
                      Indian Rupees {generatedA4Bill.grandTotal.toLocaleString('en-IN')} Only
                    </span>
                  </div>
                </div>

                {/* Right: Calculations Breakdown */}
                <div
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderRadius: 6,
                    padding: '12px 16px',
                    border: '1px solid #E2E8F0',
                    fontSize: 11,
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '4px 0', color: '#64748B' }}>Gross Taxable Value:</td>
                        <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 700, color: '#1E293B' }}>
                          ₹{generatedA4Bill.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                      {generatedA4Bill.discountAmount > 0 && (
                        <tr>
                          <td style={{ padding: '4px 0', color: '#16A34A' }}>
                            Trade Discount ({generatedA4Bill.discountPct}%):
                          </td>
                          <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 700, color: '#16A34A' }}>
                            - ₹{generatedA4Bill.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <td style={{ padding: '4px 0', color: '#64748B' }}>Net Taxable Subtotal:</td>
                        <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 700, color: '#1E293B' }}>
                          ₹{generatedA4Bill.netTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                      {generatedA4Bill.cgst > 0 && (
                        <tr>
                          <td style={{ padding: '4px 0', color: '#64748B' }}>CGST @ 9%:</td>
                          <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 600, color: '#1E293B' }}>
                            ₹{generatedA4Bill.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      )}
                      {generatedA4Bill.sgst > 0 && (
                        <tr>
                          <td style={{ padding: '4px 0', color: '#64748B' }}>SGST @ 9%:</td>
                          <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 600, color: '#1E293B' }}>
                            ₹{generatedA4Bill.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      )}
                      {generatedA4Bill.igst > 0 && (
                        <tr>
                          <td style={{ padding: '4px 0', color: '#64748B' }}>IGST @ 18%:</td>
                          <td style={{ padding: '4px 0', textAlign: 'right', fontWeight: 600, color: '#1E293B' }}>
                            ₹{generatedA4Bill.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>
                      )}
                      <tr style={{ borderTop: '2px solid #5B21B6' }}>
                        <td style={{ padding: '8px 0', fontWeight: 900, fontSize: 13, color: '#1E1B4B' }}>
                          Grand Total (INR):
                        </td>
                        <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 900, fontSize: 15, color: '#5B21B6' }}>
                          ₹{generatedA4Bill.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Terms and Authorized Signatory */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.4fr 1fr',
                  gap: 20,
                  borderTop: '1px dashed #CBD5E1',
                  paddingTop: 16,
                  fontSize: 10,
                  color: '#64748B',
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: 3 }}>
                    Terms & Conditions:
                  </div>
                  <div>1. Goods once dispatched are backed by respective OEM manufacturer warranties.</div>
                  <div>2. Disputes subject to Coimbatore jurisdiction only. Interest @ 18% p.a. applicable on overdue bills.</div>
                  <div>3. This is a computer generated official GST Tax Invoice.</div>
                </div>

                <div style={{ textAlign: 'center', alignSelf: 'end' }}>
                  <div style={{ height: 42 }}></div>
                  <div style={{ borderTop: '1px solid #94A3B8', paddingTop: 4, fontWeight: 700, color: '#1E1B4B' }}>
                    For SRI THILLAI TRADERS
                  </div>
                  <div style={{ fontSize: 9.5, color: '#64748B' }}>Authorized Signatory</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AllInvoicesPage;
