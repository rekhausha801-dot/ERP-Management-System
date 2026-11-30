import React, { useState, useMemo, useRef } from 'react';
import {
  Modal,
  DatePicker,
  Select,
  Button,
  Tag,
  Divider,
  message,
  Space,
} from 'antd';
import {
  Calendar,
  FileText,
  Printer,
  Download,
  Boxes,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle,
  Building,
  DollarSign,
  Layers,
  Sparkles,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { INITIAL_PRODUCTS, INITIAL_STOCK_IN, INITIAL_STOCK_OUT, INITIAL_WAREHOUSES } from '../pages/inventory/inventoryMockData';
import type { InventoryProduct } from '../pages/inventory/inventoryData';

const { RangePicker } = DatePicker;

interface StockAuditReportProps {
  open: boolean;
  onClose: () => void;
  initialWarehouse?: string;
}

export const StockAuditReportModal: React.FC<StockAuditReportProps> = ({
  open,
  onClose,
  initialWarehouse = 'ALL',
}) => {
  // Date range state default to current month
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs]>([
    dayjs().subtract(30, 'day'),
    dayjs(),
  ]);
  const [warehouse, setWarehouse] = useState<string>(initialWarehouse);
  const [category, setCategory] = useState<string>('ALL');
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const [auditDocNo, setAuditDocNo] = useState<string>('');
  const printRef = useRef<HTMLDivElement>(null);

  // Compute audit records for each product based on date range
  const auditRecords = useMemo(() => {
    const fromStr = dateRange[0].format('YYYY-MM-DD');
    const toStr = dateRange[1].format('YYYY-MM-DD');

    return INITIAL_PRODUCTS.filter((p) => {
      const matchWh = warehouse === 'ALL' || p.warehouseName === warehouse;
      const matchCat = category === 'ALL' || p.category === category;
      return matchWh && matchCat;
    }).map((p) => {
      // Find stock-in within date range for this sku
      const stockInQty = INITIAL_STOCK_IN
        .filter((sin) => {
          const inDate = sin.receivedDate;
          const dateMatch = inDate >= fromStr && inDate <= toStr;
          const whMatch = warehouse === 'ALL' || sin.warehouseName === warehouse;
          return dateMatch && whMatch;
        })
        .reduce((sum, sin) => {
          const item = sin.items.find((i) => i.sku === p.sku);
          return sum + (item ? (item.acceptedQty || item.receivedQty || 0) : 0);
        }, 0);

      // Find stock-out within date range for this sku
      const stockOutQty = INITIAL_STOCK_OUT
        .filter((sout) => {
          const outDate = sout.issueDate;
          const dateMatch = outDate >= fromStr && outDate <= toStr;
          const whMatch = warehouse === 'ALL' || sout.warehouseName === warehouse;
          return dateMatch && whMatch;
        })
        .reduce((sum, sout) => {
          const item = sout.items.find((i) => i.sku === p.sku);
          return sum + (item ? (item.issuedQty || 0) : 0);
        }, 0);

      // Deterministic opening stock for the period
      const currentStock = p.availableStock;
      const netMovement = stockInQty - stockOutQty;
      // Opening = current - netMovement (with clamp)
      const openingStock = Math.max(0, currentStock - netMovement);
      const closingStock = openingStock + stockInQty - stockOutQty;
      const closingValuation = closingStock * p.unitCost;

      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        brand: p.brand,
        category: p.category,
        uom: p.uom,
        unitCost: p.unitCost,
        warehouseName: p.warehouseName,
        openingStock,
        stockInQty,
        stockOutQty,
        closingStock,
        closingValuation,
        reorderPoint: p.reorderPoint,
        status: closingStock <= p.reorderPoint ? 'Low Stock' : 'Optimal',
      };
    });
  }, [dateRange, warehouse, category]);

  // Aggregate totals
  const totalOpening = auditRecords.reduce((acc, r) => acc + r.openingStock, 0);
  const totalIn = auditRecords.reduce((acc, r) => acc + r.stockInQty, 0);
  const totalOut = auditRecords.reduce((acc, r) => acc + r.stockOutQty, 0);
  const totalClosing = auditRecords.reduce((acc, r) => acc + r.closingStock, 0);
  const totalValuation = auditRecords.reduce((acc, r) => acc + r.closingValuation, 0);

  const handleGenerate = () => {
    const doc = `STK-AUD-${dayjs().format('YYYYMMDD')}-${Math.floor(1000 + Math.random() * 9000)}`;
    setAuditDocNo(doc);
    setIsGenerated(true);
    message.success('Stock Audit Statement & Statement Bill generated successfully!');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const headers = [
      'SKU',
      'Product Name',
      'Brand',
      'Category',
      'UOM',
      'Warehouse',
      'Unit Cost (INR)',
      'Opening Stock',
      'Stock In (Received)',
      'Stock Out (Dispatched)',
      'Closing Balance',
      'Closing Valuation (INR)',
      'Status',
    ];

    const rows = auditRecords.map((r) => [
      r.sku,
      `"${r.name.replace(/"/g, '""')}"`,
      r.brand,
      `"${r.category}"`,
      r.uom,
      `"${r.warehouseName}"`,
      r.unitCost,
      r.openingStock,
      r.stockInQty,
      r.stockOutQty,
      r.closingStock,
      r.closingValuation,
      r.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Stock_Audit_Statement_${dateRange[0].format('YYYY-MM-DD')}_to_${dateRange[1].format('YYYY-MM-DD')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Stock Audit Statement CSV downloaded!');
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        setIsGenerated(false);
        onClose();
      }}
      width={1050}
      footer={null}
      destroyOnClose
      style={{ top: 20 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.25)',
            }}
          >
            <Boxes size={20} />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>
              Stock & Inventory Period Audit Bill / Statement
            </div>
            <div style={{ fontSize: 12, color: '#64748B' }}>
              Select From Date & To Date to calculate opening balance, inward/outward movement, closing stock, and valuation.
            </div>
          </div>
        </div>
      }
    >
      {/* 1. Date Range & Filter Bar */}
      <div
        style={{
          background: '#FAF9FE',
          borderRadius: 16,
          padding: '16px 20px',
          border: '1px solid #ECE8F6',
          marginTop: 14,
          marginBottom: 16,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
              PERIOD (FROM DATE - TO DATE) *
            </div>
            <RangePicker
              value={dateRange}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setDateRange([dates[0], dates[1]]);
                  setIsGenerated(false);
                }
              }}
              format="YYYY-MM-DD"
              style={{ height: 38, borderRadius: 10 }}
              allowClear={false}
            />
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
              WAREHOUSE
            </div>
            <Select
              value={warehouse}
              onChange={(val) => {
                setWarehouse(val);
                setIsGenerated(false);
              }}
              style={{ width: 220, height: 38 }}
              options={[
                { label: 'All Warehouses', value: 'ALL' },
                ...INITIAL_WAREHOUSES.map((w) => ({ label: w.name, value: w.name })),
              ]}
            />
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
              CATEGORY
            </div>
            <Select
              value={category}
              onChange={(val) => {
                setCategory(val);
                setIsGenerated(false);
              }}
              style={{ width: 180, height: 38 }}
              options={[
                { label: 'All Categories', value: 'ALL' },
                { label: 'Electrical Motors', value: 'Electrical Motors' },
                { label: 'Automation Drives', value: 'Automation Drives' },
                { label: 'Hydraulics & Fluid Power', value: 'Hydraulics & Fluid Power' },
                { label: 'Pneumatics', value: 'Pneumatics' },
                { label: 'Bearings & Transmission', value: 'Bearings & Power Transmission' },
                { label: 'Lubricants & Consumables', value: 'Lubricants & Consumables' },
              ]}
            />
          </div>
        </div>

        <div>
          <Button
            type="primary"
            icon={<Sparkles size={16} />}
            onClick={handleGenerate}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 12,
              fontWeight: 800,
              height: 40,
              padding: '0 22px',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
            }}
          >
            Start / Generate Bill
          </Button>
        </div>
      </div>

      {/* 2. Generated Bill / Statement Area */}
      {!isGenerated ? (
        <div
          style={{
            padding: '50px 20px',
            textAlign: 'center',
            backgroundColor: '#FFFFFF',
            borderRadius: 16,
            border: '2px dashed #E2E8F0',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: '#F5F3FF',
              color: '#5421A8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            <Calendar size={28} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B', margin: 0 }}>
            Ready to Check Stock Details
          </h3>
          <p style={{ fontSize: 13, color: '#64748B', maxWidth: 450, margin: '6px auto 18px' }}>
            From Date: <strong style={{ color: '#5421A8' }}>{dateRange[0].format('DD MMM YYYY')}</strong> to Date:{' '}
            <strong style={{ color: '#5421A8' }}>{dateRange[1].format('DD MMM YYYY')}</strong>. Click{' '}
            <strong>"Start / Generate Bill"</strong> to compile the inventory audit sheet.
          </p>
          <Button
            type="primary"
            onClick={handleGenerate}
            style={{
              background: '#5421A8',
              borderColor: '#5421A8',
              borderRadius: 10,
              fontWeight: 700,
              height: 38,
            }}
          >
            Generate Statement
          </Button>
        </div>
      ) : (
        <div>
          {/* Action Toolbar for Download / Print */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag color="purple" style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, fontWeight: 700 }}>
                Doc #: {auditDocNo}
              </Tag>
              <Tag color="green" style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, fontWeight: 700 }}>
                Period: {dateRange[0].format('DD MMM YYYY')} – {dateRange[1].format('DD MMM YYYY')}
              </Tag>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Button
                icon={<Download size={15} />}
                onClick={handleDownloadCSV}
                style={{
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 12,
                  borderColor: '#5421A8',
                  color: '#5421A8',
                  height: 36,
                }}
              >
                Download Excel / CSV
              </Button>
              <Button
                type="primary"
                icon={<Printer size={15} />}
                onClick={handlePrint}
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  borderColor: '#059669',
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 12,
                  height: 36,
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                }}
              >
                Print / Save as PDF
              </Button>
            </div>
          </div>

          {/* Printable Statement Sheet */}
          <div
            ref={printRef}
            className="printable-audit-sheet"
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              border: '1px solid #E2E8F0',
              padding: '24px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
            }}
          >
            {/* Bill Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '2px solid #5421A8',
                paddingBottom: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Building size={22} color="#5421A8" />
                  <span style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', letterSpacing: '-0.3px' }}>
                    NEXUS INDUSTRIAL ERP
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>
                  Official Warehouse Stock Ledger & Inventory Valuation Statement
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                  GSTIN: 33AAAFA1234B1Z9 • Facility Hub: {warehouse === 'ALL' ? 'All Unified Depots' : warehouse}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#5421A8' }}>
                  AUDIT STATEMENT BILL
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                  No: {auditDocNo}
                </div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                  Date: {dayjs().format('DD-MMM-YYYY HH:mm')}
                </div>
                <div style={{ fontSize: 11, color: '#10B981', fontWeight: 700, marginTop: 2 }}>
                  Verification Status: CERTIFIED
                </div>
              </div>
            </div>

            {/* Metric Summary Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: 10,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: 10,
                  padding: '10px 12px',
                  border: '1px solid #E2E8F0',
                }}
              >
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Opening Qty</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#1E293B', marginTop: 2 }}>
                  {totalOpening}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#ECFDF5',
                  borderRadius: 10,
                  padding: '10px 12px',
                  border: '1px solid #A7F3D0',
                }}
              >
                <div style={{ fontSize: 11, color: '#047857', fontWeight: 600 }}>Stock In (+)</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#047857', marginTop: 2 }}>
                  +{totalIn}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#FEF2F2',
                  borderRadius: 10,
                  padding: '10px 12px',
                  border: '1px solid #FECACA',
                }}
              >
                <div style={{ fontSize: 11, color: '#B91C1C', fontWeight: 600 }}>Stock Out (-)</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#B91C1C', marginTop: 2 }}>
                  -{totalOut}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#EFF6FF',
                  borderRadius: 10,
                  padding: '10px 12px',
                  border: '1px solid #BFDBFE',
                }}
              >
                <div style={{ fontSize: 11, color: '#1D4ED8', fontWeight: 600 }}>Closing Balance</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#1D4ED8', marginTop: 2 }}>
                  {totalClosing} Units
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#FAF5FF',
                  borderRadius: 10,
                  padding: '10px 12px',
                  border: '1px solid #E9D5FF',
                }}
              >
                <div style={{ fontSize: 11, color: '#6D28D9', fontWeight: 600 }}>Total Value</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#6D28D9', marginTop: 2 }}>
                  ₹{(totalValuation / 100000).toFixed(2)}L
                </div>
              </div>
            </div>

            {/* Itemized Stock Audit Table */}
            <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: 10 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12 }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', color: '#475569', fontWeight: 800 }}>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0' }}>#</th>
                    <th style={{ padding: '8px 12px', borderBottom: '1px solid #E2E8F0' }}>SKU & Product</th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0' }}>Category</th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'right' }}>
                      Rate (₹)
                    </th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>
                      Opening
                    </th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center', color: '#047857' }}>
                      In (+)
                    </th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center', color: '#B91C1C' }}>
                      Out (-)
                    </th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center', fontWeight: 800 }}>
                      Closing
                    </th>
                    <th style={{ padding: '8px 12px', borderBottom: '1px solid #E2E8F0', textAlign: 'right' }}>
                      Valuation (₹)
                    </th>
                    <th style={{ padding: '8px 10px', borderBottom: '1px solid #E2E8F0', textAlign: 'center' }}>
                      Health
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {auditRecords.map((r, idx) => (
                    <tr
                      key={r.id}
                      style={{
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA',
                      }}
                    >
                      <td style={{ padding: '8px 10px', color: '#64748B' }}>{idx + 1}</td>
                      <td style={{ padding: '8px 12px' }}>
                        <div style={{ fontWeight: 800, color: '#0F172A' }}>{r.name}</div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>
                          <span style={{ color: '#5421A8', fontWeight: 700 }}>{r.sku}</span> • {r.brand} ({r.uom})
                        </div>
                      </td>
                      <td style={{ padding: '8px 10px', color: '#475569' }}>{r.category}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>
                        ₹{r.unitCost.toLocaleString()}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 600, color: '#334155' }}>
                        {r.openingStock}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, color: '#059669' }}>
                        {r.stockInQty > 0 ? `+${r.stockInQty}` : '-'}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, color: '#DC2626' }}>
                        {r.stockOutQty > 0 ? `-${r.stockOutQty}` : '-'}
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'center',
                          fontWeight: 900,
                          color: '#0F172A',
                          backgroundColor: '#F8FAFC',
                        }}
                      >
                        {r.closingStock}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 800, color: '#5421A8' }}>
                        ₹{r.closingValuation.toLocaleString()}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <Tag color={r.status === 'Optimal' ? 'green' : 'gold'} style={{ borderRadius: 12, margin: 0 }}>
                          {r.status}
                        </Tag>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ backgroundColor: '#F8FAFC', borderTop: '2px solid #CBD5E1', fontWeight: 900 }}>
                    <td colSpan={4} style={{ padding: '10px 12px', textAlign: 'right' }}>
                      GRAND TOTAL:
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>{totalOpening}</td>
                    <td style={{ padding: '10px', textAlign: 'center', color: '#047857' }}>+{totalIn}</td>
                    <td style={{ padding: '10px', textAlign: 'center', color: '#B91C1C' }}>-{totalOut}</td>
                    <td style={{ padding: '10px', textAlign: 'center', color: '#1D4ED8' }}>{totalClosing} Units</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: '#5421A8' }}>
                      ₹{totalValuation.toLocaleString()}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Verification Signatures Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 36,
                paddingTop: 16,
                borderTop: '1px dashed #CBD5E1',
                fontSize: 11,
                color: '#64748B',
              }}
            >
              <div>
                <div>Audited By: __________________________</div>
                <div style={{ marginTop: 4 }}>Store Officer / Inventory Auditor</div>
              </div>
              <div>
                <div>Verified By: __________________________</div>
                <div style={{ marginTop: 4 }}>Warehouse Operations Manager</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div>Authorized Signatory: __________________________</div>
                <div style={{ marginTop: 4 }}>Finance & Supply Chain Controller</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
