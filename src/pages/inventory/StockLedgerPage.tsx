import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  DatePicker,
  Space,
  message,
} from 'antd';
import {
  Layers,
  ArrowDownLeft,
  ArrowUpRight,
  Truck,
  SlidersHorizontal,
  FileSpreadsheet,
  Building2,
  Calendar,
  Filter,
  Search,
  CheckCircle2,
  Boxes,
  FileText,
  RotateCcw,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';
import { TransactionStatementBillModal, BillItem } from '../../components/TransactionStatementBillModal';

const { RangePicker } = DatePicker;

export const StockLedgerPage: React.FC = () => {
  const { ledgerEntries, products, warehouses } = useInventory();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [productFilter, setProductFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);

  // Statement & Bill Modal
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return ledgerEntries.filter((entry) => {
      const matchesSearch =
        search === '' ||
        entry.transactionNumber.toLowerCase().includes(search.toLowerCase()) ||
        entry.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
        entry.productName.toLowerCase().includes(search.toLowerCase()) ||
        entry.sku.toLowerCase().includes(search.toLowerCase()) ||
        entry.warehouse.toLowerCase().includes(search.toLowerCase());

      const matchesType = typeFilter === 'ALL' || entry.transactionType === typeFilter;
      const matchesWarehouse = warehouseFilter === 'ALL' || entry.warehouse === warehouseFilter;
      const matchesProduct = productFilter === 'ALL' || entry.sku === productFilter;

      let matchesDate = true;
      if (dateRange && dateRange[0] && dateRange[1] && entry.transactionDate) {
        const itemDate = dayjs(entry.transactionDate);
        if (itemDate.isValid()) {
          matchesDate =
            (itemDate.isAfter(dateRange[0].startOf('day')) || itemDate.isSame(dateRange[0].startOf('day'))) &&
            (itemDate.isBefore(dateRange[1].endOf('day')) || itemDate.isSame(dateRange[1].endOf('day')));
        }
      }

      return matchesSearch && matchesType && matchesWarehouse && matchesProduct && matchesDate;
    });
  }, [ledgerEntries, search, typeFilter, warehouseFilter, productFilter, dateRange]);

  const totalInQty = filtered.reduce((acc, e) => acc + e.stockInQty, 0);
  const totalOutQty = filtered.reduce((acc, e) => acc + e.stockOutQty, 0);
  const totalTransactions = filtered.length;

  const statementBillItems: BillItem[] = useMemo(() => {
    return filtered.map((e) => ({
      id: e.id,
      date: e.transactionDate,
      referenceNo: e.transactionNumber,
      entityName: `${e.productName} (${e.sku})`,
      entitySubtext: `Warehouse: ${e.warehouse} • Ref: ${e.referenceNumber}`,
      description: `${e.transactionType} • Batch: ${e.batchNumber || 'Standard'} • Performed by: ${e.performedBy || 'System'}`,
      type: e.stockInQty > 0 ? 'INWARD' : 'OUTWARD',
      quantity: e.stockInQty > 0 ? e.stockInQty : e.stockOutQty,
      rate: e.unitCost,
      amount: e.transactionValue || (e.unitCost * (e.stockInQty || e.stockOutQty)),
      status: 'Confirmed',
    }));
  }, [filtered]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Centralized Stock Movement Ledger"
        subtitle="Single unified ledger tracking all verified inventory movements across Purchase, Sales, Transfers, Adjustments, and Audits."
        icon={<Layers size={20} />}
        searchPlaceholder="Search transaction #, ref #, SKU, or warehouse..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Export Stock Ledger"
        primaryActionIcon={<FileSpreadsheet size={15} />}
        onPrimaryAction={() => message.success('Exporting complete Stock Ledger (Excel & PDF)...')}
        extraActions={
          <Button
            onClick={() => message.success('Printing Ledger Statements...')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 12,
              borderColor: '#E2E8F0',
              color: '#334155',
              height: 38,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
            }}
          >
            Print Statements
          </Button>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Inward Movements',
            value: `${totalInQty.toLocaleString()} Units`,
            growth: 'Inward Receipts & Transfers',
            isDark: true,
            icon: <ArrowDownLeft size={20} color="#16A34A" />,
          },
          {
            title: 'Total Outward Movements',
            value: `${totalOutQty.toLocaleString()} Units`,
            growth: 'Dispatches & Adjustments',
            isPositive: true,
            isDark: false,
            icon: <ArrowUpRight size={20} color="#0284C7" />,
          },
          {
            title: 'Total Movement Events',
            value: `${totalTransactions} Records`,
            growth: 'Single Source of Truth',
            isPositive: true,
            isDark: true,
            icon: <Layers size={20} color="#2563EB" />,
          },
          {
            title: 'Ledger Reconciliation',
            value: '100% Balanced',
            growth: 'Zero Disconnected Entries',
            isPositive: true,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#9333EA" />,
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
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as any)}
            placeholder={['From Date', 'To Date']}
            format="YYYY-MM-DD"
            style={{ borderRadius: 8, height: 36 }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Transaction Type:</span>
            <Select
              value={typeFilter}
              onChange={setTypeFilter}
              style={{ width: 160, height: 36 }}
              options={[
                { label: 'All Transactions', value: 'ALL' },
                { label: 'Stock In', value: 'Stock In' },
                { label: 'Stock Out', value: 'Stock Out' },
                { label: 'Stock Transfer', value: 'Stock Transfer' },
                { label: 'Stock Adjustment', value: 'Stock Adjustment' },
                { label: 'Audit Reconcile', value: 'Audit Reconcile' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Warehouse:</span>
            <Select
              value={warehouseFilter}
              onChange={setWarehouseFilter}
              style={{ width: 180, height: 36 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                ...warehouses.map((w) => ({ label: w.name, value: w.name })),
              ]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Product:</span>
            <Select
              value={productFilter}
              onChange={setProductFilter}
              style={{ width: 180, height: 36 }}
              options={[
                { label: 'All Products', value: 'ALL' },
                ...products.map((p) => ({ label: p.name, value: p.sku })),
              ]}
            />
          </div>

          <Button
            type="primary"
            icon={<FileText size={14} />}
            onClick={() => setIsBillModalOpen(true)}
            style={{
              borderRadius: 8,
              height: 36,
              fontWeight: 700,
              backgroundColor: '#2563EB',
              borderColor: '#2563EB',
            }}
          >
            Generate Statement & Bill
          </Button>

          {dateRange && (
            <Button
              size="small"
              icon={<RotateCcw size={13} />}
              onClick={() => setDateRange(null)}
              style={{ borderRadius: 6, height: 36 }}
            >
              Reset Date
            </Button>
          )}
        </div>

        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          Showing {filtered.length} of {ledgerEntries.length} movements
        </span>
      </div>

      {/* 4. Main Ledger Table */}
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
          pagination={{ pageSize: 12 }}
          columns={[
            {
              title: 'Date & Time',
              dataIndex: 'transactionDate',
              key: 'transactionDate',
              render: (txt) => <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>{txt}</span>,
            },
            {
              title: 'Transaction #',
              dataIndex: 'transactionNumber',
              key: 'transactionNumber',
              render: (txt, r) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#2563EB', fontSize: 13 }}>{txt}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Ref: {r.referenceNumber}</div>
                </div>
              ),
            },
            {
              title: 'Type',
              dataIndex: 'transactionType',
              key: 'transactionType',
              render: (type) => {
                const colorMap: Record<string, string> = {
                  'Stock In': 'green',
                  'Stock Out': 'blue',
                  'Stock Transfer': 'purple',
                  'Stock Adjustment': 'orange',
                  'Audit Reconcile': 'volcano',
                };
                return <Tag color={colorMap[type] || 'default'}>{type}</Tag>;
              },
            },
            {
              title: 'Product & SKU',
              key: 'product',
              render: (_, r) => (
                <div>
                  <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.productName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>
                    SKU: {r.sku} {r.batchNumber && `| Batch: ${r.batchNumber}`}
                  </div>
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
              title: 'In (+)',
              dataIndex: 'stockInQty',
              key: 'stockInQty',
              align: 'right',
              render: (qty) =>
                qty > 0 ? (
                  <span style={{ fontWeight: 800, color: '#16A34A', fontSize: 13 }}>+{qty}</span>
                ) : (
                  <span style={{ color: '#94A3B8' }}>-</span>
                ),
            },
            {
              title: 'Out (-)',
              dataIndex: 'stockOutQty',
              key: 'stockOutQty',
              align: 'right',
              render: (qty) =>
                qty > 0 ? (
                  <span style={{ fontWeight: 800, color: '#DC2626', fontSize: 13 }}>-{qty}</span>
                ) : (
                  <span style={{ color: '#94A3B8' }}>-</span>
                ),
            },
            {
              title: 'Unit Cost',
              dataIndex: 'unitCost',
              key: 'unitCost',
              align: 'right',
              render: (cost) => <span style={{ color: '#475569', fontSize: 12 }}>₹{cost?.toLocaleString()}</span>,
            },
            {
              title: 'Total Value',
              dataIndex: 'transactionValue',
              key: 'transactionValue',
              align: 'right',
              render: (val) => (
                <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>₹{val?.toLocaleString()}</span>
              ),
            },
            {
              title: 'Authorized By',
              dataIndex: 'performedBy',
              key: 'performedBy',
              render: (usr) => <span style={{ fontSize: 11.5, color: '#64748B' }}>{usr}</span>,
            },
          ]}
        />
      </div>

      {/* Stock Movement Statement & Valuation Bill Modal */}
      <TransactionStatementBillModal
        open={isBillModalOpen}
        onClose={() => setIsBillModalOpen(false)}
        moduleTitle="Centralized Stock Movement Statement & Valuation Bill"
        docPrefix="STK-STMT"
        dateRange={[
          dateRange && dateRange[0] ? dateRange[0].format('YYYY-MM-DD') : 'All Time',
          dateRange && dateRange[1] ? dateRange[1].format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
        ]}
        filterSummary={`Type: ${typeFilter} • Warehouse: ${warehouseFilter} • Product: ${productFilter} (${filtered.length} entries)`}
        items={statementBillItems}
        totalPurchasesOrSales={statementBillItems.reduce((s, i) => s + i.amount, 0)}
        totalTax={0}
        netPayableOrReceivable={statementBillItems.reduce((s, i) => s + i.amount, 0)}
      />
    </div>
  );
};
