import React, { useEffect, useMemo, useState } from 'react';
import { sparePartsService } from '../../services/sparePartsService';
import {
  App,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Progress,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Upload,
} from 'antd';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Box,
  CheckCircle2,
  Edit,
  Eye,
  FolderTree,
  History,
  IndianRupee,
  Package,
  Plus,
  Search,
  Trash2,
  Truck,
  Upload as UploadIcon,
  Wrench,
  XCircle,
} from 'lucide-react';

interface SparePart {
  id: string;
  partId: string;
  partImage?: string;
  partName: string;
  partCode: string;
  category: string;
  brand: string;
  modelNumber: string;
  description?: string;
  unit: 'Piece' | 'Set' | 'Box' | 'Meter' | 'Kg' | 'Litre';
  openingStock: number;
  stockIn: number;
  stockOut: number;
  availableStock: number;
  minimumStock: number;
  unitPrice: number;
  supplier: string;
  lastUpdated: string;
}

interface SpareCategory {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  status: 'Active' | 'Inactive';
}

interface StockMovement {
  id: string;
  transactionId: string;
  partName: string;
  partCode: string;
  type: 'Stock In' | 'Stock Out';
  quantity: number;
  referenceNumber: string;
  party: string;
  transactionDate: string;
  updatedBy: string;
  remarks?: string;
}

interface Supplier {
  id: string;
  supplierId: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  status: 'Active' | 'Inactive';
}

interface ServicePartUsage {
  id: string;
  usageId: string;
  serviceOrderId: string;
  workOrderId: string;
  customerName: string;
  technicianName: string;
  partName: string;
  quantityUsed: number;
  unitPrice: number;
  totalAmount: number;
  usageDate: string;
}

const INITIAL_CATEGORIES: SpareCategory[] = [
  { id: '1', categoryId: 'CAT-001', name: 'Electrical Parts', description: 'Relays, contactors, MCBs, and wiring harnesses', status: 'Active' },
  { id: '2', categoryId: 'CAT-002', name: 'Mechanical Parts', description: 'Bearings, belts, shafts, and couplings', status: 'Active' },
  { id: '3', categoryId: 'CAT-003', name: 'AC Spare Parts', description: 'Compressors, fan motors, PCB boards, and refrigerants', status: 'Active' },
  { id: '4', categoryId: 'CAT-004', name: 'Plumbing Parts', description: 'Valves, gaskets, pipes, and pressure gauges', status: 'Active' },
  { id: '5', categoryId: 'CAT-005', name: 'Computer Parts', description: 'PLC modules, HMIs, power supplies, and cables', status: 'Active' },
  { id: '6', categoryId: 'CAT-006', name: 'Hardware Components', description: 'Fasteners, brackets, seals, and mounting kits', status: 'Active' },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: '1',
    supplierId: 'SUP-001',
    name: 'ElectroTech Industrial Supplies',
    contactPerson: 'Ramesh Iyer',
    phone: '+91 98401 22334',
    email: 'sales@electrotech.in',
    address: 'Guindy Industrial Estate, Chennai',
    gstNumber: '33AABCE1234F1Z5',
    status: 'Active',
  },
  {
    id: '2',
    supplierId: 'SUP-002',
    name: 'CoolAir HVAC Spares Pvt Ltd',
    contactPerson: 'Suresh Menon',
    phone: '+91 98450 77889',
    email: 'orders@coolairspares.com',
    address: 'Peenya Phase II, Bengaluru',
    gstNumber: '29AABCC5678G1Z2',
    status: 'Active',
  },
  {
    id: '3',
    supplierId: 'SUP-003',
    name: 'Precision Bearings & Drives',
    contactPerson: 'Karthik Nair',
    phone: '+91 94432 11009',
    email: 'support@precisiondrives.in',
    address: 'SIDCO Industrial Estate, Coimbatore',
    gstNumber: '33AAACP9012H1Z8',
    status: 'Active',
  },
];

