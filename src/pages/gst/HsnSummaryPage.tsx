import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Input,
  Select,
  Row,
  Col,
  message,
  Tooltip,
  Modal,
  Space,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Percent,
  Search,
  Download,
  Filter,
  FileSpreadsheet,
  ArrowUpDown,
  TrendingUp,
  Package,
  Layers,
  CheckCircle2,
  HelpCircle,
  Eye,
  FileText,
} from 'lucide-react';

const BRAND_PURPLE = '#441A87';
const BRAND_PURPLE_LIGHT = '#FAF5FF';
const BRAND_BORDER = '#E9D5FF';

interface HsnSummaryItem {
  key: string;
  hsnCode: string;
  type: 'Goods' | 'Services';
  description: string;
  uqc: string;
  totalQty: number;
  totalValue: number;
  taxableValue: number;
  gstRate: number; // percentage
  igstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  cessAmount: number;
  totalTax: number;
  invoiceCount: number;
}

const INITIAL_HSN_DATA: HsnSummaryItem[] = [
  {
    key: '1',
    hsnCode: '8483',
    type: 'Goods',
    description: 'Transmission shafts, cranks, bearing housings and plain shaft bearings; gears and gearing',
    uqc: 'NOS',
    totalQty: 2450,
    totalValue: 3363000,
    taxableValue: 2850000,
    gstRate: 18,
    igstAmount: 256500,
    cgstAmount: 128250,
    sgstAmount: 128250,
    cessAmount: 0,
    totalTax: 513000,
    invoiceCount: 48,
  },
  {
    key: '2',
    hsnCode: '8482',
    type: 'Goods',
    description: 'Ball or roller bearings (Deep Groove, Tapered, Spherical Roller Bearings)',
    uqc: 'NOS',
    totalQty: 4120,
    totalValue: 2596000,
    taxableValue: 2200000,
    gstRate: 18,
    igstAmount: 198000,
    cgstAmount: 99000,
    sgstAmount: 99000,
    cessAmount: 0,
    totalTax: 396000,
    invoiceCount: 62,
  },
  {
    key: '3',
    hsnCode: '4010',
    type: 'Goods',
    description: 'Conveyor or transmission belts or belting, of vulcanised rubber (V-Belts, Timing belts)',
    uqc: 'PCS',
    totalQty: 3890,
    totalValue: 1746400,
    taxableValue: 1480000,
    gstRate: 18,
    igstAmount: 133200,
    cgstAmount: 66600,
    sgstAmount: 66600,
    cessAmount: 0,
    totalTax: 266400,
    invoiceCount: 54,
  },
  {
    key: '4',
    hsnCode: '2710',
    type: 'Goods',
    description: 'Petroleum oils and oils obtained from bituminous minerals, synthetic gear and hydraulic oils',
    uqc: 'LTR',
    totalQty: 1250,
    totalValue: 1121000,
    taxableValue: 950000,
    gstRate: 18,
    igstAmount: 85500,
    cgstAmount: 42750,
    sgstAmount: 42750,
    cessAmount: 0,
    totalTax: 171000,
    invoiceCount: 29,
  },
  {
    key: '5',
    hsnCode: '8501',
    type: 'Goods',
    description: 'Electric motors and generators (Three-Phase Induction & Servo Motors)',
    uqc: 'SET',
    totalQty: 185,
    totalValue: 3776000,
    taxableValue: 3200000,
    gstRate: 18,
    igstAmount: 320000,
    cgstAmount: 128000,
    sgstAmount: 128000,
    cessAmount: 0,
    totalTax: 576000,
    invoiceCount: 22,
  },
  {
    key: '6',
    hsnCode: '8481',
    type: 'Goods',
    description: 'Taps, cocks, valves and similar appliances for pipes, boiler shells, tanks and pneumatic systems',
    uqc: 'NOS',
    totalQty: 920,
    totalValue: 967600,
    taxableValue: 820000,
    gstRate: 18,
    igstAmount: 73800,
    cgstAmount: 36900,
    sgstAmount: 36900,
    cessAmount: 0,
    totalTax: 147600,
    invoiceCount: 31,
  },
  {
    key: '7',
    hsnCode: '9987',
    type: 'Services',
    description: 'Maintenance and repair services of commercial and industrial machinery and equipment',
    uqc: 'OTH',
    totalQty: 42,
    totalValue: 731600,
    taxableValue: 620000,
    gstRate: 18,
    igstAmount: 55800,
    cgstAmount: 27900,
    sgstAmount: 27900,
    cessAmount: 0,
    totalTax: 111600,
    invoiceCount: 16,
  },
];

