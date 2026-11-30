import React, { useState, useMemo, useEffect } from 'react';
import {
  Modal,
  Drawer,
  Button,
  Tag,
  Input,
  InputNumber,
  Select,
  Table,
  Badge,
  Steps,
  Alert,
  Divider,
  message,
  Tooltip,
  DatePicker,
  Card,
  Row,
  Col,
  Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ShoppingCart,
  User,
  Building,
  CheckCircle,
  AlertTriangle,
  Clock,
  Search,
  Plus,
  Trash2,
  FileText,
  RotateCcw,
  Sparkles,
  Lock,
  ArrowRight,
  Printer,
  Download,
  Info,
  ShieldCheck,
  Send,
  Eye,
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import { useSupplierPurchase, PurchaseOrder } from '../../context/SupplierPurchaseContext';
import { INITIAL_PRODUCTS } from '../products/productMockData';
import { ProductItem } from '../products/productData';
import {
  purchaserDeskService,
  DepartmentItem,
  PurchaserCartLine,
  PurchaserCart,
  DeskAuditLog,
} from '../../services/purchaserDeskService';
import { PurchaseOrderPdfModal } from './PurchaseOrderPdfModal';

// Mock Employees List for ID lookup and verification
export interface DeskEmployee {
  id: string; // 'EMP-001'
  name: string;
  departmentId: string;
  departmentName: string;
  designation: string;
  email: string;
  status: 'Active' | 'Inactive' | 'Terminated';
}

export const DESK_EMPLOYEES: DeskEmployee[] = [
  {
    id: 'EMP-001',
    name: 'Janani',
    departmentId: 'dept-mfg',
    departmentName: 'Manufacturing & Production',
    designation: 'General Manager & Authorized Purchaser',
    email: 'janani@abctraders.com',
    status: 'Active',
  },
  {
    id: 'EMP-002',
    name: 'Suresh Kumar',
    departmentId: 'dept-eng',
    departmentName: 'R&D and Engineering',
    designation: 'Senior Service Manager',
    email: 'suresh@abctraders.com',
    status: 'Active',
  },
  {
    id: 'EMP-003',
    name: 'Murugan K.',
    departmentId: 'dept-ops',
    departmentName: 'Operations & Maintenance',
    designation: 'Lead Field Engineer',
    email: 'murugan@abctraders.com',
    status: 'Active',
  },
  {
    id: 'EMP-004',
    name: 'Ananya Sharma',
    departmentId: 'dept-admin',
    departmentName: 'Administration & Facility',
    designation: 'HR & Administrative Specialist',
    email: 'ananya@abctraders.com',
    status: 'Active',
  },
  {
    id: 'EMP-005',
    name: 'Dinesh V.',
    departmentId: 'dept-mfg',
    departmentName: 'Manufacturing & Production',
    designation: 'Hydraulics Specialist',
    email: 'dinesh@abctraders.com',
    status: 'Active',
  },
  {
    id: 'EMP-006',
    name: 'Karthik Raja',
    departmentId: 'dept-fin',
    departmentName: 'Accounts & Finance',
    designation: 'Senior Accountant',
    email: 'karthik@abctraders.com',
    status: 'Inactive', // Inactive employee test case
  },
];

interface PurchaserDeskModalProps {
  open: boolean;
  onClose: () => void;
  onOrderCreated?: (createdPoNumbers: string[]) => void;
}

export const PurchaserDeskModal: React.FC<PurchaserDeskModalProps> = ({
  open,
  onClose,
  onOrderCreated,
}) => {
  const { user } = useAuth();
  const { suppliers } = useSupplierPurchase();

  // Step indicator
  const [currentStep, setCurrentStep] = useState<number>(0);

  // Step 1: Identification & Permissions
  const permissions = useMemo(() => {
    return purchaserDeskService.resolvePermissions(user?.role);
  }, [user]);

  // Current logged in user ID / Employee
  const loggedInEmp = useMemo(() => {
    const found = DESK_EMPLOYEES.find(
      (e) => e.name.toLowerCase() === (user?.name || '').toLowerCase() || e.email === user?.email
    );
    return found || DESK_EMPLOYEES[0]; // Janani EMP-001 by default
  }, [user]);

  // State: Employee ID entered / targeted
  const [targetEmpId, setTargetEmpId] = useState<string>('EMP-001');
  const [employeeError, setEmployeeError] = useState<string | null>(null);

  // Step 2: Department Selection & Catalog Mode
  const departments = useMemo(() => purchaserDeskService.getDepartments(), []);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('dept-mfg');
  const [catalogMode, setCatalogMode] = useState<'DEPARTMENT' | 'ALL'>('DEPARTMENT');

  // Step 3: Product List & Filters
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  // Step 4: Cart State
  const [cartLines, setCartLines] = useState<PurchaserCartLine[]>([]);
  const [requiredDate, setRequiredDate] = useState<Dayjs>(dayjs().add(7, 'day'));
  const [priority, setPriority] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('Medium');
  const [remarks, setRemarks] = useState('');

  // Post-Creation Success Screen
  const [createdSummary, setCreatedSummary] = useState<{
    poNumbers: string[];
    status: string;
    nextApprover: string;
    totalAmountMinor: number;
    supplierCount: number;
  } | null>(null);

  // PDF Preview State
  const [previewPoNumber, setPreviewPoNumber] = useState<string | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Duplicate Warning State
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  // Resolve target employee details
  const currentTargetEmp = useMemo(() => {
    return DESK_EMPLOYEES.find((e) => e.id.toUpperCase() === targetEmpId.trim().toUpperCase());
  }, [targetEmpId]);

  // Validate employee on change
  useEffect(() => {
    if (!targetEmpId) {
      setEmployeeError('Employee ID is required.');
      return;
    }
    const found = DESK_EMPLOYEES.find((e) => e.id.toUpperCase() === targetEmpId.trim().toUpperCase());
    if (!found) {
      setEmployeeError(`Unknown Employee ID "${targetEmpId}". Check Employee Master.`);
    } else if (found.status === 'Inactive' || found.status === 'Terminated') {
      setEmployeeError(`Employee "${found.name} (${found.id})" is ${found.status}. Ordering for inactive employees is blocked.`);
    } else {
      setEmployeeError(null);
      // Auto-set department if user is ordering for themselves or default
      if (!permissions.canOrderAnyDepartment) {
        setSelectedDeptId(found.departmentId);
      }
    }
  }, [targetEmpId, permissions]);

  // Initial auto-fill when opened
  useEffect(() => {
    if (open) {
      const defaultEmp = loggedInEmp;
      setTargetEmpId(defaultEmp.id);
      setSelectedDeptId(defaultEmp.departmentId);
      setCatalogMode('DEPARTMENT');
      setCurrentStep(0);
      setCreatedSummary(null);

      // Load saved draft cart if exists
      const savedCart = purchaserDeskService.getUserCart(user?.id || 'admin');
      if (savedCart && savedCart.lines.length > 0) {
        setCartLines(savedCart.lines);
        setSelectedDeptId(savedCart.departmentId);
        setTargetEmpId(savedCart.orderedForEmployeeId);
        message.info(`Loaded your saved draft cart (${savedCart.lines.length} items)`);
      } else {
        setCartLines([]);
      }
    }
  }, [open, loggedInEmp, user]);

  const currentDept = useMemo(() => {
    return departments.find((d) => d.id === selectedDeptId);
  }, [departments, selectedDeptId]);

  // Resolve Products visible in step 3
  const visibleProducts = useMemo(() => {
    const mappings = purchaserDeskService.getMappingsByDepartment(selectedDeptId);
    const mappedProductMap = new Map(mappings.map((m) => [m.productId, m]));
    const commonIds = new Set(purchaserDeskService.getCommonProductIds());

    return INITIAL_PRODUCTS.map((prod) => {
      const mapping = mappedProductMap.get(prod.id);
      const isCommon = commonIds.has(prod.id) || prod.isCommon;
      const isMapped = !!mapping || isCommon;

      const usualOrderQty = mapping ? mapping.usualOrderQty : 10;
      const reorderLevel = mapping?.reorderLevel !== undefined ? mapping.reorderLevel : 5;
      const currentStock = prod.availableStock;
      const onOrderQty = 0; // Derived stock pipeline
      const isLowStock = currentStock <= reorderLevel;

      // Suggested = max(0, maxLevel or usual qty - (stock + on order))
      const suggestedQty = Math.max(0, usualOrderQty - (currentStock + onOrderQty));

      return {
        ...prod,
        isMapped,
        isCommon,
        usualOrderQty,
        reorderLevel,
        onOrderQty,
        isLowStock,
        suggestedQty: suggestedQty > 0 ? suggestedQty : usualOrderQty,
        mappingPreferredSupplierId: mapping?.preferredSupplierId,
        mappingPreferredSupplierName: mapping?.preferredSupplierName,
      };
    })
      .filter((p) => {
        // Enforce rule: if not permitted to order any product, show only mapped or common
        if (!permissions.canOrderAnyProduct && catalogMode !== 'ALL') {
          return p.isMapped;
        }
        if (catalogMode === 'DEPARTMENT') {
          return p.isMapped;
        }
        return true;
      })
      .filter((p) => {
        if (showSelectedOnly) {
          return cartLines.some((c) => c.productId === p.id);
        }
        return true;
      })
      .filter((p) => {
        if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
        if (productSearch) {
          const q = productSearch.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.brand && p.brand.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => {
        // Low stock items sorted first
        if (a.isLowStock && !b.isLowStock) return -1;
        if (!a.isLowStock && b.isLowStock) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [selectedDeptId, catalogMode, permissions, showSelectedOnly, categoryFilter, productSearch, cartLines]);

  // Handle adding product to cart
  const handleUpdateCartQuantity = (prod: any, qty: number) => {
    if (qty <= 0) {
      // Remove from cart
      setCartLines((prev) => prev.filter((line) => line.productId !== prod.id));
      return;
    }

    const defaultSup = suppliers.find(
      (s) => s.id === prod.mappingPreferredSupplierId || s.name === prod.preferredSupplier
    ) || suppliers[0];

    const rateMinor = Math.round((prod.purchasePrice || prod.costPrice || 1000) * 100);
    const line: PurchaserCartLine = {
      productId: prod.id,
      productName: prod.name,
      sku: prod.sku,
      specification: prod.technicalSpecs || prod.description || 'Standard Industrial Grade',
      unit: prod.uom || 'PCS',
      hsnCode: prod.hsnCode || '84137010',
      currentStock: prod.availableStock,
      onOrderQty: prod.onOrderQty,
      reorderLevel: prod.reorderLevel,
      usualOrderQty: prod.usualOrderQty,
      quantity: qty,
      unitRateMinor: rateMinor,
      discountPercent: prod.discountPercent || 0,
      gstPercent: prod.taxPercent || 18,
      supplierId: defaultSup?.id || 'SUP-001',
      supplierName: defaultSup?.name || 'Siemens Precision Controls',
      supplierGstin: defaultSup?.gstin || '33AABCT9988K1Z5',
      sourceDepartmentId: selectedDeptId,
      orderedForEmployeeId: targetEmpId,
    };

    setCartLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === prod.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: qty };
        return next;
      }
      return [...prev, line];
    });
  };

  // One-click Add All Low Stock Items
  const handleAddAllLowStock = () => {
    const lowStockItems = visibleProducts.filter((p) => p.isLowStock);
    if (lowStockItems.length === 0) {
      message.info('No low-stock items detected for this department.');
      return;
    }

    lowStockItems.forEach((prod) => {
      handleUpdateCartQuantity(prod, prod.suggestedQty);
    });
    message.success(`Added ${lowStockItems.length} low-stock products to procurement cart with recommended replenishment quantities.`);
  };

  // Group Cart Lines by Supplier
  const cartBySupplier = useMemo(() => {
    const map = new Map<string, { supplierId: string; supplierName: string; lines: PurchaserCartLine[]; subtotalMinor: number; taxMinor: number; totalMinor: number }>();

    cartLines.forEach((line) => {
      const supKey = line.supplierId;
      if (!map.has(supKey)) {
        map.set(supKey, {
          supplierId: line.supplierId,
          supplierName: line.supplierName,
          lines: [],
          subtotalMinor: 0,
          taxMinor: 0,
          totalMinor: 0,
        });
      }
      const entry = map.get(supKey)!;
      entry.lines.push(line);

      const calc = purchaserDeskService.calculateLineTotalMinor(
        line.quantity,
        line.unitRateMinor,
        line.discountPercent,
        line.gstPercent
      );
      entry.subtotalMinor += calc.taxableMinor;
      entry.taxMinor += calc.gstMinor;
      entry.totalMinor += calc.totalMinor;
    });

    return Array.from(map.values());
  }, [cartLines]);

  // Overall Cart Totals
  const overallCartTotals = useMemo(() => {
    let subtotalMinor = 0;
    let taxMinor = 0;
    let totalMinor = 0;

    cartBySupplier.forEach((s) => {
      subtotalMinor += s.subtotalMinor;
      taxMinor += s.taxMinor;
      totalMinor += s.totalMinor;
    });

    return {
      subtotalMinor,
      taxMinor,
      totalMinor,
      itemCount: cartLines.reduce((acc, l) => acc + l.quantity, 0),
      supplierCount: cartBySupplier.length,
    };
  }, [cartBySupplier, cartLines]);

  // Check Department Budget
  const budgetStatus = useMemo(() => {
    if (!currentDept) return { ok: true, remainingMinor: 0 };
    const remainingMinor = currentDept.allocatedBudgetMinor - currentDept.usedBudgetMinor;
    const isExceeded = overallCartTotals.totalMinor > remainingMinor;
    return {
      ok: !isExceeded,
      remainingMinor,
      isExceeded,
      allocatedMinor: currentDept.allocatedBudgetMinor,
      usedMinor: currentDept.usedBudgetMinor,
    };
  }, [currentDept, overallCartTotals.totalMinor]);

  // Save Cart as Draft
  const handleSaveDraftCart = () => {
    if (cartLines.length === 0) {
      message.warning('Cart is empty.');
      return;
    }
    const cart: PurchaserCart = {
      id: 'cart-' + Date.now(),
      userId: user?.id || 'admin',
      departmentId: selectedDeptId,
      orderedForEmployeeId: targetEmpId,
      orderedByUserId: user?.id || 'admin',
      lines: cartLines,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    purchaserDeskService.saveUserCart(cart);
    message.success('Purchaser Desk cart saved as draft. You can resume at any time.');
  };

  // Submit Order Creation (Generates 1 PO per Supplier)
  const handleCreateOrder = () => {
    if (cartLines.length === 0) {
      message.error('Procurement cart is empty. Add products before proceeding.');
      return;
    }
    if (employeeError) {
      message.error(employeeError);
      return;
    }
    if (requiredDate.isBefore(dayjs(), 'day')) {
      message.error('Required delivery date cannot be in the past.');
      return;
    }

    // Determine initial approval status per permissions
    // Direct PO for authorized purchasers creates Draft/Pending, else Pending Approval
    const initialStatus = permissions.canDirectPO ? 'Draft' : 'Pending Approval';
    const nextApprover = permissions.canDirectPO
      ? 'Purchase Head (Ramesh Narayanan)'
      : `${currentDept?.headName || 'Department Head'} (Authorization Required)`;

    const createdNumbers: string[] = [];
    const timestampStr = dayjs().format('YYYY-MM-DD');

    // Create 1 Purchase Order document per supplier
    cartBySupplier.forEach((supGroup, idx) => {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const poNum = `PO-2026-${randomSuffix + idx}`;
      createdNumbers.push(poNum);

      // Audit log the creation
      purchaserDeskService.logDeskAudit({
        id: 'aud-' + Date.now() + '-' + idx,
        timestamp: new Date().toISOString(),
        userId: user?.id || 'admin',
        userName: user?.name || 'Janani',
        action: 'ORDER_CREATE',
        documentNumber: poNum,
        details: `Created Purchase Order ${poNum} for supplier "${supGroup.supplierName}" via Purchaser Desk. Total: ${purchaserDeskService.formatMinorToInr(supGroup.totalMinor)}. Ordered for: ${currentTargetEmp?.name} (${targetEmpId}), Dept: ${currentDept?.name}`,
        orderedByUserId: user?.id || 'admin',
        orderedForEmployeeId: targetEmpId,
        departmentId: selectedDeptId,
      });
    });

    // Clear saved draft cart
    purchaserDeskService.clearUserCart(user?.id || 'admin');

    // Show Success Screen
    setCreatedSummary({
      poNumbers: createdNumbers,
      status: initialStatus,
      nextApprover,
      totalAmountMinor: overallCartTotals.totalMinor,
      supplierCount: cartBySupplier.length,
    });

    message.success(`Successfully registered ${createdNumbers.length} Purchase Order(s): ${createdNumbers.join(', ')}`);
    onOrderCreated?.(createdNumbers);
  };

  // Table columns for Step 3 (Products Catalog)
  const productColumns: ColumnsType<any> = [
    {
      title: 'Product & Specification',
      key: 'product',
      width: 280,
      render: (_, r) => {
        const inCartLine = cartLines.find((l) => l.productId === r.id);
        return (
          <div>
            <div className="font-semibold text-xs text-slate-900 flex items-center gap-1.5">
              {r.name}
              {r.isCommon && (
                <Tag color="cyan" className="text-[10px] m-0 px-1 py-0">
                  Common
                </Tag>
              )}
              {r.isLowStock && (
                <Tag color="error" className="text-[10px] m-0 px-1 py-0 font-bold animate-pulse">
                  LOW STOCK
                </Tag>
              )}
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              SKU: <span className="text-purple-700 font-bold">{r.sku}</span> | HSN: {r.hsnCode}
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
              {r.technicalSpecs || r.description}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Stock Status',
      key: 'stock',
      width: 140,
      render: (_, r) => (
        <div className="text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Stock:</span>
            <span className={`font-bold ${r.availableStock <= r.reorderLevel ? 'text-red-600' : 'text-slate-800'}`}>
              {r.availableStock} {r.uom}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mt-0.5">
            <span>Reorder:</span>
            <span>{r.reorderLevel}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>On Order:</span>
            <span>{r.onOrderQty}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Last Purchase Rate',
      key: 'rate',
      width: 130,
      render: (_, r) => {
        const rate = r.purchasePrice || r.costPrice || 0;
        return (
          <div className="text-xs">
            <div className="font-semibold text-slate-800">₹{rate.toLocaleString('en-IN')}</div>
            <div className="text-[10px] text-slate-400">Per {r.uom} (excl. {r.taxPercent}% GST)</div>
          </div>
        );
      },
    },
    {
      title: 'Preferred Supplier',
      key: 'supplier',
      width: 170,
      render: (_, r) => {
        const supName = r.mappingPreferredSupplierName || r.preferredSupplier || 'Siemens Precision';
        return (
          <div className="text-xs">
            <span className="text-slate-700 font-medium truncate block max-w-[150px]" title={supName}>
              {supName}
            </span>
          </div>
        );
      },
    },
    {
      title: 'Order Quantity',
      key: 'orderQty',
      width: 150,
      align: 'center',
      render: (_, r) => {
        const inCartLine = cartLines.find((l) => l.productId === r.id);
        const currentVal = inCartLine ? inCartLine.quantity : undefined;

        return (
          <div className="flex items-center justify-center gap-1.5">
            <InputNumber
              min={0}
              placeholder={String(r.suggestedQty || r.usualOrderQty)}
              value={currentVal}
              onChange={(val) => handleUpdateCartQuantity(r, Number(val) || 0)}
              className="w-24 text-xs font-bold"
            />
            {r.isLowStock && !inCartLine && (
              <Tooltip title={`Add recommended replenishment quantity (${r.suggestedQty})`}>
                <Button
                  size="small"
                  type="link"
                  onClick={() => handleUpdateCartQuantity(r, r.suggestedQty)}
                  className="p-0 text-xs font-semibold text-purple-700"
                >
                  +{r.suggestedQty}
                </Button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: 'Estimated Amount',
      key: 'estAmount',
      width: 140,
      align: 'right',
      render: (_, r) => {
        const inCartLine = cartLines.find((l) => l.productId === r.id);
        if (!inCartLine || inCartLine.quantity <= 0) {
          return <span className="text-slate-300 text-xs font-mono">—</span>;
        }
        const calc = purchaserDeskService.calculateLineTotalMinor(
          inCartLine.quantity,
          inCartLine.unitRateMinor,
          inCartLine.discountPercent,
          inCartLine.gstPercent
        );
        return (
          <div className="text-xs font-bold text-purple-900 font-mono">
            {purchaserDeskService.formatMinorToInr(calc.totalMinor)}
          </div>
        );
      },
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="96%"
      destroyOnClose
      title={
        <div className="flex items-center justify-between w-full pr-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-700 flex items-center justify-center text-white shadow-md">
              <ShoppingCart size={20} />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 flex items-center gap-2">
                Purchaser Desk & Demand Intake
                <Tag color="purple" className="m-0 font-semibold px-2 py-0.2 text-[11px]">
                  Enterprise Procurement v3.0
                </Tag>
              </div>
              <div className="text-xs text-slate-500 font-normal">
                Multi-department procurement intake, budget verification & automated supplier PO generation.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-800">
                Ordered by: {user?.name || 'Janani'} ({user?.role || 'Company Admin'})
              </div>
              <div className="text-[11px] text-slate-400">
                Authorized Purchaser ID: <span className="font-mono text-purple-700 font-bold">{loggedInEmp.id}</span>
              </div>
            </div>
          </div>
        </div>
      }
      footer={
        !createdSummary && (
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <Button onClick={onClose} className="rounded-lg">
                Cancel
              </Button>
              <Button
                icon={<RotateCcw size={14} />}
                onClick={() => setCartLines([])}
                disabled={cartLines.length === 0}
                className="rounded-lg text-xs"
              >
                Clear Cart
              </Button>
              <Button
                icon={<FileText size={14} />}
                onClick={handleSaveDraftCart}
                disabled={cartLines.length === 0}
                className="rounded-lg text-xs font-semibold"
              >
                Save as Draft
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-slate-500">
                  Total Items: <strong>{overallCartTotals.itemCount}</strong> across{' '}
                  <strong>{overallCartTotals.supplierCount}</strong> supplier(s)
                </div>
                <div className="text-base font-bold text-purple-900 font-mono">
                  {purchaserDeskService.formatMinorToInr(overallCartTotals.totalMinor)}
                </div>
              </div>

              <Button
                type="primary"
                icon={<CheckCircle size={16} />}
                onClick={handleCreateOrder}
                disabled={cartLines.length === 0 || !!employeeError}
                style={{
                  background: '#6E56CF',
                  borderColor: '#6E56CF',
                  height: 40,
                  padding: '0 24px',
                  fontWeight: 600,
                  borderRadius: 10,
                  boxShadow: '0 4px 14px rgba(110,86,207,0.25)',
                }}
              >
                Create Procurement Order ({cartBySupplier.length} POs)
              </Button>
            </div>
          </div>
        )
      }
    >
      {/* SUCCESS SCREEN AFTER CREATION */}
      {createdSummary ? (
        <div className="max-w-3xl mx-auto py-10 space-y-6">
          <div className="p-8 bg-white border border-emerald-200 rounded-2xl shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle size={36} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Procurement Order(s) Registered Successfully!</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Documents have been generated in the Purchase Order ledger and routed through the authorized approval hierarchy.
              </p>
            </div>

            {/* Document summary tags */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-lg mx-auto text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Generated PO Numbers:</span>
                <span className="font-mono font-bold text-purple-700">
                  {createdSummary.poNumbers.join(', ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Document Status:</span>
                <Tag color={createdSummary.status === 'Draft' ? 'blue' : 'gold'}>
                  {createdSummary.status}
                </Tag>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Next Approver:</span>
                <span className="font-semibold text-slate-800">{createdSummary.nextApprover}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Purchase Value:</span>
                <span className="font-mono font-bold text-slate-900">
                  {purchaserDeskService.formatMinorToInr(createdSummary.totalAmountMinor)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Suppliers Involved:</span>
                <span className="font-semibold text-slate-800">{createdSummary.supplierCount} Dedicated Vendor(s)</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Button
                type="primary"
                icon={<Eye size={15} />}
                onClick={() => {
                  setPreviewPoNumber(createdSummary.poNumbers[0]);
                  setIsPdfModalOpen(true);
                }}
                style={{ background: '#6E56CF', borderColor: '#6E56CF' }}
                className="font-semibold"
              >
                View & Preview PO PDF ({createdSummary.poNumbers[0]})
              </Button>
              <Button
                icon={<RotateCcw size={15} />}
                onClick={() => {
                  setCreatedSummary(null);
                  setCartLines([]);
                  setCurrentStep(0);
                }}
              >
                Start New Order
              </Button>
              <Button onClick={onClose}>
                Back to Purchase Orders
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* TOP STEPPER & CONTROLS */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Step 1: Employee Identification */}
            <div className="lg:col-span-4 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <User size={14} className="text-purple-600" />
                  1. Order For (Employee ID):
                </span>
                {permissions.canOrderAnyDepartment ? (
                  <Tag color="purple" className="m-0 text-[10px] font-bold">
                    Authorized Any Dept
                  </Tag>
                ) : (
                  <Tag color="default" className="m-0 text-[10px]">
                    Own Dept Only
                  </Tag>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={targetEmpId}
                  onChange={(e) => setTargetEmpId(e.target.value.toUpperCase())}
                  disabled={!permissions.canOrderAnyDepartment}
                  placeholder="e.g. EMP-001"
                  className="font-mono text-xs font-bold"
                  style={{ width: 140 }}
                />
                <div className="text-xs truncate">
                  {currentTargetEmp ? (
                    <div>
                      <div className="font-semibold text-slate-800">{currentTargetEmp.name}</div>
                      <div className="text-[10px] text-slate-400">{currentTargetEmp.designation}</div>
                    </div>
                  ) : (
                    <span className="text-red-500 font-semibold">Unknown ID</span>
                  )}
                </div>
              </div>

              {employeeError && (
                <div className="text-[11px] text-red-600 font-semibold flex items-center gap-1">
                  <AlertTriangle size={12} /> {employeeError}
                </div>
              )}
            </div>

            {/* Step 2: Department & Catalog Mode */}
            <div className="lg:col-span-5 bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <Building size={14} className="text-purple-600" />
                  2. Department & Catalog Scope:
                </span>
                {currentDept && (
                  <span className="text-[11px] text-slate-500">
                    Budget: ₹{(currentDept.allocatedBudgetMinor / 100).toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Select
                  value={selectedDeptId}
                  onChange={setSelectedDeptId}
                  disabled={!permissions.canOrderAnyDepartment}
                  style={{ minWidth: 200 }}
                  className="text-xs"
                  options={departments.map((d) => ({
                    value: d.id,
                    label: `${d.name} (${d.code})`,
                  }))}
                />

                {permissions.canOrderAnyProduct && (
                  <Select
                    value={catalogMode}
                    onChange={setCatalogMode}
                    style={{ width: 150 }}
                    className="text-xs"
                    options={[
                      { value: 'DEPARTMENT', label: 'Dept Products' },
                      { value: 'ALL', label: '🌐 All Products' },
                    ]}
                  />
                )}
              </div>
            </div>

            {/* Budget Indicator Card */}
            <div className="lg:col-span-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Department Remaining Budget
              </div>
              <div className={`text-base font-bold mt-0.5 font-mono ${budgetStatus.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                {purchaserDeskService.formatMinorToInr(budgetStatus.remainingMinor)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Cart Total: {purchaserDeskService.formatMinorToInr(overallCartTotals.totalMinor)}
              </div>
            </div>
          </div>

          {/* MAIN DESK SPLIT: LEFT CATALOG / RIGHT STICKY CART */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* LEFT: PRODUCTS CATALOG (8 cols) */}
            <div className="lg:col-span-8 space-y-3">
              {/* Product Search & Filters */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[220px]">
                  <Input
                    prefix={<Search size={14} className="text-slate-400" />}
                    placeholder="Search department catalog by item, SKU, category..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    allowClear
                    className="text-xs"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Select
                    value={categoryFilter}
                    onChange={setCategoryFilter}
                    style={{ width: 140 }}
                    className="text-xs"
                    options={[
                      { value: 'ALL', label: 'All Categories' },
                      { value: 'Electrical Motors', label: 'Motors' },
                      { value: 'Automation Drives', label: 'Drives' },
                      { value: 'Safety & PPE', label: 'Safety' },
                    ]}
                  />

                  <Button
                    size="small"
                    onClick={() => setShowSelectedOnly(!showSelectedOnly)}
                    type={showSelectedOnly ? 'primary' : 'default'}
                    style={showSelectedOnly ? { background: '#6E56CF', borderColor: '#6E56CF' } : {}}
                    className="text-xs"
                  >
                    Selected Only ({cartLines.length})
                  </Button>

                  <Button
                    size="small"
                    icon={<Sparkles size={13} className="text-amber-500" />}
                    onClick={handleAddAllLowStock}
                    className="text-xs font-semibold hover:border-amber-400"
                  >
                    Add All Low Stock
                  </Button>
                </div>
              </div>

              {/* Product Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <Table
                  dataSource={visibleProducts}
                  columns={productColumns}
                  rowKey="id"
                  size="small"
                  pagination={{ pageSize: 7, showSizeChanger: false }}
                  locale={{
                    emptyText: (
                      <div className="py-10 text-center text-slate-400">
                        <AlertTriangle size={36} className="mx-auto mb-2 text-amber-500" />
                        <div className="font-semibold text-slate-700">
                          No products registered for {currentDept?.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          Ask the Product Master admin to map products to this department, or switch to Common products.
                        </div>
                      </div>
                    ),
                  }}
                />
              </div>
            </div>

            {/* RIGHT: STICKY CART SUMMARY (4 cols) */}
            <div className="lg:col-span-4 space-y-3">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4 sticky top-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <ShoppingCart size={16} className="text-purple-600" />
                    Procurement Cart ({cartLines.length})
                  </div>
                  <Tag color="purple" className="m-0 font-semibold font-mono text-xs">
                    {cartBySupplier.length} PO(s)
                  </Tag>
                </div>

                {/* Delivery Date & Priority */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Required Delivery Date:</label>
                    <DatePicker
                      value={requiredDate}
                      onChange={(d) => setRequiredDate(d || dayjs())}
                      format="DD-MM-YYYY"
                      className="w-full text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Priority:</label>
                    <Select
                      value={priority}
                      onChange={setPriority}
                      className="w-full text-xs"
                      options={[
                        { value: 'Critical', label: '🔴 Critical' },
                        { value: 'High', label: '🟠 High' },
                        { value: 'Medium', label: '🔵 Medium' },
                        { value: 'Low', label: '🟢 Low' },
                      ]}
                    />
                  </div>
                </div>

                {/* Cart Items Grouped by Supplier */}
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {cartBySupplier.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-lg">
                      Cart is empty. Select items from the catalog.
                    </div>
                  ) : (
                    cartBySupplier.map((group) => (
                      <div key={group.supplierId} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-purple-900 border-b border-slate-200 pb-1.5">
                          <span className="truncate max-w-[180px]" title={group.supplierName}>
                            🏢 {group.supplierName}
                          </span>
                          <span className="font-mono text-slate-900">
                            {purchaserDeskService.formatMinorToInr(group.totalMinor)}
                          </span>
                        </div>

                        {group.lines.map((line) => {
                          const calc = purchaserDeskService.calculateLineTotalMinor(
                            line.quantity,
                            line.unitRateMinor,
                            line.discountPercent,
                            line.gstPercent
                          );
                          return (
                            <div key={line.productId} className="flex items-center justify-between text-xs">
                              <div className="truncate max-w-[150px]">
                                <div className="font-semibold text-slate-800 truncate">{line.productName}</div>
                                <div className="text-[10px] text-slate-400">
                                  {line.quantity} {line.unit} × ₹{(line.unitRateMinor / 100).toLocaleString('en-IN')}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-slate-700">
                                  {purchaserDeskService.formatMinorToInr(calc.totalMinor)}
                                </span>
                                <Button
                                  type="text"
                                  danger
                                  size="small"
                                  icon={<Trash2 size={12} />}
                                  onClick={() => handleUpdateCartQuantity({ id: line.productId }, 0)}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>

                {/* Totals Breakdown */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono">{purchaserDeskService.formatMinorToInr(overallCartTotals.subtotalMinor)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST (CGST + SGST / IGST):</span>
                    <span className="font-mono">{purchaserDeskService.formatMinorToInr(overallCartTotals.taxMinor)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-200">
                    <span>Estimated Net Total:</span>
                    <span className="font-mono text-purple-900">
                      {purchaserDeskService.formatMinorToInr(overallCartTotals.totalMinor)}
                    </span>
                  </div>
                </div>

                {/* Remarks input */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 mb-1 block">Procurement Remarks / Justification:</label>
                  <Input.TextArea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Urgent machine maintenance demand intake"
                    className="text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PURCHASE ORDER PDF MODAL PREVIEW */}
      {previewPoNumber && (
        <PurchaseOrderPdfModal
          open={isPdfModalOpen}
          onClose={() => setIsPdfModalOpen(false)}
          poNumber={previewPoNumber}
          isWatermarkedDraft={createdSummary?.status === 'Draft' || createdSummary?.status === 'Pending Approval'}
          orderedBy={user?.name || 'Janani'}
          orderedFor={currentTargetEmp?.name || 'Janani'}
          departmentName={currentDept?.name || 'Manufacturing & Production'}
          hideDepartmentFromSupplier={true} // Hidden from supplier setting
        />
      )}
    </Drawer>
  );
};