const INITIAL_PARTS: SparePart[] = [
  {
    id: '1',
    partId: 'PRT-001',
    partName: 'Inverter Compressor 2.0 Ton',
    partCode: 'SKU-AC-201',
    category: 'AC Spare Parts',
    brand: 'Daikin',
    modelNumber: 'JT160BCBY1L',
    description: 'High-efficiency scroll inverter compressor for commercial split & VRV units.',
    unit: 'Piece',
    openingStock: 12,
    stockIn: 6,
    stockOut: 4,
    availableStock: 14,
    minimumStock: 5,
    unitPrice: 18500,
    supplier: 'CoolAir HVAC Spares Pvt Ltd',
    lastUpdated: '2026-12-03',
  },
  {
    id: '2',
    partId: 'PRT-002',
    partName: '3-Phase Contactor 32A',
    partCode: 'SKU-EL-320',
    category: 'Electrical Parts',
    brand: 'Schneider',
    modelNumber: 'LC1D32M7',
    description: 'TeSys D contactor 3P(3 NO) AC-3 <= 440 V 32 A - 220 V AC coil.',
    unit: 'Piece',
    openingStock: 20,
    stockIn: 10,
    stockOut: 26,
    availableStock: 4,
    minimumStock: 8,
    unitPrice: 1450,
    supplier: 'ElectroTech Industrial Supplies',
    lastUpdated: '2026-12-03',
  },
  {
    id: '3',
    partId: 'PRT-003',
    partName: 'High-Speed Spindle Bearing',
    partCode: 'SKU-MC-708',
    category: 'Mechanical Parts',
    brand: 'SKF',
    modelNumber: '7008CD/HCP4A',
    description: 'Angular contact ball bearing for CNC machining centers.',
    unit: 'Set',
    openingStock: 8,
    stockIn: 0,
    stockOut: 8,
    availableStock: 0,
    minimumStock: 4,
    unitPrice: 6200,
    supplier: 'Precision Bearings & Drives',
    lastUpdated: '2026-12-02',
  },
  {
    id: '4',
    partId: 'PRT-004',
    partName: 'PLC 24V DC Power Supply 5A',
    partCode: 'SKU-CP-245',
    category: 'Computer Parts',
    brand: 'Siemens',
    modelNumber: '6EP1333-2BA20',
    description: 'SITOP PSU100S stabilized power supply input 120/230V AC, output 24V DC/5A.',
    unit: 'Piece',
    openingStock: 10,
    stockIn: 5,
    stockOut: 3,
    availableStock: 12,
    minimumStock: 4,
    unitPrice: 4800,
    supplier: 'ElectroTech Industrial Supplies',
    lastUpdated: '2026-12-01',
  },
  {
    id: '5',
    partId: 'PRT-005',
    partName: 'Brass Solenoid Valve 1/2"',
    partCode: 'SKU-PL-112',
    category: 'Plumbing Parts',
    brand: 'Danfoss',
    modelNumber: 'EV220B-15',
    description: '2/2-way servo-operated solenoid valve for water and HVAC lines.',
    unit: 'Piece',
    openingStock: 15,
    stockIn: 0,
    stockOut: 12,
    availableStock: 3,
    minimumStock: 6,
    unitPrice: 2100,
    supplier: 'CoolAir HVAC Spares Pvt Ltd',
    lastUpdated: '2026-12-02',
  },
];

const INITIAL_MOVEMENTS: StockMovement[] = [
  {
    id: '1',
    transactionId: 'TXN-1001',
    partName: 'Inverter Compressor 2.0 Ton',
    partCode: 'SKU-AC-201',
    type: 'Stock In',
    quantity: 6,
    referenceNumber: 'PO-2026-089',
    party: 'CoolAir HVAC Spares Pvt Ltd',
    transactionDate: '2026-12-03',
    updatedBy: 'Rekha (Admin)',
    remarks: 'Monthly replenishment',
  },
  {
    id: '2',
    transactionId: 'TXN-1002',
    partName: '3-Phase Contactor 32A',
    partCode: 'SKU-EL-320',
    type: 'Stock Out',
    quantity: 2,
    referenceNumber: 'WO-2026-104',
    party: 'Murugan Selvam',
    transactionDate: '2026-12-03',
    updatedBy: 'Rekha (Admin)',
    remarks: 'Issued for panel breakdown',
  },
  {
    id: '3',
    transactionId: 'TXN-1003',
    partName: 'High-Speed Spindle Bearing',
    partCode: 'SKU-MC-708',
    type: 'Stock Out',
    quantity: 2,
    referenceNumber: 'WO-2026-101',
    party: 'Kumar Technician',
    transactionDate: '2026-12-02',
    updatedBy: 'Rekha (Admin)',
    remarks: 'CNC spindle overhaul',
  },
];

