import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  Space,
  Tooltip,
  message,
  InputNumber,
  Row,
  Col,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Truck,
  CheckCircle,
  Clock,
  Search,
  Plus,
  Eye,
  Download,
  AlertTriangle,
  FileText,
  MapPin,
  Calendar,
  ShieldCheck,
  RefreshCw,
  Printer,
  XCircle,
} from 'lucide-react';

const BRAND_PURPLE = '#441A87';
const BRAND_PURPLE_LIGHT = '#FAF5FF';
const BRAND_BORDER = '#E9D5FF';

interface EWayBillRecord {
  id: string;
  ewayBillNo: string;
  ewayBillDate: string;
  invoiceNo: string;
  customerName: string;
  fromPincode: string;
  toPincode: string;
  distanceKm: number;
  transporterName: string;
  transporterId: string;
  vehicleNo: string;
  status: 'Active' | 'Expired' | 'Cancelled';
  validUntil: string;
  invoiceValue: number;
}

const INITIAL_EWAY_BILLS: EWayBillRecord[] = [
  {
    id: 'EWB-001',
    ewayBillNo: '241890219842',
    ewayBillDate: '2026-11-18 10:15',
    invoiceNo: 'INV-2026-0891',
    customerName: 'Tata Motors Fleet Solutions Ltd',
    fromPincode: '400001 (Mumbai)',
    toPincode: '411018 (Pune)',
    distanceKm: 148,
    transporterName: 'V-Trans Logistics Ltd',
    transporterId: '27AABCV8910Q1ZZ',
    vehicleNo: 'MH-12-RN-9921',
    status: 'Active',
    validUntil: '2026-11-20 23:59',
    invoiceValue: 572300,
  },
  {
    id: 'EWB-002',
    ewayBillNo: '241890219888',
    ewayBillDate: '2026-11-17 14:30',
    invoiceNo: 'INV-2026-0888',
    customerName: 'Bharat Forge Industrial Hub',
    fromPincode: '400001 (Mumbai)',
    toPincode: '380001 (Ahmedabad)',
    distanceKm: 520,
    transporterName: 'Safexpress Private Ltd',
    transporterId: '27AAACS1092P1ZT',
    vehicleNo: 'GJ-01-AX-4432',
    status: 'Active',
    validUntil: '2026-11-21 23:59',
    invoiceValue: 1240000,
  },
  {
    id: 'EWB-003',
    ewayBillNo: '241890219710',
    ewayBillDate: '2026-11-12 09:00',
    invoiceNo: 'INV-2026-0865',
    customerName: 'Havells India Warehouse',
    fromPincode: '400001 (Mumbai)',
    toPincode: '110001 (Delhi)',
    distanceKm: 1420,
    transporterName: 'GATI KWE Cargo',
    transporterId: '27AAACG4419K1ZS',
    vehicleNo: 'DL-01-GA-1120',
    status: 'Expired',
    validUntil: '2026-11-16 23:59',
    invoiceValue: 890000,
  },
  {
    id: 'EWB-004',
    ewayBillNo: '241890219950',
    ewayBillDate: '2026-11-19 11:00',
    invoiceNo: 'INV-2026-0899',
    customerName: 'Larsen & Toubro Heavy Infotech',
    fromPincode: '400001 (Mumbai)',
    toPincode: '560001 (Bangalore)',
    distanceKm: 980,
    transporterName: 'TCI Freight Logistics',
    transporterId: '27AABCT2209F1ZM',
    vehicleNo: 'KA-04-MK-3310',
    status: 'Active',
    validUntil: '2026-11-23 23:59',
    invoiceValue: 1650000,
  },
];

