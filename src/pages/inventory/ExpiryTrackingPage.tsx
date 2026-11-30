import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Progress,
  message,
  Input,
  DatePicker,
  Modal,
  Form,
  InputNumber,
  Space,
} from 'antd';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  FileSpreadsheet,
  Search,
  Filter,
  Plus,
  ArrowRight,
  ShieldAlert,
  Boxes,
  Printer,
  Sparkles,
  Download,
  AlertOctagon,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { INITIAL_PRODUCTS, INITIAL_WAREHOUSES } from './inventoryMockData';

export interface ExpiryTrackingBatch {
  id: string;
  batchNo: string;
  productName: string;
  sku: string;
  category: string;
  warehouse: string;
  locationBin: string;
  mfgDate: string;
  expiryDate: string;
  totalQty: number;
  availableQty: number;
  quarantineQty: number;
  unitCost: number;
  supplier: string;
  daysToExpiry: number;
  status: 'Active' | 'Near Expiry' | 'Critical' | 'Expired';
}

export const INITIAL_EXPIRY_BATCHES: ExpiryTrackingBatch[] = [
  {
    id: 'exp-01',
    batchNo: 'BAT-2025-MOB-09',
    productName: 'High-Temperature Industrial Lithium Grease EP2 (18kg Pail)',
    sku: 'IND-GREASE-EP2',
    category: 'Lubricants & Consumables',
    warehouse: 'Chennai Central Depot (WH-01)',
    locationBin: 'Zone C - Flammables & Lubes',
    mfgDate: '2025-01-10',
    expiryDate: '2026-12-31',
    totalQty: 40,
    availableQty: 12,
    quarantineQty: 2,
    unitCost: 7800,
    supplier: 'Mobil Industrial Lubricants',
    daysToExpiry: 38,
    status: 'Near Expiry',
  },
  {
    id: 'exp-02',
    batchNo: 'BAT-2025-HYD-04',
    productName: 'ISO VG 46 Anti-Wear Hydraulic Fluid (210L Drum)',
    sku: 'OIL-ISO46-210L',
    category: 'Lubricants & Consumables',
    warehouse: 'Bangalore Regional Hub (WH-02)',
    locationBin: 'Zone D - Bulk Drum Storage',
    mfgDate: '2024-12-05',
    expiryDate: '2026-11-30',
    totalQty: 15,
    availableQty: 4,
    quarantineQty: 0,
    unitCost: 34500,
    supplier: 'Castrol Industrial Fluid Solutions',
    daysToExpiry: 7,
    status: 'Critical',
  },
  {
    id: 'exp-03',
    batchNo: 'BAT-2024-SEAL-01',
    productName: 'Viton Fluoroelastomer High-Temp O-Ring Seal Kit',
    sku: 'SEAL-VITON-KIT',
    category: 'Pneumatics & Seals',
    warehouse: 'Coimbatore Plant Depot (WH-03)',
    locationBin: 'Zone B - Bin 18',
    mfgDate: '2024-05-12',
    expiryDate: '2026-10-15',
    totalQty: 60,
    availableQty: 8,
    quarantineQty: 8,
    unitCost: 2800,
    supplier: 'Parker Hannifin Fluid Connectors',
    daysToExpiry: -39,
    status: 'Expired',
  },
  {
    id: 'exp-04',
    batchNo: 'BAT-2026-M15',
    productName: '3-Phase Induction Motor 15kW Heavy Duty',
    sku: 'MOT-3PH-015KW',
    category: 'Electrical Motors',
    warehouse: 'Chennai Central Depot (WH-01)',
    locationBin: 'Zone A - Heavy Motor Bay',
    mfgDate: '2026-08-15',
    expiryDate: '2031-08-15',
    totalQty: 25,
    availableQty: 18,
    quarantineQty: 0,
    unitCost: 42500,
    supplier: 'Siemens Precision Motors',
    daysToExpiry: 1726,
    status: 'Active',
  },
  {
    id: 'exp-05',
    batchNo: 'BAT-2026-PLC',
    productName: 'Compact PLC CPU Module with Profinet',
    sku: 'PLC-MOD-CPU12',
    category: 'Automation Drives & PLCs',
    warehouse: 'Bangalore Regional Hub (WH-02)',
    locationBin: 'Zone B - Electronics Cleanroom',
    mfgDate: '2026-05-10',
    expiryDate: '2031-05-10',
    totalQty: 30,
    availableQty: 24,
    quarantineQty: 0,
    unitCost: 54000,
    supplier: 'Siemens Industrial Automation Ltd',
    daysToExpiry: 1629,
    status: 'Active',
  },
  {
    id: 'exp-06',
    batchNo: 'BAT-2025-ADH-12',
    productName: 'Loctite 243 Medium Strength Threadlocker (250ml)',
    sku: 'CHEM-LOC-243',
    category: 'Lubricants & Consumables',
    warehouse: 'Chennai Central Depot (WH-01)',
    locationBin: 'Zone C - Chemical Shelf 02',
    mfgDate: '2025-06-20',
    expiryDate: '2027-01-15',
    totalQty: 80,
    availableQty: 35,
    quarantineQty: 0,
    unitCost: 1450,
    supplier: 'Henkel Adhesive Technologies',
    daysToExpiry: 53,
    status: 'Near Expiry',
  },
];