const INITIAL_USAGE: ServicePartUsage[] = [
  {
    id: '1',
    usageId: 'USG-501',
    serviceOrderId: 'SO-2026-041',
    workOrderId: 'WO-2026-104',
    customerName: 'Apex Precision Tools Ltd',
    technicianName: 'Murugan Selvam',
    partName: '3-Phase Contactor 32A',
    quantityUsed: 2,
    unitPrice: 1450,
    totalAmount: 2900,
    usageDate: '2026-12-03',
  },
  {
    id: '2',
    usageId: 'USG-502',
    serviceOrderId: 'SO-2026-038',
    workOrderId: 'WO-2026-101',
    customerName: 'ABC Industries',
    technicianName: 'Kumar Technician',
    partName: 'High-Speed Spindle Bearing',
    quantityUsed: 2,
    unitPrice: 6200,
    totalAmount: 12400,
    usageDate: '2026-12-02',
  },
  {
    id: '3',
    usageId: 'USG-503',
    serviceOrderId: 'SO-2026-035',
    workOrderId: 'WO-2026-098',
    customerName: 'Sri Traders',
    technicianName: 'Murugan Selvam',
    partName: 'PLC 24V DC Power Supply 5A',
    quantityUsed: 1,
    unitPrice: 4800,
    totalAmount: 4800,
    usageDate: '2026-12-01',
  },
];

const getStockStatus = (available: number, minimum: number): 'Available' | 'Low Stock' | 'Out of Stock' => {
  if (available <= 0) return 'Out of Stock';
  if (available <= minimum) return 'Low Stock';
  return 'Available';
};

