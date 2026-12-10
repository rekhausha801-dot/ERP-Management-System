import React, { useState, useMemo, useRef } from 'react';
import {
  Modal,
  Table,
  Button,
  Tag,
  Select,
  Input,
  InputNumber,
  Space,
  Tooltip,
  Alert,
  message,
  Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Upload as UploadIcon,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  Download,
  RotateCcw,
  Check,
  X,
  FileText,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { ProductItem } from './productData';

export interface CsvPreviewRecord {
  key: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  uom: string;
  purchasePrice: number;
  sellingPrice: number;
  taxPercent: number; // GST
  availableStock: number; // Opening Stock
  status: 'Active' | 'Inactive' | 'Discontinued';
  errors: string[];
  isValid: boolean;
}

interface ProductImportCsvModalProps {
  open: boolean;
  onClose: () => void;
  existingProducts: ProductItem[];
  onImportSuccess: (importedProducts: ProductItem[]) => void;
}

// Standard CSV Header Mapping
const parseCsvLine = (line: string): string[] => {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += char;
    }
  }
  result.push(cur.trim());
  return result;
};

export const ProductImportCsvModal: React.FC<ProductImportCsvModalProps> = ({
  open,
  onClose,
  existingProducts,
  onImportSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Workflow states: 'UPLOAD' | 'PREVIEW'
  const [step, setStep] = useState<'UPLOAD' | 'PREVIEW'>('UPLOAD');
  const [records, setRecords] = useState<CsvPreviewRecord[]>([]);
  const [fileName, setFileName] = useState<string>('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'VALID' | 'INVALID'>('ALL');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<CsvPreviewRecord | null>(null);

  // Existing SKUs set for duplicate detection
  const existingSkuSet = useMemo(() => {
    return new Set(existingProducts.map((p) => p.sku.trim().toLowerCase()));
  }, [existingProducts]);

  // Validation function for each row
  const validateRecord = (
    rec: Omit<CsvPreviewRecord, 'errors' | 'isValid'>,
    allSkusInFile: Map<string, number>
  ): { errors: string[]; isValid: boolean } => {
    const errors: string[] = [];

    // Required fields
    if (!rec.name || !rec.name.trim()) {
      errors.push('Product Name is required.');
    }
    if (!rec.sku || !rec.sku.trim()) {
      errors.push('SKU / Product Code is required.');
    } else {
      const lowerSku = rec.sku.trim().toLowerCase();
      // Check duplicate in existing product master
      if (existingSkuSet.has(lowerSku)) {
        errors.push(`SKU "${rec.sku}" already exists in Product Master.`);
      }
      // Check duplicate in CSV file itself
      const countInFile = allSkusInFile.get(lowerSku) || 0;
      if (countInFile > 1) {
        errors.push(`Duplicate SKU "${rec.sku}" repeated ${countInFile} times in this file.`);
      }
    }

    if (!rec.category || !rec.category.trim()) {
      errors.push('Category is required.');
    }

    // Price and quantity validations
    if (isNaN(rec.purchasePrice) || rec.purchasePrice < 0) {
      errors.push('Purchase Price must be a valid non-negative number.');
    }
    if (isNaN(rec.sellingPrice) || rec.sellingPrice <= 0) {
      errors.push('Selling Price must be greater than 0.');
    }
    if (rec.sellingPrice < rec.purchasePrice && rec.purchasePrice > 0) {
      errors.push('Selling Price is lower than Purchase Price (Negative Margin).');
    }
    if (isNaN(rec.availableStock) || rec.availableStock < 0) {
      errors.push('Opening Stock must be a non-negative number.');
    }
    if (![0, 5, 12, 18, 28].includes(rec.taxPercent)) {
      errors.push('Tax / GST must be 0%, 5%, 12%, 18%, or 28%.');
    }

    return {
      errors,
      isValid: errors.length === 0,
    };
  };

  // Re-run validation across all records
  const revalidateAll = (list: CsvPreviewRecord[]): CsvPreviewRecord[] => {
    const skuCountMap = new Map<string, number>();
    list.forEach((r) => {
      const k = (r.sku || '').trim().toLowerCase();
      if (k) {
        skuCountMap.set(k, (skuCountMap.get(k) || 0) + 1);
      }
    });

    return list.map((item) => {
      const { errors, isValid } = validateRecord(item, skuCountMap);
      return {
        ...item,
        errors,
        isValid,
      };
    });
  };

  // File upload and CSV parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          message.error('Uploaded file is empty.');
          return;
        }

        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          message.error('CSV file must have a header row and at least 1 product record.');
          return;
        }

        // Header mapping
        const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
        const findIndex = (aliases: string[]) => {
          return headers.findIndex((h) => aliases.some((a) => h.includes(a)));
        };

        const idxName = findIndex(['name', 'productname', 'title']);
        const idxSku = findIndex(['sku', 'code', 'itemcode', 'productcode']);
        const idxBarcode = findIndex(['barcode', 'upc', 'ean']);
        const idxCategory = findIndex(['category', 'cat']);
        const idxBrand = findIndex(['brand', 'manufacturer', 'oem']);
        const idxUom = findIndex(['uom', 'unit']);
        const idxPurchase = findIndex(['purchase', 'cost', 'costprice']);
        const idxSelling = findIndex(['selling', 'sellingprice', 'price', 'mrp']);
        const idxTax = findIndex(['tax', 'gst', 'taxpercent']);
        const idxStock = findIndex(['stock', 'openingstock', 'quantity', 'qty', 'availablestock']);
        const idxStatus = findIndex(['status']);

        const parsedRaw: CsvPreviewRecord[] = [];

        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          if (cols.length === 0 || cols.every((c) => !c)) continue;

          const name = idxName >= 0 ? cols[idxName] || '' : cols[0] || '';
          const sku = idxSku >= 0 ? cols[idxSku] || '' : cols[1] || `SKU-${Date.now()}-${i}`;
          const barcode = idxBarcode >= 0 ? cols[idxBarcode] || '' : `890123${Math.floor(100000 + Math.random() * 900000)}`;
          const category = idxCategory >= 0 ? cols[idxCategory] || 'Industrial Goods' : 'Industrial Goods';
          const brand = idxBrand >= 0 ? cols[idxBrand] || 'Standard Industrial' : 'Standard Industrial';
          const uom = idxUom >= 0 ? cols[idxUom] || 'PCS' : 'PCS';
          const purchasePrice = idxPurchase >= 0 ? parseFloat(cols[idxPurchase]) || 0 : 0;
          const sellingPrice = idxSelling >= 0 ? parseFloat(cols[idxSelling]) || 0 : 0;
          const taxPercent = idxTax >= 0 ? parseInt(cols[idxTax], 10) || 18 : 18;
          const availableStock = idxStock >= 0 ? parseInt(cols[idxStock], 10) || 0 : 10;
          const statusRaw = idxStatus >= 0 ? cols[idxStatus] : 'Active';
          const status = statusRaw.toLowerCase().includes('inact') ? 'Inactive' : 'Active';

          parsedRaw.push({
            key: `row-${Date.now()}-${i}`,
            name,
            sku,
            barcode,
            category,
            brand,
            uom,
            purchasePrice,
            sellingPrice,
            taxPercent,
            availableStock,
            status,
            errors: [],
            isValid: true,
          });
        }

        if (parsedRaw.length === 0) {
          message.error('No valid data lines found in the CSV file.');
          return;
        }

        const validated = revalidateAll(parsedRaw);
        setRecords(validated);
        setStep('PREVIEW');
        message.success(`Parsed ${validated.length} records from ${file.name}. Review before importing.`);
      } catch (err) {
        message.error('Failed to parse CSV file. Please verify format.');
      }
    };

    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Sample CSV generator for user template
  const handleDownloadTemplate = () => {
    const headers = [
      'Product Name',
      'SKU',
      'Barcode',
      'Category',
      'Brand',
      'Unit',
      'Purchase Price',
      'Selling Price',
      'Tax / GST',
      'Opening Stock',
      'Status',
    ];

    const sampleRows = [
      ['Digital Infrared Pyrometer 1200C', 'PYRO-IR-1200', '890123450099', 'Process Instrumentation', 'Raytek Industrial', 'PCS', '14500', '19800', '18', '25', 'Active'],
      ['High Pressure Hydraulic Hose 2-Wire 1/2"', 'HOSE-HYD-050', '890123450098', 'Hydraulics & Fluid Power', 'Parker Hannifin', 'MTR', '650', '950', '18', '150', 'Active'],
      ['Pneumatic Air Filter Regulator Lubricator', 'PNEU-FRL-38', '890123450097', 'Pneumatics', 'Festo Automation', 'SET', '2800', '3950', '18', '40', 'Active'],
    ];

    const csvContent = [headers.join(','), ...sampleRows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Product_Master_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Error Report download
  const handleDownloadErrorReport = () => {
    const invalidRows = records.filter((r) => !r.isValid);
    if (invalidRows.length === 0) {
      message.info('All records are valid! No errors to export.');
      return;
    }

    const headers = ['Row SKU', 'Product Name', 'Error Details'];
    const csvContent = [
      headers.join(','),
      ...invalidRows.map((r) => `"${r.sku}","${r.name}","${r.errors.join('; ')}"`),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Import_Errors_${fileName || 'Report'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Error report downloaded.');
  };

  // Row removal
  const handleRemoveRow = (key: string) => {
    const updated = records.filter((r) => r.key !== key);
    setRecords(revalidateAll(updated));
    message.info('Row removed.');
  };

  // Inline edit handlers
  const handleStartEdit = (record: CsvPreviewRecord) => {
    setEditingKey(record.key);
    setEditingRow({ ...record });
  };

  const handleSaveEdit = () => {
    if (!editingRow) return;
    const updated = records.map((r) => (r.key === editingRow.key ? editingRow : r));
    setRecords(revalidateAll(updated));
    setEditingKey(null);
    setEditingRow(null);
    message.success('Row updated and revalidated.');
  };

  const handleCancelEdit = () => {
    setEditingKey(null);
    setEditingRow(null);
  };

  // Confirm and Execute Import of Valid Records
  const handleExecuteImport = () => {
    const validRows = records.filter((r) => r.isValid);
    if (validRows.length === 0) {
      message.error('There are no valid records to import. Please edit and resolve highlighted errors.');
      return;
    }

    const now = new Date().toISOString().slice(0, 10);
    const newProducts: ProductItem[] = validRows.map((r) => ({
      id: `p-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      name: r.name.trim(),
      code: `PRD-${r.sku.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`,
      sku: r.sku.trim(),
      barcode: r.barcode || `890123${Math.floor(100000 + Math.random() * 900000)}`,
      brand: r.brand || 'Standard Industrial',
      category: r.category || 'Industrial Goods',
      subcategory: 'Imported Catalog Item',
      productType: 'Goods',
      manufacturer: r.brand || 'Sri Thillai Partner OEM',
      modelNumber: r.sku,
      purchasePrice: r.purchasePrice,
      costPrice: r.purchasePrice,
      sellingPrice: r.sellingPrice,
      mrp: Math.round(r.sellingPrice * 1.15),
      taxPercent: r.taxPercent,
      uom: r.uom,
      warrantyMonths: 12,
      hsnCode: '84821010',
      preferredSupplier: 'Approved Vendor',
      status: r.status,
      availableStock: r.availableStock,
      totalSold: 0,
      createdAt: now,
      updatedAt: now,
      isCommon: false,
    }));

    onImportSuccess(newProducts);
    message.success(`Successfully imported ${newProducts.length} products into Product Master!`);
    handleResetModal();
  };

  const handleResetModal = () => {
    setStep('UPLOAD');
    setRecords([]);
    setFileName('');
    setFilterMode('ALL');
    setEditingKey(null);
    setEditingRow(null);
    onClose();
  };

  // Metrics
  const totalCount = records.length;
  const validCount = records.filter((r) => r.isValid).length;
  const invalidCount = totalCount - validCount;

  // Filtered dataset for preview table
  const displayedRecords = useMemo(() => {
    if (filterMode === 'VALID') return records.filter((r) => r.isValid);
    if (filterMode === 'INVALID') return records.filter((r) => !r.isValid);
    return records;
  }, [records, filterMode]);

  // Preview Columns
  const columns: ColumnsType<CsvPreviewRecord> = [
    {
      title: 'Status',
      key: 'validStatus',
      width: 90,
      align: 'center',
      render: (_, r) =>
        r.isValid ? (
          <Tag color="success" className="font-semibold text-xs m-0 inline-flex items-center gap-1">
            <CheckCircle2 size={12} /> Valid
          </Tag>
        ) : (
          <Tooltip title={r.errors.join(' | ')}>
            <Tag color="error" className="font-semibold text-xs m-0 inline-flex items-center gap-1 cursor-pointer">
              <XCircle size={12} /> Invalid
            </Tag>
          </Tooltip>
        ),
    },
    {
      title: 'Product Name',
      key: 'name',
      width: 220,
      render: (_, r) =>
        editingKey === r.key ? (
          <Input
            size="small"
            value={editingRow?.name}
            onChange={(e) => setEditingRow((prev) => (prev ? { ...prev, name: e.target.value } : null))}
          />
        ) : (
          <div>
            <div className="font-semibold text-slate-800 text-xs truncate max-w-[210px]" title={r.name}>
              {r.name || <span className="text-red-500 font-bold">[Missing Name]</span>}
            </div>
            {!r.isValid && r.errors.some((err) => err.includes('Name')) && (
              <div className="text-[10px] text-red-600 font-medium">Name required</div>
            )}
          </div>
        ),
    },
    {
      title: 'SKU / Product Code',
      key: 'sku',
      width: 150,
      render: (_, r) =>
        editingKey === r.key ? (
          <Input
            size="small"
            value={editingRow?.sku}
            onChange={(e) => setEditingRow((prev) => (prev ? { ...prev, sku: e.target.value } : null))}
          />
        ) : (
          <div>
            <span className="font-mono font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded text-xs border border-purple-200">
              {r.sku || 'N/A'}
            </span>
            {!r.isValid && r.errors.some((err) => err.includes('SKU')) && (
              <div className="text-[10px] text-red-600 font-medium mt-0.5">
                {r.errors.find((err) => err.includes('SKU'))}
              </div>
            )}
          </div>
        ),
    },
    {
      title: 'Barcode',
      key: 'barcode',
      width: 130,
      render: (_, r) =>
        editingKey === r.key ? (
          <Input
            size="small"
            value={editingRow?.barcode}
            onChange={(e) => setEditingRow((prev) => (prev ? { ...prev, barcode: e.target.value } : null))}
          />
        ) : (
          <span className="font-mono text-xs text-slate-600">{r.barcode}</span>
        ),
    },
    {
      title: 'Category',
      key: 'category',
      width: 140,
      render: (_, r) =>
        editingKey === r.key ? (
          <Input
            size="small"
            value={editingRow?.category}
            onChange={(e) => setEditingRow((prev) => (prev ? { ...prev, category: e.target.value } : null))}
          />
        ) : (
          <span className="text-xs text-slate-700">{r.category}</span>
        ),
    },
    {
      title: 'Brand',
      key: 'brand',
      width: 130,
      render: (_, r) =>
        editingKey === r.key ? (
          <Input
            size="small"
            value={editingRow?.brand}
            onChange={(e) => setEditingRow((prev) => (prev ? { ...prev, brand: e.target.value } : null))}
          />
        ) : (
          <span className="text-xs text-slate-700">{r.brand}</span>
        ),
    },
    {
      title: 'Unit',
      key: 'uom',
      width: 80,
      align: 'center',
      render: (_, r) =>
        editingKey === r.key ? (
          <Select
            size="small"
            value={editingRow?.uom}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, uom: v } : null))}
            options={['PCS', 'SET', 'BOX', 'MTR', 'KGS', 'LTR', 'ROLL'].map((u) => ({ value: u, label: u }))}
          />
        ) : (
          <Tag className="text-[11px] m-0">{r.uom}</Tag>
        ),
    },
    {
      title: 'Purchase (₹)',
      key: 'purchasePrice',
      width: 110,
      align: 'right',
      render: (_, r) =>
        editingKey === r.key ? (
          <InputNumber
            size="small"
            min={0}
            value={editingRow?.purchasePrice}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, purchasePrice: v || 0 } : null))}
          />
        ) : (
          <span className="font-mono text-xs">₹{r.purchasePrice.toLocaleString('en-IN')}</span>
        ),
    },
    {
      title: 'Selling (₹)',
      key: 'sellingPrice',
      width: 120,
      align: 'right',
      render: (_, r) =>
        editingKey === r.key ? (
          <InputNumber
            size="small"
            min={0}
            value={editingRow?.sellingPrice}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, sellingPrice: v || 0 } : null))}
          />
        ) : (
          <div>
            <strong className="font-mono text-xs text-slate-900">₹{r.sellingPrice.toLocaleString('en-IN')}</strong>
            {!r.isValid && r.errors.some((err) => err.includes('Selling Price')) && (
              <div className="text-[10px] text-red-600 font-medium">Invalid price</div>
            )}
          </div>
        ),
    },
    {
      title: 'Tax / GST',
      key: 'taxPercent',
      width: 100,
      align: 'center',
      render: (_, r) =>
        editingKey === r.key ? (
          <Select
            size="small"
            value={editingRow?.taxPercent}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, taxPercent: v } : null))}
            options={[0, 5, 12, 18, 28].map((g) => ({ value: g, label: `${g}%` }))}
          />
        ) : (
          <Tag color="cyan" className="text-xs font-semibold m-0">
            {r.taxPercent}%
          </Tag>
        ),
    },
    {
      title: 'Stock',
      key: 'availableStock',
      width: 90,
      align: 'center',
      render: (_, r) =>
        editingKey === r.key ? (
          <InputNumber
            size="small"
            min={0}
            value={editingRow?.availableStock}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, availableStock: v || 0 } : null))}
          />
        ) : (
          <span className="font-bold text-xs">{r.availableStock}</span>
        ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 90,
      align: 'center',
      render: (_, r) =>
        editingKey === r.key ? (
          <Select
            size="small"
            value={editingRow?.status}
            onChange={(v) => setEditingRow((prev) => (prev ? { ...prev, status: v } : null))}
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />
        ) : (
          <Tag color={r.status === 'Active' ? 'green' : 'default'} className="text-xs m-0">
            {r.status}
          </Tag>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 100,
      align: 'center',
      render: (_, r) =>
        editingKey === r.key ? (
          <div className="flex items-center justify-center gap-1">
            <Button
              type="text"
              size="small"
              icon={<Check size={14} className="text-emerald-600" />}
              onClick={handleSaveEdit}
            />
            <Button
              type="text"
              size="small"
              icon={<X size={14} className="text-slate-400" />}
              onClick={handleCancelEdit}
            />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1">
            <Tooltip title="Edit row data">
              <Button
                type="text"
                size="small"
                icon={<Edit2 size={13} className="text-purple-600" />}
                onClick={() => handleStartEdit(r)}
              />
            </Tooltip>
            <Tooltip title="Remove row from import">
              <Button
                type="text"
                danger
                size="small"
                icon={<Trash2 size={13} />}
                onClick={() => handleRemoveRow(r.key)}
              />
            </Tooltip>
          </div>
        ),
    },
  ];

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(88, 62, 199, 0.25)',
            }}
          >
            <FileSpreadsheet size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#19153B' }}>
              Import Products via CSV with Live Preview
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B' }}>
              Upload, validate, inspect duplicate SKUs, inline-edit errors, and import verified catalog items
            </div>
          </div>
        </div>
      }
      open={open}
      onCancel={handleResetModal}
      width={step === 'UPLOAD' ? 620 : 1240}
      footer={
        step === 'UPLOAD' ? [
          <Button key="cancel" onClick={handleResetModal} style={{ borderRadius: 8 }}>
            Cancel
          </Button>,
          <Button
            key="sample"
            icon={<Download size={14} />}
            onClick={handleDownloadTemplate}
            style={{ borderRadius: 8, color: '#6E56CF', borderColor: '#E4D7FC', background: '#F8F5FF' }}
          >
            Download Sample CSV Template
          </Button>,
        ] : [
          <Button
            key="back"
            icon={<RotateCcw size={14} />}
            onClick={() => setStep('UPLOAD')}
            style={{ borderRadius: 8 }}
          >
            Upload Another File
          </Button>,
          <Button
            key="errors"
            icon={<Download size={14} />}
            onClick={handleDownloadErrorReport}
            disabled={invalidCount === 0}
            style={{ borderRadius: 8 }}
          >
            Download Error Report ({invalidCount})
          </Button>,
          <Button key="cancel" onClick={handleResetModal} style={{ borderRadius: 8 }}>
            Cancel
          </Button>,
          <Popconfirm
            key="importConfirm"
            title="Confirm Catalog Import"
            description={
              <div>
                Import <strong>{validCount}</strong> valid product records into Product Master?
                {invalidCount > 0 && (
                  <div style={{ color: '#EF4444', fontSize: 11.5, marginTop: 4 }}>
                    Note: {invalidCount} invalid rows will be skipped.
                  </div>
                )}
              </div>
            }
            onConfirm={handleExecuteImport}
            okText={`Yes, Import ${validCount} Products`}
            cancelText="Cancel"
            okButtonProps={{
              disabled: validCount === 0,
              style: {
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                borderColor: '#583EC7',
                fontWeight: 700,
              },
            }}
          >
            <Button
              type="primary"
              disabled={validCount === 0}
              icon={<CheckCircle2 size={15} />}
              style={{
                borderRadius: 8,
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                borderColor: '#583EC7',
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(88, 62, 199, 0.28)',
              }}
            >
              Import {validCount} Valid Products
            </Button>
          </Popconfirm>,
        ]
      }
    >
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".csv,text/csv"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {step === 'UPLOAD' ? (
        /* STEP 1: UPLOAD SCREEN */
        <div style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: '2px dashed #DDD6FE',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #FAF8FF 0%, #F5F0FF 100%)',
              padding: '40px 24px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: '#FFFFFF',
                boxShadow: '0 4px 16px rgba(110, 86, 207, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
                color: '#6E56CF',
              }}
            >
              <UploadIcon size={26} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#19153B' }}>
              Click to select or drag & drop CSV file
            </div>
            <p style={{ fontSize: 12.5, color: '#64748B', maxWidth: 420, margin: '6px auto 0' }}>
              Standard CSV columns supported: <strong>Product Name, SKU, Barcode, Category, Brand, Unit, Purchase Price, Selling Price, Tax/GST, Opening Stock, Status</strong>
            </p>
            <Button
              type="primary"
              size="middle"
              icon={<UploadIcon size={14} />}
              style={{
                marginTop: 18,
                borderRadius: 8,
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                borderColor: '#583EC7',
                fontWeight: 700,
              }}
            >
              Browse CSV File
            </Button>
          </div>

          <div
            style={{
              background: '#F8FAFC',
              borderRadius: 12,
              padding: '14px 18px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                Need the official template with sample data?
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B' }}>
                Download the verified CSV template formatted for Sri Thillai Traders ERP.
              </div>
            </div>
            <Button
              size="small"
              icon={<Download size={13} />}
              onClick={handleDownloadTemplate}
              style={{ fontWeight: 600, color: '#6E56CF', borderColor: '#E4D7FC', background: '#FFFFFF' }}
            >
              Download Template
            </Button>
          </div>
        </div>
      ) : (
        /* STEP 2: PREVIEW & VALIDATION SCREEN */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 6 }}>
          {/* Summary Metric Ribbon */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 12,
            }}
          >
            <div style={{ background: '#FFFFFF', padding: '12px 16px', borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>File Uploaded</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#19153B', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {fileName}
              </div>
            </div>

            <div style={{ background: '#FFFFFF', padding: '12px 16px', borderRadius: 12, border: '1px solid #E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Total Records</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#19153B', marginTop: 2 }}>
                {totalCount}
              </div>
            </div>

            <div style={{ background: '#ECFDF5', padding: '12px 16px', borderRadius: 12, border: '1px solid #A7F3D0', boxShadow: '0 1px 4px rgba(5, 150, 105, 0.05)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#047857', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={13} /> Valid Records
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#065F46', marginTop: 2 }}>
                {validCount}
              </div>
            </div>

            <div style={{ background: invalidCount > 0 ? '#FEF2F2' : '#F8FAFC', padding: '12px 16px', borderRadius: 12, border: invalidCount > 0 ? '1px solid #FECACA' : '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: invalidCount > 0 ? '#B91C1C' : '#64748B', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={13} /> Invalid Records
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: invalidCount > 0 ? '#991B1B' : '#64748B', marginTop: 2 }}>
                {invalidCount}
              </div>
            </div>
          </div>

          {/* Alert if errors found */}
          {invalidCount > 0 && (
            <Alert
              type="warning"
              showIcon
              message={
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>
                  {invalidCount} row(s) contain validation errors (duplicate SKU, missing name, or negative price).
                </span>
              }
              description={
                <span style={{ fontSize: 11.5 }}>
                  You can click the <strong>Edit (Pencil)</strong> icon on invalid rows to fix them right here, or click <strong>Import {validCount} Valid Products</strong> to import only verified rows.
                </span>
              }
            />
          )}

          {/* Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B' }}>Filter View:</span>
              <Button
                size="small"
                onClick={() => setFilterMode('ALL')}
                type={filterMode === 'ALL' ? 'primary' : 'default'}
                style={{ borderRadius: 6, fontSize: 12, fontWeight: 600 }}
              >
                All ({totalCount})
              </Button>
              <Button
                size="small"
                onClick={() => setFilterMode('VALID')}
                type={filterMode === 'VALID' ? 'primary' : 'default'}
                style={{ borderRadius: 6, fontSize: 12, fontWeight: 600 }}
              >
                Valid ({validCount})
              </Button>
              <Button
                size="small"
                onClick={() => setFilterMode('INVALID')}
                type={filterMode === 'INVALID' ? 'primary' : 'default'}
                danger={filterMode === 'INVALID'}
                style={{ borderRadius: 6, fontSize: 12, fontWeight: 600 }}
              >
                Invalid ({invalidCount})
              </Button>
            </div>

            <div style={{ fontSize: 11.5, color: '#64748B' }}>
              Showing {displayedRecords.length} of {totalCount} records
            </div>
          </div>

          {/* Main Preview Table */}
          <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #ECE8F6', overflow: 'hidden' }}>
            <Table<CsvPreviewRecord>
              rowKey="key"
              columns={columns}
              dataSource={displayedRecords}
              pagination={{
                defaultPageSize: 8,
                showSizeChanger: true,
                pageSizeOptions: ['8', '15', '30', '50'],
                size: 'small',
                className: 'px-3 py-2',
              }}
              scroll={{ x: 1450 }}
              rowClassName={(r) => (!r.isValid ? 'bg-red-50/50' : '')}
            />
          </div>
        </div>
      )}
    </Modal>
  );
};