export const ExpiryTrackingPage: React.FC = () => {
  const [batches, setBatches] = useState<ExpiryTrackingBatch[]>(INITIAL_EXPIRY_BATCHES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // New batch modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  // Filtered batch records
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchSearch =
        search === '' ||
        b.batchNo.toLowerCase().includes(search.toLowerCase()) ||
        b.productName.toLowerCase().includes(search.toLowerCase()) ||
        b.sku.toLowerCase().includes(search.toLowerCase()) ||
        b.supplier.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchWarehouse = warehouseFilter === 'ALL' || b.warehouse === warehouseFilter;
      const matchCategory = categoryFilter === 'ALL' || b.category === categoryFilter;

      return matchSearch && matchStatus && matchWarehouse && matchCategory;
    });
  }, [batches, search, statusFilter, warehouseFilter, categoryFilter]);

  // Aggregate KPI stats
  const totalBatches = batches.length;
  const expiredCount = batches.filter((b) => b.status === 'Expired').length;
  const criticalCount = batches.filter((b) => b.status === 'Critical').length;
  const nearExpiryCount = batches.filter((b) => b.status === 'Near Expiry').length;
  const totalValueAtRisk = batches
    .filter((b) => b.status === 'Near Expiry' || b.status === 'Critical' || b.status === 'Expired')
    .reduce((sum, b) => sum + b.availableQty * b.unitCost, 0);

  // Quarantine handler
  const handleQuarantine = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id === batchId) {
          const moveQty = b.availableQty;
          return {
            ...b,
            quarantineQty: b.quarantineQty + moveQty,
            availableQty: 0,
            status: 'Expired',
          };
        }
        return b;
      })
    );
    message.warning('Batch quarantined and locked from sales dispatches.');
  };

  // Add new batch record
  const handleAddBatch = (values: any) => {
    const today = new Date();
    const exp = new Date(values.expiryDate.format('YYYY-MM-DD'));
    const diffTime = exp.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let status: 'Active' | 'Near Expiry' | 'Critical' | 'Expired' = 'Active';
    if (daysToExpiry < 0) status = 'Expired';
    else if (daysToExpiry <= 15) status = 'Critical';
    else if (daysToExpiry <= 60) status = 'Near Expiry';

    const newBatch: ExpiryTrackingBatch = {
      id: `exp-${Date.now()}`,
      batchNo: values.batchNo.toUpperCase(),
      productName: values.productName,
      sku: values.sku.toUpperCase(),
      category: values.category || 'Lubricants & Consumables',
      warehouse: values.warehouse || 'Chennai Central Depot (WH-01)',
      locationBin: values.locationBin || 'Zone A - General Bay',
      mfgDate: values.mfgDate ? values.mfgDate.format('YYYY-MM-DD') : '2026-01-01',
      expiryDate: values.expiryDate.format('YYYY-MM-DD'),
      totalQty: Number(values.totalQty) || 0,
      availableQty: Number(values.totalQty) || 0,
      quarantineQty: 0,
      unitCost: Number(values.unitCost) || 0,
      supplier: values.supplier || 'Standard Verified Supplier',
      daysToExpiry,
      status,
    };

    setBatches([newBatch, ...batches]);
    setIsAddModalOpen(false);
    form.resetFields();
    message.success('New batch expiry record created successfully!');
  };

  const handleExportCSV = () => {
    const headers = [
      'Batch No',
      'Product SKU',
      'Product Name',
      'Warehouse',
      'Location Bin',
      'Mfg Date',
      'Expiry Date',
      'Days Remaining',
      'Available Qty',
      'Quarantine Qty',
      'Unit Cost (INR)',
      'Total Value at Risk (INR)',
      'Status',
    ];

    const rows = filteredBatches.map((b) => [
      b.batchNo,
      b.sku,
      `"${b.productName.replace(/"/g, '""')}"`,
      `"${b.warehouse}"`,
      `"${b.locationBin}"`,
      b.mfgDate,
      b.expiryDate,
      b.daysToExpiry,
      b.availableQty,
      b.quarantineQty,
      b.unitCost,
      b.availableQty * b.unitCost,
      b.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Expiry_Tracking_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Batch Expiry Report exported successfully!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Page Header */}
      <SalesModuleHeader
        title="Batch & Expiry Date Tracking"
        subtitle="Real-time surveillance of product batches, shelf-life horizons, automated near-expiry alerts, FEFO dispatch rotation, and scrap quarantine."
        icon={<Clock size={20} />}
        searchPlaceholder="Search batch #, product SKU, supplier..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Register Batch Expiry"
        onPrimaryAction={() => setIsAddModalOpen(true)}
        extraActions={
          <Button
            icon={<FileSpreadsheet size={14} />}
            onClick={handleExportCSV}
            style={{
              borderRadius: 20,
              fontWeight: 600,
              fontSize: 12,
              borderColor: '#ECE8F6',
              color: '#4B5563',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
            }}
          >
            Export Expiry Ledger
          </Button>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Batches Monitored',
            value: `${totalBatches} Batches`,
            growth: 'Active in Warehouses',
            isDark: true,
            icon: <Layers size={20} color="#5421A8" />,
          },
          {
            title: 'Near Expiry (< 60 Days)',
            value: `${nearExpiryCount} Batches`,
            growth: 'Action Required',
            isPositive: false,
            isDark: false,
            icon: <Clock size={20} color="#F59E0B" />,
          },
          {
            title: 'Critical (< 15 Days)',
            value: `${criticalCount} Batches`,
            growth: 'Immediate Dispatch Needed',
            isPositive: false,
            isDark: true,
            icon: <AlertTriangle size={20} color="#EF4444" />,
          },
          {
            title: 'Value at Risk',
            value: `₹${(totalValueAtRisk / 1000).toFixed(1)}k`,
            growth: `${expiredCount} Batches Expired`,
            isPositive: false,
            isDark: false,
            icon: <AlertOctagon size={20} color="#DC2626" />,
          },
        ]}
      />

      {/* 3. Main Filter & Table Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 22,
          border: '1px solid #EAE5F5',
          boxShadow: '0 8px 30px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Filter Strip */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #F1EDF9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9FE 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 170, height: 34 }}
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Near Expiry', value: 'Near Expiry' },
                { label: 'Critical', value: 'Critical' },
                { label: 'Expired', value: 'Expired' },
              ]}
            />

            <Select
              value={warehouseFilter}
              onChange={setWarehouseFilter}
              style={{ width: 220, height: 34 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                { label: 'Chennai Central Depot (WH-01)', value: 'Chennai Central Depot (WH-01)' },
                { label: 'Bangalore Regional Hub (WH-02)', value: 'Bangalore Regional Hub (WH-02)' },
                { label: 'Coimbatore Plant Depot (WH-03)', value: 'Coimbatore Plant Depot (WH-03)' },
              ]}
            />

            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: 200, height: 34 }}
              options={[
                { label: 'All Categories', value: 'ALL' },
                { label: 'Lubricants & Consumables', value: 'Lubricants & Consumables' },
                { label: 'Pneumatics & Seals', value: 'Pneumatics & Seals' },
                { label: 'Electrical Motors', value: 'Electrical Motors' },
                { label: 'Automation Drives & PLCs', value: 'Automation Drives & PLCs' },
              ]}
            />
          </div>

          <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
            Tracking <strong style={{ color: '#5421A8' }}>{filteredBatches.length}</strong> Batches
          </div>
        </div>

        {/* Batch Expiry Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#FAF9FE' }}>
                <th style={{ padding: '12px 20px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Batch Details
                </th>
                <th style={{ padding: '12px 18px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Product & SKU
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Warehouse & Bin
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'center' }}>
                  Stock Qty
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Mfg / Expiry Date
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Days Remaining
                </th>
                <th style={{ padding: '12px 16px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6' }}>
                  Status
                </th>
                <th style={{ padding: '12px 20px', fontSize: 11, color: '#64748B', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #ECE8F6', textAlign: 'right' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: '#94A3B8', fontSize: 13 }}>
                    No batch expiry records match your filter parameters.
                  </td>
                </tr>
              ) : (
                filteredBatches.map((b, idx) => {
                  const isExp = b.status === 'Expired';
                  const isCrit = b.status === 'Critical';
                  const isNear = b.status === 'Near Expiry';

                  return (
                    <tr
                      key={b.id}
                      style={{
                        transition: 'background-color 0.15s ease',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FCFBFE',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F6F2FD')}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#FFFFFF' : '#FCFBFE')
                      }
                    >
                      <td style={{ padding: '14px 20px', borderBottom: '1px solid #F3F0FA' }}>
                        <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{b.batchNo}</div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>Supplier: {b.supplier}</div>
                      </td>

                      <td style={{ padding: '14px 18px', borderBottom: '1px solid #F3F0FA' }}>
                        <div style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 13 }}>{b.productName}</div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                          <span style={{ color: '#5421A8', fontWeight: 700 }}>{b.sku}</span> • {b.category}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{b.warehouse}</div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>{b.locationBin}</div>
                      </td>

                      <td style={{ padding: '14px 14px', borderBottom: '1px solid #F3F0FA', textAlign: 'center' }}>
                        <div style={{ fontWeight: 800, color: isExp ? '#DC2626' : '#059669', fontSize: 13 }}>
                          {b.availableQty} Units
                        </div>
                        {b.quarantineQty > 0 && (
                          <div style={{ fontSize: 10, color: '#DC2626', fontWeight: 700, marginTop: 1 }}>
                            ({b.quarantineQty} Quarantined)
                          </div>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: isExp || isCrit ? '#DC2626' : '#1E1B4B' }}>
                          Exp: {b.expiryDate}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>Mfg: {b.mfgDate}</div>
                      </td>

                      <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                        {b.daysToExpiry < 0 ? (
                          <Tag color="error" style={{ borderRadius: 12, fontWeight: 800 }}>
                            EXPIRED ({Math.abs(b.daysToExpiry)} days ago)
                          </Tag>
                        ) : b.daysToExpiry <= 15 ? (
                          <Tag color="volcano" style={{ borderRadius: 12, fontWeight: 800 }}>
                            {b.daysToExpiry} Days (Critical)
                          </Tag>
                        ) : b.daysToExpiry <= 60 ? (
                          <Tag color="warning" style={{ borderRadius: 12, fontWeight: 700 }}>
                            {b.daysToExpiry} Days (Near)
                          </Tag>
                        ) : (
                          <Tag color="green" style={{ borderRadius: 12, fontWeight: 600 }}>
                            {b.daysToExpiry} Days (Safe)
                          </Tag>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px', borderBottom: '1px solid #F3F0FA' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 12,
                            fontSize: 11,
                            fontWeight: 800,
                            backgroundColor: isExp
                              ? '#FEE2E2'
                              : isCrit
                              ? '#FFEDD5'
                              : isNear
                              ? '#FEF3C7'
                              : '#DCFCE7',
                            color: isExp
                              ? '#DC2626'
                              : isCrit
                              ? '#C2410C'
                              : isNear
                              ? '#B45309'
                              : '#15803D',
                          }}
                        >
                          {b.status}
                        </span>
                      </td>

                      <td style={{ padding: '14px 20px', borderBottom: '1px solid #F3F0FA', textAlign: 'right' }}>
                        {b.availableQty > 0 && (isExp || isCrit || isNear) ? (
                          <Button
                            size="small"
                            danger
                            onClick={() => handleQuarantine(b.id)}
                            style={{ borderRadius: 8, fontSize: 11, fontWeight: 700 }}
                          >
                            Quarantine
                          </Button>
                        ) : (
                          <span style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>
                            {isExp ? 'Quarantined' : 'FEFO Eligible'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Batch Modal */}
      <Modal
        title="Register New Batch Expiry Record"
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={form} layout="vertical" onFinish={handleAddBatch} style={{ marginTop: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="batchNo" label="Batch / Lot #" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="e.g. BAT-2026-X01" />
            </Form.Item>
            <Form.Item name="sku" label="Product SKU" rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="e.g. IND-GREASE-EP2" />
            </Form.Item>
          </div>

          <Form.Item name="productName" label="Product Name" rules={[{ required: true, message: 'Required' }]}>
            <Input placeholder="e.g. High-Temperature Industrial Lithium Grease EP2" />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="warehouse" label="Warehouse" initialValue="Chennai Central Depot (WH-01)">
              <Select
                options={[
                  { label: 'Chennai Central Depot (WH-01)', value: 'Chennai Central Depot (WH-01)' },
                  { label: 'Bangalore Regional Hub (WH-02)', value: 'Bangalore Regional Hub (WH-02)' },
                  { label: 'Coimbatore Plant Depot (WH-03)', value: 'Coimbatore Plant Depot (WH-03)' },
                ]}
              />
            </Form.Item>
            <Form.Item name="locationBin" label="Storage Bin Location" initialValue="Zone C - Chemical Shelf 01">
              <Input />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="mfgDate" label="Manufacturing Date">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="expiryDate" label="Expiry Date" rules={[{ required: true, message: 'Required' }]}>
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="totalQty" label="Quantity" rules={[{ required: true }]}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="unitCost" label="Unit Cost (₹)" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="supplier" label="Supplier">
              <Input placeholder="Supplier Name" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8', fontWeight: 700 }}>
              Save Batch Record
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
export default ExpiryTrackingPage;
