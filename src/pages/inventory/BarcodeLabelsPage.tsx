import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  InputNumber,
  Modal,
  Form,
  Space,
  message,
  Card,
  Tabs,
  Badge,
  Tooltip,
  Row,
  Col,
  Divider,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  QrCode,
  Printer,
  Download,
  Barcode as BarcodeIcon,
  Search,
  Filter,
  CheckCircle2,
  Package,
  Layers,
  Sparkles,
  SlidersHorizontal,
  Building2,
  MapPin,
  Clock,
  History,
  Boxes,
  Plus,
  RefreshCw,
  Camera,
  RotateCcw,
  Tag as TagIcon,
  Copy,
  FileSpreadsheet,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useInventory } from '../../context/InventoryContext';
import type { InventoryProduct } from './inventoryData';
import {
  PrintableProductLabel,
  LabelTemplate,
  BarcodeSvg,
} from '../../utils/BarcodeGeneratorUtils';
import { UniversalBarcodeScannerModal } from '../../components/barcode/UniversalBarcodeScannerModal';

const BRAND_PURPLE = '#5421A8';

export const BarcodeLabelsPage: React.FC = () => {
  const {
    products,
    warehouses,
    batches,
    serials,
    barcodePrintLogs,
    generateBarcodeForProduct,
    generateBulkBarcodes,
    logBarcodePrint,
  } = useInventory();

  const [activeTab, setActiveTab] = useState<'products' | 'batches' | 'serials' | 'history'>('products');
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockStatusFilter, setStockStatusFilter] = useState('ALL');

  // Label configuration
  const [labelTemplate, setLabelTemplate] = useState<LabelTemplate>('standard_50x30');
  const [printQty, setPrintQty] = useState<number>(10);
  const [selectedPrinter, setSelectedPrinter] = useState('Zebra ZD421 Direct Thermal (Warehouse Station 1)');

  // Selected item for preview and single print modal
  const [selectedProduct, setSelectedProduct] = useState<InventoryProduct | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isBulkPrintModalOpen, setIsBulkPrintModalOpen] = useState(false);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scannedResult, setScannedResult] = useState<InventoryProduct | null>(null);

  // Selected Row Keys for bulk generation & print
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // 1. Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        search === '' ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode && p.barcode.includes(search)) ||
        p.brand.toLowerCase().includes(search.toLowerCase());

      const matchCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchWarehouse = warehouseFilter === 'ALL' || p.warehouseName === warehouseFilter;
      const matchStockStatus =
        stockStatusFilter === 'ALL' ||
        (stockStatusFilter === 'In Stock' && p.availableStock > p.minLevel) ||
        (stockStatusFilter === 'Low Stock' && p.availableStock <= p.minLevel && p.availableStock > 0) ||
        (stockStatusFilter === 'Out of Stock' && p.availableStock <= 0);

      return matchSearch && matchCategory && matchWarehouse && matchStockStatus;
    });
  }, [products, search, categoryFilter, warehouseFilter, stockStatusFilter]);

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const total = products.length;
    const withBarcode = products.filter((p) => p.barcode && p.barcode.trim().length > 0).length;
    const pendingBarcode = total - withBarcode;
    const totalPrinted = barcodePrintLogs.reduce((acc, log) => acc + log.quantity, 0);
    return { total, withBarcode, pendingBarcode, totalPrinted };
  }, [products, barcodePrintLogs]);

  // Handlers
  const handlePrintProduct = (prod: InventoryProduct) => {
    setSelectedProduct(prod);
    setIsPrintModalOpen(true);
  };

  const handleExecutePrint = () => {
    if (!selectedProduct) return;
    logBarcodePrint({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku,
      barcode: selectedProduct.barcode || selectedProduct.sku,
      quantity: printQty,
      labelFormat: labelTemplate,
      printer: selectedPrinter,
      printedBy: 'Store Supervisor',
    });
    message.success(`Sent ${printQty} barcode label(s) for "${selectedProduct.name}" to ${selectedPrinter}!`);
    setIsPrintModalOpen(false);
  };

  const handleBulkGenerate = () => {
    const count = generateBulkBarcodes();
    message.success(`Generated unique EAN-13/Code 128 barcodes for ${count} product(s)!`);
  };

  const handleScanSuccess = (code: string) => {
    const found = products.find(
      (p) => (p.barcode && p.barcode === code) || p.sku.toLowerCase() === code.toLowerCase()
    );
    if (found) {
      setScannedResult(found);
      setSelectedProduct(found);
      message.success(`Identified Product: ${found.name} (${found.sku}) - Available Stock: ${found.availableStock} ${found.uom}`);
    } else {
      message.error(`Barcode "${code}" does not match any registered product in the catalog.`);
    }
  };

  // Product Table Columns
  const productColumns: ColumnsType<InventoryProduct> = [
    {
      title: 'Barcode Preview',
      key: 'barcodeVisual',
      width: 170,
      align: 'center',
      render: (_, r) => {
        if (!r.barcode) {
          return (
            <Button
              size="small"
              type="dashed"
              icon={<Sparkles size={12} className="text-purple-600" />}
              onClick={() => {
                generateBarcodeForProduct(r.id);
                message.success(`Generated barcode for ${r.name}`);
              }}
              className="text-xs"
            >
              Generate
            </Button>
          );
        }
        return (
          <div
            onClick={() => handlePrintProduct(r)}
            className="cursor-pointer hover:opacity-80 transition-opacity p-1 bg-white rounded border border-slate-200 inline-block"
            title="Click to print this barcode"
          >
            <BarcodeSvg value={r.barcode} width={1.1} height={28} showText={true} />
          </div>
        );
      },
    },
    {
      title: 'Product Name & SKU',
      key: 'product',
      width: 250,
      render: (_, r) => (
        <div>
          <div className="font-bold text-slate-900 text-xs truncate max-w-xs">{r.name}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
            <span className="font-mono font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
              {r.sku}
            </span>
            <span>•</span>
            <span>{r.brand}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 150,
      render: (cat) => <Tag color="blue" className="text-xs font-semibold m-0">{cat}</Tag>,
    },
    {
      title: 'Cost (Unit / Valuation)',
      key: 'price',
      width: 150,
      align: 'right',
      render: (_, r) => (
        <div className="text-right">
          <div className="font-bold text-slate-900 text-sm">₹{r.unitCost.toLocaleString('en-IN')}</div>
          <div className="text-[10.5px] text-slate-400">Valuation ₹{r.stockValue.toLocaleString('en-IN')}</div>
        </div>
      ),
    },
    {
      title: 'Warehouse & Stock',
      key: 'stock',
      width: 160,
      render: (_, r) => (
        <div>
          <div className="text-xs font-bold text-slate-800">
            {r.availableStock} {r.uom}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{r.warehouseName}</div>
        </div>
      ),
    },
    {
      title: 'Label Status',
      key: 'status',
      width: 130,
      align: 'center',
      render: (_, r) => (
        r.barcode ? (
          <Tag color="green" className="font-bold text-xs rounded-full">
            Ready to Print
          </Tag>
        ) : (
          <Tag color="gold" className="font-bold text-xs rounded-full">
            No Barcode
          </Tag>
        )
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      fixed: 'right',
      align: 'center',
      render: (_, r) => (
        <div className="flex items-center justify-center gap-1.5">
          <Button
            size="small"
            type="primary"
            icon={<Printer size={13} />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
            onClick={() => handlePrintProduct(r)}
            className="text-xs font-bold shadow-sm"
          >
            Print Label
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 bg-slate-50/50 min-h-screen p-1 sm:p-2">
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Barcode & Labels Management System"
        subtitle="Manage product barcodes (EAN-13 / Code 128), print shelf & item tags, configure thermal label printers, and perform live wireless barcode scanning."
        icon={<BarcodeIcon size={20} />}
        searchPlaceholder="Search product, SKU or barcode..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Scan Barcode (Camera / Gun)"
        primaryActionIcon={<Camera size={15} />}
        onPrimaryAction={() => setIsScannerModalOpen(true)}
        extraActions={
          <>
            <Button
              icon={<Sparkles size={14} className="text-purple-600" />}
              onClick={handleBulkGenerate}
              style={{ borderRadius: 20, height: 36 }}
              className="font-bold text-xs border-purple-200 hover:border-purple-500"
            >
              Generate Missing Barcodes
            </Button>
            <Button
              icon={<FileSpreadsheet size={14} className="text-emerald-600" />}
              onClick={() => message.success('Exporting Barcode & SKU Directory...')}
              style={{ borderRadius: 20, height: 36 }}
              className="font-bold text-xs hover:border-emerald-500"
            >
              Export Catalog
            </Button>
          </>
        }
      />

      {/* 2. Top 4 KPI Summary Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Catalog Barcodes Active',
            value: `${summaryMetrics.withBarcode} Products`,
            growth: `${summaryMetrics.total} Total Registered SKUs`,
            isDark: true,
            icon: <BarcodeIcon size={20} color="#7544D6" />,
          },
          {
            title: 'Labels Printed (All-Time)',
            value: `${summaryMetrics.totalPrinted} Labels`,
            growth: 'Thermal Stations 1 & 2 Active',
            isPositive: true,
            isDark: false,
            icon: <Printer size={20} color="#10B981" />,
          },
          {
            title: 'Pending Barcode Generation',
            value: `${summaryMetrics.pendingBarcode} Products`,
            growth: 'Click Auto-Generate Above',
            isPositive: false,
            isDark: true,
            icon: <Sparkles size={20} color="#F59E0B" />,
          },
          {
            title: 'Scanned Product Validation',
            value: scannedResult ? scannedResult.sku : 'Scanner Ready',
            growth: scannedResult ? `${scannedResult.name.slice(0, 24)}...` : 'Ready for Hardware Scanner',
            isPositive: true,
            isDark: false,
            icon: <Camera size={20} color="#0284C7" />,
          },
        ]}
      />

      {/* 3. Toolbar & Label Template Selector */}
      <div className="bg-white rounded-xl p-3.5 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { key: 'products', label: `Products (${products.length})` },
            { key: 'batches', label: `Batches (${batches.length})` },
            { key: 'serials', label: `Serial Numbers (${serials.length})` },
            { key: 'history', label: `Print History (${barcodePrintLogs.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key as any)}
              style={{
                border: 'none',
                outline: 'none',
                cursor: 'pointer',
                padding: '6px 14px',
                borderRadius: 9,
                fontSize: 12.5,
                fontWeight: activeTab === t.key ? 700 : 500,
                background: activeTab === t.key ? '#F3E8FF' : 'transparent',
                color: activeTab === t.key ? BRAND_PURPLE : '#64748B',
                transition: 'all 0.18s ease',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500">Label Format:</span>
          <Select
            value={labelTemplate}
            onChange={(val) => setLabelTemplate(val)}
            style={{ width: 200, height: 32 }}
            options={[
              { value: 'standard_50x30', label: '🏷️ Standard (50x30 mm)' },
              { value: 'shelf_70x40', label: '🏬 Shelf Talker (70x40 mm)' },
              { value: 'compact_35x25', label: '📌 Compact (35x25 mm)' },
            ]}
          />
        </div>
      </div>

      {/* 4. Main Data Table */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-xl border border-purple-100 shadow-sm overflow-hidden">
          <Table<InventoryProduct>
            rowKey="id"
            columns={productColumns}
            dataSource={filteredProducts}
            pagination={{
              defaultPageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} products`,
              className: 'px-4 py-2',
            }}
            scroll={{ x: 'max-content' }}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-purple-100 shadow-sm overflow-hidden">
          <Table
            rowKey="id"
            dataSource={barcodePrintLogs}
            columns={[
              { title: 'Print Date & Time', dataIndex: 'timestamp', key: 'timestamp', render: (t) => <span className="text-xs text-slate-700">{t}</span> },
              { title: 'Product / Entity', dataIndex: 'entityName', key: 'entityName', render: (n) => <strong className="text-xs text-slate-900">{n}</strong> },
              { title: 'Code / Barcode', dataIndex: 'code', key: 'code', render: (c) => <span className="font-mono font-bold text-xs text-purple-700">{c}</span> },
              { title: 'Copies Printed', dataIndex: 'quantity', key: 'quantity', align: 'center', render: (q) => <Tag color="blue">{q} Labels</Tag> },
              { title: 'Label Size', dataIndex: 'format', key: 'format', render: (f) => <span className="text-xs text-slate-600">{f}</span> },
              { title: 'Target Printer', dataIndex: 'printer', key: 'printer', render: (p) => <span className="text-xs text-slate-700">{p}</span> },
              { title: 'Operator', dataIndex: 'printedBy', key: 'printedBy', render: (o) => <span className="text-xs text-slate-600">{o}</span> },
            ]}
          />
        </div>
      )}

      {/* PRINT LABEL MODAL & PREVIEW */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-slate-900">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
              <Printer size={18} />
            </div>
            <div>
              <div className="font-bold text-base">Print Product Barcode Labels</div>
              <div className="text-xs text-slate-500 font-normal">
                High-resolution SVG thermal print layout for Sri Thillai Traders
              </div>
            </div>
          </div>
        }
        open={isPrintModalOpen}
        onOk={handleExecutePrint}
        onCancel={() => setIsPrintModalOpen(false)}
        width={680}
        okText={`Print ${printQty} Labels`}
        okButtonProps={{ style: { backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE } }}
      >
        {selectedProduct && (
          <div className="space-y-4 mt-3">
            {/* Live Interactive Label Preview */}
            <div className="bg-slate-100 p-6 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Live Label Visual Preview ({labelTemplate})
              </span>
              <PrintableProductLabel
                productName={selectedProduct.name}
                sku={selectedProduct.sku}
                barcode={selectedProduct.barcode || selectedProduct.sku}
                sellingPrice={selectedProduct.unitCost}
                mrp={Math.round(selectedProduct.unitCost * 1.25)}
                uom={selectedProduct.uom}
                companyName="SRI THILLAI TRADERS"
                template={labelTemplate}
              />
            </div>

            {/* Print Settings Form */}
            <Row gutter={16}>
              <Col span={12}>
                <label className="text-xs font-bold text-slate-700 block mb-1">Select Label Format:</label>
                <Select
                  value={labelTemplate}
                  onChange={(val) => setLabelTemplate(val)}
                  className="w-full"
                  options={[
                    { value: 'standard_50x30', label: 'Standard (50 x 30 mm)' },
                    { value: 'shelf_70x40', label: 'Shelf Talker with Big Price (70 x 40 mm)' },
                    { value: 'compact_35x25', label: 'Compact Hardware Tag (35 x 25 mm)' },
                  ]}
                />
              </Col>
              <Col span={12}>
                <label className="text-xs font-bold text-slate-700 block mb-1">Copies / Quantity:</label>
                <InputNumber min={1} max={500} value={printQty} onChange={(v) => setPrintQty(v || 1)} className="w-full" />
              </Col>
            </Row>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Printer Station:</label>
              <Select
                value={selectedPrinter}
                onChange={setSelectedPrinter}
                className="w-full"
                options={[
                  { value: 'Zebra ZD421 Direct Thermal (Warehouse Station 1)', label: 'Zebra ZD421 Direct Thermal (Warehouse Station 1)' },
                  { value: 'TSC TE244 Thermal Barcode Printer (Counter 1)', label: 'TSC TE244 Thermal Barcode Printer (Counter 1)' },
                  { value: 'Standard A4 Laser Label Sheet (24 labels/sheet)', label: 'Standard A4 Laser Label Sheet (24 labels/sheet)' },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* UNIVERSAL CAMERA & HARDWARE BARCODE SCANNER MODAL */}
      <UniversalBarcodeScannerModal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
};
