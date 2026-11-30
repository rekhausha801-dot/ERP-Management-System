import React, { useState, useMemo, useEffect } from 'react';
import { Card, Table, Button, Input, Select, Tag, Space, Modal, Form, DatePicker, InputNumber, Typography, message, Tabs } from 'antd';
import { ShoppingCart, CheckCircle2, Clock, AlertCircle, Plus, Search, Printer, Download, Eye, Layers, FileCheck, Calendar, BookOpen, User, RotateCcw } from 'lucide-react';
import dayjs from 'dayjs';
import { useLocation } from 'react-router-dom';
import { KpiCard } from '../../components/KpiCard';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

export interface PurchaseInvoiceBill {
  id: string;
  billNumber: string;
  poNumber: string;
  grnNumber: string;
  supplierName: string;
  supplierGstin: string;
  billDate: string;
  dueDate: string;
  taxableAmount: number;
  gstAmount: number;
  totalBillAmount: number;
  amountPaid: number;
  outstandingBalance: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Paid' | 'Partially Paid' | 'Unpaid' | 'Overdue';
  paymentTerms: string;
  branch: string;
}

export const INITIAL_PURCHASE_BILLS: PurchaseInvoiceBill[] = [
  {
    id: 'PB-01',
    billNumber: 'BILL-BHEL-882',
    poNumber: 'PO-2026-061',
    grnNumber: 'GRN-2026-041',
    supplierName: 'Bharat Heavy Electricals & Drives',
    supplierGstin: '33AAACB1209Q1Z4',
    billDate: '2026-10-15',
    dueDate: '2026-11-14',
    taxableAmount: 520000,
    gstAmount: 93600,
    totalBillAmount: 613600,
    amountPaid: 293600,
    outstandingBalance: 320000,
    status: 'Overdue',
    paymentTerms: 'Net 30 Days',
    branch: 'Chennai HQ',
  },
  {
    id: 'PB-02',
    billNumber: 'BILL-REX-904',
    poNumber: 'PO-2026-060',
    grnNumber: 'GRN-2026-042',
    supplierName: 'Rexroth Bosch India Distributors',
    supplierGstin: '29AABCR8810K1ZX',
    billDate: '2026-11-14',
    dueDate: '2026-12-14',
    taxableAmount: 362500,
    gstAmount: 65250,
    totalBillAmount: 427750,
    amountPaid: 200000,
    outstandingBalance: 227750,
    status: 'Partially Paid',
    paymentTerms: 'Net 30 Days',
    branch: 'Chennai HQ',
  },
  {
    id: 'PB-03',
    billNumber: 'BILL-SCH-331',
    poNumber: 'PO-2026-059',
    grnNumber: 'GRN-2026-043',
    supplierName: 'Schneider Electric Components',
    supplierGstin: '33AABCS4412M1Z0',
    billDate: '2026-11-12',
    dueDate: '2026-12-12',
    taxableAmount: 337500,
    gstAmount: 60750,
    totalBillAmount: 398250,
    amountPaid: 398250,
    outstandingBalance: 0,
    status: 'Paid',
    paymentTerms: 'Net 30 Days',
    branch: 'Bengaluru Tech Park',
  },
  {
    id: 'PB-04',
    billNumber: 'BILL-FES-441',
    poNumber: 'PO-2026-058',
    grnNumber: 'GRN-2026-044',
    supplierName: 'Festo India Automation Ltd',
    supplierGstin: '33AABCF5519L1ZP',
    billDate: '2026-11-10',
    dueDate: '2026-12-10',
    taxableAmount: 246000,
    gstAmount: 44280,
    totalBillAmount: 290280,
    amountPaid: 100000,
    outstandingBalance: 190280,
    status: 'Partially Paid',
    paymentTerms: 'Net 30 Days',
    branch: 'Chennai HQ',
  },
];