export const HsnSummaryPage: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2026-11');
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'Goods' | 'Services'>('ALL');
  const [rateFilter, setRateFilter] = useState<string>('ALL');
  const [selectedHsn, setSelectedHsn] = useState<HsnSummaryItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Summary Cards Calculations
  const summary = useMemo(() => {
    const totalTaxable = INITIAL_HSN_DATA.reduce((sum, item) => sum + item.taxableValue, 0);
    const totalTax = INITIAL_HSN_DATA.reduce((sum, item) => sum + item.totalTax, 0);
    const totalInvoices = INITIAL_HSN_DATA.reduce((sum, item) => sum + item.invoiceCount, 0);
    const uniqueHsnCount = INITIAL_HSN_DATA.length;

    return {
      totalTaxable,
      totalTax,
      totalInvoices,
      uniqueHsnCount,
    };
  }, []);

  // Filtered Data
  const filteredData = useMemo(() => {
    return INITIAL_HSN_DATA.filter((item) => {
      const matchSearch =
        searchText.trim() === '' ||
        item.hsnCode.toLowerCase().includes(searchText.toLowerCase()) ||
        item.description.toLowerCase().includes(searchText.toLowerCase());

      const matchType = typeFilter === 'ALL' || item.type === typeFilter;
      const matchRate = rateFilter === 'ALL' || `${item.gstRate}%` === rateFilter;

      return matchSearch && matchType && matchRate;
    });
  }, [searchText, typeFilter, rateFilter]);

  const columns: ColumnsType<HsnSummaryItem> = [
    {
      title: 'HSN / SAC Code',
      key: 'hsnCode',
      width: 140,
      render: (_, r) => (
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono font-bold text-purple-950 text-xs bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
              {r.hsnCode}
            </span>
          </div>
          <span className="text-[10px] text-gray-500 block mt-1">
            {r.type === 'Goods' ? 'Chapter ' + r.hsnCode.substring(0, 2) : 'SAC Category'}
          </span>
        </div>
      ),
    },
    {
      title: 'Description & Type',
      key: 'description',
      width: 280,
      render: (_, r) => (
        <div>
          <span className="font-medium text-gray-900 text-xs block line-clamp-2" title={r.description}>
            {r.description}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <Tag color={r.type === 'Goods' ? 'purple' : 'cyan'} className="text-[10px] px-1.5 py-0 leading-normal rounded">
              {r.type}
            </Tag>
            <span className="text-[11px] text-gray-400">
              {r.invoiceCount} invoices
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'UQC & Quantity',
      key: 'uqc',
      align: 'center',
      width: 130,
      render: (_, r) => (
        <div className="text-center">
          <span className="font-bold text-gray-900 text-xs block">
            {r.totalQty.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] font-mono text-purple-800 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-100">
            {r.uqc}
          </span>
        </div>
      ),
    },
    {
      title: 'Taxable Value',
      key: 'taxableValue',
      align: 'right',
      width: 150,
      render: (_, r) => (
        <div className="text-right">
          <span className="font-semibold text-gray-900 text-xs block">
            ₹{r.taxableValue.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] text-gray-400 block">
            Gross: ₹{r.totalValue.toLocaleString('en-IN')}
          </span>
        </div>
      ),
    },
    {
      title: 'Rate',
      key: 'gstRate',
      align: 'center',
      width: 90,
      render: (_, r) => (
        <Tag color="geekblue" className="font-semibold text-xs rounded-full px-2">
          {r.gstRate}%
        </Tag>
      ),
    },
    {
      title: 'Integrated (IGST)',
      key: 'igstAmount',
      align: 'right',
      width: 130,
      render: (_, r) => (
        <span className="text-xs text-gray-700">
          {r.igstAmount > 0 ? `₹${r.igstAmount.toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      title: 'Central (CGST)',
      key: 'cgstAmount',
      align: 'right',
      width: 120,
      render: (_, r) => (
        <span className="text-xs text-gray-700">
          {r.cgstAmount > 0 ? `₹${r.cgstAmount.toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      title: 'State (SGST)',
      key: 'sgstAmount',
      align: 'right',
      width: 120,
      render: (_, r) => (
        <span className="text-xs text-gray-700">
          {r.sgstAmount > 0 ? `₹${r.sgstAmount.toLocaleString('en-IN')}` : '—'}
        </span>
      ),
    },
    {
      title: 'Total Tax',
      key: 'totalTax',
      align: 'right',
      width: 140,
      render: (_, r) => (
        <span className="font-bold text-purple-950 text-xs block">
          ₹{r.totalTax.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      width: 90,
      render: (_, r) => (
        <Tooltip title="View Item Breakdown">
          <Button
            size="small"
            type="text"
            icon={<Eye className="w-3.5 h-3.5 text-purple-700" />}
            onClick={() => {
              setSelectedHsn(r);
              setDetailModalOpen(true);
            }}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Percent className="w-5 h-5 text-purple-800" />
            HSN / SAC Outward Supplies Summary (GSTR-1 Table 12)
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Mandatory 4-digit / 6-digit Harmonized System of Nomenclature breakdown for GST compliance filing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={selectedPeriod}
            onChange={setSelectedPeriod}
            className="text-xs min-w-[150px]"
            options={[
              { value: '2026-11', label: 'November 2026' },
              { value: '2026-10', label: 'October 2026' },
              { value: '2026-09', label: 'September 2026' },
              { value: '2026-Q2', label: 'FY 26-27 Q2' },
            ]}
          />
          <Button
            icon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            onClick={() => message.success('Exporting GSTR-1 Table 12 Excel Format...')}
            className="text-xs font-medium border-purple-200 text-purple-900 hover:bg-purple-50"
          >
            Export Excel
          </Button>
          <Button
            type="primary"
            icon={<Download className="w-3.5 h-3.5" />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
            className="text-xs font-semibold shadow-sm"
            onClick={() => message.success('GSTR-1 Table 12 JSON generated successfully')}
          >
            Generate JSON
          </Button>
        </div>
      </div>

      {/* 2. Compact 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-purple-100 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Taxable Value</span>
            <span className="p-1.5 bg-purple-50 rounded text-purple-700">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-gray-900">
            ₹{summary.totalTaxable.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            Across {summary.uniqueHsnCount} active HSN/SAC codes
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-100 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Tax Generated</span>
            <span className="p-1.5 bg-purple-50 rounded text-purple-700">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-purple-950">
            ₹{summary.totalTax.toLocaleString('en-IN')}
          </div>
          <div className="mt-1 text-[11px] text-purple-700 font-medium">
            IGST + CGST + SGST
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-100 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Invoices Mapped</span>
            <span className="p-1.5 bg-purple-50 rounded text-purple-700">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-gray-900">
            {summary.totalInvoices} Invoices
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            100% Validated HSN records
          </div>
        </div>

        <div className="bg-white rounded-lg border border-purple-100 p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Compliance Standard</span>
            <span className="p-1.5 bg-purple-50 rounded text-purple-700">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-emerald-700">
            4 / 6 Digits
          </div>
          <div className="mt-1 text-[11px] text-gray-500">
            Compliant with Notification 78/2020
          </div>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-3 mb-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="w-full md:w-96 relative">
          <Input
            placeholder="Search by HSN/SAC Code or item description..."
            prefix={<Search className="w-3.5 h-3.5 text-gray-400 mr-1" />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="text-xs rounded-md"
            allowClear
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Select
            value={typeFilter}
            onChange={setTypeFilter}
            className="text-xs min-w-[130px]"
            options={[
              { value: 'ALL', label: 'All Types' },
              { value: 'Goods', label: 'Goods Only' },
              { value: 'Services', label: 'Services Only' },
            ]}
          />
          <Select
            value={rateFilter}
            onChange={setRateFilter}
            className="text-xs min-w-[120px]"
            options={[
              { value: 'ALL', label: 'All Rates' },
              { value: '18%', label: '18% GST' },
              { value: '12%', label: '12% GST' },
              { value: '28%', label: '28% GST' },
              { value: '5%', label: '5% GST' },
            ]}
          />
        </div>
      </div>

      {/* 4. Main HSN Data Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-xs overflow-hidden">
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="key"
          pagination={{ pageSize: 8, showSizeChanger: false }}
          size="middle"
          scroll={{ x: 1100 }}
        />
      </div>

      {/* 5. HSN Item Detail Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-purple-950 font-bold text-base">
            <Package className="w-4 h-4 text-purple-800" />
            HSN Code Details & Tax Configuration
          </div>
        }
        open={detailModalOpen}
        onCancel={() => {
          setDetailModalOpen(false);
          setSelectedHsn(null);
        }}
        footer={[
          <Button key="close" onClick={() => setDetailModalOpen(false)} className="text-xs">
            Close
          </Button>,
          <Button
            key="export"
            type="primary"
            icon={<Download className="w-3.5 h-3.5" />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
            onClick={() => message.success(`Exporting itemized invoices for HSN ${selectedHsn?.hsnCode}`)}
            className="text-xs font-semibold"
          >
            Export Invoices
          </Button>,
        ]}
        width={600}
      >
        {selectedHsn && (
          <div className="py-2 text-xs space-y-4">
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-100 flex items-center justify-between">
              <div>
                <span className="font-mono font-bold text-base text-purple-950">HSN: {selectedHsn.hsnCode}</span>
                <span className="text-purple-700 block text-xs mt-0.5">{selectedHsn.type} Category</span>
              </div>
              <Tag color="geekblue" className="font-bold text-xs px-2 py-0.5">
                GST Rate: {selectedHsn.gstRate}%
              </Tag>
            </div>

            <div className="border border-gray-200 rounded-lg p-3 space-y-2">
              <span className="text-gray-500 block font-medium">Standard Description:</span>
              <p className="text-gray-800 font-normal leading-relaxed">{selectedHsn.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-gray-500 block">Unit Quantity Code (UQC):</span>
                <span className="font-mono font-bold text-gray-900 mt-1 block">{selectedHsn.uqc}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-gray-500 block">Quantity Sold:</span>
                <span className="font-bold text-gray-900 mt-1 block">{selectedHsn.totalQty.toLocaleString('en-IN')} units</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-gray-500 block">Taxable Supply Value:</span>
                <span className="font-bold text-gray-900 mt-1 block">₹{selectedHsn.taxableValue.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-gray-500 block">Total GST Collected:</span>
                <span className="font-bold text-purple-950 mt-1 block">₹{selectedHsn.totalTax.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default HsnSummaryPage;
