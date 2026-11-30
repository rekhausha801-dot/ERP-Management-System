import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Input, Tag, Space, Typography, Modal, Form, Select, DatePicker, message, Row, Col, Descriptions, Statistic } from 'antd';
import { Plus, Search, Filter, Download, ArrowUpRight, ArrowDownRight, BookOpen, Eye, CheckCircle, XCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components';

const { Text } = Typography;

interface TransactionRecord {
  key: string;
  code: string;
  refNumber: string;
  category: string;
  account: string;
  type: 'Expense' | 'Income' | 'Journal Entry';
  amount: number;
  formattedAmount: string;
  taxImpact: string;
  status: 'Approved' | 'Verified' | 'Pending Review' | 'Completed' | 'Rejected';
  date: string;
  createdDate?: string;
  description?: string;
}

const INITIAL_EXPENSES: TransactionRecord[] = [
  { key: 'exp-1', code: 'EXP-8001', refNumber: 'BILL-NOV-019', category: 'Office Utilities & Rent', account: 'HDFC Corporate Account', type: 'Expense', amount: 85000, formattedAmount: '₹85,000', taxImpact: '₹15,300 (GST 18%)', status: 'Approved', date: '2026-11-20', description: 'Monthly HQ office lease and maintenance payment' },
  { key: 'exp-2', code: 'EXP-8002', refNumber: 'LOG-TRV-104', category: 'Logistics & Fuel', account: 'SBI Commercial Escrow', type: 'Expense', amount: 42500, formattedAmount: '₹42,500', taxImpact: 'Eligible ITC Adjusted', status: 'Approved', date: '2026-11-22', description: 'Fleet diesel and interstate delivery logistics expense' },
  { key: 'exp-3', code: 'EXP-8003', refNumber: 'IT-SUB-441', category: 'Software & Cloud Servers', account: 'ICICI Bank Current', type: 'Expense', amount: 32000, formattedAmount: '₹32,000', taxImpact: '₹5,760 (GST 18%)', status: 'Pending Review', date: '2026-11-24', description: 'Cloud server hosting & ERP enterprise software licenses' },
  { key: 'exp-4', code: 'EXP-8004', refNumber: 'WRK-MNT-09', category: 'Equipment Maintenance', account: 'HDFC Corporate Account', type: 'Expense', amount: 18400, formattedAmount: '₹18,400', taxImpact: 'Input Tax Credit', status: 'Approved', date: '2026-11-25', description: 'CNC machine calibration and quarterly hydraulic service' },
];

const INITIAL_INCOME: TransactionRecord[] = [
  { key: 'inc-1', code: 'INC-4001', refNumber: 'INV-2026-901', category: 'Machinery Sales & Supplies', account: 'ICICI Bank Current', type: 'Income', amount: 480000, formattedAmount: '₹4,80,000', taxImpact: '₹86,400 (GST 18%)', status: 'Approved', date: '2026-11-18', description: 'Supply of heavy-duty industrial valves & transmitters' },
  { key: 'inc-2', code: 'INC-4002', refNumber: 'SRV-AMC-302', category: 'Annual Maintenance Contracts', account: 'HDFC Corporate Account', type: 'Income', amount: 215000, formattedAmount: '₹2,15,000', taxImpact: 'TDS Deducted (2%)', status: 'Verified', date: '2026-11-21', description: 'Q3 maintenance retainership contract from Metro Rail' },
  { key: 'inc-3', code: 'INC-4003', refNumber: 'EXP-CNS-118', category: 'Engineering Consultation', account: 'SBI Commercial Escrow', type: 'Income', amount: 95000, formattedAmount: '₹95,000', taxImpact: '₹17,100 (GST 18%)', status: 'Approved', date: '2026-11-23', description: 'PLC programming and automation technical advisory' },
  { key: 'inc-4', code: 'INC-4004', refNumber: 'SCR-DIS-054', category: 'Industrial Scrap Salvage', account: 'HDFC Corporate Account', type: 'Income', amount: 28000, formattedAmount: '₹28,000', taxImpact: 'Exempted / Zero Rated', status: 'Approved', date: '2026-11-25', description: 'Surplus metal offcuts and brass turnings liquidation' },
];

const INITIAL_JOURNALS: TransactionRecord[] = [
  { key: 'jrn-1', code: 'JRN-2026-001', refNumber: 'JV-REC-108', category: 'Inter-Branch Transfer', account: 'General Ledger Adjustment', type: 'Journal Entry', amount: 150000, formattedAmount: '₹1,50,000', taxImpact: 'Nil (Internal)', status: 'Approved', date: '2026-11-15', description: 'Fund transfer from Chennai central escrow to Coimbatore branch' },
  { key: 'jrn-2', code: 'JRN-2026-002', refNumber: 'JV-DEP-042', category: 'Depreciation Provision', account: 'Plant & Machinery Depreciation', type: 'Journal Entry', amount: 65000, formattedAmount: '₹65,000', taxImpact: 'Non-Taxable', status: 'Approved', date: '2026-11-19', description: 'Monthly book depreciation for heavy manufacturing equipment' },
  { key: 'jrn-3', code: 'JRN-2026-003', refNumber: 'JV-ACR-091', category: 'Accrued Audit Expenses', account: 'Auditors Remuneration A/c', type: 'Journal Entry', amount: 50000, formattedAmount: '₹50,000', taxImpact: 'TDS Payable 194J', status: 'Pending Review', date: '2026-11-23', description: 'Statutory audit fees provision for Q3 compliance review' },
  { key: 'jrn-4', code: 'JRN-2026-004', refNumber: 'JV-RND-005', category: 'Prepaid Insurance Amortization', account: 'Prepaid Asset Amortization', type: 'Journal Entry', amount: 22000, formattedAmount: '₹22,000', taxImpact: 'Nil', status: 'Approved', date: '2026-11-24', description: 'Factory comprehensive fire and flood insurance write-off' },
];

export const JournalAndEntriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as 'all' | 'expenses' | 'income' | 'journals') || 'all';

  const [expenses, setExpenses] = useState<TransactionRecord[]>(INITIAL_EXPENSES);
  const [incomes, setIncomes] = useState<TransactionRecord[]>(INITIAL_INCOME);
  const [journals, setJournals] = useState<TransactionRecord[]>(INITIAL_JOURNALS);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState<TransactionRecord | null>(null);
  const [form] = Form.useForm();

  // Switch tab
  const handleTabChange = (tab: 'all' | 'expenses' | 'income' | 'journals') => {
    setSearchParams({ tab });
  };

  // Compile items according to active tab
  const getAllRecords = (): TransactionRecord[] => {
    if (activeTab === 'expenses') return expenses;
    if (activeTab === 'income') return incomes;
    if (activeTab === 'journals') return journals;
    return [...expenses, ...incomes, ...journals];
  };

  const filteredRecords = getAllRecords().filter(item => {
    const matchesSearch = 
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.refNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.account.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Totals
  const totalExpenseVal = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncomeVal = incomes.reduce((acc, curr) => acc + curr.amount, 0);
  const netOperating = totalIncomeVal - totalExpenseVal;

  const handleCreateEntry = (values: any) => {
    const newEntry: TransactionRecord = {
      key: `rec-${Date.now()}`,
      code: values.type === 'Expense' ? `EXP-${Math.floor(1000 + Math.random() * 9000)}` :
            values.type === 'Income' ? `INC-${Math.floor(1000 + Math.random() * 9000)}` :
            `JRN-${Math.floor(1000 + Math.random() * 9000)}`,
      refNumber: values.refNumber || `REF-${Math.floor(100 + Math.random() * 900)}`,
      category: values.category,
      account: values.account,
      type: values.type,
      amount: Number(values.amount) || 0,
      formattedAmount: `₹${Number(values.amount).toLocaleString('en-IN')}`,
      taxImpact: values.taxImpact || 'GST 18%',
      status: 'Approved',
      date: values.date ? values.date.format('YYYY-MM-DD') : new Date().toISOString().slice(0, 10),
      description: values.description,
    };

    if (values.type === 'Expense') {
      setExpenses([newEntry, ...expenses]);
    } else if (values.type === 'Income') {
      setIncomes([newEntry, ...incomes]);
    } else {
      setJournals([newEntry, ...journals]);
    }

    message.success(`${values.type} entry (${newEntry.code}) recorded successfully!`);
    setIsModalOpen(false);
    form.resetFields();
  };

  const columns = [
    {
      title: 'Entry / Code',
      dataIndex: 'code',
      key: 'code',
      render: (val: string, record: TransactionRecord) => (
        <div>
          <div style={{ fontWeight: 700, color: '#4318FF' }}>{val}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>Ref: {record.refNumber}</Text>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => {
        if (type === 'Expense') {
          return (
            <Tag color="volcano" style={{ borderRadius: 6, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ArrowDownRight size={13} /> Expense
            </Tag>
          );
        }
        if (type === 'Income') {
          return (
            <Tag color="green" style={{ borderRadius: 6, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ArrowUpRight size={13} /> Income
            </Tag>
          );
        }
        return (
          <Tag color="purple" style={{ borderRadius: 6, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <BookOpen size={13} /> Journal Entry
          </Tag>
        );
      },
    },
    {
      title: 'Category & Description',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string, record: TransactionRecord) => (
        <div>
          <div style={{ fontWeight: 600, color: '#181433' }}>{cat}</div>
          {record.description && (
            <div style={{ fontSize: 12, color: '#64748B', maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Account / Ledger',
      dataIndex: 'account',
      key: 'account',
      render: (acc: string) => <Text style={{ color: '#334155', fontWeight: 500 }}>{acc}</Text>,
    },
    {
      title: 'Amount',
      dataIndex: 'formattedAmount',
      key: 'formattedAmount',
      align: 'right' as const,
      render: (amountStr: string, record: TransactionRecord) => (
        <span style={{ 
          fontWeight: 700, 
          color: record.type === 'Income' ? '#10B981' : record.type === 'Expense' ? '#EF4444' : '#4318FF',
          fontSize: 14 
        }}>
          {record.type === 'Income' ? `+${amountStr}` : record.type === 'Expense' ? `-${amountStr}` : amountStr}
        </span>
      ),
    },
    {
      title: 'Tax Impact',
      dataIndex: 'taxImpact',
      key: 'taxImpact',
      render: (tax: string) => <Tag color="blue" style={{ borderRadius: 4, fontSize: 12 }}>{tax}</Tag>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => <Text type="secondary" style={{ fontSize: 13 }}>{date}</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'Approved' || status === 'Verified' ? 'green' : status === 'Pending Review' ? 'gold' : 'default';
        return <Tag color={color} style={{ borderRadius: 6, fontWeight: 600 }}>{status}</Tag>;
      },
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: TransactionRecord) => (
        <Button 
          type="text" 
          icon={<Eye size={16} color="#6E56CF" />} 
          onClick={() => setViewRecord(record)}
          style={{ borderRadius: 6 }}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '24px 28px', background: '#F8FAFC', minHeight: '100vh' }}>
      {/* Page Header */}
      <PageHeader
        title="Journal & Transaction Entries"
        subtitle="Unified management of financial vouchers: Expense allocations, Income credits, and General Journal adjustments."
        breadcrumbs={[
          { title: 'Finance & Accounting', href: '/app/finance/chart-of-accounts' },
          { title: 'Journal & Transaction Entries' },
        ]}
        actions={
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              form.setFieldsValue({ 
                type: activeTab === 'expenses' ? 'Expense' : activeTab === 'income' ? 'Income' : 'Journal Entry',
                date: undefined 
              });
              setIsModalOpen(true);
            }}
            style={{
              background: 'linear-gradient(135deg, #4318FF 0%, #6E56CF 100%)',
              border: 'none',
              borderRadius: 8,
              fontWeight: 600,
              height: 40,
              padding: '0 20px',
              boxShadow: '0 4px 14px rgba(67, 24, 255, 0.25)',
            }}
          >
            + Create New Entry
          </Button>
        }
      />

      {/* KPI Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginTop: 20, marginBottom: 20 }}>
        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            style={{ 
              borderRadius: 12, 
              background: 'linear-gradient(135deg, #10B98115 0%, #10B98105 100%)',
              border: '1px solid #10B98130',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
            }}
          >
            <Statistic 
              title={<span style={{ color: '#047857', fontWeight: 600 }}>Total Income Recognized</span>}
              value={totalIncomeVal}
              precision={0}
              prefix="₹"
              valueStyle={{ color: '#047857', fontWeight: 800, fontSize: 24 }}
            />
            <div style={{ fontSize: 12, color: '#059669', marginTop: 4 }}>
              Active receipts & business revenue credits
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            style={{ 
              borderRadius: 12, 
              background: 'linear-gradient(135deg, #EF444415 0%, #EF444405 100%)',
              border: '1px solid #EF444430',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
            }}
          >
            <Statistic 
              title={<span style={{ color: '#B91C1C', fontWeight: 600 }}>Total Operating Expenses</span>}
              value={totalExpenseVal}
              precision={0}
              prefix="₹"
              valueStyle={{ color: '#B91C1C', fontWeight: 800, fontSize: 24 }}
            />
            <div style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
              Commercial leases, logistics & utilities paid
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={8}>
          <Card 
            bordered={false} 
            style={{ 
              borderRadius: 12, 
              background: 'linear-gradient(135deg, #4318FF15 0%, #4318FF05 100%)',
              border: '1px solid #4318FF30',
              boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
            }}
          >
            <Statistic 
              title={<span style={{ color: '#4318FF', fontWeight: 600 }}>Net Operational Balance</span>}
              value={netOperating}
              precision={0}
              prefix="₹"
              valueStyle={{ color: netOperating >= 0 ? '#4318FF' : '#DC2626', fontWeight: 800, fontSize: 24 }}
            />
            <div style={{ fontSize: 12, color: '#6366F1', marginTop: 4 }}>
              Income surplus after recorded operational debits
            </div>
          </Card>
        </Col>
      </Row>

      {/* Luxury Segmented Filter Pills */}
      <Card 
        bordered={false} 
        style={{ 
          borderRadius: 14, 
          marginBottom: 16,
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          background: '#FFFFFF'
        }}
        bodyStyle={{ padding: '16px 20px' }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          {/* Tab buttons */}
          <div style={{ display: 'flex', gap: 8, background: '#F1F5F9', padding: 5, borderRadius: 10 }}>
            {[
              { key: 'all', label: 'All Transactions', count: expenses.length + incomes.length + journals.length },
              { key: 'expenses', label: 'Expenses', count: expenses.length },
              { key: 'income', label: 'Income', count: incomes.length },
              { key: 'journals', label: 'Journal Adjustments', count: journals.length },
            ].map(tab => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleTabChange(tab.key as any)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    background: active ? '#FFFFFF' : 'transparent',
                    color: active ? '#4318FF' : '#64748B',
                    fontWeight: active ? 700 : 500,
                    borderRadius: 8,
                    padding: '8px 16px',
                    fontSize: 13,
                    cursor: 'pointer',
                    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span>{tab.label}</span>
                  <span style={{
                    fontSize: 11,
                    background: active ? '#EEF2FF' : '#E2E8F0',
                    color: active ? '#4318FF' : '#64748B',
                    padding: '1px 7px',
                    borderRadius: 12,
                    fontWeight: 700,
                  }}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search and status filters */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Input
              placeholder="Search code, account, ref..."
              prefix={<Search size={15} color="#94A3B8" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 220, borderRadius: 8 }}
              allowClear
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 150 }}
              options={[
                { value: 'ALL', label: 'All Statuses' },
                { value: 'Approved', label: 'Approved' },
                { value: 'Verified', label: 'Verified' },
                { value: 'Pending Review', label: 'Pending Review' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Main Table */}
      <Card 
        bordered={false} 
        style={{ 
          borderRadius: 14, 
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
          background: '#FFFFFF'
        }}
        bodyStyle={{ padding: 0 }}
      >
        <Table 
          columns={columns} 
          dataSource={filteredRecords}
          pagination={{ pageSize: 8, showTotal: (tot) => `Total ${tot} records` }}
          rowKey="key"
          style={{ borderRadius: 14, overflow: 'hidden' }}
        />
      </Card>

      {/* Create New Entry Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 700, color: '#1E293B' }}>
            <BookOpen size={20} color="#4318FF" />
            <span>Create Financial Voucher / Entry</span>
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
        centered
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateEntry}
          initialValues={{
            type: activeTab === 'expenses' ? 'Expense' : activeTab === 'income' ? 'Income' : 'Journal Entry',
            taxImpact: 'GST 18%',
          }}
          style={{ marginTop: 16 }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="type" label="Voucher Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'Expense', label: '📉 Expense (Debit)' },
                    { value: 'Income', label: '📈 Income (Credit)' },
                    { value: 'Journal Entry', label: '📑 Journal Entry / Adjustment' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="refNumber" label="Reference / Invoice No." rules={[{ required: true, message: 'Please enter reference no' }]}>
                <Input placeholder="e.g. INV-2026-908" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="Category / Head" rules={[{ required: true, message: 'Please enter category' }]}>
                <Input placeholder="e.g. Equipment Maintenance" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="account" label="Bank or General Ledger A/c" rules={[{ required: true, message: 'Please enter account' }]}>
                <Input placeholder="e.g. HDFC Corporate Current" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="amount" label="Amount (₹)" rules={[{ required: true, message: 'Please enter amount' }]}>
                <Input type="number" prefix="₹" placeholder="50000" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="taxImpact" label="Tax / GST Impact">
                <Select
                  options={[
                    { value: 'GST 18%', label: '18% GST' },
                    { value: 'GST 12%', label: '12% GST' },
                    { value: 'GST 5%', label: '5% GST' },
                    { value: 'TDS Deducted', label: 'TDS Deducted' },
                    { value: 'Eligible ITC Adjusted', label: 'Eligible ITC Adjusted' },
                    { value: 'Nil / Exempted', label: 'Nil / Exempted' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="date" label="Transaction Date">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="description" label="Narration / Description">
            <Input.TextArea rows={3} placeholder="Provide transaction purpose, authorization or audit remarks..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                background: 'linear-gradient(135deg, #4318FF 0%, #6E56CF 100%)',
                border: 'none',
                fontWeight: 600,
              }}
            >
              Post Entry
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Voucher Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
            <BookOpen size={18} color="#4318FF" />
            <span>Voucher Audit View — {viewRecord?.code}</span>
          </div>
        }
        open={!!viewRecord}
        onCancel={() => setViewRecord(null)}
        footer={[
          <Button key="close" onClick={() => setViewRecord(null)}>Close</Button>,
          <Button 
            key="approve" 
            type="primary" 
            icon={<CheckCircle size={15} />}
            onClick={() => {
              message.success(`Voucher ${viewRecord?.code} verified and locked.`);
              setViewRecord(null);
            }}
            style={{ background: '#10B981', border: 'none' }}
          >
            Mark Verified
          </Button>
        ]}
        centered
        width={580}
      >
        {viewRecord && (
          <Descriptions bordered column={2} size="small" style={{ marginTop: 12 }}>
            <Descriptions.Item label="Voucher Code">{viewRecord.code}</Descriptions.Item>
            <Descriptions.Item label="Reference No">{viewRecord.refNumber}</Descriptions.Item>
            <Descriptions.Item label="Voucher Type">
              <Tag color={viewRecord.type === 'Income' ? 'green' : viewRecord.type === 'Expense' ? 'red' : 'purple'}>
                {viewRecord.type}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color="green">{viewRecord.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Amount" span={2}>
              <span style={{ fontSize: 18, fontWeight: 800, color: '#4318FF' }}>
                {viewRecord.formattedAmount}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="Category">{viewRecord.category}</Descriptions.Item>
            <Descriptions.Item label="Account">{viewRecord.account}</Descriptions.Item>
            <Descriptions.Item label="Tax Impact">{viewRecord.taxImpact}</Descriptions.Item>
            <Descriptions.Item label="Transaction Date">{viewRecord.date}</Descriptions.Item>
            <Descriptions.Item label="Narration / Remarks" span={2}>
              {viewRecord.description || 'Standard verified enterprise entry.'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default JournalAndEntriesPage;