export const ServiceSparesPage: React.FC = () => {
  const { message } = App.useApp();

  const [parts, setParts] = useState<SparePart[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchParts = async () => {
    setLoading(true);
    try {
      const rows = await sparePartsService.getAll();
      setParts(
        (Array.isArray(rows) ? rows : []).map((p: any) => ({
          ...p,
          openingStock: p.availableStock ?? 0,
          stockIn: 0,
          stockOut: 0,
          lastUpdated: p.updatedAt ? String(p.updatedAt).split('T')[0] : '-',
        }))
      );
    } catch {
      message.error('Failed to load spare parts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParts();
  }, []);
  const [categories, setCategories] = useState<SpareCategory[]>(INITIAL_CATEGORIES);
  const [movements, setMovements] = useState<StockMovement[]>(INITIAL_MOVEMENTS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [usages, setUsages] = useState<ServicePartUsage[]>(INITIAL_USAGE);

  // Filters
  const [partSearch, setPartSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [movementSearch, setMovementSearch] = useState('');
  const [movementTypeFilter, setMovementTypeFilter] = useState<string>('ALL');

  // Modals & Forms
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<SparePart | null>(null);
  const [viewingPart, setViewingPart] = useState<SparePart | null>(null);
  const [partForm] = Form.useForm();

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<SpareCategory | null>(null);
  const [categoryForm] = Form.useForm();

  const [stockModalType, setStockModalType] = useState<'Stock In' | 'Stock Out' | null>(null);
  const [stockForm] = Form.useForm();

  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);
  const [supplierForm] = Form.useForm();

  // Dashboard metrics
  const metrics = useMemo(() => {
    const totalParts = parts.length;
    const availableCount = parts.filter((p) => getStockStatus(p.availableStock, p.minimumStock) === 'Available').length;
    const lowStockCount = parts.filter((p) => getStockStatus(p.availableStock, p.minimumStock) === 'Low Stock').length;
    const outOfStockCount = parts.filter((p) => getStockStatus(p.availableStock, p.minimumStock) === 'Out of Stock').length;
    const totalStockValue = parts.reduce((sum, p) => sum + p.availableStock * p.unitPrice, 0);
    const partsUsedCount = usages.reduce((sum, u) => sum + u.quantityUsed, 0);
    return { totalParts, availableCount, lowStockCount, outOfStockCount, totalStockValue, partsUsedCount };
  }, [parts, usages]);

  const filteredParts = useMemo(() => {
    return parts.filter((p) => {
      const matchesSearch =
        !partSearch.trim() ||
        p.partName.toLowerCase().includes(partSearch.toLowerCase()) ||
        p.partCode.toLowerCase().includes(partSearch.toLowerCase());
      const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
      const st = getStockStatus(p.availableStock, p.minimumStock);
      const matchesStatus = statusFilter === 'ALL' || st === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [parts, partSearch, categoryFilter, statusFilter]);

  const lowStockItems = useMemo(() => {
    return parts.filter((p) => getStockStatus(p.availableStock, p.minimumStock) !== 'Available');
  }, [parts]);

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      const matchesSearch =
        !movementSearch.trim() ||
        m.partName.toLowerCase().includes(movementSearch.toLowerCase()) ||
        m.partCode.toLowerCase().includes(movementSearch.toLowerCase()) ||
        m.referenceNumber.toLowerCase().includes(movementSearch.toLowerCase());
      const matchesType = movementTypeFilter === 'ALL' || m.type === movementTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [movements, movementSearch, movementTypeFilter]);

  const renderStatusTag = (available: number, minimum: number) => {
    const status = getStockStatus(available, minimum);
    if (status === 'Available') {
      return (
        <Tag color="green" style={{ borderRadius: 12, fontWeight: 600 }}>
          Available
        </Tag>
      );
    }
    if (status === 'Low Stock') {
      return (
        <Tag color="orange" style={{ borderRadius: 12, fontWeight: 600 }}>
          Low Stock
        </Tag>
      );
    }
    return (
      <Tag color="red" style={{ borderRadius: 12, fontWeight: 600 }}>
        Out of Stock
      </Tag>
    );
  };

  // Part CRUD
  const openAddPart = () => {
    setEditingPart(null);
    partForm.resetFields();
    partForm.setFieldsValue({
      partCode: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      unit: 'Piece',
      openingStock: 10,
      minimumStock: 5,
    });
    setIsPartModalOpen(true);
  };

  const openEditPart = (part: SparePart) => {
    setEditingPart(part);
    partForm.setFieldsValue(part);
    setIsPartModalOpen(true);
  };

  const handleSavePart = async (values: any) => {
    try {
      if (editingPart) {
        await sparePartsService.update(editingPart.id, values);
        message.success(`Spare part ${values.partName} updated.`);
      } else {
        await sparePartsService.create(values);
        message.success(`Spare part ${values.partName} added.`);
      }
      setIsPartModalOpen(false);
      partForm.resetFields();
      fetchParts();
    } catch {
      message.error('Failed to save spare part.');
    }
  };

  const handleDeletePart = async (id: string) => {
    try {
      await sparePartsService.remove(id);
      message.success('Spare part deleted.');
      fetchParts();
    } catch {
      message.error('Failed to delete spare part.');
    }
  };

  // Category CRUD
  const handleSaveCategory = (values: any) => {
    if (editingCategory) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingCategory.id ? { ...c, ...values } : c))
      );
      message.success('Category updated.');
    } else {
      const newCat: SpareCategory = {
        id: String(Date.now()),
        categoryId: `CAT-${String(categories.length + 1).padStart(3, '0')}`,
        name: values.name,
        description: values.description || '',
        status: values.status || 'Active',
      };
      setCategories((prev) => [...prev, newCat]);
      message.success('Category added.');
    }
    setIsCategoryModalOpen(false);
    setEditingCategory(null);
    categoryForm.resetFields();
  };

  // Stock In / Out
  const handleStockTransaction = (values: any) => {
    const part = parts.find((p) => p.id === values.partId);
    if (!part) return;
    const qty = Number(values.quantity) || 0;
    if (qty <= 0) {
      message.error('Quantity must be greater than 0.');
      return;
    }
    if (stockModalType === 'Stock Out' && qty > part.availableStock) {
      message.error(`Insufficient stock. Available: ${part.availableStock}`);
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    setParts((prev) =>
      prev.map((p) => {
        if (p.id !== part.id) return p;
        const stockIn = stockModalType === 'Stock In' ? p.stockIn + qty : p.stockIn;
        const stockOut = stockModalType === 'Stock Out' ? p.stockOut + qty : p.stockOut;
        const availableStock = stockModalType === 'Stock In' ? p.availableStock + qty : p.availableStock - qty;
        return { ...p, stockIn, stockOut, availableStock, lastUpdated: today };
      })
    );

    const txn: StockMovement = {
      id: String(Date.now()),
      transactionId: `TXN-${1001 + movements.length}`,
      partName: part.partName,
      partCode: part.partCode,
      type: stockModalType!,
      quantity: qty,
      referenceNumber: values.referenceNumber || values.workOrderId || '-',
      party: stockModalType === 'Stock In' ? values.supplier || part.supplier : values.technicianName || 'Technician',
      transactionDate: today,
      updatedBy: 'Rekha (Admin)',
      remarks: values.remarks,
    };
    setMovements((prev) => [txn, ...prev]);

    if (stockModalType === 'Stock Out' && values.workOrderId) {
      const usage: ServicePartUsage = {
        id: String(Date.now() + 1),
        usageId: `USG-${501 + usages.length}`,
        serviceOrderId: values.serviceOrderId || '-',
        workOrderId: values.workOrderId,
        customerName: 'Service Customer',
        technicianName: values.technicianName || '-',
        partName: part.partName,
        quantityUsed: qty,
        unitPrice: part.unitPrice,
        totalAmount: qty * part.unitPrice,
        usageDate: today,
      };
      setUsages((prev) => [usage, ...prev]);
    }

    message.success(`${stockModalType} recorded for ${part.partName}.`);
    setStockModalType(null);
    stockForm.resetFields();
  };

  // Supplier CRUD
  const handleSaveSupplier = (values: any) => {
    if (editingSupplier) {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === editingSupplier.id ? { ...s, ...values } : s))
      );
      message.success('Supplier updated.');
    } else {
      const newSup: Supplier = {
        id: String(Date.now()),
        supplierId: `SUP-${String(suppliers.length + 1).padStart(3, '0')}`,
        ...values,
        status: values.status || 'Active',
      };
      setSuppliers((prev) => [...prev, newSup]);
      message.success('Supplier added.');
    }
    setIsSupplierModalOpen(false);
    setEditingSupplier(null);
    supplierForm.resetFields();
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      <style>{`
        .spares-purple-table .ant-table-thead > tr {
          background: linear-gradient(135deg, #4C1D95 0%, #3B0764 100%) !important;
        }
        .spares-purple-table .ant-table-thead > tr > th {
          background: transparent !important;
          color: #FFFFFF !important;
          font-weight: 700 !important;
          font-size: 12px !important;
          border-bottom: none !important;
        }
        .spares-purple-table .ant-table-thead > tr > th::before {
          display: none !important;
        }
        .spares-purple-table .ant-table-thead > tr > th .ant-table-column-sorter {
          color: #DDD6FE !important;
        }
        .spares-purple-table .ant-table-thead > tr > th.ant-table-cell-fix-right {
          background: #3B0764 !important;
        }
      `}</style>
      {/* Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
          borderRadius: 20,
          padding: '20px 24px',
          marginBottom: 20,
          border: '1px solid #DDD6FE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 16px rgba(76, 29, 149, 0.25)',
            }}
          >
            <Package size={24} color="#FFFFFF" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1E1B4B' }}>
              Spares & Parts Management
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: '#5B21B6', fontWeight: 500 }}>
              Inventory catalog, stock movements, supplier directory, and service parts consumption.
            </p>
          </div>
        </div>
        <Space>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={openAddPart}
            style={{
              backgroundColor: '#5B21B6',
              borderColor: '#5B21B6',
              borderRadius: 12,
              fontWeight: 700,
              height: 38,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            Add Spare Part
          </Button>
        </Space>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* 6 Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
          {[
            { label: 'Total Spare Parts', value: metrics.totalParts, icon: <Package size={20} color="#5B21B6" />, bg: '#F3E8FF' },
            { label: 'Available Stock', value: metrics.availableCount, icon: <CheckCircle2 size={20} color="#059669" />, bg: '#ECFDF5' },
            { label: 'Low Stock Items', value: metrics.lowStockCount, icon: <AlertTriangle size={20} color="#D97706" />, bg: '#FFFBEB' },
            { label: 'Out of Stock Items', value: metrics.outOfStockCount, icon: <XCircle size={20} color="#DC2626" />, bg: '#FEF2F2' },
            { label: 'Total Stock Value', value: `â‚¹${metrics.totalStockValue.toLocaleString('en-IN')}`, icon: <IndianRupee size={20} color="#2563EB" />, bg: '#EFF6FF' },
            { label: 'Parts Used in Services', value: metrics.partsUsedCount, icon: <Wrench size={20} color="#0D9488" />, bg: '#F0FDFA' },
          ].map((card) => (
            <Card
              key={card.label}
              styles={{ body: { padding: '14px 16px' } }}
              style={{ borderRadius: 14, border: '1px solid #ECE8F6', boxShadow: '0 2px 10px rgba(76, 29, 149, 0.04)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {card.icon}
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#1E1B4B', lineHeight: 1.1 }}>{card.value}</div>
                  <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 600, marginTop: 2 }}>{card.label}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* 2-Column Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          {/* Stock Overview Donut */}
          <Card
            title={<span style={{ fontWeight: 800, fontSize: 15, color: '#1E1B4B' }}>Stock Overview</span>}
            extra={<Select defaultValue="month" size="small" style={{ width: 115 }} options={[{ value: 'month', label: 'This Month' }, { value: 'quarter', label: 'This Quarter' }]} />}
            style={{ borderRadius: 16, border: '1px solid #ECE8F6' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16, padding: '6px 0' }}>
              <div style={{ position: 'relative', width: 140, height: 140 }}>
                <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#F3F4F6" strokeWidth="4.5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#6D28D9"
                    strokeWidth="4.5"
                    strokeDasharray={`${Math.round((metrics.availableCount / Math.max(metrics.totalParts, 1)) * 88)} 88`}
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="4.5"
                    strokeDasharray={`${Math.round((metrics.lowStockCount / Math.max(metrics.totalParts, 1)) * 88)} 88`}
                    strokeDashoffset={`-${Math.round((metrics.availableCount / Math.max(metrics.totalParts, 1)) * 88)}`}
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="4.5"
                    strokeDasharray={`${Math.round((metrics.outOfStockCount / Math.max(metrics.totalParts, 1)) * 88)} 88`}
                    strokeDashoffset={`-${Math.round(((metrics.availableCount + metrics.lowStockCount) / Math.max(metrics.totalParts, 1)) * 88)}`}
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: '#1E1B4B' }}>{metrics.totalParts}</span>
                  <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Parts</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 180 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#374151' }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#6D28D9' }} /> Available Stock
                  </span>
                  <strong>{Math.round((metrics.availableCount / Math.max(metrics.totalParts, 1)) * 100)}%</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#374151' }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#3B82F6' }} /> Low Stock
                  </span>
                  <strong>{Math.round((metrics.lowStockCount / Math.max(metrics.totalParts, 1)) * 100)}%</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: '#374151' }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#F59E0B' }} /> Out of Stock
                  </span>
                  <strong>{Math.round((metrics.outOfStockCount / Math.max(metrics.totalParts, 1)) * 100)}%</strong>
                </div>
              </div>
            </div>
          </Card>

          {/* Stock Trend Area Chart */}
          <Card
            title={<span style={{ fontWeight: 800, fontSize: 15, color: '#1E1B4B' }}>Stock Trend</span>}
            style={{ borderRadius: 16, border: '1px solid #ECE8F6' }}
          >
            <svg viewBox="0 0 420 150" style={{ width: '100%', height: 150 }}>
              <defs>
                <linearGradient id="stockTrendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line x1="30" y1="20" x2="400" y2="20" stroke="#F3F4F6" strokeDasharray="3 3" />
              <line x1="30" y1="60" x2="400" y2="60" stroke="#F3F4F6" strokeDasharray="3 3" />
              <line x1="30" y1="100" x2="400" y2="100" stroke="#F3F4F6" strokeDasharray="3 3" />
              <line x1="30" y1="130" x2="400" y2="130" stroke="#E5E7EB" />
              <path d="M 40 95 L 110 68 L 180 42 L 250 70 L 320 55 L 390 32 L 390 130 L 40 130 Z" fill="url(#stockTrendGrad)" />
              <polyline fill="none" stroke="#6D28D9" strokeWidth="2.5" points="40,95 110,68 180,42 250,70 320,55 390,32" />
              {[
                [40, 95, 'Jul'],
                [110, 68, 'Aug'],
                [180, 42, 'Sep'],
                [250, 70, 'Oct'],
                [320, 55, 'Nov'],
                [390, 32, 'Dec'],
              ].map(([cx, cy, label]) => (
                <g key={String(label)}>
                  <circle cx={Number(cx)} cy={Number(cy)} r="4" fill="#6D28D9" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x={Number(cx)} y="146" textAnchor="middle" fontSize="11" fill="#6B7280">{label}</text>
                </g>
              ))}
            </svg>
          </Card>
        </div>

        {/* Spare Parts Main Table */}
        <Card style={{ borderRadius: 16, border: '1px solid #ECE8F6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>Spare Parts</span>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <Input
                prefix={<Search size={14} color="#9CA3AF" />}
                placeholder="Search by Part Name or Code..."
                value={partSearch}
                onChange={(e) => setPartSearch(e.target.value)}
                style={{ width: 240, borderRadius: 10 }}
                allowClear
              />
              <Select
                value={categoryFilter}
                onChange={setCategoryFilter}
                style={{ width: 170 }}
                options={[
                  { value: 'ALL', label: 'All Categories' },
                  ...categories.map((c) => ({ value: c.name, label: c.name })),
                ]}
              />
              <Select
                value={statusFilter}
                onChange={setStatusFilter}
                style={{ width: 140 }}
                options={[
                  { value: 'ALL', label: 'All Status' },
                  { value: 'Available', label: 'In Stock' },
                  { value: 'Low Stock', label: 'Low Stock' },
                  { value: 'Out of Stock', label: 'Out of Stock' },
                ]}
              />
              <Button
                type="primary"
                loading={loading}
                onClick={() => {
                  setPartSearch('');
                  setCategoryFilter('ALL');
                  setStatusFilter('ALL');
                  fetchParts();
                }}
                style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6', borderRadius: 10, fontWeight: 600 }}
              >
                Refresh
              </Button>
            </div>
          </div>
          <Table
            className="spares-purple-table"
            loading={loading}
            size="small"
            dataSource={filteredParts}
            rowKey="id"
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 5, showSizeChanger: true, pageSizeOptions: ['5', '10', '20'] }}
            columns={[
              { title: 'Part ID', dataIndex: 'partId', key: 'partId', width: 90, render: (v) => <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12 }}>{v}</span> },
              {
                title: 'Image',
                key: 'partImage',
                width: 70,
                render: () => (
                  <div style={{ width: 30, height: 30, borderRadius: 6, background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package size={15} color="#5B21B6" />
                  </div>
                ),
              },
              { title: 'Part Name', dataIndex: 'partName', key: 'partName', width: 200, sorter: (a, b) => a.partName.localeCompare(b.partName) },
              { title: 'Part Code / SKU', dataIndex: 'partCode', key: 'partCode', width: 140 },
              { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
              { title: 'Brand', dataIndex: 'brand', key: 'brand', width: 110 },
              { title: 'Model Number', dataIndex: 'modelNumber', key: 'modelNumber', width: 140 },
              { title: 'Unit', dataIndex: 'unit', key: 'unit', width: 80 },
              { title: 'Available Stock', dataIndex: 'availableStock', key: 'availableStock', width: 130, align: 'center', sorter: (a, b) => a.availableStock - b.availableStock },
              { title: 'Minimum Stock', dataIndex: 'minimumStock', key: 'minimumStock', width: 130, align: 'center' },
              { title: 'Unit Price', dataIndex: 'unitPrice', key: 'unitPrice', width: 110, render: (v) => `₹${Number(v).toLocaleString('en-IN')}` },
              { title: 'Supplier', dataIndex: 'supplier', key: 'supplier', width: 210 },
              { title: 'Stock Status', key: 'status', width: 120, render: (_, r) => renderStatusTag(r.availableStock, r.minimumStock) },
              {
                title: 'Actions',
                key: 'actions',
                width: 105,
                render: (_, r) => (
                  <Space size={4}>
                    <Button
                      size="small"
                      icon={<Eye size={12} color="#FFFFFF" />}
                      onClick={() => setViewingPart(r)}
                      style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6', borderRadius: 6, width: 26, height: 24, padding: 0 }}
                    />
                    <Button
                      size="small"
                      icon={<Edit size={12} color="#FFFFFF" />}
                      onClick={() => openEditPart(r)}
                      style={{ backgroundColor: '#60A5FA', borderColor: '#60A5FA', borderRadius: 6, width: 26, height: 24, padding: 0 }}
                    />
                    <Popconfirm title="Delete this spare part?" onConfirm={() => handleDeletePart(r.id)}>
                      <Button
                        size="small"
                        icon={<Trash2 size={12} color="#FFFFFF" />}
                        style={{ backgroundColor: '#F87171', borderColor: '#F87171', borderRadius: 6, width: 26, height: 24, padding: 0 }}
                      />
                    </Popconfirm>
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      </div>

      {/* Add / Edit Spare Part Modal */}
      <Modal
        title={editingPart ? 'Edit Spare Part' : 'Add Spare Part'}
        open={isPartModalOpen}
        onCancel={() => setIsPartModalOpen(false)}
        footer={null}
        width={720}
      >
        <Form form={partForm} layout="vertical" onFinish={handleSavePart}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="partName" label="Part Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. Inverter Compressor" />
            </Form.Item>
            <Form.Item name="partCode" label="Part Code / SKU" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="category" label="Category" rules={[{ required: true }]}>
              <Select options={categories.map((c) => ({ value: c.name, label: c.name }))} />
            </Form.Item>
            <Form.Item name="brand" label="Brand">
              <Input placeholder="e.g. Daikin / Schneider" />
            </Form.Item>
            <Form.Item name="modelNumber" label="Model Number">
              <Input />
            </Form.Item>
            <Form.Item name="unit" label="Unit" rules={[{ required: true }]}>
              <Select options={['Piece', 'Set', 'Box', 'Meter', 'Kg', 'Litre'].map((u) => ({ value: u, label: u }))} />
            </Form.Item>
            <Form.Item name="unitPrice" label="Unit Price (â‚¹)" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
            <Form.Item name="minimumStock" label="Minimum Stock Level" rules={[{ required: true }]}>
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
            {!editingPart && (
              <Form.Item name="openingStock" label="Opening Stock" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            )}
            <Form.Item name="supplier" label="Supplier">
              <Select options={suppliers.map((s) => ({ value: s.name, label: s.name }))} />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item label="Part Image Upload">
            <Upload beforeUpload={() => false} maxCount={1}>
              <Button icon={<UploadIcon size={14} />}>Select Image</Button>
            </Upload>
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsPartModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6' }}>
              Save
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Spare Part Modal */}
      <Modal
        title={`Spare Part Details â€“ ${viewingPart?.partName || ''}`}
        open={Boolean(viewingPart)}
        onCancel={() => setViewingPart(null)}
        footer={null}
      >
        {viewingPart && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><strong>Part ID:</strong> {viewingPart.partId}</div>
            <div><strong>Part Code:</strong> {viewingPart.partCode}</div>
            <div><strong>Category:</strong> {viewingPart.category}</div>
            <div><strong>Brand:</strong> {viewingPart.brand}</div>
            <div><strong>Model:</strong> {viewingPart.modelNumber}</div>
            <div><strong>Unit:</strong> {viewingPart.unit}</div>
            <div><strong>Available Stock:</strong> {viewingPart.availableStock}</div>
            <div><strong>Minimum Stock:</strong> {viewingPart.minimumStock}</div>
            <div><strong>Unit Price:</strong> â‚¹{viewingPart.unitPrice.toLocaleString('en-IN')}</div>
            <div><strong>Supplier:</strong> {viewingPart.supplier}</div>
            <div style={{ gridColumn: '1 / -1' }}><strong>Description:</strong> {viewingPart.description || '-'}</div>
          </div>
        )}
      </Modal>

      {/* Category Modal */}
      <Modal
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        open={isCategoryModalOpen}
        onCancel={() => setIsCategoryModalOpen(false)}
        footer={null}
      >
        <Form form={categoryForm} layout="vertical" onFinish={handleSaveCategory}>
          <Form.Item name="name" label="Category Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Active">
            <Select options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsCategoryModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6' }}>
              Save
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Stock In / Stock Out Modal */}
      <Modal
        title={stockModalType || 'Stock Adjustment'}
        open={Boolean(stockModalType)}
        onCancel={() => setStockModalType(null)}
        footer={null}
      >
        <Form form={stockForm} layout="vertical" onFinish={handleStockTransaction}>
          <Form.Item name="partId" label="Part Name" rules={[{ required: true }]}>
            <Select options={parts.map((p) => ({ value: p.id, label: `${p.partName} (${p.partCode})` }))} />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          {stockModalType === 'Stock In' ? (
            <>
              <Form.Item name="supplier" label="Supplier">
                <Select options={suppliers.map((s) => ({ value: s.name, label: s.name }))} />
              </Form.Item>
              <Form.Item name="purchaseDate" label="Purchase Date">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="referenceNumber" label="Reference Number">
                <Input placeholder="e.g. PO-2026-099" />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item name="serviceOrderId" label="Service Order ID">
                <Input placeholder="e.g. SO-2026-045" />
              </Form.Item>
              <Form.Item name="workOrderId" label="Work Order ID">
                <Input placeholder="e.g. WO-2026-109" />
              </Form.Item>
              <Form.Item name="technicianName" label="Technician Name">
                <Input placeholder="e.g. Murugan Selvam" />
              </Form.Item>
              <Form.Item name="issueDate" label="Issue Date">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </>
          )}
          <Form.Item name="remarks" label="Remarks">
            <Input.TextArea rows={2} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setStockModalType(null)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6' }}>
              Save
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Supplier Modal */}
      <Modal
        title={editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
        open={isSupplierModalOpen}
        onCancel={() => setIsSupplierModalOpen(false)}
        footer={null}
      >
        <Form form={supplierForm} layout="vertical" onFinish={handleSaveSupplier}>
          <Form.Item name="name" label="Supplier Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="contactPerson" label="Contact Person" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Phone Number" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input />
          </Form.Item>
          <Form.Item name="gstNumber" label="GST Number">
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="status" label="Status" initialValue="Active">
            <Select options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setIsSupplierModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#5B21B6', borderColor: '#5B21B6' }}>
              Save
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Supplier Modal */}
      <Modal
        title={`Supplier Details â€“ ${viewingSupplier?.name || ''}`}
        open={Boolean(viewingSupplier)}
        onCancel={() => setViewingSupplier(null)}
        footer={null}
      >
        {viewingSupplier && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><strong>Supplier ID:</strong> {viewingSupplier.supplierId}</div>
            <div><strong>Contact Person:</strong> {viewingSupplier.contactPerson}</div>
            <div><strong>Phone:</strong> {viewingSupplier.phone}</div>
            <div><strong>Email:</strong> {viewingSupplier.email}</div>
            <div><strong>GST Number:</strong> {viewingSupplier.gstNumber}</div>
            <div><strong>Status:</strong> {viewingSupplier.status}</div>
            <div style={{ gridColumn: '1 / -1' }}><strong>Address:</strong> {viewingSupplier.address}</div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceSparesPage;
