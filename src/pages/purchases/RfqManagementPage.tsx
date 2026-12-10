import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Space,
  Tooltip,
  message,
  Card,
  DatePicker,
  Divider,
  Badge,
  InputNumber,
  Descriptions,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Award,
  Plus,
  Send,
  Eye,
  CheckCircle,
  Clock,
  Building,
  User,
  Calendar,
  Layers,
  ArrowRight,
  Filter,
  FileCheck,
  FileSpreadsheet,
  Package,
  Check,
  TrendingDown,
  ShoppingBag,
  DollarSign,
  AlertTriangle,
  RotateCcw,
  Ban,
  FileText,
  Truck,
  ShieldCheck,
  Users,
  Search,
  ExternalLink,
  Edit,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  BarChart2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  useProcurementWorkflow,
  RequestForQuotation,
  PurchaseRequisition,
  RfqSupplierInvite,
  RfqSupplierQuote,
  PurchaseItemLine,
} from '../../mock/procurementWorkflowStore';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';

const THEME = {
  primary: '#6E56CF',
  secondary: '#7C66DC',
  darkPurple: '#19153B',
  softLavender: '#F3F0F9',
  border: '#E9E4F5',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const RfqManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    requisitions,
    rfqs,
    setRfqs,
    createRfqFromPr,
    sendRfqToVendors,
    updateRfqStatus,
  } = useProcurementWorkflow();
  const { suppliers } = useSupplierPurchase();

  // Navigation & 8 RFQ Status Tabs
  const [activeTab, setActiveTab] = useState<string>('all');

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [supplierFilter, setSupplierFilter] = useState('ALL');
  const [createdDateRange, setCreatedDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [deadlineRange, setDeadlineRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isTrackResponsesModalOpen, setIsTrackResponsesModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isEditDraftModalOpen, setIsEditDraftModalOpen] = useState(false);

  const [selectedRfq, setSelectedRfq] = useState<RequestForQuotation | null>(null);
  const [closeReason, setCloseReason] = useState('');
  const [selectedPrId, setSelectedPrId] = useState<string | null>(null);
  const [isPermittedAdditionalRound, setIsPermittedAdditionalRound] = useState(false);

  const [form] = Form.useForm();
  const [editDraftForm] = Form.useForm();

  // Selected PR details for auto-populating in Create RFQ
  const selectedPr = useMemo(() => {
    return requisitions.find((p) => p.id === selectedPrId) || null;
  }, [requisitions, selectedPrId]);

  // Approved PRs ready for RFQ
  const approvedPrsForRfq = useMemo(() => {
    return requisitions.filter(
      (pr) => pr.status === 'Approved' || pr.status === 'Ready for RFQ'
    );
  }, [requisitions]);

  // Check if an RFQ already exists for a selected PR (Duplicate Prevention Rule)
  const existingRfqForPr = useMemo(() => {
    if (!selectedPr) return null;
    return rfqs.find((r) => r.prId === selectedPr.id || r.prNumber === selectedPr.prNumber);
  }, [selectedPr, rfqs]);

  // Ensure initial seed consistency for RFQ-2026-101 and seed diversity
  useMemo(() => {
    // If RFQs do not have sample items for all required statuses, provide robust seed records
    const hasSent = rfqs.some((r) => r.status === 'Sent');
    const hasEvaluation = rfqs.some((r) => r.status === 'Under Evaluation');
    const hasReadyForAward = rfqs.some((r) => r.status === 'Ready for Award');
    const hasDraft = rfqs.some((r) => r.status === 'Draft');

    if (!hasSent || !hasEvaluation || !hasReadyForAward || !hasDraft) {
      const additional: RequestForQuotation[] = [];

      if (!hasDraft) {
        additional.push({
          id: 'rfq-seed-draft',
          rfqNumber: 'RFQ-2026-102',
          rfqDate: '2026-11-23',
          dueDate: '2026-12-04',
          prNumber: 'PR-2026-004',
          prId: 'pr-seed-draft',
          department: 'R&D and Engineering',
          title: 'NVIDIA RTX A4000 16GB CAD Workstation Graphics Cards',
          scopeOfWork: 'Supply and OEM warranty for PCIe Workstation Graphics GPUs.',
          requiredDeliveryDate: '2026-12-15',
          deliveryWarehouse: 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
          deliveryTerms: 'Door Delivery with Transit Insurance',
          paymentTerms: '100% against Delivery and Physical Inspection',
          gstRequirement: '18% GST with Input Tax Credit compliant invoice',
          warrantyRequirement: '3 Years Comprehensive OEM Manufacturer Warranty',
          internalNotes: 'Draft created by sourcing lead; awaiting vendor list finalization.',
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
          supplierIds: ['SUP-001'],
          supplierNames: ['Bharat Heavy Electricals Consortium'],
          supplierInvites: [
            {
              supplierId: 'SUP-001',
              supplierName: 'Bharat Heavy Electricals Consortium',
              contactPerson: 'Ramanathan Iyer',
              phone: '+91 97890 12345',
              email: 'tenders@bhec.co.in',
              status: 'Pending',
              remarks: 'Drafted invitation.',
            },
          ],
          quotes: [],
          status: 'Draft',
        });
      }

      if (!hasSent) {
        additional.push({
          id: 'rfq-seed-sent',
          rfqNumber: 'RFQ-2026-103',
          rfqDate: '2026-11-21',
          dueDate: '2026-11-29',
          prNumber: 'PR-2026-001',
          prId: 'pr-001',
          department: 'Manufacturing & Production',
          title: 'High-Torque AC Induction Motors 15kW IE3',
          scopeOfWork: 'Supply of IE3 Energy Efficient induction motors for assembly line #2.',
          requiredDeliveryDate: '2026-11-30',
          deliveryWarehouse: 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
          deliveryTerms: 'DAP Central Stores Chennai',
          paymentTerms: '30 Days Net from GRN',
          gstRequirement: '18% GST with e-Way Bill',
          warrantyRequirement: '24 Months Replacement',
          internalNotes: 'Active floatation sent to 2 verified motor manufacturers.',
          items: [
            {
              id: 'item-101',
              productId: 'prod-001',
              productName: 'High-Torque AC Induction Motor 15kW IE3',
              brand: 'Siemens Precision',
              sku: 'MTR-AC-15KW-IE3',
              category: 'Heavy Industrial Motors',
              orderedQty: 10,
              unitPrice: 52000,
              discountPercent: 0,
              taxPercent: 18,
              subtotal: 520000,
              taxAmount: 93600,
              total: 613600,
              unit: 'Units',
              specification: '415V, 3-Phase, 1480 RPM, IP55 Enclosure, Foot Mounted B3',
            },
          ],
          supplierIds: ['SUP-001', 'SUP-002'],
          supplierNames: ['Bharat Heavy Electricals Consortium', 'L&T Precision Hydraulics Ltd'],
          supplierInvites: [
            {
              supplierId: 'SUP-001',
              supplierName: 'Bharat Heavy Electricals Consortium',
              contactPerson: 'Ramanathan Iyer',
              phone: '+91 97890 12345',
              email: 'tenders@bhec.co.in',
              status: 'Pending',
              sentDate: '2026-11-21',
              remarks: 'Awaiting quotation response before deadline.',
            },
            {
              supplierId: 'SUP-002',
              supplierName: 'L&T Precision Hydraulics Ltd',
              contactPerson: 'Suresh Kumar',
              phone: '+91 98401 22334',
              email: 'sales@ltprecision.com',
              status: 'Pending',
              sentDate: '2026-11-21',
              remarks: 'Vendor acknowledged invitation, compiling quote.',
            },
          ],
          quotes: [],
          status: 'Sent',
        });
      }

      if (additional.length > 0) {
        setTimeout(() => {
          setRfqs((prev) => [...additional, ...prev]);
        }, 0);
      }
    }
  }, []);

  // Summary Metrics (Exactly 4 Cards as requested)
  const summaryMetrics = useMemo(() => {
    // 1. Approved PRs Ready: PRs approved but not yet awarded
    const readyPrs = approvedPrsForRfq.length;

    // 2. Active RFQs: RFQs that are active in the procurement floatation lifecycle (Sent, Responses Received, Under Evaluation, Ready for Award)
    const activeRfqs = rfqs.filter(
      (r) =>
        r.status === 'Sent' ||
        r.status === 'Responses Received' ||
        r.status === 'Under Evaluation' ||
        r.status === 'Ready for Award'
    ).length;

    // 3. Quotations Received: Total vendor quotation submissions across all RFQs
    const totalQuotesReceived = rfqs.reduce((acc, curr) => acc + (curr.quotes?.length || 0), 0);

    // 4. Awarded RFQs: RFQs successfully converted to Purchase Orders
    const awardedCount = rfqs.filter((r) => r.status === 'Awarded').length;

    return {
      readyPrs,
      activeRfqs,
      totalQuotesReceived,
      awardedCount,
    };
  }, [approvedPrsForRfq, rfqs]);

  // Tab counts for the 8 status tabs
  const tabCounts = useMemo(() => {
    return {
      all: rfqs.length,
      draft: rfqs.filter((r) => r.status === 'Draft').length,
      sent: rfqs.filter((r) => r.status === 'Sent').length,
      responses: rfqs.filter((r) => r.status === 'Responses Received').length,
      evaluation: rfqs.filter((r) => r.status === 'Under Evaluation').length,
      readyForAward: rfqs.filter((r) => r.status === 'Ready for Award').length,
      awarded: rfqs.filter((r) => r.status === 'Awarded').length,
      closed: rfqs.filter((r) => r.status === 'Closed / Cancelled').length,
    };
  }, [rfqs]);

  // Distinct Lists for Dropdowns
  const uniqueDepartments = useMemo(() => {
    const set = new Set<string>();
    rfqs.forEach((r) => {
      if (r.department) set.add(r.department);
    });
    return Array.from(set);
  }, [rfqs]);

  const uniqueSuppliers = useMemo(() => {
    const map = new Map<string, string>();
    rfqs.forEach((r) => {
      r.supplierIds.forEach((id, index) => {
        const name = r.supplierNames[index] || id;
        map.set(id, name);
      });
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [rfqs]);

  // Filtered RFQ list
  const filteredRfqs = useMemo(() => {
    return rfqs.filter((r) => {
      // 1. Status Tab filter
      if (activeTab === 'draft' && r.status !== 'Draft') return false;
      if (activeTab === 'sent' && r.status !== 'Sent') return false;
      if (activeTab === 'responses' && r.status !== 'Responses Received') return false;
      if (activeTab === 'evaluation' && r.status !== 'Under Evaluation') return false;
      if (activeTab === 'readyForAward' && r.status !== 'Ready for Award') return false;
      if (activeTab === 'awarded' && r.status !== 'Awarded') return false;
      if (activeTab === 'closed' && r.status !== 'Closed / Cancelled') return false;

      // 2. Status Dropdown Filter
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;

      // 3. Department Filter
      if (departmentFilter !== 'ALL' && r.department !== departmentFilter) return false;

      // 4. Supplier Filter
      if (supplierFilter !== 'ALL' && !r.supplierIds.includes(supplierFilter)) return false;

      // 5. Created Date Range
      if (createdDateRange && createdDateRange[0] && createdDateRange[1]) {
        const rfqDate = dayjs(r.rfqDate);
        if (rfqDate.isBefore(createdDateRange[0], 'day') || rfqDate.isAfter(createdDateRange[1], 'day')) {
          return false;
        }
      }

      // 6. Submission Deadline Range
      if (deadlineRange && deadlineRange[0] && deadlineRange[1]) {
        const dDate = dayjs(r.dueDate);
        if (dDate.isBefore(deadlineRange[0], 'day') || dDate.isAfter(deadlineRange[1], 'day')) {
          return false;
        }
      }

      // 7. Search filter (RFQ Number, PR Number, Package Title, Department)
      if (search) {
        const q = search.toLowerCase().trim();
        const matchNum = r.rfqNumber.toLowerCase().includes(q);
        const matchPr = r.prNumber.toLowerCase().includes(q);
        const matchTitle = r.title.toLowerCase().includes(q);
        const matchDept = r.department.toLowerCase().includes(q);
        const matchItem = r.items?.some((i) => i.productName.toLowerCase().includes(q));
        if (!matchNum && !matchPr && !matchTitle && !matchDept && !matchItem) return false;
      }

      return true;
    });
  }, [rfqs, activeTab, statusFilter, departmentFilter, supplierFilter, createdDateRange, deadlineRange, search]);

  // Handle Create RFQ
  const handleSaveRfq = async (actionType: 'draft' | 'send') => {
    try {
      const values = await form.validateFields();
      if (!selectedPr) {
        message.error('Please select an approved Purchase Requisition.');
        return;
      }

      // Prevent duplicate unless user flagged permitted additional round
      if (existingRfqForPr && !isPermittedAdditionalRound) {
        message.warning(
          `Requisition ${selectedPr.prNumber} is already linked to ${existingRfqForPr.rfqNumber}. Check 'Permit additional sourcing round' if intentional.`
        );
        return;
      }

      const selectedSupplierObjs = suppliers.filter((s) => values.suppliers.includes(s.id));
      const supplierNames = selectedSupplierObjs.map((s) => s.name);

      const rfqDate = values.rfqDate ? values.rfqDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
      const dueDate = values.dueDate ? values.dueDate.format('YYYY-MM-DD') : dayjs().add(7, 'day').format('YYYY-MM-DD');

      const invites: RfqSupplierInvite[] = selectedSupplierObjs.map((s) => ({
        supplierId: s.id,
        supplierName: s.name,
        contactPerson: s.contactPerson || 'Sales Head',
        email: s.email || 'sales@vendor.in',
        phone: s.mobile || '+91 98400 00000',
        status: 'Pending' as const,
        sentDate: actionType === 'send' ? rfqDate : undefined,
        remarks: actionType === 'send' ? 'Dispatched via procurement gateway' : 'Draft stage',
      }));

      const rfqNumber = `RFQ-${dayjs().format('YYYY')}-${Math.floor(100 + Math.random() * 900)}`;

      const newRfq: RequestForQuotation = {
        id: `rfq-${Date.now()}`,
        rfqNumber,
        rfqDate,
        dueDate,
        prNumber: selectedPr.prNumber,
        prId: selectedPr.id,
        department: selectedPr.department,
        title: values.packageTitle || `RFQ for ${selectedPr.items[0]?.productName || 'Procurement Package'}`,
        scopeOfWork: selectedPr.purpose || 'Technical specifications as detailed in requisition.',
        requiredDeliveryDate: values.requiredDeliveryDate
          ? values.requiredDeliveryDate.format('YYYY-MM-DD')
          : selectedPr.requiredDate || dayjs().add(14, 'day').format('YYYY-MM-DD'),
        deliveryWarehouse: values.deliveryWarehouse || 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
        deliveryTerms: values.deliveryTerms || 'DAP (Delivered at Place) with Unloading included',
        paymentTerms: values.paymentTerms || '30 Days Net from GRN acceptance',
        gstRequirement: values.gstRequirement || 'Mandatory GSTIN with valid HSN/SAC mapping',
        warrantyRequirement: values.warrantyRequirement || 'Standard 12 Months OEM Warranty',
        internalNotes: values.internalNotes || '',
        items: selectedPr.items,
        supplierIds: values.suppliers,
        supplierNames,
        supplierInvites: invites,
        quotes: [],
        status: actionType === 'send' ? 'Sent' : 'Draft',
        notes: values.specialInstructions,
      };

      setRfqs((prev) => [newRfq, ...prev]);

      message.success(
        actionType === 'send'
          ? `RFQ ${rfqNumber} successfully created and dispatched to ${supplierNames.length} verified vendors!`
          : `RFQ ${rfqNumber} saved as Draft.`
      );

      setIsCreateModalOpen(false);
      form.resetFields();
      setSelectedPrId(null);
      setIsPermittedAdditionalRound(false);
    } catch (e) {
      // validation error caught by antd
    }
  };

  // Handle Edit Draft
  const handleSaveDraftEdit = async () => {
    try {
      const values = await editDraftForm.validateFields();
      if (!selectedRfq) return;

      const selectedSupplierObjs = suppliers.filter((s) => values.suppliers.includes(s.id));
      const supplierNames = selectedSupplierObjs.map((s) => s.name);

      const updatedInvites: RfqSupplierInvite[] = selectedSupplierObjs.map((s) => {
        const existing = selectedRfq.supplierInvites?.find((i) => i.supplierId === s.id);
        return (
          existing || {
            supplierId: s.id,
            supplierName: s.name,
            contactPerson: s.contactPerson || 'Sales Head',
            email: s.email || 'sales@vendor.in',
            phone: s.mobile || '+91 98400 00000',
            status: 'Pending' as const,
          }
        );
      });

      setRfqs((prev) =>
        prev.map((r) =>
          r.id === selectedRfq.id
            ? {
                ...r,
                title: values.packageTitle,
                dueDate: values.dueDate.format('YYYY-MM-DD'),
                deliveryWarehouse: values.deliveryWarehouse,
                deliveryTerms: values.deliveryTerms,
                paymentTerms: values.paymentTerms,
                gstRequirement: values.gstRequirement,
                warrantyRequirement: values.warrantyRequirement,
                internalNotes: values.internalNotes,
                notes: values.specialInstructions,
                supplierIds: values.suppliers,
                supplierNames,
                supplierInvites: updatedInvites,
              }
            : r
        )
      );

      message.success(`Draft RFQ ${selectedRfq.rfqNumber} updated successfully.`);
      setIsEditDraftModalOpen(false);
    } catch (e) {
      // form validation
    }
  };

  // Close / Cancel RFQ
  const handleConfirmClose = () => {
    if (selectedRfq) {
      updateRfqStatus(
        selectedRfq.id,
        'Closed / Cancelled',
        `Closed by procurement manager: ${closeReason.trim() || 'Procurement scope cancelled'}`
      );
      message.info(`RFQ ${selectedRfq.rfqNumber} has been closed.`);
      setIsCloseModalOpen(false);
      setIsDetailModalOpen(false);
    }
  };

  // Status Badge Helper
  const renderRfqStatusBadge = (status: RequestForQuotation['status']) => {
    switch (status) {
      case 'Draft':
        return (
          <Tag color="default" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-slate-300">
            📝 Draft
          </Tag>
        );
      case 'Sent':
        return (
          <Tag color="blue" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-blue-300">
            📤 Sent to Vendors
          </Tag>
        );
      case 'Responses Received':
        return (
          <Tag color="gold" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-amber-300">
            📥 Responses Received
          </Tag>
        );
      case 'Under Evaluation':
        return (
          <Tag color="orange" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-orange-300">
            ⚖️ Under Evaluation
          </Tag>
        );
      case 'Ready for Award':
        return (
          <Tag color="cyan" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-teal-300">
            🎯 Ready for Award
          </Tag>
        );
      case 'Awarded':
        return (
          <Tag color="purple" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-purple-300">
            🎉 Awarded
          </Tag>
        );
      case 'Closed / Cancelled':
        return (
          <Tag color="red" className="font-semibold text-xs px-2.5 py-0.5 rounded-full border border-rose-300">
            ✕ Closed / Cancelled
          </Tag>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  // Columns definition
  const columns: ColumnsType<RequestForQuotation> = [
    {
      title: 'RFQ Number & Created Date',
      key: 'rfqNumber',
      width: 185,
      render: (_, r) => (
        <div>
          <span
            onClick={() => {
              setSelectedRfq(r);
              setIsDetailModalOpen(true);
            }}
            className="font-bold text-[#6E56CF] hover:text-[#583EC7] cursor-pointer text-sm tracking-tight"
          >
            {r.rfqNumber}
          </span>
          <div className="text-[11.5px] text-slate-500 flex items-center gap-1 mt-0.5">
            <Calendar size={12} className="text-slate-400" /> {dayjs(r.rfqDate).format('DD-MM-YYYY')}
          </div>
        </div>
      ),
    },
    {
      title: 'Linked Purchase Requisition',
      key: 'linkedPr',
      width: 175,
      render: (_, r) => (
        <div>
          <Tag color="purple" className="font-bold text-xs m-0 border border-purple-200">
            {r.prNumber}
          </Tag>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <Building size={11} className="text-slate-400" />
            <span className="truncate max-w-[140px]">{r.department}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Procurement Package & Item Count',
      key: 'package',
      width: 260,
      render: (_, r) => {
        const first = r.items?.[0];
        const extraCount = (r.items?.length || 0) - 1;
        return (
          <div>
            <div className="font-semibold text-slate-900 text-xs truncate max-w-[240px]" title={r.title}>
              {r.title}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              <span>{first?.productName || 'Line item'}</span> •{' '}
              <strong className="text-slate-800">
                {first?.orderedQty || 1} {first?.unit || 'Units'}
              </strong>
              {extraCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-purple-100 text-purple-700 rounded text-[10px] font-semibold">
                  +{extraCount} more
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Suppliers Invited / Sent',
      key: 'suppliers',
      width: 175,
      render: (_, r) => {
        const invitedCount = r.supplierNames?.length || 0;
        const sentCount = r.status === 'Draft' ? 0 : invitedCount;
        return (
          <div>
            <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Users size={13} className="text-purple-600" />
              <span>{invitedCount} Vendors</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Dispatched: <strong className={sentCount > 0 ? 'text-emerald-600' : 'text-slate-400'}>{sentCount}</strong> / {invitedCount}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Quotations Received / Expected',
      key: 'quotes',
      width: 175,
      align: 'center',
      render: (_, r) => {
        const count = r.quotes?.length || 0;
        const totalExpected = r.supplierNames?.length || 0;
        const isComplete = count > 0 && count >= totalExpected;
        return (
          <div className="flex flex-col items-center">
            <Tag
              color={isComplete ? 'green' : count > 0 ? 'gold' : 'default'}
              className="font-bold text-xs px-2.5 py-0.5 rounded-full m-0"
            >
              {count} / {totalExpected} Quotes
            </Tag>
            <span className="text-[10.5px] text-slate-400 mt-0.5">
              {r.status === 'Draft' ? 'Draft Stage' : isComplete ? 'All Bids Received' : 'Awaiting Bids'}
            </span>
          </div>
        );
      },
    },
    {
      title: 'Submission Deadline',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 140,
      align: 'center',
      render: (d) => {
        const date = dayjs(d);
        const isPast = date.isBefore(dayjs(), 'day');
        return (
          <div>
            <div className="text-xs font-semibold text-slate-800 flex items-center justify-center gap-1">
              <Clock size={12} className={isPast ? 'text-rose-500' : 'text-slate-400'} />
              <span>{date.format('DD-MM-YYYY')}</span>
            </div>
            <span className={`text-[10px] ${isPast ? 'text-rose-500 font-semibold' : 'text-slate-400'}`}>
              {isPast ? 'Deadline passed' : 'Active window'}
            </span>
          </div>
        );
      },
    },
    {
      title: 'RFQ Status',
      dataIndex: 'status',
      key: 'status',
      width: 180,
      align: 'center',
      render: (status) => renderRfqStatusBadge(status),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 240,
      fixed: 'right',
      align: 'center',
      render: (_, r) => (
        <div className="flex items-center justify-center gap-1.5 flex-wrap">
          {/* View Details */}
          <Tooltip title="View Complete RFQ Specifications">
            <Button
              size="small"
              icon={<Eye size={13} className="text-[#6E56CF]" />}
              onClick={() => {
                setSelectedRfq(r);
                setIsDetailModalOpen(true);
              }}
            />
          </Tooltip>

          {/* DRAFT: Edit Draft & Send RFQ */}
          {r.status === 'Draft' && (
            <>
              <Tooltip title="Edit Draft RFQ">
                <Button
                  size="small"
                  icon={<Edit size={12} className="text-slate-600" />}
                  onClick={() => {
                    setSelectedRfq(r);
                    editDraftForm.setFieldsValue({
                      packageTitle: r.title,
                      dueDate: dayjs(r.dueDate),
                      deliveryWarehouse: r.deliveryWarehouse,
                      deliveryTerms: r.deliveryTerms,
                      paymentTerms: r.paymentTerms,
                      gstRequirement: r.gstRequirement,
                      warrantyRequirement: r.warrantyRequirement,
                      internalNotes: r.internalNotes,
                      specialInstructions: r.notes,
                      suppliers: r.supplierIds,
                    });
                    setIsEditDraftModalOpen(true);
                  }}
                />
              </Tooltip>
              <Tooltip title="Dispatch RFQ to Vendors">
                <Button
                  size="small"
                  type="primary"
                  className="bg-[#6E56CF] hover:bg-[#583EC7] border-none flex items-center gap-1 font-semibold text-xs"
                  onClick={() => {
                    sendRfqToVendors(r.id);
                    message.success(`RFQ ${r.rfqNumber} successfully sent to vendors.`);
                  }}
                >
                  <Send size={12} /> Send RFQ
                </Button>
              </Tooltip>
            </>
          )}

          {/* SENT: Track Responses & Compare Quotes (if any quotes) */}
          {r.status === 'Sent' && (
            <>
              <Tooltip title="Track Individual Supplier Responses">
                <Button
                  size="small"
                  icon={<ClipboardList size={13} className="text-purple-600" />}
                  onClick={() => {
                    setSelectedRfq(r);
                    setIsTrackResponsesModalOpen(true);
                  }}
                >
                  Track
                </Button>
              </Tooltip>
              <Button
                size="small"
                onClick={() => {
                  setSelectedRfq(r);
                  setIsCloseModalOpen(true);
                }}
                className="text-xs text-rose-600 hover:border-rose-300"
              >
                Close
              </Button>
            </>
          )}

          {/* RESPONSES RECEIVED: Track Responses & Compare Quotations */}
          {r.status === 'Responses Received' && (
            <>
              <Tooltip title="Track Vendor Response Status">
                <Button
                  size="small"
                  icon={<ClipboardList size={13} className="text-purple-600" />}
                  onClick={() => {
                    setSelectedRfq(r);
                    setIsTrackResponsesModalOpen(true);
                  }}
                />
              </Tooltip>
              <Button
                size="small"
                type="primary"
                className="bg-[#6E56CF] hover:bg-[#583EC7] border-none flex items-center gap-1 font-semibold text-xs"
                onClick={() => navigate('/app/sales/supplier-quotations')}
              >
                <BarChart2 size={12} /> Compare Quotes
              </Button>
              <Tooltip title="Mark as Under Evaluation">
                <Button
                  size="small"
                  onClick={() => {
                    updateRfqStatus(r.id, 'Under Evaluation');
                    message.info(`RFQ ${r.rfqNumber} marked Under Technical/Commercial Evaluation.`);
                  }}
                  className="text-xs font-semibold text-amber-700 border-amber-200"
                >
                  Evaluate
                </Button>
              </Tooltip>
            </>
          )}

          {/* UNDER EVALUATION: Compare Quotes & Mark Ready for Award */}
          {r.status === 'Under Evaluation' && (
            <>
              <Button
                size="small"
                type="primary"
                className="bg-[#6E56CF] hover:bg-[#583EC7] border-none flex items-center gap-1 font-semibold text-xs"
                onClick={() => navigate('/app/sales/supplier-quotations')}
              >
                <BarChart2 size={12} /> Compare Quotes
              </Button>
              <Button
                size="small"
                className="bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100 text-xs font-semibold"
                onClick={() => {
                  updateRfqStatus(r.id, 'Ready for Award');
                  message.success(`RFQ ${r.rfqNumber} benchmarked and Ready for PO Award!`);
                }}
              >
                Ready for Award
              </Button>
            </>
          )}

          {/* READY FOR AWARD: Finalize PO Award in Comparison Matrix */}
          {r.status === 'Ready for Award' && (
            <Button
              size="small"
              type="primary"
              className="bg-emerald-600 hover:bg-emerald-500 border-none flex items-center gap-1 font-semibold text-xs text-white"
              onClick={() => navigate('/app/sales/supplier-quotations')}
            >
              <Award size={12} /> Award PO
            </Button>
          )}

          {/* AWARDED: View Related Purchase Order */}
          {r.status === 'Awarded' && (
            <Button
              size="small"
              onClick={() => navigate('/app/sales/purchase-orders')}
              className="text-xs font-semibold text-[#6E56CF] border-[#E9E4F5] hover:border-[#6E56CF] flex items-center gap-1"
            >
              <ShoppingBag size={12} /> View PO
            </Button>
          )}

          {/* CLOSED / CANCELLED */}
          {r.status === 'Closed / Cancelled' && (
            <span className="text-[11px] text-slate-400 font-semibold italic">Archived</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 bg-[#F8FAFC] min-h-screen p-2 sm:p-4">
      {/* 1. Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#F3F0F9] flex items-center justify-center text-[#6E56CF] shrink-0">
            <Award size={22} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#19153B] tracking-tight m-0">RFQ Management</h1>
            <p className="text-xs sm:text-sm text-slate-500 m-0 mt-0.5">
              Create and manage supplier quotation requests, invite verified vendors, track quotation submissions and coordinate competitive procurement evaluation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            icon={<FileSpreadsheet size={15} className="text-emerald-600" />}
            onClick={() => message.success('Exporting RFQ dispatch register...')}
            className="font-semibold text-xs border-slate-200 hover:border-emerald-500 rounded-lg h-9"
          >
            Export Register
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => {
              if (approvedPrsForRfq.length === 0) {
                message.info(
                  'No pending approved PRs available. You can approve requisitions in Purchase Requisitions page or float additional sourcing.'
                );
              }
              form.resetFields();
              form.setFieldsValue({
                rfqDate: dayjs(),
                dueDate: dayjs().add(7, 'day'),
                deliveryWarehouse: 'Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai',
                deliveryTerms: 'DAP (Delivered at Place) with Unloading included',
                paymentTerms: '30 Days Net from GRN acceptance',
                gstRequirement: 'Mandatory GSTIN with valid HSN/SAC code mapping',
                warrantyRequirement: 'Standard 24 Months Replacement Warranty',
              });
              setSelectedPrId(null);
              setIsPermittedAdditionalRound(false);
              setIsCreateModalOpen(true);
            }}
            className="bg-[#6E56CF] hover:bg-[#583EC7] border-none font-semibold text-xs rounded-lg h-9 shadow-sm"
          >
            + Create RFQ
          </Button>
        </div>
      </div>

      {/* 2. Headline 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved PRs Ready</div>
            <div className="text-2xl font-bold text-[#19153B] mt-1">{summaryMetrics.readyPrs}</div>
            <div className="text-[11.5px] text-emerald-700 mt-1 flex items-center gap-1 font-medium">
              <CheckCircle size={13} className="text-emerald-500" /> Awaiting RFQ floatation
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle size={22} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active RFQs</div>
            <div className="text-2xl font-bold text-[#6E56CF] mt-1">{summaryMetrics.activeRfqs}</div>
            <div className="text-[11.5px] text-purple-700 mt-1 flex items-center gap-1 font-medium">
              <Send size={13} className="text-[#6E56CF]" /> In floatation & evaluation pipeline
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#F3F0F9] flex items-center justify-center text-[#6E56CF]">
            <Send size={22} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Quotations Received</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{summaryMetrics.totalQuotesReceived}</div>
            <div className="text-[11.5px] text-amber-700 mt-1 flex items-center gap-1 font-medium">
              <ClipboardList size={13} className="text-amber-500" /> Total supplier bids recorded
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <ClipboardList size={22} />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Awarded RFQs</div>
            <div className="text-2xl font-bold text-[#19153B] mt-1">{summaryMetrics.awardedCount}</div>
            <div className="text-[11.5px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
              <Award size={13} className="text-[#6E56CF]" /> PO awarded and converted
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-[#6E56CF]">
            <Award size={22} />
          </div>
        </div>
      </div>

      {/* 3. RFQ Status Tabs (8 Distinct Tabs) */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-sm flex items-center gap-1.5 overflow-x-auto">
        {[
          { key: 'all', label: 'All RFQs', count: tabCounts.all },
          { key: 'draft', label: 'Draft', count: tabCounts.draft },
          { key: 'sent', label: 'Sent to Vendors', count: tabCounts.sent },
          { key: 'responses', label: 'Responses Received', count: tabCounts.responses },
          { key: 'evaluation', label: 'Under Evaluation', count: tabCounts.evaluation },
          { key: 'readyForAward', label: 'Ready for Award', count: tabCounts.readyForAward },
          { key: 'awarded', label: 'Awarded', count: tabCounts.awarded },
          { key: 'closed', label: 'Closed / Cancelled', count: tabCounts.closed },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                isActive
                  ? 'bg-[#F3F0F9] text-[#6E56CF] border-[#E9E4F5] shadow-xs'
                  : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-[#6E56CF] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Compact Search & Filter Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex-1 min-w-[260px]">
          <Input
            prefix={<Search size={15} className="text-slate-400 mr-1" />}
            placeholder="Search by RFQ #, PR #, Package Title, Department or Product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            className="rounded-lg h-9"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Filter */}
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-40 h-9"
            options={[
              { value: 'ALL', label: 'All RFQ Statuses' },
              { value: 'Draft', label: 'Draft' },
              { value: 'Sent', label: 'Sent to Vendors' },
              { value: 'Responses Received', label: 'Responses Received' },
              { value: 'Under Evaluation', label: 'Under Evaluation' },
              { value: 'Ready for Award', label: 'Ready for Award' },
              { value: 'Awarded', label: 'Awarded' },
              { value: 'Closed / Cancelled', label: 'Closed / Cancelled' },
            ]}
          />

          {/* Department Filter */}
          <Select
            value={departmentFilter}
            onChange={setDepartmentFilter}
            className="w-44 h-9"
            options={[
              { value: 'ALL', label: 'All Departments' },
              ...uniqueDepartments.map((d) => ({ value: d, label: d })),
            ]}
          />

          {/* Supplier Filter */}
          <Select
            value={supplierFilter}
            onChange={setSupplierFilter}
            className="w-48 h-9"
            options={[
              { value: 'ALL', label: 'All Suppliers' },
              ...uniqueSuppliers.map((s) => ({ value: s.id, label: s.name })),
            ]}
          />

          {/* Created Date Range */}
          <DatePicker.RangePicker
            placeholder={['Created From', 'Created To']}
            format="DD-MM-YYYY"
            value={createdDateRange}
            onChange={(dates) => setCreatedDateRange(dates as any)}
            className="w-56 h-9 rounded-lg"
          />

          {/* Submission Deadline Range */}
          <DatePicker.RangePicker
            placeholder={['Deadline From', 'Deadline To']}
            format="DD-MM-YYYY"
            value={deadlineRange}
            onChange={(dates) => setDeadlineRange(dates as any)}
            className="w-56 h-9 rounded-lg"
          />

          {/* Reset Filters */}
          {(statusFilter !== 'ALL' ||
            departmentFilter !== 'ALL' ||
            supplierFilter !== 'ALL' ||
            createdDateRange !== null ||
            deadlineRange !== null ||
            search !== '') && (
            <Button
              onClick={() => {
                setStatusFilter('ALL');
                setDepartmentFilter('ALL');
                setSupplierFilter('ALL');
                setCreatedDateRange(null);
                setDeadlineRange(null);
                setSearch('');
              }}
              icon={<RotateCcw size={13} />}
              className="text-xs font-semibold text-slate-600 h-9 rounded-lg"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* 5. RFQ Listing Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <Table<RequestForQuotation>
          rowKey="id"
          columns={columns}
          dataSource={filteredRfqs}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total, range) => `Showing ${range[0]} to ${range[1]} of ${total} RFQs`,
            className: 'px-4 py-3',
          }}
          scroll={{ x: 1350 }}
          locale={{
            emptyText: (
              <div className="py-12 text-center text-slate-400">
                <Award size={36} className="mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600 m-0">No RFQs match the selected criteria</p>
                <p className="text-xs text-slate-400 m-0 mt-0.5">Try resetting search filters or generate a new RFQ from approved PRs</p>
              </div>
            ),
          }}
        />
      </div>

      {/* 6. CREATE RFQ MODAL (5 Structured Sections A to E) */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0F9] flex items-center justify-center text-[#6E56CF]">
              <Plus size={20} />
            </div>
            <div>
              <div className="font-bold text-base text-[#19153B]">Create Request for Quotation (RFQ)</div>
              <div className="text-xs text-slate-500 font-normal">
                Float competitive quotation invitations to verified vendors with automatic PR item mapping
              </div>
            </div>
          </div>
        }
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
        width={980}
        footer={[
          <Button key="cancel" onClick={() => setIsCreateModalOpen(false)} className="rounded-lg">
            Cancel
          </Button>,
          <Button
            key="draft"
            onClick={() => handleSaveRfq('draft')}
            className="rounded-lg font-semibold text-slate-700"
          >
            Save as Draft
          </Button>,
          <Button
            key="send"
            type="primary"
            onClick={() => handleSaveRfq('send')}
            className="bg-[#6E56CF] hover:bg-[#583EC7] border-none font-semibold rounded-lg shadow-sm"
          >
            Send RFQ to Vendors
          </Button>,
        ]}
        destroyOnClose
      >
        <Form form={form} layout="vertical" className="mt-3">
          {/* Section A: RFQ Information */}
          <div className="bg-[#FAF9FD] p-4 rounded-xl border border-[#E9E4F5] mb-4">
            <div className="font-bold text-xs text-[#6E56CF] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <FileText size={14} /> Section A: RFQ Information
            </div>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item label="RFQ Number">
                  <Input value="Auto-generated upon save" disabled className="bg-slate-100 font-mono text-xs" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="RFQ Date" name="rfqDate" rules={[{ required: true }]}>
                  <DatePicker className="w-full" format="DD-MM-YYYY" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Select Approved Purchase Requisition (PR)"
                  name="prId"
                  rules={[{ required: true, message: 'Please select an approved PR' }]}
                >
                  <Select
                    placeholder="Select from approved departmental requisitions"
                    onChange={(val) => {
                      setSelectedPrId(val);
                      const pr = requisitions.find((p) => p.id === val);
                      if (pr) {
                        form.setFieldsValue({
                          packageTitle: `RFQ for ${pr.items[0]?.productName || 'Procurement Package'}`,
                          requiredDeliveryDate: pr.requiredDate ? dayjs(pr.requiredDate) : dayjs().add(14, 'day'),
                        });
                      }
                    }}
                    options={approvedPrsForRfq.map((p) => ({
                      value: p.id,
                      label: `${p.prNumber} • ${p.department} • ₹${Number(p.estimatedTotal || 0).toLocaleString('en-IN')}`,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* Duplicate PR Alert / Extra Round Toggle */}
            {existingRfqForPr && (
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs mb-3 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold text-amber-900">
                      Existing RFQ Detected ({existingRfqForPr.rfqNumber})
                    </span>
                    <p className="text-amber-800 m-0 mt-0.5">
                      This purchase requisition already has an active RFQ in status '{existingRfqForPr.status}'.
                      Standard ERP rules prevent duplicate floats unless an additional sourcing round is permitted.
                    </p>
                  </div>
                </div>
                <Button
                  size="small"
                  type={isPermittedAdditionalRound ? 'primary' : 'default'}
                  onClick={() => setIsPermittedAdditionalRound(!isPermittedAdditionalRound)}
                  className="shrink-0 text-xs font-semibold"
                >
                  {isPermittedAdditionalRound ? '✓ Round Permitted' : 'Permit Round #2'}
                </Button>
              </div>
            )}

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item label="Department">
                  <Input
                    value={selectedPr?.department || 'Select PR above'}
                    disabled
                    className="bg-slate-100 font-semibold"
                  />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item
                  label="Procurement Package Title"
                  name="packageTitle"
                  rules={[{ required: true, message: 'Please enter package title' }]}
                >
                  <Input placeholder="e.g. Double-Acting Hydraulic Cylinders, 100mm Bore" />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Section B: Requested Items (Auto-populated from selected PR) */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-xs text-[#6E56CF] uppercase tracking-wider flex items-center gap-1.5">
                <Layers size={14} /> Section B: Requested Items (Populated from PR)
              </div>
              {selectedPr && (
                <span className="text-xs text-slate-500">
                  {selectedPr.items.length} line item(s) mapped
                </span>
              )}
            </div>

            {selectedPr ? (
              <Table
                dataSource={selectedPr.items}
                rowKey="id"
                pagination={false}
                size="small"
                className="border border-slate-200 rounded-lg overflow-hidden"
                columns={[
                  {
                    title: 'Product / Item Name',
                    key: 'product',
                    render: (_, i) => (
                      <div>
                        <div className="font-semibold text-slate-800 text-xs">{i.productName}</div>
                        <div className="text-[11px] text-slate-400">Brand: {i.brand || 'OEM Standard'}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'SKU / Item Code',
                    dataIndex: 'sku',
                    key: 'sku',
                    render: (sku) => <span className="font-mono text-xs text-slate-600">{sku || '-'}</span>,
                  },
                  {
                    title: 'Technical Specifications',
                    dataIndex: 'specification',
                    key: 'specification',
                    render: (spec) => <span className="text-xs text-slate-600">{spec || '-'}</span>,
                  },
                  {
                    title: 'Quantity & UOM',
                    key: 'qty',
                    align: 'center',
                    render: (_, i) => (
                      <span className="font-bold text-slate-800 text-xs">
                        {i.orderedQty} {i.unit}
                      </span>
                    ),
                  },
                  {
                    title: 'Est. Unit Price (₹)',
                    dataIndex: 'unitPrice',
                    key: 'unitPrice',
                    align: 'right',
                    render: (p) => `₹${Number(p || 0).toLocaleString('en-IN')}`,
                  },
                ]}
              />
            ) : (
              <div className="py-6 text-center text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-xs">
                Select an approved Purchase Requisition in Section A to automatically map line items and technical specifications.
              </div>
            )}
          </div>

          {/* Section C: Supplier Selection (Multi-select verified suppliers) */}
          <div className="bg-[#FAF9FD] p-4 rounded-xl border border-[#E9E4F5] mb-4">
            <div className="font-bold text-xs text-[#6E56CF] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Users size={14} /> Section C: Supplier Selection (Multi-Vendor Floatation)
            </div>
            <Form.Item
              label="Select Verified Suppliers to Invite"
              name="suppliers"
              rules={[{ required: true, message: 'Please select at least one vendor' }]}
            >
              <Select
                mode="multiple"
                placeholder="Choose one or more verified suppliers"
                options={suppliers.map((s) => ({
                  value: s.id,
                  label: `${s.name} • ${s.contactPerson || 'Sales'} (${s.mobile || '-'})`,
                }))}
              />
            </Form.Item>
          </div>

          {/* Section D: Commercial & Delivery Terms */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 mb-4">
            <div className="font-bold text-xs text-[#6E56CF] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Truck size={14} /> Section D: Commercial & Delivery Terms
            </div>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="Quotation Submission Deadline"
                  name="dueDate"
                  rules={[{ required: true, message: 'Select submission deadline' }]}
                >
                  <DatePicker className="w-full" format="DD-MM-YYYY" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Required Delivery Date"
                  name="requiredDeliveryDate"
                  rules={[{ required: true, message: 'Select required delivery date' }]}
                >
                  <DatePicker className="w-full" format="DD-MM-YYYY" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="Delivery Location / Warehouse"
                  name="deliveryWarehouse"
                  rules={[{ required: true, message: 'Enter delivery location' }]}
                >
                  <Input placeholder="e.g. Sri Thillai Central Hub, Ambattur Industrial Estate, Chennai" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={6}>
                <Form.Item label="Delivery Terms" name="deliveryTerms">
                  <Input placeholder="e.g. DAP, FOB, Door Delivery" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="Payment Terms" name="paymentTerms">
                  <Input placeholder="e.g. 30 Days Net from GRN" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="GST / Tax Requirements" name="gstRequirement">
                  <Input placeholder="e.g. Mandatory GSTIN & e-Way Bill" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label="Warranty Requirements" name="warrantyRequirement">
                  <Input placeholder="e.g. Minimum 24 Months OEM" />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Section E: Supporting Information */}
          <div className="bg-[#FAF9FD] p-4 rounded-xl border border-[#E9E4F5]">
            <div className="font-bold text-xs text-[#6E56CF] uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <ShieldCheck size={14} /> Section E: Supporting Information & Special Instructions
            </div>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Sourcing Terms & Special Instructions" name="specialInstructions">
                  <Input.TextArea
                    rows={2}
                    placeholder="e.g. Quoted rates must be inclusive of freight, transit insurance, packing & forwarding."
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Internal Procurement Notes" name="internalNotes">
                  <Input.TextArea
                    rows={2}
                    placeholder="e.g. Fast-track evaluation required to meet assembly line maintenance overhaul milestone."
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>
        </Form>
      </Modal>

      {/* 7. RFQ DETAIL MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F3F0F9] flex items-center justify-center text-[#6E56CF]">
              <Award size={20} />
            </div>
            <div>
              <div className="font-bold text-base text-[#19153B]">RFQ Details: {selectedRfq?.rfqNumber}</div>
              <div className="text-xs text-slate-500 font-normal">
                Linked PR: {selectedRfq?.prNumber} • Department: {selectedRfq?.department}
              </div>
            </div>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)}>
            Close
          </Button>,
          selectedRfq?.status === 'Draft' && (
            <Button
              key="send-draft"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                if (selectedRfq) {
                  sendRfqToVendors(selectedRfq.id);
                  message.success(`RFQ ${selectedRfq.rfqNumber} sent to vendors.`);
                  setIsDetailModalOpen(false);
                }
              }}
            >
              Send RFQ
            </Button>
          ),
          (selectedRfq?.status === 'Responses Received' || selectedRfq?.status === 'Under Evaluation') && (
            <Button
              key="compare"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                setIsDetailModalOpen(false);
                navigate('/app/sales/supplier-quotations');
              }}
            >
              Open Quotation Comparison Matrix
            </Button>
          ),
        ]}
        width={850}
      >
        {selectedRfq && (
          <div className="space-y-4 mt-3">
            {/* Overview Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">RFQ Status</span>
                <span className="mt-1 block">{renderRfqStatusBadge(selectedRfq.status)}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Submission Deadline</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                  {dayjs(selectedRfq.dueDate).format('DD-MM-YYYY')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Vendors Invited</span>
                <span className="font-bold text-purple-700 text-sm mt-0.5 block">
                  {selectedRfq.supplierNames.length} Verified Suppliers
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Quotations Received</span>
                <span className="font-bold text-emerald-700 text-sm mt-0.5 block">
                  {selectedRfq.quotes?.length || 0} / {selectedRfq.supplierNames.length} Quotes
                </span>
              </div>
            </div>

            {/* Commercial Terms Strip */}
            <div className="bg-[#FAF9FD] p-3.5 rounded-xl border border-[#E9E4F5] text-xs space-y-1.5">
              <div className="font-bold text-[#6E56CF] mb-1">Commercial & Delivery Terms:</div>
              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <strong className="text-slate-900">Delivery Location:</strong>{' '}
                  {selectedRfq.deliveryWarehouse || 'Central Stores'}
                </div>
                <div>
                  <strong className="text-slate-900">Delivery Terms:</strong>{' '}
                  {selectedRfq.deliveryTerms || 'DAP'}
                </div>
                <div>
                  <strong className="text-slate-900">Payment Terms:</strong>{' '}
                  {selectedRfq.paymentTerms || '30 Days Net'}
                </div>
                <div>
                  <strong className="text-slate-900">Warranty:</strong>{' '}
                  {selectedRfq.warrantyRequirement || 'Standard 12 Months OEM'}
                </div>
              </div>
            </div>

            {/* Dispatched Vendors */}
            <div>
              <span className="font-bold text-slate-900 text-xs block mb-1.5">Invited Supplier Roster:</span>
              <div className="flex gap-2 flex-wrap">
                {selectedRfq.supplierNames.map((name, idx) => (
                  <Tag key={idx} color="geekblue" className="font-semibold text-xs px-2.5 py-1 rounded-lg">
                    {name}
                  </Tag>
                ))}
              </div>
            </div>

            {/* Line Items Table */}
            <div>
              <span className="font-bold text-slate-900 text-xs block mb-1.5">Procurement Line Items:</span>
              <Table
                dataSource={selectedRfq.items}
                rowKey="id"
                pagination={false}
                size="small"
                className="border border-slate-200 rounded-lg overflow-hidden"
                columns={[
                  { title: 'Item Name', dataIndex: 'productName', key: 'productName' },
                  { title: 'Specifications', dataIndex: 'specification', key: 'specification' },
                  {
                    title: 'Quantity',
                    key: 'qty',
                    align: 'center',
                    render: (_, i) => `${i.orderedQty} ${i.unit}`,
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>

      {/* 8. TRACK SUPPLIER RESPONSES MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-700">
              <ClipboardList size={20} />
            </div>
            <div>
              <div className="font-bold text-base text-slate-900">
                Supplier Response Tracker: {selectedRfq?.rfqNumber}
              </div>
              <div className="text-xs text-slate-500 font-normal">
                Monitor real-time submission status per invited vendor
              </div>
            </div>
          </div>
        }
        open={isTrackResponsesModalOpen}
        onCancel={() => setIsTrackResponsesModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsTrackResponsesModalOpen(false)}>
            Close
          </Button>,
          (selectedRfq?.quotes?.length || 0) > 0 && (
            <Button
              key="compare"
              type="primary"
              className="bg-[#6E56CF] hover:bg-[#583EC7] border-none"
              onClick={() => {
                setIsTrackResponsesModalOpen(false);
                navigate('/app/sales/supplier-quotations');
              }}
            >
              Compare Received Quotes
            </Button>
          ),
        ]}
        width={780}
      >
        {selectedRfq && (
          <div className="mt-3 space-y-3">
            <Table<RfqSupplierInvite>
              dataSource={
                selectedRfq.supplierInvites ||
                selectedRfq.supplierNames.map((name, i) => ({
                  supplierId: selectedRfq.supplierIds[i] || `sup-${i}`,
                  supplierName: name,
                  contactPerson: 'Commercial Lead',
                  email: 'sales@vendor.in',
                  phone: '+91 98400 00000',
                  status: (selectedRfq.quotes.some((q) => q.supplierName === name) ? 'Submitted' : 'Pending') as RfqSupplierInvite['status'],
                }))
              }
              rowKey="supplierId"
              pagination={false}
              size="small"
              className="border border-slate-200 rounded-lg overflow-hidden"
              columns={[
                {
                  title: 'Supplier Name',
                  dataIndex: 'supplierName',
                  key: 'name',
                  render: (text) => <span className="font-semibold text-slate-800 text-xs">{text}</span>,
                },
                {
                  title: 'Contact Details',
                  key: 'contact',
                  render: (_, r: any) => (
                    <div className="text-[11px] text-slate-600">
                      <div>{r.contactPerson || '-'}</div>
                      <div className="text-slate-400">{r.email} • {r.phone}</div>
                    </div>
                  ),
                },
                {
                  title: 'Response Status',
                  dataIndex: 'status',
                  key: 'status',
                  align: 'center',
                  render: (status: string) => {
                    if (status === 'Submitted') {
                      return <Tag color="green" className="font-semibold text-xs rounded-full">✓ Submitted</Tag>;
                    }
                    if (status === 'Declined') {
                      return <Tag color="red" className="font-semibold text-xs rounded-full">✕ Declined</Tag>;
                    }
                    if (status === 'Disqualified') {
                      return <Tag color="orange" className="font-semibold text-xs rounded-full">🚫 Disqualified</Tag>;
                    }
                    return <Tag color="gold" className="font-semibold text-xs rounded-full">⏳ Pending</Tag>;
                  },
                },
                {
                  title: 'Benchmarking Status',
                  key: 'bench',
                  align: 'center',
                  render: (_, r: any) => {
                    const matchQuote = selectedRfq.quotes.find(
                      (q) => q.supplierId === r.supplierId || q.supplierName === r.supplierName
                    );
                    if (matchQuote) {
                      return (
                        <div className="text-xs">
                          <strong className="text-emerald-700">₹{matchQuote.totalAmount.toLocaleString('en-IN')}</strong>
                          <span className="ml-1 px-1.5 py-0.2 bg-purple-100 text-purple-700 font-bold rounded text-[10px]">
                            {matchQuote.rank || 'L1'}
                          </span>
                        </div>
                      );
                    }
                    return <span className="text-slate-400 text-xs">Awaiting Quote</span>;
                  },
                },
              ]}
            />
          </div>
        )}
      </Modal>

      {/* 9. CLOSE RFQ MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle size={20} />
            <span className="font-bold">Close Request for Quotation</span>
          </div>
        }
        open={isCloseModalOpen}
        onOk={handleConfirmClose}
        onCancel={() => setIsCloseModalOpen(false)}
        okText="Confirm Close"
        okButtonProps={{ danger: true }}
      >
        <p className="text-xs text-slate-600 mt-2">
          Are you sure you want to close RFQ <strong>{selectedRfq?.rfqNumber}</strong>?
          Closing this RFQ will mark it as Cancelled/Closed and archive it from active supplier quotation evaluation.
        </p>
        <div className="mt-3">
          <label className="text-xs font-semibold text-slate-700 block mb-1">
            Reason for Closure: <span className="text-rose-500">*</span>
          </label>
          <Input.TextArea
            rows={2}
            placeholder="e.g. Scope revised by requester, alternate contract awarded, or budget reallocation..."
            value={closeReason}
            onChange={(e) => setCloseReason(e.target.value)}
          />
        </div>
      </Modal>

      {/* 10. EDIT DRAFT MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-slate-800">
            <Edit size={18} className="text-purple-600" />
            <span className="font-bold">Edit Draft RFQ: {selectedRfq?.rfqNumber}</span>
          </div>
        }
        open={isEditDraftModalOpen}
        onOk={handleSaveDraftEdit}
        onCancel={() => setIsEditDraftModalOpen(false)}
        width={720}
        okText="Update Draft"
        okButtonProps={{ style: { backgroundColor: THEME.primary, borderColor: THEME.primary } }}
      >
        <Form form={editDraftForm} layout="vertical" className="mt-3">
          <Form.Item label="Procurement Package Title" name="packageTitle" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Submission Deadline" name="dueDate" rules={[{ required: true }]}>
                <DatePicker className="w-full" format="DD-MM-YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Delivery Warehouse" name="deliveryWarehouse" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Invited Suppliers" name="suppliers" rules={[{ required: true }]}>
            <Select
              mode="multiple"
              options={suppliers.map((s) => ({
                value: s.id,
                label: `${s.name} (${s.supplierType})`,
              }))}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Delivery Terms" name="deliveryTerms">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Payment Terms" name="paymentTerms">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Special Instructions" name="specialInstructions">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
