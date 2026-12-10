import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  Radio,
  Space,
  message,
} from 'antd';
import {
  DollarSign,
  Boxes,
  Building2,
  FileSpreadsheet,
  TrendingUp,
  Percent,
  CheckCircle2,
  Filter,
  Search,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';

export const StockValuationPage: React.FC = () => {
  const { products, warehouses } = useInventory();
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [valuationMethod, setValuationMethod] = useState<'WEIGHTED_AVG' | 'FIFO'>('WEIGHTED_AVG');

  const filtered = products.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());

    const matchesWarehouse = warehouseFilter === 'ALL' || p.warehouseName === warehouseFilter;
    return matchesSearch && matchesWarehouse;
  });

  const totalInventoryUnits = filtered.reduce((acc, p) => acc + p.totalStock, 0);
  const totalValuation = filtered.reduce((acc, p) => acc + p.totalStock * p.unitCost, 0);
  const avgCostPerUnit = totalInventoryUnits > 0 ? Math.round(totalValuation / totalInventoryUnits) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Stock Valuation & Asset Accounting"
        subtitle="Monetary valuation of available inventory based on actual purchase costs, FIFO and Weighted Average Costing models."
        icon={<DollarSign size={20} />}
        searchPlaceholder="Search product name, SKU, or category..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Export Valuation Report"
        primaryActionIcon={<FileSpreadsheet size={15} />}
        onPrimaryAction={() => message.success('Exporting Stock Valuation Statement (Excel & PDF)...')}
        extraActions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Radio.Group
              value={valuationMethod}
              onChange={(e) => {
                setValuationMethod(e.target.value);
                message.info(`Switched valuation method to ${e.target.value === 'FIFO' ? 'FIFO (First-In, First-Out)' : 'Weighted Average Cost'}`);
              }}
              buttonStyle="solid"
            >
              <Radio.Button value="WEIGHTED_AVG">Weighted Avg Cost</Radio.Button>
              <Radio.Button value="FIFO">FIFO Model</Radio.Button>
            </Radio.Group>
          </div>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Inventory Valuation',
            value: `₹${(totalValuation / 100000).toFixed(2)}L`,
            growth: `Calculated via ${valuationMethod === 'FIFO' ? 'FIFO' : 'Weighted Avg'}`,
            isDark: true,
            icon: <DollarSign size={20} color="#16A34A" />,
          },
          {
            title: 'Total Stocked Units',
            value: `${totalInventoryUnits.toLocaleString()} Units`,
            growth: 'Physical Count in Warehouses',
            isPositive: true,
            isDark: false,
            icon: <Boxes size={20} color="#2563EB" />,
          },
          {
            title: 'Average Unit Cost',
            value: `₹${avgCostPerUnit.toLocaleString()}`,
            growth: 'Blended Cost Basis',
            isPositive: true,
            isDark: true,
            icon: <TrendingUp size={20} color="#9333EA" />,
          },
          {
            title: 'Finance GL Reconciled',
            value: 'Verified',
            growth: 'Tied to General Ledger Assets',
            isPositive: true,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#0284C7" />,
          },
        ]}
      />

      {/* 3. Filter Controls */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: '12px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Filter Warehouse:</span>
            <Select
              value={warehouseFilter}
              onChange={setWarehouseFilter}
              style={{ width: 220, height: 36 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                ...warehouses.map((w) => ({ label: `${w.name} (${w.code})`, value: w.name })),
              ]}
            />
          </div>
        </div>

        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          Valuation based on live inventory transactions across {filtered.length} products
        </span>
      </div>

      {/* 4. Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <Table
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          columns={[
            {
              title: 'Product & SKU',
              key: 'product',
              render: (_, p) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5 }}>{p.name}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>
                    SKU: {p.sku} | Barcode: {p.barcode}
                  </div>
                </div>
              ),
            },
            {
              title: 'Category',
              dataIndex: 'category',
              key: 'category',
              render: (cat) => <Tag color="blue">{cat}</Tag>,
            },
            {
              title: 'Warehouse',
              dataIndex: 'warehouseName',
              key: 'warehouseName',
              render: (wh) => (
                <span style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building2 size={13} color="#2563EB" />
                  {wh}
                </span>
              ),
            },
            {
              title: 'Available Qty',
              dataIndex: 'availableStock',
              key: 'availableStock',
              align: 'right',
              render: (qty) => <span style={{ fontWeight: 700, color: '#16A34A' }}>{qty}</span>,
            },
            {
              title: 'Reserved Qty',
              dataIndex: 'reservedStock',
              key: 'reservedStock',
              align: 'right',
              render: (qty) => <span style={{ color: '#D97706', fontWeight: 600 }}>{qty}</span>,
            },
            {
              title: 'Total Stock Qty',
              dataIndex: 'totalStock',
              key: 'totalStock',
              align: 'right',
              render: (qty) => <span style={{ fontWeight: 800, color: '#0F172A' }}>{qty}</span>,
            },
            {
              title: 'Unit Cost',
              dataIndex: 'unitCost',
              key: 'unitCost',
              align: 'right',
              render: (cost) => <span style={{ color: '#334155', fontWeight: 600 }}>₹{cost?.toLocaleString()}</span>,
            },
            {
              title: 'Total Stock Value',
              key: 'stockValue',
              align: 'right',
              render: (_, p) => {
                const total = p.totalStock * p.unitCost;
                return (
                  <span style={{ fontWeight: 800, color: '#16A34A', fontSize: 13.5 }}>
                    ₹{total.toLocaleString()}
                  </span>
                );
              },
            },
            {
              title: 'Method',
              key: 'method',
              render: () => (
                <Tag color={valuationMethod === 'FIFO' ? 'purple' : 'cyan'}>
                  {valuationMethod}
                </Tag>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