export const EWayBillPage: React.FC = () => {
  const [bills, setBills] = useState<EWayBillRecord[]>(INITIAL_EWAY_BILLS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedBill, setSelectedBill] = useState<EWayBillRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Dynamic Calculated Metrics
  const metrics = useMemo(() => {
    const totalCount = bills.length;
    const activeCount = bills.filter((b) => b.status === 'Active').length;
    const expiredCount = bills.filter((b) => b.status === 'Expired').length;
    const totalTransitValue = bills
      .filter((b) => b.status === 'Active')
      .reduce((sum, item) => sum + item.invoiceValue, 0);

    return { totalCount, activeCount, expiredCount, totalTransitValue };
  }, [bills]);

  // Filtered Bills
  const filteredBills = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bills.filter((b) => {
      const matchSearch =
        q === '' ||
        b.ewayBillNo.includes(q) ||
        b.invoiceNo.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.vehicleNo.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bills, searchTerm, statusFilter]);

  // Handle Generate E-Way Bill
  const handleCreateSubmit = (values: any) => {
    const newBillNo = `2418${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newBill: EWayBillRecord = {
      id: `EWB-${Date.now().toString().slice(-4)}`,
      ewayBillNo: newBillNo,
      ewayBillDate: '2026-11-20 18:15',
      invoiceNo: values.invoiceNo,
      customerName: values.customerName,
      fromPincode: `${values.fromPincode} (Origin)`,
      toPincode: `${values.toPincode} (Destination)`,
      distanceKm: values.distanceKm,
      transporterName: values.transporterName,
      transporterId: values.transporterId || '27AAACT9920Q1ZZ',
      vehicleNo: values.vehicleNo.toUpperCase(),
      status: 'Active',
      validUntil: '2026-11-24 23:59',
      invoiceValue: values.invoiceValue,
    };

    setBills([newBill, ...bills]);
    setIsGenerateModalOpen(false);
    form.resetFields();
    message.success(`E-Way Bill #${newBillNo} generated successfully for ${values.invoiceNo}!`);
  };

  // Cancel E-Way Bill
  const handleCancelBill = (bill: EWayBillRecord) => {
    Modal.confirm({
      title: 'Cancel E-Way Bill',
      content: `Are you sure you want to cancel E-Way Bill #${bill.ewayBillNo}? This cancellation will be recorded on the NIC portal.`,
      okText: 'Yes, Cancel E-Way Bill',
      okType: 'danger',
      onOk: () => {
        setBills(
          bills.map((b) => (b.id === bill.id ? { ...b, status: 'Cancelled' as const } : b))
        );
        message.warning(`E-Way Bill #${bill.ewayBillNo} marked as Cancelled.`);
      },
    });
  };

  // Table Columns
  const columns: ColumnsType<EWayBillRecord> = [
    {
      title: 'E-Way Bill No & Date',
      key: 'ewayBillNo',
      render: (_, r) => (
        <div>
          <span style={{ fontWeight: 800, color: '#0F172A', fontFamily: 'monospace', fontSize: 13 }}>
            {r.ewayBillNo}
          </span>
          <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>{r.ewayBillDate}</div>
        </div>
      ),
    },
    {
      title: 'Invoice Ref',
      dataIndex: 'invoiceNo',
      key: 'invoiceNo',
      render: (inv) => (
        <Tag style={{ background: '#FAF5FF', color: BRAND_PURPLE, border: '1px solid #E9D5FF', fontWeight: 700, borderRadius: 4, fontFamily: 'monospace', fontSize: 11.5 }}>
          {inv}
        </Tag>
      ),
    },
    {
      title: 'Consignee / Customer',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (name) => <span style={{ fontWeight: 700, color: '#1E293B', fontSize: 13 }}>{name}</span>,
    },
    {
      title: 'Route (From ➔ To)',
      key: 'route',
      render: (_, r) => (
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>
            {r.fromPincode} ➔ {r.toPincode}
          </div>
          <div style={{ fontSize: 11, color: '#64748B' }}>
            Est. Distance: <strong>{r.distanceKm} km</strong>
          </div>
        </div>
      ),
    },
    {
      title: 'Vehicle & Transporter',
      key: 'vehicle',
      render: (_, r) => (
        <div>
          <span style={{ fontWeight: 700, color: '#0F172A', fontFamily: 'monospace', fontSize: 12 }}>
            {r.vehicleNo}
          </span>
          <div style={{ fontSize: 11, color: '#64748B' }}>{r.transporterName}</div>
        </div>
      ),
    },
    {
      title: 'Invoice Value (₹)',
      dataIndex: 'invoiceValue',
      key: 'invoiceValue',
      align: 'right',
      render: (v: number) => (
        <span style={{ fontWeight: 800, color: '#0F172A', fontFamily: 'monospace', fontSize: 13 }}>
          ₹{v.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (status: string) => (
        <Tag
          style={{
            background: status === 'Active' ? '#F0FDF4' : status === 'Expired' ? '#FFFBEB' : '#FEF2F2',
            color: status === 'Active' ? '#15803D' : status === 'Expired' ? '#B45309' : '#B91C1C',
            border: `1px solid ${status === 'Active' ? '#BBF7D0' : status === 'Expired' ? '#FDE68A' : '#FECACA'}`,
            fontWeight: 700,
            borderRadius: 6,
            fontSize: 11,
            padding: '2px 8px',
          }}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, r) => (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
          <Tooltip title="View E-Way Bill Pass & Details">
            <Button
              size="small"
              icon={<Eye size={13} color={BRAND_PURPLE} />}
              onClick={() => {
                setSelectedBill(r);
                setIsDetailModalOpen(true);
              }}
              style={{ borderRadius: 6, height: 28, width: 28, padding: 0 }}
            />
          </Tooltip>

          {r.status === 'Active' && (
            <Tooltip title="Cancel E-Way Bill on NIC">
              <Button
                size="small"
                danger
                icon={<XCircle size={13} />}
                onClick={() => handleCancelBill(r)}
                style={{ borderRadius: 6, height: 28, width: 28, padding: 0 }}
              />
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%' }}>
      {/* 1. Header Bar */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          padding: '20px 24px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              backgroundColor: BRAND_PURPLE,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 10px rgba(68, 26, 135, 0.2)',
            }}
          >
            <Truck size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: '#111827', letterSpacing: '-0.01em' }}>
                E-Way Bill Generation & Dispatch Tracking
              </span>
              <Tag color="default" style={{ borderRadius: 6, fontWeight: 600, fontSize: 11 }}>
                Portal: Not connected
              </Tag>
            </div>
            <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 2 }}>
              Generate, validate and track Part-A & Part-B consignment movement passes for GST compliance.
            </div>
          </div>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => {
            form.resetFields();
            setIsGenerateModalOpen(true);
          }}
          style={{
            backgroundColor: BRAND_PURPLE,
            borderColor: BRAND_PURPLE,
            borderRadius: 8,
            height: 38,
            fontWeight: 700,
            fontSize: 13,
            boxShadow: '0 2px 6px rgba(68, 26, 135, 0.25)',
            padding: '0 18px',
          }}
        >
          Generate E-Way Bill
        </Button>
      </div>

      {/* 2. Four Compact Summary Cards in Single Horizontal Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Total Generated */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF5FF 0%, #F5EEFD 100%)',
            borderRadius: 12,
            padding: '16px 20px',
            border: '1px solid #E9D5FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 4px rgba(68, 26, 135, 0.04)',
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: BRAND_PURPLE }}>
              Total E-Way Bills
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 4 }}>
              {metrics.totalCount}
            </div>
            <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>
              Consignments registered
            </div>
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: '1px solid #E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: BRAND_PURPLE,
            }}
          >
            <Truck size={20} />
          </div>
        </div>

        {/* Active In Transit */}
        <div
          style={{
            background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
            borderRadius: 12,
            padding: '16px 20px',
            border: '1px solid #BBF7D0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 4px rgba(22, 163, 74, 0.04)',
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#15803D' }}>
              Active In Transit
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 4 }}>
              {metrics.activeCount}
            </div>
            <div style={{ fontSize: 11, color: '#15803D', fontWeight: 600, marginTop: 2 }}>
              Within validity window
            </div>
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: '1px solid #BBF7D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16A34A',
            }}
          >
            <CheckCircle size={20} />
          </div>
        </div>

        {/* Expired / Overdue */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
            borderRadius: 12,
            padding: '16px 20px',
            border: '1px solid #FDE68A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 4px rgba(217, 119, 6, 0.04)',
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#B45309' }}>
              Expired / Overdue
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 4 }}>
              {metrics.expiredCount}
            </div>
            <div style={{ fontSize: 11, color: '#B45309', fontWeight: 600, marginTop: 2 }}>
              Delivery completed
            </div>
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: '1px solid #FDE68A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
            }}
          >
            <Clock size={20} />
          </div>
        </div>

        {/* Transit Consignment Value */}
        <div
          style={{
            background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
            borderRadius: 12,
            padding: '16px 20px',
            border: '1px solid #BFDBFE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 4px rgba(29, 78, 216, 0.04)',
          }}
        >
          <div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#1D4ED8' }}>
              Active Transit Value
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 4 }}>
              ₹{metrics.totalTransitValue.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 11, color: '#1D4ED8', fontWeight: 600, marginTop: 2 }}>
              Insured on-road goods
            </div>
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: '1px solid #BFDBFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
            }}
          >
            <ShieldCheck size={20} />
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: '14px 18px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        <Input
          prefix={<Search size={15} color="#94A3B8" />}
          placeholder="Search by E-Way Bill #, Invoice #, Customer, or Vehicle Number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          allowClear
          style={{ flex: '1 1 360px', height: 38, borderRadius: 8, fontSize: 13, borderColor: '#CBD5E1' }}
        />

        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 170, height: 38 }}
          options={[
            { value: 'ALL', label: 'All Statuses' },
            { value: 'Active', label: 'Active in Transit' },
            { value: 'Expired', label: 'Expired' },
            { value: 'Cancelled', label: 'Cancelled' },
          ]}
        />

        {(searchTerm || statusFilter !== 'ALL') && (
          <Button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('ALL');
            }}
            style={{ height: 38, borderRadius: 8, fontSize: 12 }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* 4. Main Data Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          padding: '16px 20px',
          border: '1px solid #E5E7EB',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>
            Active Consignments & Movement Passes
          </div>
          <span style={{ fontSize: 12, color: '#6B7280' }}>
            Showing <strong>{filteredBills.length}</strong> of {bills.length} registered E-Way bills
          </span>
        </div>

        <Table
          dataSource={filteredBills}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: true }}
          size="middle"
        />
      </div>

      {/* 5. Generate E-Way Bill Modal */}
      <Modal
        title="Generate New E-Way Bill (Part A & Part B)"
        open={isGenerateModalOpen}
        onCancel={() => setIsGenerateModalOpen(false)}
        footer={null}
        width={680}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateSubmit} style={{ marginTop: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="invoiceNo"
              label="Invoice Number"
              rules={[{ required: true, message: 'Please enter invoice number' }]}
            >
              <Input placeholder="e.g. INV-2026-0899" style={{ height: 38 }} />
            </Form.Item>
            <Form.Item
              name="customerName"
              label="Consignee / Customer Name"
              rules={[{ required: true, message: 'Please enter customer name' }]}
            >
              <Input placeholder="e.g. JSW Steel Ltd" style={{ height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="fromPincode"
              label="Dispatch From Pincode"
              initialValue="400001"
              rules={[{ required: true }]}
            >
              <Input placeholder="Origin Pincode" style={{ height: 38 }} />
            </Form.Item>
            <Form.Item
              name="toPincode"
              label="Ship To Pincode"
              rules={[{ required: true, message: 'Destination pincode required' }]}
            >
              <Input placeholder="e.g. 560001" style={{ height: 38 }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="distanceKm" label="Distance (KM)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%', height: 38 }} min={1} placeholder="e.g. 350" />
            </Form.Item>
            <Form.Item name="vehicleNo" label="Vehicle No (Part B)" rules={[{ required: true }]}>
              <Input placeholder="e.g. MH-12-PQ-8899" style={{ height: 38, fontFamily: 'monospace' }} />
            </Form.Item>
            <Form.Item name="invoiceValue" label="Consignment Value (₹)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%', height: 38 }} min={0} placeholder="₹ Value" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
            <Form.Item name="transporterName" label="Transporter Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. V-Trans / Safexpress" style={{ height: 38 }} />
            </Form.Item>
            <Form.Item name="transporterId" label="Transporter GSTIN / ID">
              <Input placeholder="27AAACS1092P1ZT" style={{ height: 38, fontFamily: 'monospace' }} />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsGenerateModalOpen(false)} style={{ height: 38 }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE, height: 38, fontWeight: 700 }}
            >
              Confirm & Generate E-Way Bill
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 6. View E-Way Bill Details Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: BRAND_PURPLE, fontWeight: 800 }}>
            <Truck size={18} />
            <span>E-Way Bill Transit Pass Details</span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<Printer size={13} />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
            onClick={() => {
              window.print();
            }}
          >
            Print Transit Pass
          </Button>,
        ]}
        width={620}
      >
        {selectedBill && (
          <div style={{ padding: '10px 0' }}>
            <div style={{ background: '#FAF5FF', padding: 14, borderRadius: 8, border: '1px solid #E9D5FF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 700 }}>
                  E-Way Bill Number
                </span>
                <div style={{ fontSize: 18, fontWeight: 900, color: BRAND_PURPLE, fontFamily: 'monospace' }}>
                  {selectedBill.ewayBillNo}
                </div>
              </div>
              <Tag color={selectedBill.status === 'Active' ? 'green' : 'orange'} style={{ fontWeight: 700 }}>
                {selectedBill.status}
              </Tag>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14, fontSize: 12 }}>
              <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Invoice Reference:</span>
                <span style={{ fontWeight: 800, color: '#0F172A' }}>{selectedBill.invoiceNo}</span>
              </div>
              <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Consignment Value:</span>
                <span style={{ fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>
                  ₹{selectedBill.invoiceValue.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Vehicle Number (Part B):</span>
                <span style={{ fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>{selectedBill.vehicleNo}</span>
              </div>
              <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                <span style={{ color: '#64748B', display: 'block', fontSize: 11 }}>Validity Window:</span>
                <span style={{ fontWeight: 700, color: '#16A34A' }}>Valid till {selectedBill.validUntil}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EWayBillPage;
