import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Row,
  Col,
  Space,
  Tooltip,
  message,
  Card,
  Progress,
  Badge,
  DatePicker,
  Timeline,
  Divider,
  AutoComplete,
  Dropdown,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { MenuProps } from 'antd';
import {
  FileText,
  Plus,
  Search,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  Download,
  Building,
  User,
  Calendar,
  Layers,
  ArrowRight,
  Filter,
  FileCheck,
  Send,
  Award,
  AlertTriangle,
  History,
  Check,
  X,
  FileSpreadsheet,
  Trash2,
  ShoppingCart,
  DollarSign,
  PackageCheck,
  FileClock,
  Ban,
  RotateCcw,
  Sparkles,
  Edit3,
  MoreVertical,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { SalesModuleHeader } from '../sales/SalesPages';
import {
  useProcurementWorkflow,
  PurchaseRequisition,
  PurchaseItemLine,
  ApprovalHistoryEntry,
} from '../../mock/procurementWorkflowStore';
import { purchaserDeskService } from '../../services/purchaserDeskService';
import { DESK_EMPLOYEES } from './PurchaserDeskModal';
import { INITIAL_PRODUCTS } from '../products/productMockData';

const THEME = {
  primary: '#6E56CF',
  darkPurple: '#19153B',
  softLavender: '#F3F0F9',
  border: '#E9E4F5',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

// Item line draft interface for modal table
interface PrLineItemForm {
  key: string;
  productName: string;
  sku?: string;
  category: string;
  brand?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  specification?: string;
}

export const PurchaseRequisitionsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    requisitions,
    setRequisitions,
    approveRequisition,
    rejectRequisition,
  } = useProcurementWorkflow();

  // Navigation & Tabs: 7 distinct status tabs
  const [activeTab, setActiveTab] = useState<string>('all');

  // Listen to URL search params (e.g., ?tab=draft when redirected from PO Reversal)
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [location.search]);
  
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [approvalStatusFilter, setApprovalStatusFilter] = useState<string>('ALL');
  const [requestDateRange, setRequestDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [deliveryDateRange, setDeliveryDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // Modals & Drawers
  const [isNewPrModalOpen, setIsNewPrModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedPr, setSelectedPr] = useState<PurchaseRequisition | null>(null);
  const [editingPr, setEditingPr] = useState<PurchaseRequisition | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelRemarks, setCancelRemarks] = useState('');

  // Form State
  const [form] = Form.useForm();
  const [modalCurrentStep, setModalCurrentStep] = useState<number>(0); // 0: Dept Identification, 1: Product Selection & Pricing
  const [modalDeptId, setModalDeptId] = useState<string>('dept-mfg');
  const [modalDeptCode, setModalDeptCode] = useState<string>('MFG');
  const [modalRequesterId, setModalRequesterId] = useState<string>('EMP-001');

  const registeredDepartments = useMemo(() => {
    return purchaserDeskService.getDepartments();
  }, []);

  // Filter products assigned strictly to current modal department OR marked as Common / Universal
  const deptMappedProducts = useMemo(() => {
    if (!modalDeptId) return [];
    const mappings = purchaserDeskService.getMappingsByDepartment(modalDeptId);
    const mappedProductMap = new Map(mappings.map((m) => [m.productId, m]));
    const commonIds = new Set(purchaserDeskService.getCommonProductIds());

    return INITIAL_PRODUCTS.filter((prod) => {
      // Show products assigned to this department OR marked as Universal Common Product
      return mappedProductMap.has(prod.id) || commonIds.has(prod.id);
    }).map((prod) => {
      const mapping = mappedProductMap.get(prod.id);
      const isCommon = commonIds.has(prod.id);
      return {
        ...prod,
        isCommon,
        usualOrderQty: mapping?.usualOrderQty || 1,
        preferredSupplierName: mapping?.preferredSupplierName || (isCommon ? 'Universal Approved Supplier' : 'Approved Vendor'),
      };
    });
  }, [modalDeptId]);

  const [lineItems, setLineItems] = useState<PrLineItemForm[]>([
    {
      key: '1',
      productName: '',
      sku: '',
      category: 'Raw Materials & Parts',
      brand: '',
      quantity: 1,
      unit: 'Units',
      unitPrice: 0,
      specification: '',
    },
  ]);
  const [gstRate, setGstRate] = useState<number>(18);
  const [otherCharges, setOtherCharges] = useState<number>(0);

  // Computed Form Cost Summary
  const subtotal = useMemo(() => {
    return lineItems.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), 0);
  }, [lineItems]);

  const gstAmount = useMemo(() => {
    return (subtotal * gstRate) / 100;
  }, [subtotal, gstRate]);

  const grandTotal = useMemo(() => {
    return subtotal + gstAmount + (Number(otherCharges) || 0);
  }, [subtotal, gstAmount, otherCharges]);

  // Seed sample records if needed so all 7 statuses can be evaluated
  useMemo(() => {
    // If we only have seed 1, 2, 3, let's inject Draft and Cancelled if missing
    const hasDraft = requisitions.some((r) => r.status === ('Draft' as any));
    const hasCancelled = requisitions.some((r) => r.status === ('Cancelled' as any));
    if (!hasDraft || !hasCancelled) {
      const additional: PurchaseRequisition[] = [];
      if (!hasDraft) {
        additional.push({
          id: 'pr-seed-draft',
          prNumber: 'PR-2026-004',
          prDate: '2026-11-23',
          requestedBy: 'Pooja Sharma (Design Engineer)',
          department: 'R&D and Engineering',
          priority: 'Medium',
          purpose: 'CAD workstation graphics card upgrade for 3D modeling cluster.',
          requiredDate: '2026-12-15',
          estimatedTotal: 145000,
          status: 'Draft' as any,
          approvalHistory: [
            {
              id: 'h-draft',
              approverName: 'Pooja Sharma',
              role: 'Requester',
              action: 'Submitted',
              timestamp: '2026-11-23 03:00 PM',
              comments: 'Drafted specification for budget review.',
            },
          ],
          items: [
            {
              id: 'item-draft-1',
              productId: 'prod-004',
              productName: 'NVIDIA RTX A4000 16GB GPU',
              brand: 'NVIDIA',
              sku: 'GPU-RTX-A4000',
              category: 'IT Hardware & Spares',
              orderedQty: 2,
              unitPrice: 61440.67,
              discountPercent: 0,
              taxPercent: 18,
              subtotal: 122881.34,
              taxAmount: 22118.64,
              total: 145000,
              unit: 'Pcs',
              specification: 'PCIe 4.0, 16GB GDDR6 with ECC, 4x DisplayPort 1.4a',
            },
          ],
        });
      }
      if (!hasCancelled) {
        additional.push({
          id: 'pr-seed-cancelled',
          prNumber: 'PR-2026-005',
          prDate: '2026-11-18',
          requestedBy: 'Anand Kumar (Admin)',
          department: 'Administration & Facility',
          priority: 'Low',
          purpose: 'Requisition for cafeteria water filtration system replacement.',
          requiredDate: '2026-11-25',
          estimatedTotal: 35000,
          status: 'Cancelled' as any,
          rejectionReason: 'Vendor contract under maintenance agreement covered this service directly.',
          approvalHistory: [
            {
              id: 'h-canc-1',
              approverName: 'Anand Kumar',
              role: 'Requester',
              action: 'Submitted',
              timestamp: '2026-11-18 10:15 AM',
              comments: 'Initial requisition raised.',
            },
            {
              id: 'h-canc-2',
              approverName: 'Anand Kumar',
              role: 'Requester',
              action: 'Rejected',
              timestamp: '2026-11-19 11:30 AM',
              comments: 'Cancelled: AMC covers filtration maintenance.',
            },
          ],
          items: [
            {
              id: 'item-canc-1',
              productId: 'prod-005',
              productName: 'Commercial RO Filter Cartridge Set',
              brand: 'Kent Industrial',
              sku: 'RO-FIL-50LPH',
              category: 'Facility & Consumables',
              orderedQty: 4,
              unitPrice: 7415.25,
              discountPercent: 0,
              taxPercent: 18,
              subtotal: 29661,
              taxAmount: 5339,
              total: 35000,
              unit: 'Sets',
              specification: '50 LPH membrane and pre-carbon composite filters',
            },
          ],
        });
      }
      if (additional.length > 0) {
        // Safe update
        setTimeout(() => {
          setRequisitions((prev) => [...prev, ...additional]);
        }, 0);
      }
    }
  }, []);

  // Top 4 headline KPI counts calculated strictly as requested
  const topKpis = useMemo(() => {
    const total = requisitions.length;
    const pendingApprovals = requisitions.filter((r) => r.status === 'Pending Approval').length;
    const readyForRfq = requisitions.filter(
      (r) => r.status === 'Approved' || r.status === 'Ready for RFQ' || r.status === 'RFQ Generated'
    ).length;
    const convertedToPo = requisitions.filter((r) => r.status === 'Converted to PO').length;
    return {
      total,
      pendingApprovals,
      readyForRfq,
      convertedToPo,
    };
  }, [requisitions]);

  // Tab counts for the 7 tabs
  const tabCounts = useMemo(() => {
    return {
      all: requisitions.length,
      draft: requisitions.filter((r) => (r.status as string) === 'Draft').length,
      pending: requisitions.filter((r) => r.status === 'Pending Approval').length,
      ready: requisitions.filter(
        (r) => r.status === 'Approved' || r.status === 'Ready for RFQ' || r.status === 'RFQ Generated'
      ).length,
      po: requisitions.filter((r) => r.status === 'Converted to PO').length,
      rejected: requisitions.filter((r) => r.status === 'Rejected').length,
      cancelled: requisitions.filter((r) => (r.status as string) === 'Cancelled').length,
    };
  }, [requisitions]);

  // Distinct lists for dropdown filters
  const uniqueDepartments = useMemo(() => {
    const depts = new Set<string>();
    requisitions.forEach((r) => {
      if (r.department) depts.add(r.department);
    });
    return Array.from(depts);
  }, [requisitions]);

  // Filtered List
  const filteredPrs = useMemo(() => {
    return requisitions.filter((pr) => {
      // 1. Tab Filter
      if (activeTab === 'draft' && (pr.status as string) !== 'Draft') return false;
      if (activeTab === 'pending' && pr.status !== 'Pending Approval') return false;
      if (
        activeTab === 'ready' &&
        pr.status !== 'Approved' &&
        pr.status !== 'Ready for RFQ' &&
        pr.status !== 'RFQ Generated'
      )
        return false;
      if (activeTab === 'po' && pr.status !== 'Converted to PO') return false;
      if (activeTab === 'rejected' && pr.status !== 'Rejected') return false;
      if (activeTab === 'cancelled' && (pr.status as string) !== 'Cancelled') return false;

      // 2. Department filter
      if (departmentFilter !== 'ALL' && pr.department !== departmentFilter) return false;

      // 3. Priority filter
      if (priorityFilter !== 'ALL' && pr.priority !== priorityFilter) return false;

      // 4. Status dropdown filter
      if (approvalStatusFilter !== 'ALL') {
        if (approvalStatusFilter === 'Ready for RFQ') {
          if (pr.status !== 'Approved' && pr.status !== 'Ready for RFQ' && pr.status !== 'RFQ Generated') return false;
        } else if (pr.status !== approvalStatusFilter) {
          return false;
        }
      }

      // 5. Request Date range filter
      if (requestDateRange && requestDateRange[0] && requestDateRange[1]) {
        const prDate = dayjs(pr.prDate);
        if (prDate.isBefore(requestDateRange[0], 'day') || prDate.isAfter(requestDateRange[1], 'day')) {
          return false;
        }
      }

      // 6. Required Delivery Date range filter
      if (deliveryDateRange && deliveryDateRange[0] && deliveryDateRange[1] && pr.requiredDate) {
        const delDate = dayjs(pr.requiredDate);
        if (delDate.isBefore(deliveryDateRange[0], 'day') || delDate.isAfter(deliveryDateRange[1], 'day')) {
          return false;
        }
      }

      // 7. Search text filter (PR number, department, requester, product, purpose)
      if (search) {
        const q = search.toLowerCase().trim();
        const matchNum = pr.prNumber?.toLowerCase().includes(q);
        const matchDept = pr.department?.toLowerCase().includes(q);
        const matchReq = pr.requestedBy?.toLowerCase().includes(q);
        const matchPurpose = pr.purpose?.toLowerCase().includes(q);
        const matchItems = pr.items?.some((i) => i.productName?.toLowerCase().includes(q) || i.sku?.toLowerCase().includes(q));
        if (!matchNum && !matchDept && !matchReq && !matchPurpose && !matchItems) return false;
      }

      return true;
    });
  }, [requisitions, activeTab, departmentFilter, priorityFilter, approvalStatusFilter, requestDateRange, deliveryDateRange, search]);

  // Actions
  const handleApprove = (pr: PurchaseRequisition) => {
    approveRequisition(pr.id, 'P. Balasubramanian (Procurement Authority)', 'Requisition sanctioned and approved. Cleared for RFQ dispatch.');
    message.success(`Requisition ${pr.prNumber} successfully approved!`);
    if (selectedPr?.id === pr.id) {
      setSelectedPr((prev) => (prev ? { ...prev, status: 'Approved' } : null));
    }
  };

  const handleOpenReject = (pr: PurchaseRequisition) => {
    setSelectedPr(pr);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (!rejectReason.trim()) {
      message.error('Please enter a mandatory rejection reason.');
      return;
    }
    if (selectedPr) {
      rejectRequisition(selectedPr.id, 'P. Balasubramanian (Procurement Authority)', rejectReason.trim());
      message.warning(`Requisition ${selectedPr.prNumber} has been rejected.`);
      setIsRejectModalOpen(false);
      setIsDetailModalOpen(false);
    }
  };

  const handleOpenCancel = (pr: PurchaseRequisition) => {
    setSelectedPr(pr);
    setCancelRemarks('');
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (selectedPr) {
      const now = dayjs().format('DD/MM/YYYY hh:mm A');
      const updatedHistory: ApprovalHistoryEntry = {
        id: `h-canc-${Date.now()}`,
        approverName: 'Current User (Requester)',
        role: 'Requester',
        action: 'Rejected',
        timestamp: now,
        comments: cancelRemarks.trim() || 'Cancelled by requester prior to procurement execution.',
      };

      setRequisitions((prev) =>
        prev.map((r) =>
          r.id === selectedPr.id
            ? {
                ...r,
                status: 'Cancelled' as any,
                rejectionReason: cancelRemarks.trim() || 'Cancelled by requester',
                approvalHistory: [...(r.approvalHistory || []), updatedHistory],
              }
            : r
        )
      );
      message.info(`Requisition ${selectedPr.prNumber} has been cancelled.`);
      setIsCancelModalOpen(false);
      setIsDetailModalOpen(false);
    }
  };

  const handleSubmitDraftForApproval = (pr: PurchaseRequisition) => {
    const now = dayjs().format('DD/MM/YYYY hh:mm A');
    const newHistory: ApprovalHistoryEntry = {
      id: `h-sub-${Date.now()}`,
      approverName: pr.requestedBy || 'Department Engineer',
      role: 'Requester',
      action: 'Submitted',
      timestamp: now,
      comments: 'Submitted for managerial and procurement authorization.',
    };
    setRequisitions((prev) =>
      prev.map((r) =>
        r.id === pr.id
          ? {
              ...r,
              status: 'Pending Approval',
              approvalHistory: [...(r.approvalHistory || []), newHistory],
            }
          : r
      )
    );
    message.success(`Requisition ${pr.prNumber} submitted for approval!`);
  };

  const handleSetToDraft = (pr: PurchaseRequisition) => {
    const now = dayjs().format('DD/MM/YYYY hh:mm A');
    const newHistory: ApprovalHistoryEntry = {
      id: `h-draft-${Date.now()}`,
      approverName: pr.requestedBy || 'Department Engineer',
      role: 'Requester',
      action: 'Submitted',
      timestamp: now,
      comments: 'Reset to Draft state for editing and re-evaluation.',
    };
    setRequisitions((prev) =>
      prev.map((r) =>
        r.id === pr.id
          ? {
              ...r,
              status: 'Draft' as any,
              approvalHistory: [...(r.approvalHistory || []), newHistory],
            }
          : r
      )
    );
    message.success(`Requisition ${pr.prNumber} set back to Draft! You can now edit its specifications.`);
  };

  const handleDownloadPr = (pr: PurchaseRequisition) => {
    message.loading({ content: `Generating PDF Dossier for ${pr.prNumber}...`, key: 'pr-dl', duration: 1 });
    setTimeout(() => {
      message.success({ content: `Purchase Requisition ${pr.prNumber} downloaded successfully!`, key: 'pr-dl' });
    }, 800);
  };

  const handleEditPr = (pr: PurchaseRequisition) => {
    // Populate form and line items for editing
    setEditingPr(pr);
    form.setFieldsValue({
      department: pr.department,
      requestedBy: pr.requestedBy,
      requiredDate: pr.requiredDate ? dayjs(pr.requiredDate) : dayjs(),
      priority: pr.priority,
      reason: pr.purpose || '',
    });
    if (pr.items && pr.items.length > 0) {
      setLineItems(
        pr.items.map((it: any, idx) => ({
          key: `item-${idx}`,
          productName: it.productName,
          sku: it.sku || `SKU-${idx + 1}`,
          category: it.category || 'Raw Materials & Parts',
          brand: it.brand || '',
          quantity: it.orderedQty || it.quantity || 1,
          unit: it.unit || 'Units',
          unitPrice: it.unitPrice || 0,
          specification: it.specification || '',
        }))
      );
    }
    setModalCurrentStep(1);
    setIsNewPrModalOpen(true);
  };

  // Add / Remove line items in creation form
  const handleAddLineItem = () => {
    const newItem: PrLineItemForm = {
      key: `line-${Date.now()}`,
      productName: '',
      sku: '',
      category: 'Raw Materials & Parts',
      brand: '',
      quantity: 1,
      unit: 'Units',
      unitPrice: 0,
      specification: '',
    };
    setLineItems([...lineItems, newItem]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length === 1) {
      message.warning('At least one item line is required for a purchase requisition.');
      return;
    }
    const updated = [...lineItems];
    updated.splice(index, 1);
    setLineItems(updated);
  };

  const handleUpdateLineItem = (index: number, field: keyof PrLineItemForm, value: any) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  // Save new PR (either as Draft or Submit for Approval)
  const handleSaveRequisition = async (submitDirectly: boolean) => {
    try {
      const values = await form.validateFields();
      
      // Validate line items
      const invalidItem = lineItems.find((i) => !i.productName.trim() || i.quantity <= 0);
      if (invalidItem) {
        message.error('Please specify valid product name and quantity (> 0) for all items.');
        return;
      }

      const prNum = `PR-${dayjs().format('YYYY')}-${Math.floor(100 + Math.random() * 900)}`;
      const now = dayjs();
      const timestamp = now.format('DD/MM/YYYY hh:mm A');

      const itemsFormatted: PurchaseItemLine[] = lineItems.map((item, idx) => {
        const itemSubtotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
        const itemTax = (itemSubtotal * gstRate) / 100;
        return {
          id: `item-${Date.now()}-${idx}`,
          productId: `prod-${Date.now()}-${idx}`,
          productName: item.productName.trim(),
          brand: item.brand?.trim() || 'Standard Industrial',
          sku: item.sku?.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
          category: item.category || 'General Procurement',
          orderedQty: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
          discountPercent: 0,
          taxPercent: gstRate,
          subtotal: itemSubtotal,
          taxAmount: itemTax,
          total: itemSubtotal + itemTax,
          unit: item.unit || 'Units',
          specification: item.specification || 'As per engineering drawings and industrial OEM standards',
        };
      });

      // When creating PR:
      // If submitted directly -> status: 'Pending Approval' (goes to PO page for manager approval)
      // If saved as draft -> status: 'Draft'
      const initialStatus = submitDirectly ? 'Pending Approval' : 'Draft';
      const generatedPoNumber = `PO-${dayjs().format('YYYY')}-${Math.floor(100 + Math.random() * 900)}`;
      const historyAction: ApprovalHistoryEntry['action'] = submitDirectly ? 'Submitted' : 'Submitted';
      const historyComments = submitDirectly
        ? values.approvalRemarks || `Department requisition submitted. Purchase Order ${generatedPoNumber} forwarded to Purchase Orders page awaiting Manager Approval.`
        : 'Saved as draft requisition for departmental review.';

      const newPr: PurchaseRequisition = {
        id: `pr-${Date.now()}`,
        prNumber: prNum,
        prDate: values.requestDate ? values.requestDate.format('YYYY-MM-DD') : now.format('YYYY-MM-DD'),
        requestedBy: values.requestedBy,
        department: values.department,
        priority: values.priority || 'Medium',
        purpose: values.purpose,
        requiredDate: values.requiredDate ? values.requiredDate.format('YYYY-MM-DD') : undefined,
        estimatedTotal: grandTotal,
        status: initialStatus as any,
        poNumber: submitDirectly ? generatedPoNumber : undefined,
        items: itemsFormatted,
        approvalHistory: [
          {
            id: `h-${Date.now()}`,
            approverName: values.requestedBy,
            role: 'Requester',
            action: historyAction,
            timestamp,
            comments: historyComments,
          },
        ],
      };

      setRequisitions([newPr, ...requisitions]);

      // If submitted, instantly create official Purchase Order record in localStorage so it appears in Purchase Orders Page
      if (submitDirectly) {
        try {
          const rawOrders = localStorage.getItem('erp_purchase_orders_list');
          let currentOrders: any[] = [];
          if (rawOrders) {
            currentOrders = JSON.parse(rawOrders);
          }
          if (!Array.isArray(currentOrders)) currentOrders = [];

          const primaryItem = itemsFormatted[0];
          const newPoRecord = {
            id: `po-${Date.now()}`,
            poNumber: generatedPoNumber,
            supplierName: 'Lakshmi Precision Castings',
            supplierCompany: 'Lakshmi Precision Castings Private Limited',
            supplierBranch: 'Primary Vendor Unit',
            contactPerson: 'Vendor Procurement Officer',
            phone: '+91 98450 11223',
            email: 'orders@vendor.com',
            city: 'Chennai',
            state: 'Tamil Nadu',
            country: 'India',
            gstin: '33AABCL9981K1Z3',
            department: values.department || 'Manufacturing & Production',
            departmentHead: 'Rajesh Khanna',
            purchasedBy: values.requestedBy || 'Procurement Officer',
            requestedBy: values.requestedBy || 'Janani',
            negotiatedBy: values.requestedBy || 'Janani',
            approvedBy: values.assignedApprover || 'Murugan Pillai (VP Operations)',
            purchaseDate: now.format('YYYY-MM-DD'),
            expectedDeliveryDate: values.requiredDate ? values.requiredDate.format('YYYY-MM-DD') : now.add(5, 'day').format('YYYY-MM-DD'),
            brand: primaryItem?.brand || 'Standard Industrial',
            product: primaryItem?.productName || 'Procured Material',
            quantity: itemsFormatted.reduce((s, it) => s + (it.orderedQty || 1), 0),
            unitPurchasePrice: primaryItem?.unitPrice || 0,
            totalAmount: grandTotal,
            amountPaid: 0,
            balanceDue: grandTotal,
            approvalStatus: 'Pending Approval',
            grnStatus: 'Pending',
            items: itemsFormatted.map((it, idx) => ({
              id: `poi-${Date.now()}-${idx}`,
              brand: it.brand || 'Standard Industrial',
              product: it.productName,
              sku: it.sku,
              category: it.category || 'Raw Materials',
              unit: it.unit || 'Units',
              orderedQty: it.orderedQty,
              receivedQty: 0,
              pendingQty: it.orderedQty,
              originalPrice: it.unitPrice,
              negotiatedPrice: it.unitPrice,
              finalUnitPrice: it.unitPrice,
              discount: 0,
              gstPercent: it.taxPercent || gstRate,
              freight: 0,
              effectiveUnitCost: it.unitPrice * (1 + (it.taxPercent || gstRate) / 100),
              totalProductAmount: it.total,
            })),
          };

          localStorage.setItem('erp_purchase_orders_list', JSON.stringify([newPoRecord, ...currentOrders]));
        } catch (err) {
          console.warn('Failed to sync new PO to erp_purchase_orders_list', err);
        }
      }

      setIsNewPrModalOpen(false);
      form.resetFields();
      setLineItems([
        {
          key: '1',
          productName: '',
          sku: '',
          category: 'Raw Materials & Parts',
          brand: '',
          quantity: 1,
          unit: 'Units',
          unitPrice: 0,
          specification: '',
        },
      ]);

      if (submitDirectly) {
        message.success(`Requisition ${prNum} submitted! Purchase Order ${generatedPoNumber} created. Redirecting to Purchase Orders...`);
        navigate('/app/sales/purchase-orders');
      } else {
        message.success(`Requisition ${prNum} saved as Draft.`);
      }
    } catch (e) {
      // validation errors caught by antd form
    }
  };

  // Status badge styling helper
  const renderStatusBadge = (status: string, pr?: PurchaseRequisition) => {
    switch (status) {
      case 'Draft':
        return (
          <Tag color="default" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-slate-300">
            📝 Draft
          </Tag>
        );
      case 'Pending Approval':
        return (
          <Tag color="gold" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-amber-300">
            ⏳ Pending Approval
          </Tag>
        );
      case 'Approved':
      case 'Ready for RFQ':
        return (
          <Tag color="green" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-emerald-300">
            ✓ Approved / Ready for RFQ
          </Tag>
        );
      case 'RFQ Generated':
        return (
          <Tag color="geekblue" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-blue-300">
            📋 RFQ Active ({pr?.rfqNumber || 'RFQ-2026'})
          </Tag>
        );
      case 'Converted to PO':
        return (
          <Tag color="purple" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-purple-300">
            🛍️ Converted to PO ({pr?.poNumber || 'PO-2026'})
          </Tag>
        );
      case 'Rejected':
        return (
          <Tag color="red" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-rose-300">
            ✕ Rejected
          </Tag>
        );
      case 'Cancelled':
        return (
          <Tag color="orange" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-orange-300">
            🚫 Cancelled
          </Tag>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // Table Columns
  const columns: ColumnsType<PurchaseRequisition> = [
    {
      title: 'PR Number & Date',
      key: 'prNumber',
      width: 175,
      render: (_, r) => (
        <div>
          <span
            onClick={() => {
              setSelectedPr(r);
              setIsDetailModalOpen(true);
            }}
            className="font-bold text-[#6E56CF] hover:text-[#583EC7] cursor-pointer text-sm tracking-tight"
          >
            {r.prNumber}
          </span>
          <div className="text-[11.5px] text-slate-500 flex items-center gap-1 mt-0.5">
            <Calendar size={12} className="text-slate-400" /> {dayjs(r.prDate).format('DD-MM-YYYY')}
          </div>
        </div>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      width: 180,
      render: (dept) => (
        <div className="font-semibold text-slate-800 text-xs flex items-center gap-1.5">
          <Building size={13} className="text-purple-500 shrink-0" />
          <span className="truncate">{dept}</span>
        </div>
      ),
    },
    {
      title: 'Requested By',
      dataIndex: 'requestedBy',
      key: 'requestedBy',
      width: 170,
      render: (req) => (
        <div className="text-slate-700 text-xs flex items-center gap-1.5">
          <User size={13} className="text-slate-400 shrink-0" />
          <span className="truncate">{req}</span>
        </div>
      ),
    },
    {
      title: 'Requested Items & Quantity',
      key: 'items',
      width: 250,
      render: (_, r) => {
        const first = r.items?.[0];
        const extraCount = (r.items?.length || 0) - 1;
        return (
          <div>
            <div className="font-medium text-slate-900 text-xs truncate max-w-[230px]" title={first?.productName}>
              {first?.productName || 'Industrial Consumables'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Qty: <strong className="text-slate-800">{first?.orderedQty || 1} {first?.unit || 'Units'}</strong>
              {extraCount > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 bg-purple-100 text-purple-700 rounded text-[10px] font-semibold">
                  +{extraCount} more
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Estimated Total',
      dataIndex: 'estimatedTotal',
      key: 'estimatedTotal',
      width: 145,
      align: 'right',
      render: (val) => (
        <div className="text-right">
          <div className="font-bold text-slate-900 text-sm">₹{Number(val || 0).toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">Incl. Taxes & Charges</span>
        </div>
      ),
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 105,
      align: 'center',
      render: (priority) => {
        let color = 'default';
        if (priority === 'Critical') color = 'red';
        else if (priority === 'High') color = 'orange';
        else if (priority === 'Medium') color = 'blue';
        else if (priority === 'Low') color = 'green';
        return (
          <Tag color={color} className="font-bold text-[11px] px-2 py-0.5 m-0 rounded-full">
            {priority}
          </Tag>
        );
      },
    },
    {
      title: 'Required Delivery Date',
      dataIndex: 'requiredDate',
      key: 'requiredDate',
      width: 145,
      align: 'center',
      render: (date) => (
        <div className="text-xs font-medium text-slate-700 flex items-center justify-center gap-1">
          <Clock size={12} className="text-slate-400" />
          {date ? dayjs(date).format('DD-MM-YYYY') : 'Immediate'}
        </div>
      ),
    },
    {
      title: 'Approval Status',
      dataIndex: 'status',
      key: 'status',
      width: 190,
      align: 'center',
      render: (status, r) => renderStatusBadge(status, r),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      fixed: 'right',
      align: 'center',
      render: (_, r) => {
        const isDraft = (r.status as string) === 'Draft';
        const isPending = r.status === 'Pending Approval';
        const isApproved = r.status === 'Approved' || r.status === 'Ready for RFQ' || r.status === 'RFQ Generated';

        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Requisition',
            icon: <Eye size={15} style={{ color: '#6E56CF' }} />,
            onClick: () => {
              setSelectedPr(r);
              setIsDetailModalOpen(true);
            },
          },
          {
            key: 'submit',
            label: isDraft ? 'Submit for Approval' : 'Re-Submit for Approval',
            icon: <Send size={15} style={{ color: '#583EC7' }} />,
            onClick: () => handleSubmitDraftForApproval(r),
          },
          {
            key: 'edit',
            label: 'Edit Requisition',
            icon: <Edit3 size={15} style={{ color: '#2563EB' }} />,
            onClick: () => handleEditPr(r),
          },
          {
            key: 'download',
            label: 'Download PR PDF',
            icon: <Download size={15} style={{ color: '#059669' }} />,
            onClick: () => handleDownloadPr(r),
          },
          {
            key: 'draft',
            label: 'Save as Draft / Revert',
            icon: <RotateCcw size={15} style={{ color: '#D97706' }} />,
            onClick: () => handleSetToDraft(r),
          },
          {
            type: 'divider',
          },
          ...(isPending
            ? [
                {
                  key: 'approve',
                  label: 'Approve Requisition',
                  icon: <Check size={15} style={{ color: '#16A34A' }} />,
                  onClick: () => handleApprove(r),
                },
                {
                  key: 'reject',
                  label: 'Reject Requisition',
                  icon: <X size={15} style={{ color: '#DC2626' }} />,
                  onClick: () => handleOpenReject(r),
                },
              ]
            : []),
          {
            key: 'cancel',
            label: 'Cancel Requisition',
            icon: <Ban size={15} style={{ color: '#DC2626' }} />,
            disabled: (r.status as string) === 'Cancelled' || r.status === 'Converted to PO',
            onClick: () => handleOpenCancel(r),
          },
        ];

        return (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
              <Button
                type="text"
                size="middle"
                icon={<MoreVertical size={18} />}
                style={{
                  color: '#475569',
                  width: 34,
                  height: 34,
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
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: '#F8FAFC', minHeight: '100vh', padding: '16px 20px' }}>
      {/* 1. Header Bar - Single Row Locked Premium Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 100%)',
          borderRadius: 16,
          border: '1px solid #ECE8F6',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 16px rgba(110, 86, 207, 0.05)',
          gap: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260, flex: '1 1 300px' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #F3EEFF 0%, #E9DEFF 100%)',
              border: '1px solid #DDD2F8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6E56CF',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(110, 86, 207, 0.12)',
            }}
          >
            <FileText size={20} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 18, fontWeight: 800, color: '#19153B', margin: 0, letterSpacing: '-0.02em' }}>
                Purchase Requisitions (PR) & Approvals
              </h1>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#6E56CF',
                  background: '#F3EEFF',
                  border: '1px solid #E4D7FC',
                  padding: '2px 8px',
                  borderRadius: 20,
                  whiteSpace: 'nowrap',
                }}
              >
                Procurement Pipeline
              </span>
            </div>
            <p style={{ fontSize: 12, color: '#64748B', margin: '3px 0 0', lineHeight: 1.4 }}>
              Multi-departmental procurement demand intake, authorization workflow, and RFQ sourcing pipeline.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 'auto' }}>
          <Button
            icon={<FileSpreadsheet size={15} style={{ color: '#059669' }} />}
            onClick={() => message.success('Requisition ledger successfully exported.')}
            style={{
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E2E8F0',
              borderRadius: 10,
              height: 40,
              padding: '0 16px',
              background: '#FFFFFF',
              boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
              whiteSpace: 'nowrap',
            }}
          >
            Export Ledger
          </Button>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              form.resetFields();
              setModalCurrentStep(0);
              setModalDeptId('dept-mfg');
              setModalDeptCode('MFG');
              setModalRequesterId('EMP-001');
              setLineItems([
                {
                  key: '1',
                  productName: '',
                  sku: '',
                  category: 'Raw Materials & Parts',
                  brand: '',
                  quantity: 1,
                  unit: 'Units',
                  unitPrice: 0,
                  specification: '',
                },
              ]);
              form.setFieldsValue({
                department: 'Manufacturing & Production',
                departmentId: 'dept-mfg',
                departmentCode: 'MFG',
                requestedBy: 'Janani',
                requesterEmpId: 'EMP-001',
                requestDate: dayjs(),
                priority: 'Medium',
                deliveryLocation: 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
                approvalWorkflow: '2-Tier (Dept Head & Procurement Authority)',
                assignedApprover: 'Murugan Pillai (VP Operations)',
              });
              setIsNewPrModalOpen(true);
            }}
            style={{
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              borderColor: '#583EC7',
              fontWeight: 700,
              fontSize: 12.5,
              borderRadius: 10,
              height: 40,
              padding: '0 20px',
              boxShadow: '0 4px 14px rgba(88, 62, 199, 0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            Create Purchase Requisition
          </Button>
        </div>
      </div>

      {/* 2. Headline 4 KPI Cards Locked in 1 Single Line */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 16,
          width: '100%',
        }}
      >
        {/* Card 1: Total Requisitions - Royal Purple Gradient */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #30266A 50%, #583EC7 100%)',
            borderRadius: 16,
            padding: '20px 22px',
            color: '#FFFFFF',
            boxShadow: '0 4px 18px rgba(88, 62, 199, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#C4B5FD', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total Requisitions
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF', marginTop: 4, letterSpacing: '-0.02em' }}>
              {topKpis.total}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.75)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Layers size={13} style={{ color: '#A78BFA' }} /> All active & archived tickets
            </div>
          </div>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <FileText size={22} />
          </div>
        </div>

        {/* Card 2: Pending Approvals - Clean White Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Pending Approvals
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#D97706', marginTop: 4, letterSpacing: '-0.02em' }}>
              {topKpis.pendingApprovals}
            </div>
            <div style={{ fontSize: 12, color: '#B45309', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={13} style={{ color: '#F59E0B' }} /> Awaiting authority sanction
            </div>
          </div>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: '#FEF3C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
              flexShrink: 0,
            }}
          >
            <Clock size={22} />
          </div>
        </div>

        {/* Card 3: Ready for RFQ - Clean White Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 16,
            padding: '20px 22px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Ready for RFQ
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#059669', marginTop: 4, letterSpacing: '-0.02em' }}>
              {topKpis.readyForRfq}
            </div>
            <div style={{ fontSize: 12, color: '#047857', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle size={13} style={{ color: '#10B981' }} /> Approved for supplier quotation
            </div>
          </div>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: '#D1FAE5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              flexShrink: 0,
            }}
          >
            <CheckCircle size={22} />
          </div>
        </div>

        {/* Card 4: Converted to PO - Royal Purple Gradient */}
        <div
          style={{
            background: 'linear-gradient(135deg, #19153B 0%, #30266A 50%, #583EC7 100%)',
            borderRadius: 16,
            padding: '20px 22px',
            color: '#FFFFFF',
            boxShadow: '0 4px 18px rgba(88, 62, 199, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#C4B5FD', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Converted to PO
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#FFFFFF', marginTop: 4, letterSpacing: '-0.02em' }}>
              {topKpis.convertedToPo}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.75)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShoppingCart size={13} style={{ color: '#A78BFA' }} /> PO generated and awarded
            </div>
          </div>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <PackageCheck size={22} />
          </div>
        </div>
      </div>

      {/* 3. Requisition Status Tabs (Segmented Luxury Pill Tabs) */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '8px 12px',
          boxShadow: '0 2px 8px rgba(110, 86, 207, 0.03)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          overflowX: 'auto',
        }}
      >
        {[
          { key: 'all', label: 'All Requests', count: tabCounts.all },
          { key: 'draft', label: 'Draft', count: tabCounts.draft },
          { key: 'pending', label: 'Pending Approval', count: tabCounts.pending },
          { key: 'ready', label: 'Approved / Ready for RFQ', count: tabCounts.ready },
          { key: 'po', label: 'Converted to PO', count: tabCounts.po },
          { key: 'rejected', label: 'Rejected', count: tabCounts.rejected },
          { key: 'cancelled', label: 'Cancelled', count: tabCounts.cancelled },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                border: isActive ? '1px solid #E9E4F5' : '1px solid transparent',
                background: isActive ? '#F3F0F9' : 'transparent',
                color: isActive ? '#6E56CF' : '#64748B',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '1px 8px',
                  borderRadius: 20,
                  background: isActive ? '#6E56CF' : '#F1F5F9',
                  color: isActive ? '#FFFFFF' : '#64748B',
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Search & Multi-Filter Bar (Structured 2-Row Clean Layout) */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.9))',
          backdropFilter: 'blur(12px)',
          borderRadius: 16,
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 10px rgba(110, 86, 207, 0.03)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Row 1: Full-Width Search Input */}
        <div style={{ width: '100%' }}>
          <Input
            prefix={<Search size={16} style={{ color: '#94A3B8', marginRight: 8 }} />}
            placeholder="Search by PR #, department, requester, product or item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{
              width: '100%',
              height: 42,
              borderRadius: 10,
              borderColor: '#E2E8F0',
              fontSize: 13,
            }}
          />
        </div>

        {/* Row 2: Filters & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', width: '100%' }}>
          {/* Department Filter */}
          <Select
            value={departmentFilter}
            onChange={setDepartmentFilter}
            style={{ flex: '1 1 150px', minWidth: 140, height: 40 }}
            options={[
              { value: 'ALL', label: 'All Departments' },
              ...uniqueDepartments.map((d) => ({ value: d, label: d })),
            ]}
          />

          {/* Priority Filter */}
          <Select
            value={priorityFilter}
            onChange={setPriorityFilter}
            style={{ flex: '1 1 130px', minWidth: 120, height: 40 }}
            options={[
              { value: 'ALL', label: 'All Priorities' },
              { value: 'Critical', label: '🔴 Critical' },
              { value: 'High', label: '🟠 High' },
              { value: 'Medium', label: '🔵 Medium' },
              { value: 'Low', label: '🟢 Low' },
            ]}
          />

          {/* Approval Status Filter */}
          <Select
            value={approvalStatusFilter}
            onChange={setApprovalStatusFilter}
            style={{ flex: '1 1 150px', minWidth: 140, height: 40 }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'Draft', label: 'Draft' },
              { value: 'Pending Approval', label: 'Pending Approval' },
              { value: 'Ready for RFQ', label: 'Approved / Ready' },
              { value: 'Converted to PO', label: 'Converted to PO' },
              { value: 'Rejected', label: 'Rejected' },
              { value: 'Cancelled', label: 'Cancelled' },
            ]}
          />

          {/* Request Date Range */}
          <DatePicker.RangePicker
            placeholder={['PR From', 'PR To']}
            format="DD-MM-YYYY"
            value={requestDateRange}
            onChange={(dates) => setRequestDateRange(dates as any)}
            style={{ flex: '1 1 200px', minWidth: 190, height: 40, borderRadius: 10, borderColor: '#E2E8F0' }}
          />

          {/* Required Delivery Date Range */}
          <DatePicker.RangePicker
            placeholder={['Required From', 'Required To']}
            format="DD-MM-YYYY"
            value={deliveryDateRange}
            onChange={(dates) => setDeliveryDateRange(dates as any)}
            style={{ flex: '1 1 210px', minWidth: 200, height: 40, borderRadius: 10, borderColor: '#E2E8F0' }}
          />

          {/* Reset Filters */}
          {(departmentFilter !== 'ALL' ||
            priorityFilter !== 'ALL' ||
            approvalStatusFilter !== 'ALL' ||
            requestDateRange !== null ||
            deliveryDateRange !== null ||
            search !== '') && (
            <Button
              onClick={() => {
                setDepartmentFilter('ALL');
                setPriorityFilter('ALL');
                setApprovalStatusFilter('ALL');
                setRequestDateRange(null);
                setDeliveryDateRange(null);
                setSearch('');
              }}
              icon={<RotateCcw size={14} />}
              style={{
                height: 40,
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                color: '#6E56CF',
                borderColor: '#E9E4F5',
                background: '#F3F0F9',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 16px',
                flexShrink: 0,
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      {/* 5. Main PR Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table<PurchaseRequisition>
          rowKey="id"
          columns={columns}
          dataSource={filteredPrs}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total, range) => `Showing ${range[0]} to ${range[1]} of ${total} requisitions`,
            className: 'px-4 py-3',
          }}
          scroll={{ x: 1300 }}
          locale={{
            emptyText: (
              <div className="py-12 text-center text-slate-400">
                <FileText size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600 m-0">No purchase requisitions match criteria</p>
                <p className="text-xs text-slate-400 m-0 mt-0.5">Try adjusting filters or submit a new departmental demand ticket</p>
              </div>
            ),
          }}
        />
      </div>

      {/* 6. CREATE PURCHASE REQUISITION MODAL (5 Structured Sections) */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '4px 0 10px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 4px 14px rgba(88, 62, 199, 0.28)',
                flexShrink: 0,
              }}
            >
              <Plus size={22} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#19153B', letterSpacing: '-0.02em' }}>
                New Purchase Requisition (PR)
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500 }}>
                Submit departmental requirement for technical evaluation, budgeting & authorization
              </div>
            </div>
          </div>
        }
        open={isNewPrModalOpen}
        onCancel={() => setIsNewPrModalOpen(false)}
        width={1020}
        footer={
          modalCurrentStep === 0 ? [
            <Button
              key="cancel"
              onClick={() => setIsNewPrModalOpen(false)}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 18px',
                fontWeight: 600,
                color: '#64748B',
                borderColor: '#E2E8F0',
              }}
            >
              Cancel
            </Button>,
            <Button
              key="next"
              type="primary"
              onClick={async () => {
                try {
                  const values = await form.validateFields(['department', 'departmentId', 'requestedBy', 'requestDate', 'deliveryLocation', 'priority']);
                  const enteredDeptId = (values.departmentId || modalDeptId || '').trim();
                  const enteredDeptName = (values.department || '').trim();

                  if (!enteredDeptId) {
                    message.error('Please enter or select a valid Department ID.');
                    return;
                  }

                  // Auto-register / sync department in purchaserDeskService if custom typed
                  const syncedDept = purchaserDeskService.upsertDepartment({
                    id: enteredDeptId,
                    name: enteredDeptName || enteredDeptId,
                    code: enteredDeptId.replace(/^dept-/i, '').slice(0, 4).toUpperCase() || 'DEPT',
                    headName: values.requestedBy,
                  });

                  setModalDeptId(syncedDept.id);
                  setModalDeptCode(syncedDept.code);
                  form.setFieldsValue({
                    departmentId: syncedDept.id,
                    department: syncedDept.name,
                  });

                  setModalCurrentStep(1);
                } catch {
                  message.error('Please complete the department and requester identification fields.');
                }
              }}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 24px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                borderColor: '#583EC7',
                boxShadow: '0 4px 14px rgba(88, 62, 199, 0.3)',
              }}
            >
              Continue to Department Products →
            </Button>,
          ] : [
            <Button
              key="back"
              onClick={() => setModalCurrentStep(0)}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 18px',
                fontWeight: 600,
                color: '#64748B',
                borderColor: '#E2E8F0',
              }}
            >
              ← Back to Department
            </Button>,
            <Button
              key="cancel"
              onClick={() => setIsNewPrModalOpen(false)}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 18px',
                fontWeight: 600,
                color: '#64748B',
                borderColor: '#E2E8F0',
              }}
            >
              Cancel
            </Button>,
            <Button
              key="draft"
              onClick={() => handleSaveRequisition(false)}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 18px',
                fontWeight: 700,
                color: '#19153B',
                background: '#F1EEF9',
                borderColor: '#DDD6FE',
              }}
            >
              Save as Draft
            </Button>,
            <Button
              key="submit"
              type="primary"
              onClick={() => handleSaveRequisition(true)}
              style={{
                borderRadius: 10,
                height: 40,
                padding: '0 24px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
                borderColor: '#583EC7',
                boxShadow: '0 4px 14px rgba(88, 62, 199, 0.3)',
              }}
            >
              Submit for Approval
            </Button>,
          ]
        }
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 8 }}
          initialValues={{
            department: 'Manufacturing & Production',
            departmentId: 'dept-mfg',
            requestedBy: 'Janani',
            priority: 'Medium',
            deliveryLocation: 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
            approvalWorkflow: '2-Tier (Dept Head & Procurement Authority)',
            assignedApprover: 'Murugan Pillai (VP Operations)',
          }}
        >
          {/* Step Progress Pill Indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              background: '#F8FAFC',
              padding: '10px 16px',
              borderRadius: 12,
              border: '1px solid #E2E8F0',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: modalCurrentStep === 0 ? '#6E56CF' : '#059669',
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: modalCurrentStep === 0 ? '#6E56CF' : '#059669',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                }}
              >
                1
              </span>
              Step 1: Department & Requester Identification
            </div>
            <span style={{ color: '#CBD5E1' }}>➔</span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: modalCurrentStep === 1 ? '#6E56CF' : '#94A3B8',
                fontWeight: 700,
                fontSize: 12.5,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: modalCurrentStep === 1 ? '#6E56CF' : '#E2E8F0',
                  color: modalCurrentStep === 1 ? '#FFFFFF' : '#64748B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                }}
              >
                2
              </span>
              Step 2: Department Products & Requisition Items
            </div>
          </div>

          {modalCurrentStep === 0 ? (
            /* STEP 1: Department Identification Form */
            <div
              style={{
                background: 'linear-gradient(135deg, #FAF8FF 0%, #FFFFFF 100%)',
                padding: '22px 24px',
                borderRadius: 16,
                border: '1px solid #ECE8F6',
                boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
                marginBottom: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: '#6E56CF', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Building size={16} /> Section A: Department & Requester Identification
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#6E56CF', background: '#F3EEFF', border: '1px solid #E4D7FC', padding: '3px 10px', borderRadius: 20 }}>
                  Enterprise Demand Intake
                </span>
              </div>

              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileCheck size={16} style={{ color: '#2563EB', flexShrink: 0 }} />
                <div style={{ fontSize: 12, color: '#1E40AF', fontWeight: 500 }}>
                  Enter your Department details first. After clicking <strong>"Continue to Department Products"</strong>, the form will filter and show <strong>only the products registered specifically for your department</strong>.
                </div>
              </div>

              <Row gutter={16}>
                <Col span={4}>
                  <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>PR Number</span>}>
                    <Input value="Auto-generated" disabled style={{ background: '#F8FAFC', fontFamily: 'monospace', fontSize: 12, height: 38, borderRadius: 8, color: '#64748B', fontWeight: 600 }} />
                  </Form.Item>
                </Col>

                <Col span={4}>
                  <Form.Item
                    label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Request Date</span>}
                    name="requestDate"
                    rules={[{ required: true, message: 'Select request date' }]}
                  >
                    <DatePicker className="w-full" format="DD-MM-YYYY" style={{ height: 38, borderRadius: 8 }} />
                  </Form.Item>
                </Col>

                <Col span={6}>
                  <Form.Item
                    label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Department Name</span>}
                    name="department"
                    rules={[{ required: true, message: 'Enter or select department' }]}
                  >
                    <AutoComplete
                      placeholder="Type or select department"
                      style={{ height: 38 }}
                      options={registeredDepartments.map((d) => ({
                        value: d.name,
                        label: `${d.name} (${d.code})`,
                      }))}
                      filterOption={(inputValue, option) =>
                        String(option?.value).toLowerCase().includes(inputValue.toLowerCase())
                      }
                      onChange={(val) => {
                        const found = registeredDepartments.find((d) => d.name.toLowerCase() === val.toLowerCase());
                        if (found) {
                          setModalDeptId(found.id);
                          setModalDeptCode(found.code);
                          form.setFieldsValue({
                            departmentId: found.id,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col span={4}>
                  <Form.Item
                    label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Department ID</span>}
                    name="departmentId"
                    rules={[{ required: true, message: 'Enter department ID' }]}
                  >
                    <AutoComplete
                      placeholder="e.g. dept-mfg"
                      style={{ height: 38 }}
                      options={registeredDepartments.map((d) => ({
                        value: d.id,
                        label: `${d.id} • ${d.name}`,
                      }))}
                      filterOption={(inputValue, option) =>
                        String(option?.value).toLowerCase().includes(inputValue.toLowerCase())
                      }
                      onChange={(val) => {
                        setModalDeptId(val);
                        const found = registeredDepartments.find((d) => d.id.toLowerCase() === val.toLowerCase());
                        if (found) {
                          setModalDeptCode(found.code);
                          form.setFieldsValue({
                            department: found.name,
                          });
                        }
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col span={6}>
                  <Form.Item
                    label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Requested By (Employee)</span>}
                    name="requestedBy"
                    rules={[{ required: true, message: 'Enter or select requester' }]}
                  >
                    <AutoComplete
                      placeholder="Type or select requester"
                      style={{ height: 38 }}
                      options={DESK_EMPLOYEES.map((e) => ({
                        value: e.name,
                        label: `${e.name} • ${e.id} (${e.designation})`,
                      }))}
                      filterOption={(inputValue, option) =>
                        String(option?.value).toLowerCase().includes(inputValue.toLowerCase())
                      }
                      onChange={(val) => {
                        const emp = DESK_EMPLOYEES.find((e) => e.name.toLowerCase() === val.toLowerCase());
                        if (emp) {
                          setModalRequesterId(emp.id);
                          form.setFieldsValue({
                            department: emp.departmentName,
                            departmentId: emp.departmentId,
                          });
                          setModalDeptId(emp.departmentId);
                        }
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* Department ID and Employee ID Live Meta Pill Bar */}
              <Row gutter={16} style={{ marginBottom: 14 }}>
                <Col span={12}>
                  <div style={{ background: '#FFFFFF', border: '1px dashed #CBD5E1', borderRadius: 10, padding: '9px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>
                      Active Department ID: <strong style={{ color: '#19153B', fontFamily: 'monospace' }}>{modalDeptId || 'Custom'}</strong> | Code: <strong style={{ color: '#6E56CF' }}>{modalDeptCode || 'DEPT'}</strong>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#059669', background: '#ECFDF5', padding: '2px 8px', borderRadius: 6, border: '1px solid #A7F3D0' }}>
                      MANUAL / AUTO-LINKED
                    </span>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ background: '#FFFFFF', border: '1px dashed #CBD5E1', borderRadius: 10, padding: '9px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>
                      Requester Employee ID: <strong style={{ color: '#19153B', fontFamily: 'monospace' }}>{modalRequesterId || 'Custom ID'}</strong>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, color: '#6E56CF', background: '#F3EEFF', padding: '2px 8px', borderRadius: 6, border: '1px solid #DDD6FE' }}>
                      VERIFIED WORKFORCE
                    </span>
                  </div>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Priority Level</span>} name="priority" rules={[{ required: true }]}>
                    <Select
                      style={{ height: 38 }}
                      options={[
                        { value: 'Critical', label: '🔴 Critical (Production Halt)' },
                        { value: 'High', label: '🟠 High (Preventive Overhaul)' },
                        { value: 'Medium', label: '🔵 Medium (Standard)' },
                        { value: 'Low', label: '🟢 Low (Consumables)' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Required Delivery Date</span>} name="requiredDate">
                    <DatePicker className="w-full" format="DD-MM-YYYY" style={{ height: 38, borderRadius: 8 }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Delivery Location / Hub</span>}
                    name="deliveryLocation"
                    rules={[{ required: true, message: 'Enter delivery warehouse' }]}
                  >
                    <Input placeholder="e.g. Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai" style={{ height: 38, borderRadius: 8 }} />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          ) : (
            /* STEP 2: Department-Mapped Products & Requisition Item Lines */
            <>
              {/* Active Department Banner */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #FAF8FF 0%, #FFFFFF 100%)',
                  padding: '14px 18px',
                  borderRadius: 14,
                  border: '1px solid #ECE8F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: '#F3EEFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6E56CF',
                    }}
                  >
                    <Building size={18} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#19153B' }}>
                      Filtered for: <span style={{ color: '#6E56CF' }}>{form.getFieldValue('department')}</span> ({modalDeptId})
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748B' }}>
                      Showing only {deptMappedProducts.length} approved products assigned to this department in Product Master.
                    </div>
                  </div>
                </div>
                <Button
                  size="small"
                  onClick={() => setModalCurrentStep(0)}
                  style={{ borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#6E56CF', borderColor: '#DDD6FE' }}
                >
                  Change Department
                </Button>
              </div>

              {/* Section B: Product & Item Details */}
              <div
                style={{
                  background: '#FFFFFF',
                  padding: '20px 22px',
                  borderRadius: 16,
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
                  marginBottom: 18,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ fontWeight: 800, fontSize: 12.5, color: '#6E56CF', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Layers size={16} /> Section B: Department Requisition Items ({deptMappedProducts.length} Available)
                  </div>
                  <Button
                    size="small"
                    type="dashed"
                    icon={<Plus size={13} />}
                    onClick={handleAddLineItem}
                    style={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: '#6E56CF',
                      borderColor: '#6E56CF',
                      borderRadius: 8,
                      padding: '4px 12px',
                      height: 32,
                    }}
                  >
                    Add Another Item
                  </Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {lineItems.map((item, index) => {
                    const itemTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                    return (
                      <div
                        key={item.key}
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: 12,
                          padding: 16,
                          position: 'relative',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, marginBottom: 12, borderBottom: '1px solid #E2E8F0' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 800, fontSize: 12.5, background: '#EDE9FE', color: '#6E56CF', padding: '2px 8px', borderRadius: 6 }}>
                              Item #{index + 1}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontWeight: 700, fontSize: 13, color: '#19153B' }}>
                              Item Subtotal: <strong style={{ color: '#059669' }}>₹{itemTotal.toLocaleString('en-IN')}</strong>
                            </span>
                            {lineItems.length > 1 && (
                              <Button
                                type="text"
                                danger
                                size="small"
                                icon={<Trash2 size={14} />}
                                onClick={() => handleRemoveLineItem(index)}
                                style={{ borderRadius: 6 }}
                              />
                            )}
                          </div>
                        </div>

                        <Row gutter={12}>
                          <Col span={8}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                              Department Product <span style={{ color: '#E11D48' }}>*</span>
                            </label>
                            <Select
                              showSearch
                              style={{ width: '100%', height: 38 }}
                              placeholder="Select assigned product..."
                              notFoundContent={
                                <div style={{ padding: '8px 12px', fontSize: 12, color: '#EF4444', textAlign: 'center' }}>
                                  No products assigned to this department in Product Master.
                                </div>
                              }
                              value={item.productName || undefined}
                              filterOption={(input, option) =>
                                String(option?.label || '').toLowerCase().includes(input.toLowerCase())
                              }
                              onChange={(val) => {
                                const selected = deptMappedProducts.find((p) => p.name === val);
                                if (selected) {
                                  const updated = [...lineItems];
                                  updated[index] = {
                                    ...updated[index],
                                    productName: selected.name,
                                    sku: selected.sku || '',
                                    category: selected.category || 'Raw Materials & Parts',
                                    brand: selected.brand || '',
                                    unit: selected.uom || 'Units',
                                    unitPrice: (selected as any).standardCost || selected.costPrice || 0,
                                    specification: selected.description || (selected as any).specification || '',
                                    quantity: selected.usualOrderQty || updated[index].quantity || 1,
                                  };
                                  setLineItems(updated);
                                } else {
                                  handleUpdateLineItem(index, 'productName', val);
                                }
                              }}
                              options={deptMappedProducts.map((p) => ({
                                value: p.name,
                                label: `${p.name} • SKU: ${p.sku}`,
                              }))}
                            />
                          </Col>
                          <Col span={4}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>SKU Code</label>
                            <Select
                              showSearch
                              style={{ width: '100%', height: 38 }}
                              placeholder="Select SKU..."
                              notFoundContent={
                                <div style={{ padding: '6px 10px', fontSize: 11, color: '#94A3B8', textAlign: 'center' }}>
                                  No SKU available
                                </div>
                              }
                              value={item.sku || undefined}
                              filterOption={(input, option) =>
                                String(option?.label || '').toLowerCase().includes(input.toLowerCase())
                              }
                              onChange={(val) => {
                                const selected = deptMappedProducts.find((p) => p.sku === val);
                                if (selected) {
                                  const updated = [...lineItems];
                                  updated[index] = {
                                    ...updated[index],
                                    productName: selected.name,
                                    sku: selected.sku || '',
                                    category: selected.category || 'Raw Materials & Parts',
                                    brand: selected.brand || '',
                                    unit: selected.uom || 'Units',
                                    unitPrice: (selected as any).standardCost || selected.costPrice || 0,
                                    specification: selected.description || (selected as any).specification || '',
                                    quantity: selected.usualOrderQty || updated[index].quantity || 1,
                                  };
                                  setLineItems(updated);
                                } else {
                                  handleUpdateLineItem(index, 'sku', val);
                                }
                              }}
                              options={deptMappedProducts.map((p) => ({
                                value: p.sku,
                                label: `${p.sku} (${p.name})`,
                              }))}
                            />
                          </Col>
                          <Col span={4}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Category</label>
                            <Input
                              placeholder="Category"
                              value={item.category}
                              onChange={(e) => handleUpdateLineItem(index, 'category', e.target.value)}
                              style={{ height: 38, borderRadius: 8, background: '#FFFFFF' }}
                            />
                          </Col>
                          <Col span={4}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Brand / OEM</label>
                            <Input
                              placeholder="e.g. Siemens, ABB"
                              value={item.brand}
                              onChange={(e) => handleUpdateLineItem(index, 'brand', e.target.value)}
                              style={{ height: 38, borderRadius: 8, background: '#FFFFFF' }}
                            />
                          </Col>
                          <Col span={2}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>Qty</label>
                            <InputNumber
                              min={1}
                              style={{ width: '100%', height: 38, borderRadius: 8 }}
                              value={item.quantity}
                              onChange={(val) => handleUpdateLineItem(index, 'quantity', val || 1)}
                            />
                          </Col>
                          <Col span={2}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>UOM</label>
                            <Select
                              style={{ width: '100%', height: 38 }}
                              value={item.unit}
                              onChange={(val) => handleUpdateLineItem(index, 'unit', val)}
                              options={[
                                { value: 'Units', label: 'Units' },
                                { value: 'Pcs', label: 'Pcs' },
                                { value: 'Sets', label: 'Sets' },
                                { value: 'Meters', label: 'Meters' },
                                { value: 'Kg', label: 'Kg' },
                              ]}
                            />
                          </Col>
                        </Row>

                        <Row gutter={12} style={{ marginTop: 12 }}>
                          <Col span={6}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                              Est. Unit Price (₹) <span style={{ color: '#E11D48' }}>*</span>
                            </label>
                            <InputNumber
                              min={0}
                              style={{ width: '100%', height: 38, borderRadius: 8 }}
                              value={item.unitPrice}
                              onChange={(val) => handleUpdateLineItem(index, 'unitPrice', val || 0)}
                            />
                          </Col>
                          <Col span={18}>
                            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                              Technical Specifications & OEM Rating
                            </label>
                            <Input
                              placeholder="e.g. 415V, 3-Phase, IP55 Enclosure, B3 Foot Mounted"
                              value={item.specification}
                              onChange={(e) => handleUpdateLineItem(index, 'specification', e.target.value)}
                              style={{ height: 38, borderRadius: 8 }}
                            />
                          </Col>
                        </Row>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section C: Cost Summary */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #FAF8FF 0%, #FFFFFF 100%)',
                  padding: '20px 22px',
                  borderRadius: 16,
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
                  marginBottom: 18,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 12.5, color: '#6E56CF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <DollarSign size={16} /> Section C: Cost Summary
                </div>
                <Row gutter={16}>
                  <Col span={6}>
                    <div style={{ background: '#FFFFFF', padding: '14px 16px', borderRadius: 12, border: '1px solid #E2E8F0', height: '100%' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', display: 'block', marginBottom: 4 }}>Subtotal (Pre-tax)</span>
                      <span style={{ fontWeight: 800, color: '#19153B', fontSize: 18 }}>₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ background: '#FFFFFF', padding: '14px 16px', borderRadius: 12, border: '1px solid #E2E8F0', height: '100%' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', display: 'block', marginBottom: 6 }}>Applicable GST Rate</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Select
                          value={gstRate}
                          onChange={setGstRate}
                          style={{ width: 105, height: 32 }}
                          options={[
                            { value: 0, label: '0%' },
                            { value: 5, label: '5%' },
                            { value: 12, label: '12%' },
                            { value: 18, label: '18% GST' },
                            { value: 28, label: '28% GST' },
                          ]}
                        />
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#6E56CF' }}>₹{gstAmount.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ background: '#FFFFFF', padding: '14px 16px', borderRadius: 12, border: '1px solid #E2E8F0', height: '100%' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', display: 'block', marginBottom: 6 }}>Other Charges (Freight / P&F)</span>
                      <InputNumber
                        min={0}
                        value={otherCharges}
                        onChange={(val) => setOtherCharges(val || 0)}
                        style={{ width: '100%', height: 32, borderRadius: 6 }}
                      />
                    </div>
                  </Col>
                  <Col span={6}>
                    <div style={{ background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)', padding: '14px 16px', borderRadius: 12, border: 'none', height: '100%', boxShadow: '0 4px 14px rgba(88,62,199,0.25)' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'rgba(255, 255, 255, 0.8)', display: 'block', marginBottom: 4 }}>Estimated Grand Total</span>
                      <span style={{ fontWeight: 800, color: '#FFFFFF', fontSize: 20 }}>₹{grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Section D: Technical & Business Justification */}
              <div
                style={{
                  background: '#FFFFFF',
                  padding: '20px 22px',
                  borderRadius: 16,
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
                  marginBottom: 18,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 12.5, color: '#6E56CF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <FileCheck size={16} /> Section D: Technical & Business Justification
                </div>
                <Row gutter={16}>
                  <Col span={24}>
                    <Form.Item
                      label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Purpose / Business Justification</span>}
                      name="purpose"
                      rules={[{ required: true, message: 'Please describe the justification' }]}
                    >
                      <Input.TextArea
                        rows={2}
                        placeholder="Describe business justification, risk of downtime, or project milestone dependency..."
                        style={{ borderRadius: 8, padding: '10px 12px' }}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <div style={{ border: '1px dashed #CBD5E1', borderRadius: 10, padding: '14px 18px', textAlign: 'center', background: '#F8FAFC' }}>
                      <span style={{ fontSize: 12, color: '#64748B', display: 'block', fontWeight: 500, marginBottom: 8 }}>
                        Supporting Documents / Engineering Drawings / Quotation References (Optional)
                      </span>
                      <Button size="small" icon={<Download size={13} style={{ transform: 'rotate(180deg)' }} />} style={{ fontSize: 12, fontWeight: 600, color: '#6E56CF', borderColor: '#DDD6FE', borderRadius: 8, height: 32 }}>
                        Attach CAD / Spec Sheet
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Section E: Approval Information */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #FAF8FF 0%, #FFFFFF 100%)',
                  padding: '20px 22px',
                  borderRadius: 16,
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 2px 10px rgba(110, 86, 207, 0.04)',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 12.5, color: '#6E56CF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <CheckCircle size={16} /> Section E: Approval Information
                </div>
                <Row gutter={16}>
                  <Col span={8}>
                    <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Approval Workflow</span>} name="approvalWorkflow">
                      <Select
                        style={{ height: 38 }}
                        options={[
                          { value: '2-Tier (Dept Head & Procurement Authority)', label: '2-Tier (Dept Head & Procurement)' },
                          { value: '1-Tier (Single Head Clearance)', label: '1-Tier (Single Head Clearance)' },
                          { value: '3-Tier (Capex & Board Approval)', label: '3-Tier (Capex & Board Approval)' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Assigned Approver</span>} name="assignedApprover">
                      <Select
                        style={{ height: 38 }}
                        options={[
                          { value: 'Murugan Pillai (VP Operations)', label: 'Murugan Pillai (VP Operations)' },
                          { value: 'Kavitha Balakrishnan (Finance Director)', label: 'Kavitha Balakrishnan (Finance Director)' },
                          { value: 'P. Balasubramanian (Procurement Authority)', label: 'P. Balasubramanian (Procurement Authority)' },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Requester Submission Remarks</span>} name="approvalRemarks">
                      <Input placeholder="e.g. Budget sanctioned in Q4 OPEX envelope." style={{ height: 38, borderRadius: 8 }} />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
            </>
          )}
        </Form>
      </Modal>

      {/* 7. REQUISITION DETAILS & AUDIT TRAIL MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0F9] flex items-center justify-center text-[#6E56CF]">
              <FileCheck size={20} />
            </div>
            <div>
              <div className="font-bold text-base text-[#19153B]">
                Requisition Details: {selectedPr?.prNumber}
              </div>
              <div className="text-xs text-slate-500 font-normal">
                Department: {selectedPr?.department} • Requester: {selectedPr?.requestedBy}
              </div>
            </div>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        width={850}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)}>
            Close
          </Button>,
          (selectedPr?.status as string) === 'Draft' && (
            <Button
              key="submit-draft"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                if (selectedPr) {
                  handleSubmitDraftForApproval(selectedPr);
                  setIsDetailModalOpen(false);
                }
              }}
            >
              Submit for Approval
            </Button>
          ),
          selectedPr?.status === 'Pending Approval' && (
            <Button
              key="reject"
              danger
              onClick={() => {
                if (selectedPr) handleOpenReject(selectedPr);
              }}
            >
              Reject PR
            </Button>
          ),
          selectedPr?.status === 'Pending Approval' && (
            <Button
              key="approve"
              type="primary"
              className="bg-emerald-600 hover:bg-emerald-500 border-none font-semibold text-white"
              onClick={() => {
                if (selectedPr) handleApprove(selectedPr);
              }}
            >
              Approve PR
            </Button>
          ),
          (selectedPr?.status === 'Approved' || selectedPr?.status === 'Ready for RFQ') && (
            <Button
              key="rfq"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                setIsDetailModalOpen(false);
                navigate('/app/sales/rfqs');
              }}
            >
              Proceed to RFQ Management
            </Button>
          ),
          selectedPr?.status === 'Converted to PO' && (
            <Button
              key="po"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                setIsDetailModalOpen(false);
                navigate('/app/sales/purchase-orders');
              }}
            >
              View Awarded Purchase Order
            </Button>
          ),
        ]}
      >
        {selectedPr && (
          <div className="space-y-4 mt-3">
            {/* Overview Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">Requisition Status</span>
                <span className="mt-1 block">{renderStatusBadge(selectedPr.status, selectedPr)}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Priority</span>
                <span className="font-bold text-purple-700 text-sm mt-0.5 block">{selectedPr.priority}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Request Date</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                  {dayjs(selectedPr.prDate).format('DD-MM-YYYY')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Estimated Grand Total</span>
                <span className="font-bold text-slate-900 text-base mt-0.5 block">
                  ₹{Number(selectedPr.estimatedTotal || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Justification Box */}
            <div className="bg-[#FAF9FD] p-3.5 rounded-xl border border-[#E9E4F5] text-xs">
              <span className="font-bold text-[#6E56CF] block mb-1">Technical & Business Justification:</span>
              <p className="text-slate-700 m-0 leading-relaxed">{selectedPr.purpose}</p>
              {selectedPr.rejectionReason && (
                <div className="mt-2.5 pt-2 border-t border-rose-200 text-rose-700">
                  <strong>Rejection / Cancellation Remarks:</strong> {selectedPr.rejectionReason}
                </div>
              )}
            </div>

            {/* Items Table */}
            <div>
              <div className="font-bold text-slate-900 text-xs mb-2">Requested Item Specifications:</div>
              <Table
                dataSource={selectedPr.items}
                rowKey="id"
                pagination={false}
                size="small"
                className="border border-slate-200 rounded-lg overflow-hidden"
                columns={[
                  {
                    title: 'Product & SKU',
                    key: 'prod',
                    render: (_, i) => (
                      <div>
                        <div className="font-semibold text-slate-800">{i.productName}</div>
                        <div className="text-[11px] text-slate-400">SKU: {i.sku} • {i.brand}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'Specification',
                    dataIndex: 'specification',
                    key: 'specification',
                    render: (text) => <span className="text-xs text-slate-600">{text || '-'}</span>,
                  },
                  {
                    title: 'Qty',
                    key: 'qty',
                    align: 'center',
                    render: (_, i) => (
                      <span className="font-bold text-slate-800">
                        {i.orderedQty} {i.unit}
                      </span>
                    ),
                  },
                  {
                    title: 'Unit Est. (₹)',
                    dataIndex: 'unitPrice',
                    key: 'unitPrice',
                    align: 'right',
                    render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`,
                  },
                  {
                    title: 'Subtotal (₹)',
                    dataIndex: 'subtotal',
                    key: 'subtotal',
                    align: 'right',
                    render: (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`,
                  },
                  {
                    title: 'Total (₹)',
                    dataIndex: 'total',
                    key: 'total',
                    align: 'right',
                    render: (v) => (
                      <span className="font-bold text-slate-900">
                        ₹{Number(v || 0).toLocaleString('en-IN')}
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            {/* Approval History & Multi-Level Timeline */}
            <div className="pt-2">
              <div className="font-bold text-slate-900 text-xs mb-3 flex items-center gap-1.5">
                <History size={14} className="text-[#6E56CF]" /> Approval History & Audit Trail:
              </div>
              <Timeline
                items={
                  selectedPr.approvalHistory?.map((h) => ({
                    color:
                      h.action === 'Approved'
                        ? 'green'
                        : h.action === 'Rejected'
                        ? 'red'
                        : h.action === 'PO Awarded'
                        ? '#6E56CF'
                        : 'blue',
                    children: (
                      <div className="text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="text-slate-800">{h.action}</strong>
                          <span className="text-slate-500">
                            by {h.approverName} ({h.role})
                          </span>
                          <span className="text-slate-400 text-[11px]">• {h.timestamp}</span>
                        </div>
                        <div className="text-slate-600 mt-1 italic">"{h.comments}"</div>
                      </div>
                    ),
                  })) || []
                }
              />
            </div>
          </div>
        )}
      </Modal>

      {/* 8. REJECT REQUISITION MODAL (Mandatory Reason) */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle size={20} />
            <span className="font-bold">Reject Purchase Requisition</span>
          </div>
        }
        open={isRejectModalOpen}
        onOk={handleConfirmReject}
        onCancel={() => setIsRejectModalOpen(false)}
        okText="Confirm Rejection"
        okButtonProps={{ danger: true }}
      >
        <p className="text-xs text-slate-600 mt-2">
          Rejecting PR <strong>{selectedPr?.prNumber}</strong> terminates the requisition. A valid audit justification
          is required by enterprise procurement policy.
        </p>
        <div className="mt-3">
          <label className="text-xs font-bold text-slate-700 block mb-1">
            Mandatory Rejection Reason / Justification: <span className="text-rose-500">*</span>
          </label>
          <Input.TextArea
            rows={3}
            placeholder="e.g. Discretionary expenditure freeze, budget cap exceeded, or alternate spares inventory exists..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* 9. CANCEL REQUISITION MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-slate-800">
            <Ban size={20} className="text-orange-500" />
            <span className="font-bold">Cancel Purchase Requisition</span>
          </div>
        }
        open={isCancelModalOpen}
        onOk={handleConfirmCancel}
        onCancel={() => setIsCancelModalOpen(false)}
        okText="Cancel Requisition"
        okButtonProps={{ danger: true }}
      >
        <p className="text-xs text-slate-600 mt-2">
          Are you sure you want to cancel PR <strong>{selectedPr?.prNumber}</strong>? Cancelled requests are
          safely archived without triggering RFQ or PO creation.
        </p>
        <div className="mt-3">
          <label className="text-xs font-semibold text-slate-700 block mb-1">Cancellation Remarks (Optional):</label>
          <Input.TextArea
            rows={2}
            placeholder="e.g. Item no longer required or duplicate requisition created."
            value={cancelRemarks}
            onChange={(e) => setCancelRemarks(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
};