export const PurchaseInvoicesBillsPage: React.FC = () => {
  const location = useLocation();
  const [bills, setBills] = useState<PurchaseInvoiceBill[]>(() => {
    const raw = localStorage.getItem('erp_purchase_bills_list');
    return raw ? JSON.parse(raw) : INITIAL_PURCHASE_BILLS;
  });
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'Unpaid' | 'Partially Paid' | 'Paid' | 'Overdue'>('all');
  const [supplierFilter, setSupplierFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<PurchaseInvoiceBill | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const [form] = Form.useForm();

  // Read URL query params when redirected from GRN page
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sup = params.get('supplier');
    if (sup) {
      setSupplierFilter(sup);
    }
  }, [location.search]);

  // Unique list of suppliers from recorded bills
  const uniqueSuppliers = useMemo(() => {
    return Array.from(new Set(bills.map((b) => b.supplierName))).filter(Boolean);
  }, [bills]);

  const filteredBills = useMemo(() => {
    return bills.filter((item) => {
      const matchSearch =
        item.billNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.poNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.grnNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        item.supplierName.toLowerCase().includes(searchText.toLowerCase());

      const matchTab = activeTab === 'all' || item.status === activeTab;
      const matchSup = supplierFilter === 'ALL' || item.supplierName === supplierFilter;

      let matchDate = true;
      if (dateRange && dateRange[0] && dateRange[1]) {
        const bDate = dayjs(item.billDate);
        matchDate =
          (bDate.isAfter(dateRange[0], 'day') || bDate.isSame(dateRange[0], 'day')) &&
          (bDate.isBefore(dateRange[1], 'day') || bDate.isSame(dateRange[1], 'day'));
      }

      return matchSearch && matchTab && matchSup && matchDate;
    });
  }, [bills, searchText, activeTab, supplierFilter, dateRange]);

  // Exactly 4 Meaningful Summary Cards Metrics (Filtered for chosen Supplier & Date Range)
  const summaryMetrics = useMemo(() => {
    const totalBilled = filteredBills.reduce((acc, curr) => acc + curr.totalBillAmount, 0);
    const totalPaid = filteredBills.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);
    const totalOutstanding = filteredBills.reduce((acc, curr) => acc + curr.outstandingBalance, 0);
    const overdueBillsCount = filteredBills.filter((b) => b.status === 'Overdue').length;
    const totalBillsCount = filteredBills.length;

    return {
      totalBilled,
      totalPaid,
      totalOutstanding,
      overdueBillsCount,
      totalBillsCount,
    };
  }, [filteredBills]);

  const [isCreditNoteModalOpen, setIsCreditNoteModalOpen] = useState(false);
  const [targetBillForCreditNote, setTargetBillForCreditNote] = useState<PurchaseInvoiceBill | null>(null);
  const [creditNoteForm] = Form.useForm();

  const handleOpenCreditNoteModal = (bill: PurchaseInvoiceBill) => {
    setTargetBillForCreditNote(bill);
    creditNoteForm.setFieldsValue({
      supplierName: bill.supplierName,
      originalBillNumber: bill.billNumber,
      poNumber: bill.poNumber,
      grnNumber: bill.grnNumber,
      creditNoteNumber: `CN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      discountType: 'Fixed Amount',
      discountAmount: 2000,
      reason: 'Post-delivery supplier agreed discount / volume rebate',
    });
    setIsCreditNoteModalOpen(true);
  };

  const handleSaveCreditNote = (values: any) => {
    const adjAmount = Number(values.discountAmount) || 0;
    if (!targetBillForCreditNote) return;

    // Adjust target bill outstanding
    const updatedBills = bills.map((b) => {
      if (b.id === targetBillForCreditNote.id) {
        const newOutstanding = Math.max(0, b.outstandingBalance - adjAmount);
        return {
          ...b,
          outstandingBalance: newOutstanding,
          status: (newOutstanding === 0 ? 'Paid' : 'Partially Paid') as any,
        };
      }
      return b;
    });

    setBills(updatedBills);
    localStorage.setItem('erp_purchase_bills_list', JSON.stringify(updatedBills));

    // Persist Credit Note in erp_billing_credit_notes
    try {
      const rawCn = localStorage.getItem('erp_billing_credit_notes');
      const listCn = rawCn ? JSON.parse(rawCn) : [];
      const newCn = {
        id: `CN-${Date.now()}`,
        creditNoteNumber: values.creditNoteNumber,
        referenceInvoice: targetBillForCreditNote.billNumber,
        partyName: targetBillForCreditNote.supplierName,
        partyType: 'Supplier',
        creditNoteDate: dayjs().format('YYYY-MM-DD'),
        reason: values.reason,
        taxableAmount: Math.round(adjAmount / 1.18),
        taxAmount: Math.round(adjAmount - adjAmount / 1.18),
        totalCreditAmount: adjAmount,
        status: 'Approved',
      };
      localStorage.setItem('erp_billing_credit_notes', JSON.stringify([newCn, ...listCn]));
    } catch (e) {
      console.warn('Could not store credit note', e);
    }

    message.success(
      `Supplier Credit Note ${values.creditNoteNumber} for ₹${adjAmount.toLocaleString('en-IN')} approved! Supplier outstanding adjusted.`
    );
    setIsCreditNoteModalOpen(false);
  };

  const handleSaveBill = (values: any) => {
    const taxable = values.taxableAmount || 0;
    const gst = Math.round(taxable * 0.18);
    const total = taxable + gst;

    const newBill: PurchaseInvoiceBill = {
      id: 'PB-' + Date.now(),
      billNumber: values.billNumber || 'BILL-SUP-' + Math.floor(100 + Math.random() * 900),
      poNumber: values.poNumber || 'PO-2026-063',
      grnNumber: values.grnNumber || 'GRN-2026-045',
      supplierName: values.supplierName,
      supplierGstin: '33AABCS8891Q1Z8',
      billDate: values.billDate ? values.billDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : dayjs().add(30, 'day').format('YYYY-MM-DD'),
      taxableAmount: taxable,
      gstAmount: gst,
      totalBillAmount: total,
      amountPaid: 0,
      outstandingBalance: total,
      status: 'Unpaid',
      paymentTerms: values.paymentTerms || 'Net 30 Days',
      branch: values.branch || 'Chennai HQ',
    };

    const updated = [newBill, ...bills];
    setBills(updated);
    localStorage.setItem('erp_purchase_bills_list', JSON.stringify(updated));
    message.success(`Supplier Bill ${newBill.billNumber} logged for ₹${total.toLocaleString('en-IN')}!`);
    form.resetFields();
    setCreateModalOpen(false);
  };

  const columns = [
    {
      title: 'Bill # & Date',
      key: 'billDate',
      width: 150,
      render: (_: any, r: PurchaseInvoiceBill) => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E3A8A' }}>{r.billNumber}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>Bill: {r.billDate}</div>
        </div>
      ),
    },
    {
      title: 'Supplier Name & GSTIN',
      key: 'sup',
      render: (_: any, r: PurchaseInvoiceBill) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.supplierName}</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>GSTIN: {r.supplierGstin}</div>
        </div>
      ),
    },
    {
      title: 'PO & GRN Matching',
      key: 'matching',
      render: (_: any, r: PurchaseInvoiceBill) => (
        <div style={{ fontSize: 11.5 }}>
          <Tag color="cyan">PO: {r.poNumber}</Tag>
          <Tag color="blue">GRN: {r.grnNumber}</Tag>
        </div>
      ),
    },
    {
      title: 'Total Bill Amount (₹)',
      dataIndex: 'totalBillAmount',
      key: 'totalBillAmount',
      align: 'right' as const,
      render: (v: number) => `₹${v.toLocaleString('en-IN')}`,
    },
    {
      title: 'Paid (₹)',
      dataIndex: 'amountPaid',
      key: 'amountPaid',
      align: 'right' as const,
      render: (v: number) => <span style={{ color: '#10B981', fontWeight: 600 }}>₹{v.toLocaleString('en-IN')}</span>,
    },
    {
      title: 'Outstanding (₹)',
      dataIndex: 'outstandingBalance',
      key: 'outstandingBalance',
      align: 'right' as const,
      render: (v: number) => (
        <span style={{ fontWeight: 800, color: v > 0 ? '#EF4444' : '#10B981', fontSize: 13.5 }}>
          ₹{v.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => {
        const color =
          status === 'Paid'
            ? 'success'
            : status === 'Partially Paid'
            ? 'gold'
            : status === 'Overdue'
            ? 'error'
            : 'default';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      align: 'center' as const,
      render: (_: any, r: PurchaseInvoiceBill) => (
        <Space size="small">
          <Button
            type="text"
            icon={<Eye size={15} color="#4F46E5" />}
            title="View Bill Dossier & Matching"
            onClick={() => {
              setSelectedBill(r);
              setDetailModalOpen(true);
            }}
          />
          {r.outstandingBalance > 0 && (
            <Button
              type="text"
              icon={<RotateCcw size={14} color="#059669" />}
              title="Add Supplier Discount / Credit Note"
              onClick={() => handleOpenCreditNoteModal(r)}
            />
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 0 40px' }}>
      {/* Title & Action Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: '#1E3A8A', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={24} color="#2563EB" />
            <span>Supplier Ledger</span>
          </Title>
          <Text style={{ color: '#64748B', fontSize: 13 }}>
            Comprehensive supplier account history, procurement bills, payment schedules, and outstanding payable balances.
          </Text>
        </div>

        <Space wrap>
          <Button icon={<Printer size={14} />} onClick={() => window.print()}>
            Print Ledger Statement
          </Button>
          <Button icon={<Download size={14} />} onClick={() => message.success('Exporting Supplier Ledger Report...')}>
            Export Excel
          </Button>
          <Button
            type="primary"
            icon={<Plus size={14} />}
            style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #4F46E5 100%)', border: 'none' }}
            onClick={() => setCreateModalOpen(true)}
          >
            Record Supplier Bill
          </Button>
        </Space>
      </div>

      {/* Date Range & Supplier Ledger Filter Toolbar */}
      <Card
        bordered
        style={{
          borderRadius: 14,
          marginBottom: 20,
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
          background: '#F8FAFC',
        }}
        styles={{ body: { padding: '14px 18px' } }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, alignItems: 'center' }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 5 }}>
              Filter by Supplier / Vendor
            </label>
            <Select
              style={{ width: '100%', height: 38 }}
              value={supplierFilter}
              onChange={setSupplierFilter}
              showSearch
              placeholder="Select supplier ledger"
            >
              <Select.Option value="ALL">All Registered Suppliers</Select.Option>
              {uniqueSuppliers.map((s) => (
                <Select.Option key={s} value={s}>
                  {s}
                </Select.Option>
              ))}
            </Select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 5 }}>
              Statement Date Range (From - To)
            </label>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as any)}
              format="DD-MM-YYYY"
              style={{ width: '100%', height: 38, borderRadius: 8 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: 5 }}>
              Search Transactions
            </label>
            <Input
              prefix={<Search size={14} color="#64748B" />}
              placeholder="Bill #, PO #, GRN #..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ height: 38, borderRadius: 8 }}
              allowClear
            />
          </div>

          <div style={{ paddingTop: 20, display: 'flex', gap: 8 }}>
            <Button
              icon={<RotateCcw size={13} />}
              onClick={() => {
                setSupplierFilter('ALL');
                setDateRange(null);
                setSearchText('');
              }}
              style={{ height: 38, borderRadius: 8, fontWeight: 600 }}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Exactly 4 Meaningful Summary Cards with Live Outstanding Payable */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <KpiCard
          title="Total Billed Purchases"
          value={`₹${summaryMetrics.totalBilled.toLocaleString('en-IN')}`}
          subtitle={supplierFilter !== 'ALL' ? `Ledger: ${supplierFilter}` : 'Cumulative procurement billed'}
          trend={{ value: `${summaryMetrics.totalBillsCount} Invoices recorded`, isPositive: true }}
          icon={<ShoppingCart size={20} color="#1E3A8A" />}
          iconBgColor="#EEF2FF"
        />
        <KpiCard
          title="Outstanding Payable Balance"
          value={`₹${summaryMetrics.totalOutstanding.toLocaleString('en-IN')}`}
          subtitle="Net unsettled vendor liabilities"
          trend={{ value: 'Requires timely disbursement', isPositive: false }}
          icon={<Clock size={20} color="#DC2626" />}
          iconBgColor="#FEF2F2"
        />
        <KpiCard
          title="Overdue Bills"
          value={summaryMetrics.overdueBillsCount}
          subtitle="Passed agreed credit due date"
          trend={{ value: 'Priority clearance needed', isPositive: false }}
          icon={<AlertCircle size={20} color="#EF4444" />}
          iconBgColor="#FEF2F2"
        />
        <KpiCard
          title="Paid & Cleared"
          value={`₹${summaryMetrics.totalPaid.toLocaleString('en-IN')}`}
          subtitle="Successfully disbursed"
          trend={{ value: 'Reconciled in bank ledger', isPositive: true }}
          icon={<CheckCircle2 size={20} color="#10B981" />}
          iconBgColor="#ECFDF5"
        />
      </div>

      {/* Tabs */}
      <Card
        bordered
        style={{
          borderRadius: 14,
          marginBottom: 16,
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
        styles={{ body: { padding: '8px 18px 0' } }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={(k: any) => setActiveTab(k)}
          items={[
            { key: 'all', label: <span style={{ fontWeight: 700 }}>All Purchase Bills ({bills.length})</span> },
            { key: 'Unpaid', label: <span style={{ fontWeight: 700, color: '#2563EB' }}>Unpaid Bills</span> },
            { key: 'Partially Paid', label: <span style={{ fontWeight: 700, color: '#D97706' }}>Partially Paid</span> },
            { key: 'Paid', label: <span style={{ fontWeight: 700, color: '#10B981' }}>Fully Settled</span> },
            { key: 'Overdue', label: <span style={{ fontWeight: 700, color: '#DC2626' }}>Overdue Bills</span> },
          ]}
        />
      </Card>

      {/* Filter Toolbar */}
      <Card
        bordered
        style={{
          borderRadius: 14,
          marginBottom: 16,
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
        }}
        styles={{ body: { padding: '14px 18px' } }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <Input
            prefix={<Search size={14} color="#64748B" />}
            placeholder="Search bill #, PO #, GRN #, supplier..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />

          <Select value={supplierFilter} onChange={setSupplierFilter}>
            <Select.Option value="ALL">All Suppliers</Select.Option>
            <Select.Option value="Bharat Heavy Electricals & Drives">BHEL Drives</Select.Option>
            <Select.Option value="Rexroth Bosch India Distributors">Rexroth Bosch</Select.Option>
            <Select.Option value="Schneider Electric Components">Schneider Electric</Select.Option>
            <Select.Option value="Festo India Automation Ltd">Festo India</Select.Option>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card
        bordered
        style={{
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
        styles={{ body: { padding: 0 } }}
      >
        <Table
          dataSource={filteredBills}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: true, showTotal: (total) => `Total ${total} bills` }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>

      {/* Create Purchase Bill Modal */}
      <Modal
        open={createModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1E3A8A', fontWeight: 800 }}>
            <Plus size={18} />
            <span>Create Supplier Purchase Bill (3-Way Matching)</span>
          </div>
        }
        onCancel={() => setCreateModalOpen(false)}
        onOk={() => form.submit()}
        okText="Record Purchase Bill"
        cancelText="Cancel"
        width={680}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveBill}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="supplierName" label="Supplier / Vendor" rules={[{ required: true }]}>
              <Select placeholder="Select supplier">
                <Select.Option value="Bharat Heavy Electricals & Drives">Bharat Heavy Electricals & Drives</Select.Option>
                <Select.Option value="Rexroth Bosch India Distributors">Rexroth Bosch India Distributors</Select.Option>
                <Select.Option value="Schneider Electric Components">Schneider Electric Components</Select.Option>
                <Select.Option value="Festo India Automation Ltd">Festo India Automation Ltd</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="billNumber" label="Supplier Invoice / Bill #" rules={[{ required: true }]}>
              <Input placeholder="e.g. BILL-SUP-2026-99" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="poNumber" label="Linked Purchase Order (PO)" rules={[{ required: true }]} initialValue="PO-2026-063">
              <Input placeholder="e.g. PO-2026-063" />
            </Form.Item>

            <Form.Item name="grnNumber" label="Goods Receipt Note (GRN)" rules={[{ required: true }]} initialValue="GRN-2026-045">
              <Input placeholder="e.g. GRN-2026-045" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="taxableAmount" label="Taxable Amount (₹)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={1} placeholder="Taxable base value" />
            </Form.Item>

            <Form.Item name="billDate" label="Bill Date" initialValue={dayjs()}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="dueDate" label="Payment Due Date" initialValue={dayjs().add(30, 'day')}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="paymentTerms" label="Credit Terms" initialValue="Net 30 Days">
              <Select>
                <Select.Option value="Net 15 Days">Net 15 Days</Select.Option>
                <Select.Option value="Net 30 Days">Net 30 Days</Select.Option>
                <Select.Option value="Net 45 Days">Net 45 Days</Select.Option>
                <Select.Option value="Immediate">Immediate on Presentation</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="branch" label="Receiving Branch Depot" initialValue="Chennai HQ">
              <Select>
                <Select.Option value="Chennai HQ">Chennai HQ</Select.Option>
                <Select.Option value="Bengaluru Tech Park">Bengaluru Tech Park</Select.Option>
                <Select.Option value="Coimbatore Plant">Coimbatore Plant</Select.Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Bill Dossier Modal */}
      <Modal
        open={detailModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1E3A8A', fontWeight: 800 }}>
            <Layers size={18} />
            <span>Supplier Bill Dossier - {selectedBill?.billNumber}</span>
          </div>
        }
        onCancel={() => setDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalOpen(false)}>
            Close
          </Button>,
        ]}
        width={650}
      >
        {selectedBill && (
          <div style={{ padding: '8px 0' }}>
            <div style={{ padding: '12px 14px', background: '#F8FAFC', borderRadius: 8, border: '1px solid #E2E8F0', marginBottom: 16 }}>
              <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 15 }}>{selectedBill.supplierName}</div>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                GSTIN: {selectedBill.supplierGstin} &bull; Terms: {selectedBill.paymentTerms}
              </div>
            </div>

            <div style={{ border: '1px solid #E2E8F0', borderRadius: 8, padding: 14, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>3-Way Match References:</span>
                <span style={{ fontWeight: 700 }}>PO: {selectedBill.poNumber} &bull; GRN: {selectedBill.grnNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Taxable Amount:</span>
                <span style={{ fontWeight: 600 }}>₹{selectedBill.taxableAmount.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>GST ITC Eligible (18%):</span>
                <span style={{ fontWeight: 600, color: '#10B981' }}>+₹{selectedBill.gstAmount.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}>
                <span style={{ color: '#64748B' }}>Total Invoiced Payable:</span>
                <span style={{ fontWeight: 800, color: '#1E3A8A' }}>₹{selectedBill.totalBillAmount.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', marginTop: 4 }}>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>Current Outstanding Balance:</span>
                <span style={{ fontWeight: 800, color: selectedBill.outstandingBalance > 0 ? '#EF4444' : '#10B981', fontSize: 16 }}>
                  ₹{selectedBill.outstandingBalance.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Tag color="blue">Bill Date: {selectedBill.billDate}</Tag>
              <Tag color="red">Due Date: {selectedBill.dueDate}</Tag>
              <Tag color="purple">Branch: {selectedBill.branch}</Tag>
            </div>
          </div>
        )}
      </Modal>
      {/* Credit Note / Supplier Discount Adjustment Modal */}
      <Modal
        open={isCreditNoteModalOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#059669', fontWeight: 800 }}>
            <RotateCcw size={18} />
            <span>Record Supplier Discount / Credit Note Adjustment</span>
          </div>
        }
        onCancel={() => setIsCreditNoteModalOpen(false)}
        onOk={() => creditNoteForm.submit()}
        okText="Approve Credit Note"
        cancelText="Cancel"
      >
        <Form form={creditNoteForm} layout="vertical" onFinish={handleSaveCreditNote} style={{ marginTop: 12 }}>
          <Form.Item name="creditNoteNumber" label="Credit Note Reference #" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="supplierName" label="Supplier / Vendor">
              <Input disabled />
            </Form.Item>
            <Form.Item name="originalBillNumber" label="Original Bill #">
              <Input disabled />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="discountType" label="Discount Type" initialValue="Fixed Amount">
              <Select>
                <Select.Option value="Fixed Amount">Fixed Amount (₹)</Select.Option>
                <Select.Option value="Percentage">Percentage (%)</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="discountAmount" label="Discount / Adjustment Amount (₹)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={1} />
            </Form.Item>
          </div>
          <Form.Item name="reason" label="Discount Reason / Commercial Note">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
