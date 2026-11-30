import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  Tabs,
  Space,
  message,
} from 'antd';
import {
  Layers,
  FileSpreadsheet,
  Building2,
  Calendar,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  QrCode,
  ShieldCheck,
  User,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';

export const BatchSerialTrackingPage: React.FC = () => {
  const { batches, serials, warehouses } = useInventory();
  const [activeTab, setActiveTab] = useState<'batch' | 'serial'>('batch');
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');

  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      search === '' ||
      b.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.productName.toLowerCase().includes(search.toLowerCase()) ||
      b.sku.toLowerCase().includes(search.toLowerCase()) ||
      b.supplierReference.toLowerCase().includes(search.toLowerCase());

    const matchesWarehouse = warehouseFilter === 'ALL' || b.warehouse.includes(warehouseFilter);
    return matchesSearch && matchesWarehouse;
  });

  const filteredSerials = serials.filter((s) => {
    const matchesSearch =
      search === '' ||
      s.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.productName.toLowerCase().includes(search.toLowerCase()) ||
      s.sku.toLowerCase().includes(search.toLowerCase()) ||
      s.supplier.toLowerCase().includes(search.toLowerCase()) ||
      (s.customerReference && s.customerReference.toLowerCase().includes(search.toLowerCase()));

    const matchesWarehouse = warehouseFilter === 'ALL' || s.warehouse.includes(warehouseFilter);
    return matchesSearch && matchesWarehouse;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Batch & Serial Number Traceability"
        subtitle="End-to-end product tracking from Supplier Purchase Orders to Customer Sales Dispatches with expiry dates and warranties."
        icon={<Layers size={20} />}
        searchPlaceholder="Search Batch #, Serial #, SKU, or Supplier..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Export Tracking Register"
        primaryActionIcon={<FileSpreadsheet size={15} />}
        onPrimaryAction={() => message.success('Exporting Batch & Serial Traceability Report...')}
        extraActions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Select
              value={warehouseFilter}
              onChange={setWarehouseFilter}
              style={{ width: 180, height: 38 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                ...warehouses.map((w) => ({ label: w.name, value: w.name })),
              ]}
            />
          </div>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Active Batches Tracked',
            value: `${batches.length} Batches`,
            growth: 'Industrial Consumables & Lots',
            isDark: true,
            icon: <Layers size={20} color="#2563EB" />,
          },
          {
            title: 'Serialized Units Tracked',
            value: `${serials.length} Serial Units`,
            growth: 'Individual Equipment Units',
            isPositive: true,
            isDark: false,
            icon: <QrCode size={20} color="#16A34A" />,
          },
          {
            title: 'Near Expiry Batches',
            value: `${batches.filter((b) => b.status === 'Near Expiry').length} Batches`,
            growth: 'Requires Priority Clearance',
            isPositive: false,
            isDark: true,
            icon: <Clock size={20} color="#F59E0B" />,
          },
          {
            title: 'Supplier-to-Customer Trace',
            value: '100% Complete',
            growth: 'Verified Audit Trail',
            isPositive: true,
            isDark: false,
            icon: <ShieldCheck size={20} color="#9333EA" />,
          },
        ]}
      />

      {/* 3. Tab Navigation & Tables */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '16px 20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={(k) => setActiveTab(k as any)}
          items={[
            {
              key: 'batch',
              label: (
                <span style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={14} /> Batch Tracking ({filteredBatches.length})
                </span>
              ),
              children: (
                <Table
                  dataSource={filteredBatches}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  columns={[
                    {
                      title: 'Batch Number',
                      dataIndex: 'batchNumber',
                      key: 'batchNumber',
                      render: (txt, b) => (
                        <div>
                          <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 13 }}>{txt}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>Recv: {b.receivedDate}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Product & SKU',
                      key: 'prod',
                      render: (_, b) => (
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{b.productName}</div>
                          <div style={{ fontSize: 11.5, color: '#64748B' }}>SKU: {b.sku}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Warehouse',
                      dataIndex: 'warehouse',
                      key: 'warehouse',
                      render: (wh) => (
                        <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Building2 size={13} color="#2563EB" />
                          {wh}
                        </span>
                      ),
                    },
                    {
                      title: 'Quantity',
                      dataIndex: 'quantity',
                      key: 'quantity',
                      align: 'right',
                      render: (qty) => <span style={{ fontWeight: 800, color: '#0F172A' }}>{qty} Units</span>,
                    },
                    {
                      title: 'Mfg Date',
                      dataIndex: 'manufactureDate',
                      key: 'mfg',
                      render: (mfg) => <span style={{ fontSize: 12, color: '#64748B' }}>{mfg}</span>,
                    },
                    {
                      title: 'Expiry Date',
                      dataIndex: 'expiryDate',
                      key: 'expiry',
                      render: (exp) => (
                        <span style={{ fontSize: 12, fontWeight: 600, color: exp ? '#D97706' : '#94A3B8' }}>
                          {exp || 'N/A'}
                        </span>
                      ),
                    },
                    {
                      title: 'Supplier & Purchase Ref',
                      key: 'supp',
                      render: (_, b) => (
                        <div>
                          <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{b.supplierReference}</div>
                          <Tag color="blue" style={{ marginTop: 2, fontSize: 11 }}>{b.purchaseReference}</Tag>
                        </div>
                      ),
                    },
                    {
                      title: 'Batch Status',
                      dataIndex: 'status',
                      key: 'status',
                      render: (st) => (
                        <Tag color={st === 'Active' ? 'green' : st === 'Near Expiry' ? 'orange' : 'red'}>
                          {st}
                        </Tag>
                      ),
                    },
                  ]}
                />
              ),
            },
            {
              key: 'serial',
              label: (
                <span style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <QrCode size={14} /> Serial Number Tracking ({filteredSerials.length})
                </span>
              ),
              children: (
                <Table
                  dataSource={filteredSerials}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  columns={[
                    {
                      title: 'Serial Number',
                      dataIndex: 'serialNumber',
                      key: 'serialNumber',
                      render: (txt) => (
                        <span style={{ fontWeight: 700, color: '#0F172A', fontFamily: 'monospace', fontSize: 13 }}>
                          {txt}
                        </span>
                      ),
                    },
                    {
                      title: 'Product & SKU',
                      key: 'prod',
                      render: (_, s) => (
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{s.productName}</div>
                          <div style={{ fontSize: 11.5, color: '#64748B' }}>SKU: {s.sku}</div>
                        </div>
                      ),
                    },
                    {
                      title: 'Warehouse Location',
                      dataIndex: 'warehouse',
                      key: 'warehouse',
                      render: (wh) => (
                        <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Building2 size={13} color="#2563EB" />
                          {wh}
                        </span>
                      ),
                    },
                    {
                      title: 'Supplier & Inward Ref',
                      key: 'supp',
                      render: (_, s) => (
                        <div>
                          <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{s.supplier}</div>
                          <Tag color="cyan" style={{ marginTop: 2, fontSize: 11 }}>{s.purchaseReference}</Tag>
                        </div>
                      ),
                    },
                    {
                      title: 'Status',
                      dataIndex: 'stockStatus',
                      key: 'stockStatus',
                      render: (st) => (
                        <Tag color={st === 'Available' ? 'green' : st === 'Reserved' ? 'orange' : 'blue'}>
                          {st}
                        </Tag>
                      ),
                    },
                    {
                      title: 'Customer Reference (If Dispatched)',
                      key: 'cust',
                      render: (_, s) =>
                        s.customerReference ? (
                          <div>
                            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12 }}>{s.customerReference}</div>
                            <Tag color="purple" style={{ marginTop: 2, fontSize: 11 }}>Ref: {s.salesReference}</Tag>
                          </div>
                        ) : (
                          <span style={{ color: '#94A3B8', fontSize: 12 }}>In Warehouse Stock</span>
                        ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
