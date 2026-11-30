import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  message,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Drawer,
  Space,
  Dropdown,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  ArrowDownLeft,
  Plus,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Search,
  Building2,
  Package,
  Layers,
  ShieldCheck,
  Check,
  X,
  Download,
  Printer,
  FileText,
  MoreVertical,
  Send,
  Edit,
  FileEdit,
  FileCheck2,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';
import type { StockInTransaction } from './inventoryData';
import { UniversalBarcodeScannerModal } from '../../components/barcode/UniversalBarcodeScannerModal';
import { Barcode as BarcodeIcon, Camera } from 'lucide-react';

export const StockInPage: React.FC = () => {
  const { stockInList, recordStockIn, confirmStockIn, warehouses, products } = useInventory();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');

  // Modal & Drawer
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<StockInTransaction | null>(null);
  const [form] = Form.useForm();

  const handleSaveStockIn = (values: any) => {
    const selectedProd = products.find((p) => p.sku === values.sku);
    const unitCost = Number(values.unitCost) || selectedProd?.unitCost || 1000;
    const qty = Number(values.quantity) || 1;
    const accepted = Number(values.acceptedQty) || qty;
    const rejected = qty - accepted;

    const newEntry: Omit<StockInTransaction, 'id'> = {
      grnNumber: `GRN-2026-${Math.floor(100 + Math.random() * 900)}`,
      sourceType: values.sourceType,
      referenceNumber: values.referenceNumber || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      supplierName: values.supplierName || 'Standard Supplier',
      warehouseName: values.warehouseName,
      receivedDate: values.receivedDate ? values.receivedDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
      receivedBy: values.receivedBy || 'Store In-Charge',
      totalItems: 1,
      totalQuantity: qty,
      totalAmount: accepted * unitCost,
      status: values.autoApprove ? 'Completed' : 'Pending Approval',
      notes: values.notes || 'Inward goods receipt entry.',
      items: [
        {
          sku: values.sku,
          productName: selectedProd?.name || values.productName || 'Industrial Product',
          orderedQty: qty,
          receivedQty: qty,
          acceptedQty: accepted,
          rejectedQty: rejected,
          unitCost: unitCost,
          batchNo: values.batchNo || `BAT-2026-${Math.floor(100 + Math.random() * 900)}`,
          expiryDate: values.expiryDate ? values.expiryDate.format('YYYY-MM-DD') : undefined,
        },
      ],
    };

    recordStockIn(newEntry);
    setIsModalOpen(false);
    form.resetFields();
    message.success(`Stock In ${newEntry.grnNumber} recorded! ${newEntry.status === 'Completed' ? 'Inventory updated.' : 'Pending sign-off.'}`);
  };

  // Download / Print GRN Receipt Slip
  const handleDownloadGrnSlip = (record: StockInTransaction) => {
    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) {
      message.error('Please allow pop-ups to open and download the Goods Receipt Note (GRN) slip.');
      return;
    }

    const itemsRows = (record.items || [])
      .map(
        (it, idx) => `
        <tr>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: center; font-size: 11px;">${idx + 1}</td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 11.5px;">
            <strong>${it.productName}</strong><br/>
            <span style="font-family: monospace; color: #6E56CF; font-size: 10.5px;">SKU: ${it.sku}</span> | Batch: ${it.batchNo || 'N/A'}
          </td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: right; font-size: 11.5px;">${it.orderedQty || it.receivedQty}</td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: right; font-size: 11.5px; font-weight: 700; color: #047857;">${it.acceptedQty}</td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: right; font-size: 11.5px; color: ${it.rejectedQty > 0 ? '#DC2626' : '#64748B'};">${it.rejectedQty || 0}</td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: right; font-size: 11.5px; font-family: monospace;">₹${(it.unitCost || 0).toLocaleString('en-IN')}</td>
          <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: right; font-size: 11.5px; font-weight: 700;">₹${((it.acceptedQty || 0) * (it.unitCost || 0)).toLocaleString('en-IN')}</td>
        </tr>
      `
      )
      .join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>GRN Slip - ${record.grnNumber}</title>
          <style>
            @media print {
              @page { size: A4; margin: 15mm; }
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .no-print { display: none !important; }
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
              color: #0F172A;
              background: #FFF;
              margin: 0;
              padding: 24px;
            }
            .header-banner {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #583EC7;
              padding-bottom: 16px;
              margin-bottom: 20px;
            }
            .btn-print {
              background: #583EC7;
              color: #FFF;
              border: none;
              padding: 8px 18px;
              border-radius: 6px;
              font-weight: 700;
              font-size: 13px;
              cursor: pointer;
            }
            .btn-close {
              background: #F1F5F9;
              color: #475569;
              border: 1px solid #CBD5E1;
              padding: 8px 16px;
              border-radius: 6px;
              font-weight: 600;
              font-size: 13px;
              cursor: pointer;
              margin-left: 8px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 12px;
              background: #F8FAFC;
              padding: 14px 18px;
              border-radius: 8px;
              border: 1px solid #E2E8F0;
              margin-bottom: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            th {
              background: #FAF8FF;
              border-top: 1px solid #ECE8F6;
              border-bottom: 2px solid #DDD6FE;
              padding: 10px 10px;
              font-size: 11px;
              text-transform: uppercase;
              color: #583EC7;
              font-weight: 800;
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="display: flex; justify-content: space-between; align-items: center; background: #F3EEFF; border: 1px solid #DDD6FE; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px;">
            <div style="font-size: 13px; font-weight: 700; color: #583EC7;">
              Goods Receipt Note (GRN) Statement - Ready for Print / PDF Export
            </div>
            <div>
              <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
              <button class="btn-close" onclick="window.close()">Close</button>
            </div>
          </div>

          <div class="header-banner">
            <div>
              <div style="font-size: 20px; font-weight: 900; color: #19153B; letter-spacing: -0.02em;">
                SRI THILLAI TRADERS
              </div>
              <div style="font-size: 11.5px; color: #64748B; margin-top: 2px;">
                Central Inward Warehouse Logistics & Material Quality Inspection Desk
              </div>
              <div style="font-size: 11px; color: #475569; margin-top: 4px;">
                Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058 | GSTIN: 33AAACT9182C1ZS
              </div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 11px; font-weight: 800; color: #583EC7; text-transform: uppercase; letter-spacing: 0.05em;">
                GOODS RECEIPT NOTE (GRN)
              </div>
              <div style="font-size: 18px; font-weight: 800; color: #0F172A; font-family: monospace; margin-top: 2px;">
                ${record.grnNumber}
              </div>
              <div style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10.5px; font-weight: 700; margin-top: 4px; background: ${record.status === 'Completed' ? '#ECFDF5' : '#FFFBEB'}; color: ${record.status === 'Completed' ? '#047857' : '#B45309'}; border: 1px solid ${record.status === 'Completed' ? '#A7F3D0' : '#FDE68A'};">
                ${record.status}
              </div>
            </div>
          </div>

          <div class="meta-grid">
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Source Type</div>
              <div style="font-size: 12.5px; font-weight: 700; color: #0F172A; margin-top: 2px;">${record.sourceType}</div>
            </div>
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Ref / PO Number</div>
              <div style="font-size: 12.5px; font-weight: 700; color: #583EC7; font-family: monospace; margin-top: 2px;">${record.referenceNumber}</div>
            </div>
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Supplier / Vendor</div>
              <div style="font-size: 12.5px; font-weight: 700; color: #0F172A; margin-top: 2px;">${record.supplierName}</div>
            </div>
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Receiving Warehouse</div>
              <div style="font-size: 12.5px; font-weight: 700; color: #0F172A; margin-top: 2px;">${record.warehouseName}</div>
            </div>
          </div>

          <div class="meta-grid" style="grid-template-columns: repeat(3, 1fr); margin-top: -10px; margin-bottom: 24px;">
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Inward Date</div>
              <div style="font-size: 12px; font-weight: 600; color: #0F172A; margin-top: 2px;">${record.receivedDate}</div>
            </div>
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Received By (Store In-Charge)</div>
              <div style="font-size: 12px; font-weight: 600; color: #0F172A; margin-top: 2px;">${record.receivedBy}</div>
            </div>
            <div>
              <div style="font-size: 10.5px; color: #64748B; font-weight: 700; text-transform: uppercase;">Total Valuation Amount</div>
              <div style="font-size: 13.5px; font-weight: 900; color: #0F172A; margin-top: 2px;">₹${record.totalAmount.toLocaleString('en-IN')}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 40px; text-align: center;">#</th>
                <th style="text-align: left;">Product Item & Specifications</th>
                <th style="width: 80px; text-align: right;">Received</th>
                <th style="width: 80px; text-align: right;">Accepted</th>
                <th style="width: 80px; text-align: right;">Rejected</th>
                <th style="width: 100px; text-align: right;">Unit Rate</th>
                <th style="width: 110px; text-align: right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 24px;">
            <div style="width: 50%; font-size: 11.5px; color: #64748B;">
              <strong>Remarks / Notes:</strong><br/>
              ${record.notes || 'Inward goods verified and accepted in standard condition.'}
            </div>
            <div style="width: 40%; background: #FAF8FF; border: 1px solid #ECE8F6; padding: 12px 16px; border-radius: 8px;">
              <div style="display: flex; justify-content: space-between; font-size: 12px; color: #64748B; margin-bottom: 6px;">
                <span>Total Accepted Quantity:</span>
                <strong style="color: #047857;">${record.totalQuantity} Units</strong>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 900; color: #19153B; border-top: 1px solid #DDD6FE; padding-top: 6px;">
                <span>Net Credited Value:</span>
                <span>₹${record.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div style="margin-top: 50px; display: flex; justify-content: space-between; padding-top: 20px; border-top: 1px dashed #CBD5E1; font-size: 11px; color: #64748B;">
            <div>
              <div style="margin-bottom: 30px;">___________________________</div>
              <strong>Store In-Charge / Gate Receiver</strong>
            </div>
            <div style="text-align: center;">
              <div style="margin-bottom: 30px;">___________________________</div>
              <strong>Quality Inspection Authority</strong>
            </div>
            <div style="text-align: right;">
              <div style="margin-bottom: 30px;">___________________________</div>
              <strong>Warehouse Manager Authorization</strong>
            </div>
          </div>

          <script>
            window.onload = function() {
              window.focus();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const filtered = stockInList.filter((item) => {
    const matchesSearch =
      search === '' ||
      item.grnNumber.toLowerCase().includes(search.toLowerCase()) ||
      item.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
      item.supplierName.toLowerCase().includes(search.toLowerCase()) ||
      item.warehouseName.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesSource = sourceFilter === 'ALL' || item.sourceType === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const totalReceivedQty = stockInList.reduce((acc, i) => acc + i.totalQuantity, 0);
  const totalReceivedValue = stockInList.reduce((acc, i) => acc + i.totalAmount, 0);
  const pendingCount = stockInList.filter((s) => s.status === 'Pending Approval').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Stock In (Inward Inventory Receipt)"
        subtitle="Record and verify all inventory entering company warehouses from Purchase GRN, Customer Returns, and Opening Balance."
        icon={<ArrowDownLeft size={20} />}
        searchPlaceholder="Search GRN #, purchase ref, supplier, or warehouse..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Record Stock In"
        onPrimaryAction={() => setIsModalOpen(true)}
        extraActions={
          <>
            <Button
              icon={<Camera size={14} className="text-purple-600" />}
              onClick={() => setIsScannerOpen(true)}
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
              Scan Barcode (Inward)
            </Button>
            <Button
              icon={<FileSpreadsheet size={14} />}
              onClick={() => message.success('Exporting Stock Inward Register...')}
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
              Export Register
            </Button>
          </>
        }
      />

      {/* 2. Top Metric Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Stock In Inward',
            value: `₹${(totalReceivedValue / 100000).toFixed(1)}L`,
            growth: `${totalReceivedQty} Total Units Inward`,
            isDark: true,
            icon: <ArrowDownLeft size={20} color="#2563EB" />,
          },
          {
            title: 'Completed Receipts',
            value: `${stockInList.filter((s) => s.status === 'Completed').length} Receipts`,
            growth: 'Stock Credited & Available',
            isPositive: true,
            isDark: false,
            icon: <CheckCircle2 size={20} color="#16A34A" />,
          },
          {
            title: 'Pending Approvals / QC',
            value: `${pendingCount} Receipts`,
            growth: 'Requires QC Inspection',
            isPositive: false,
            isDark: true,
            icon: <Clock size={20} color="#F59E0B" />,
          },
          {
            title: 'Active Receiving Depots',
            value: `${warehouses.length} Facilities`,
            growth: 'Multi-Location Warehouses',
            isPositive: true,
            isDark: false,
            icon: <Building2 size={20} color="#9333EA" />,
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
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Status:</span>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 140, height: 36 }}
              options={[
                { label: 'All Status', value: 'ALL' },
                { label: 'Completed', value: 'Completed' },
                { label: 'Pending Approval', value: 'Pending Approval' },
              ]}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#475569' }}>Source:</span>
            <Select
              value={sourceFilter}
              onChange={setSourceFilter}
              style={{ width: 160, height: 36 }}
              options={[
                { label: 'All Sources', value: 'ALL' },
                { label: 'Purchase Order', value: 'Purchase Order' },
                { label: 'Sales Return', value: 'Sales Return' },
                { label: 'Opening Entry', value: 'Opening Entry' },
                { label: 'Transfer Receipt', value: 'Transfer Receipt' },
              ]}
            />
          </div>
        </div>

        <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
          Showing {filtered.length} of {stockInList.length} Stock In transactions
        </span>
      </div>

      {/* 4. Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.03)',
        }}
      >
        <Table
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          className="premium-erp-table"
          columns={[
            {
              title: 'GRN & Receipt Date',
              dataIndex: 'grnNumber',
              key: 'grnNumber',
              render: (txt, r) => (
                <div>
                  <div style={{ fontWeight: 800, color: '#1E40AF', fontSize: 13, letterSpacing: '-0.2px' }}>{txt}</div>
                  <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>{r.receivedDate}</div>
                </div>
              ),
            },
            {
              title: 'Source & Ref #',
              key: 'source',
              render: (_, r) => (
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      backgroundColor: '#EFF6FF',
                      color: '#2563EB',
                      border: '1px solid #DBEAFE',
                    }}
                  >
                    {r.sourceType}
                  </span>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#334155', marginTop: 3 }}>
                    Ref: <span style={{ fontFamily: 'monospace' }}>{r.referenceNumber}</span>
                  </div>
                </div>
              ),
            },
            {
              title: 'Supplier / Partner',
              dataIndex: 'supplierName',
              key: 'supplierName',
              render: (txt) => (
                <div>
                  <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{txt}</span>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Verified Supply Partner</div>
                </div>
              ),
            },
            {
              title: 'Depot Warehouse',
              dataIndex: 'warehouseName',
              key: 'warehouseName',
              render: (txt) => (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#334155',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    backgroundColor: '#F8FAFC',
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <Building2 size={13} color="#2563EB" />
                  {txt}
                </span>
              ),
            },
            {
              title: 'Intake Qty & Line Items',
              key: 'items',
              render: (_, r) => (
                <div>
                  <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13 }}>{r.totalQuantity} Units</div>
                  <div style={{ fontSize: 11, color: '#64748B', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.items?.[0]?.productName ? r.items[0].productName : 'Standard Line Items'}
                  </div>
                </div>
              ),
            },
            {
              title: 'Inward Valuation',
              dataIndex: 'totalAmount',
              key: 'totalAmount',
              render: (val) => (
                <div>
                  <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 13.5, letterSpacing: '-0.3px' }}>
                    ₹{val.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#16A34A', fontWeight: 600 }}>Landed Valuation</div>
                </div>
              ),
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status) => (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3px 10px',
                    borderRadius: 9999,
                    fontSize: 11.5,
                    fontWeight: 700,
                    backgroundColor: status === 'Completed' ? '#ECFDF5' : '#FFFBEB',
                    color: status === 'Completed' ? '#047857' : '#B45309',
                    border: `1px solid ${status === 'Completed' ? '#A7F3D0' : '#FDE68A'}`,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: status === 'Completed' ? '#10B981' : '#F59E0B',
                    }}
                  />
                  {status}
                </span>
              ),
            },
            {
              title: 'Actions',
              key: 'actions',
              align: 'center',
              width: 80,
              render: (_, r) => {
                const menuItems: MenuProps['items'] = [
                  {
                    key: 'view',
                    label: 'View Intake Details',
                    icon: <Eye size={14} style={{ color: '#2563EB' }} />,
                    onClick: () => setSelectedEntry(r),
                  },
                  ...(r.status === 'Pending Approval'
                    ? [
                        {
                          key: 'submit',
                          label: 'Submit & Approve Inward',
                          icon: <Check size={14} style={{ color: '#16A34A' }} />,
                          onClick: () => confirmStockIn(r.id),
                        },
                      ]
                    : [
                        {
                          key: 'submit',
                          label: 'Submit Verification',
                          icon: <Send size={14} style={{ color: '#6366F1' }} />,
                          onClick: () => message.success(`Stock In ${r.grnNumber} verification submitted to inventory auditor.`),
                        },
                      ]),
                  {
                    key: 'edit',
                    label: 'Edit Inward Record',
                    icon: <Edit size={14} style={{ color: '#0284C7' }} />,
                    onClick: () => {
                      form.setFieldsValue({
                        sourceType: r.sourceType,
                        referenceNumber: r.referenceNumber,
                        supplierName: r.supplierName,
                        warehouseName: r.warehouseName,
                        quantity: r.totalQuantity,
                        unitCost: r.items?.[0]?.unitCost || 0,
                        notes: r.notes,
                      });
                      setIsModalOpen(true);
                    },
                  },
                  {
                    key: 'download',
                    label: 'Download GRN Slip',
                    icon: <Download size={14} style={{ color: '#583EC7' }} />,
                    onClick: () => handleDownloadGrnSlip(r),
                  },
                  {
                    key: 'draft',
                    label: 'Save / Revert to Draft',
                    icon: <FileEdit size={14} style={{ color: '#D97706' }} />,
                    onClick: () => message.info(`Stock Inward ${r.grnNumber} saved as draft reference.`),
                  },
                ];

                return (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
                      <Button
                        type="text"
                        size="middle"
                        icon={<MoreVertical size={16} />}
                        style={{
                          color: '#475569',
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                          cursor: 'pointer',
                        }}
                      />
                    </Dropdown>
                  </div>
                );
              },
            },
          ]}
        />
      </div>

      {/* Modal: Record Stock In */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
            <ArrowDownLeft size={18} color="#2563EB" />
            Record Inward Stock Receipt (Stock In)
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={680}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveStockIn} style={{ marginTop: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="sourceType" label="Source" rules={[{ required: true, message: 'Select source' }]} initialValue="Purchase Order">
              <Select
                options={[
                  { label: 'Purchase Order / GRN', value: 'Purchase Order' },
                  { label: 'Customer Return', value: 'Sales Return' },
                  { label: 'Opening Stock', value: 'Opening Entry' },
                  { label: 'Approved Stock Adjustment', value: 'Approved Stock Adjustment' },
                ]}
              />
            </Form.Item>

            <Form.Item name="referenceNumber" label="Source Reference (PO/Return #)">
              <Input placeholder="e.g. PO-2026-101 / RET-99" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="supplierName" label="Supplier / Source Party" rules={[{ required: true }]}>
              <Input placeholder="e.g. Siemens Precision Controls" />
            </Form.Item>

            <Form.Item name="warehouseName" label="Receiving Warehouse" rules={[{ required: true }]}>
              <Select
                placeholder="Select Warehouse"
                options={warehouses.map((w) => ({ label: `${w.name} (${w.code})`, value: w.name }))}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <Form.Item name="sku" label="Product (SKU)" rules={[{ required: true }]}>
              <Select
                showSearch
                placeholder="Select Product"
                optionFilterProp="label"
                options={products.map((p) => ({
                  label: `${p.name} (${p.sku})`,
                  value: p.sku,
                }))}
              />
            </Form.Item>

            <Form.Item name="quantity" label="Received Qty" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={1} placeholder="Qty" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <Form.Item name="acceptedQty" label="Accepted Qty" tooltip="Only accepted qty will enter sellable stock">
              <InputNumber style={{ width: '100%' }} min={0} placeholder="Accepted" />
            </Form.Item>

            <Form.Item name="unitCost" label="Unit Cost (₹)">
              <InputNumber style={{ width: '100%' }} min={1} placeholder="₹ Cost" />
            </Form.Item>

            <Form.Item name="batchNo" label="Batch Number">
              <Input placeholder="e.g. BAT-2026-01" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Form.Item name="receivedBy" label="Received By" initialValue="Store In-Charge">
              <Input placeholder="Inspector / Store Officer" />
            </Form.Item>

            <Form.Item name="receivedDate" label="Receipt Date">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="notes" label="Inspection / Delivery Notes">
            <Input.TextArea rows={2} placeholder="Optional inward notes, vehicle number, or condition remarks..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563EB', borderColor: '#2563EB' }}>
              Confirm & Save Stock In
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Drawer: View Details */}
      <Drawer
        title={<div style={{ fontWeight: 800 }}>Stock Inward Details: {selectedEntry?.grnNumber}</div>}
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        width={500}
      >
        {selectedEntry && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 14, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 13, color: '#64748B' }}>Source Type</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>{selectedEntry.sourceType}</div>
              <div style={{ fontSize: 12, color: '#3B82F6', marginTop: 4 }}>Ref: {selectedEntry.referenceNumber}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Supplier / Source</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.supplierName}</div>
              </div>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Warehouse</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.warehouseName}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Received Date</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.receivedDate}</div>
              </div>
              <div>
                <span style={{ fontSize: 11.5, color: '#64748B' }}>Received By</span>
                <div style={{ fontWeight: 600, color: '#0F172A' }}>{selectedEntry.receivedBy}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>Received Products</div>
              {selectedEntry.items?.map((item, idx) => (
                <div key={idx} style={{ padding: 10, border: '1px solid #E2E8F0', borderRadius: 8, marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{item.productName}</div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>SKU: {item.sku} | Batch: {item.batchNo}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12 }}>
                    <span>Received: <strong>{item.receivedQty}</strong></span>
                    <span style={{ color: '#16A34A' }}>Accepted: <strong>{item.acceptedQty}</strong></span>
                    {item.rejectedQty > 0 && <span style={{ color: '#DC2626' }}>Rejected: <strong>{item.rejectedQty}</strong></span>}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Button
                block
                icon={<Download size={15} />}
                onClick={() => handleDownloadGrnSlip(selectedEntry)}
                style={{
                  height: 40,
                  fontWeight: 700,
                  color: '#583EC7',
                  borderColor: '#DDD6FE',
                  background: '#F5F3FF',
                }}
              >
                Download / Print GRN Slip
              </Button>
              {selectedEntry.status === 'Pending Approval' && (
                <Button
                  type="primary"
                  block
                  icon={<Check size={16} />}
                  onClick={() => {
                    confirmStockIn(selectedEntry.id);
                    setSelectedEntry(null);
                  }}
                  style={{ background: '#16A34A', borderColor: '#16A34A', height: 42, fontWeight: 700 }}
                >
                  Approve & Credit to Inventory
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Barcode Scanner Modal for Stock Inward */}
      <UniversalBarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        title="Stock In: Scan Incoming Barcode"
        onScanSuccess={(code) => {
          const found = products.find(
            (p) => (p.barcode && p.barcode === code) || p.sku.toLowerCase() === code.toLowerCase()
          );
          if (found) {
            setIsScannerOpen(false);
            setIsModalOpen(true);
            form.setFieldsValue({
              sku: found.sku,
              productName: found.name,
              unitCost: found.unitCost,
              quantity: 10,
              acceptedQty: 10,
              warehouseName: found.warehouseName || warehouses[0]?.name,
            });
            message.success(`Scanned: ${found.name} (${found.sku}). Details auto-populated for Stock In!`);
          } else {
            message.error(`No inventory product found matching barcode "${code}"`);
          }
        }}
      />
    </div>
  );
};
