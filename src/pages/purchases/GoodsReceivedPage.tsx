import React, { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Tabs,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Row,
  Col,
  message,
  Space,
  Tooltip,
  Divider,
  Dropdown,
} from 'antd';
import type { MenuProps } from 'antd';
import {
  FileCheck,
  Plus,
  FileSpreadsheet,
  Search,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Truck,
  Building2,
  Clock,
  Printer,
  Undo2,
  Eye,
  ShieldCheck,
  FileText,
  Percent,
  Receipt,
  BadgePercent,
  CreditCard,
  Edit,
  DollarSign,
  TrendingUp,
  Package,
  BookOpen,
  MoreVertical,
  Download,
  Check,
  Zap,
  ArrowRight,
  Play,
} from 'lucide-react';
import dayjs from 'dayjs';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { usePurchaseStore, GrnInspectionRecord, GrnItemLine } from '../../mock/purchaseManagementStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { GrnLandscapePrintModal } from '../../components/GrnLandscapePrintModal';
import { QcInspectionModal } from '../../components/QcInspectionModal';
import { GrnDetailComprehensiveModal } from '../../components/GrnDetailComprehensiveModal';
import { QcStatusType } from '../../mock/purchaseManagementStore';
import { useAuth } from '../../context/AuthContext';

export const GoodsReceivedPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedCompany } = useAuth();
  const { grns, setGrns, orders, setOrders, setReturns, returns, suppliers } = usePurchaseStore();
  const [activeTab, setActiveTab] = useState<'ALL' | 'QC Pending' | 'QC In Progress' | 'QC Passed' | 'QC Failed' | 'Partially Passed' | 'Rejected'>('ALL');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGrn, setSelectedGrn] = useState<GrnInspectionRecord | null>(null);
  const [printLandscapeGrn, setPrintLandscapeGrn] = useState<GrnInspectionRecord | null>(null);
  const [qcInspectGrn, setQcInspectGrn] = useState<GrnInspectionRecord | null>(null);
  const [editingGrn, setEditingGrn] = useState<GrnInspectionRecord | null>(null);
  const [form] = Form.useForm();

  // Quick Direct GRN Transfer Bar States
  const [quickPoInput, setQuickPoInput] = useState('');
  const [quickGrnNumber, setQuickGrnNumber] = useState(`GRN-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`);

  // Watch fields for live financial summary
  const watchReceived = Form.useWatch('receivedQty', form) || 0;
  const watchCostPrice = Form.useWatch('costPrice', form) || 0;
  const watchGstRate = Form.useWatch('gstRate', form) || 18;
  const watchDiscountPct = Form.useWatch('discountPercentage', form) || 0;
  const watchMarginPct = Form.useWatch('marginPercent', form) || 20;

  // Auto-listen to URL query parameters when navigated from Purchase Orders page
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const poParam = params.get('poNumber');
    const autoOpen = params.get('autoOpen');

    if (poParam) {
      const matchPO: any = orders.find((o) => o.poNumber === poParam);
      if (matchPO) {
        const item: any = matchPO.items && matchPO.items[0] ? matchPO.items[0] : null;
        const ordQty = matchPO.quantity || item?.orderedQty || 10;
        const unitCost = matchPO.unitPurchasePrice || item?.finalUnitPrice || item?.unitPrice || 5000;
        const gst = item?.gstPercent || item?.taxPercent || 18;
        const grossVal = ordQty * unitCost;

        form.setFieldsValue({
          poNumber: matchPO.poNumber,
          supplierName: matchPO.supplierName,
          productName: matchPO.product || item?.productName || item?.product || 'Industrial Consignment',
          brand: matchPO.brand || item?.brand || 'Industrial Std',
          orderedQty: ordQty,
          receivedQty: ordQty, // default to ordered; user can edit to 90 if only 90 arrived
          acceptedQty: ordQty,
          rejectedQty: 0,
          costPrice: unitCost,
          gstRate: gst,
          discountPercentage: item?.discount || item?.discountPercent || 5,
          marginPercent: 20,
          invoiceAmount: grossVal,
          supplierInvoiceNumber: `BILL-${matchPO.poNumber.slice(-4)}-01`,
          paymentType: 'Credit',
          creditPeriodDays: 30,
        });

        if (autoOpen === 'true') {
          setEditingGrn(null);
          setIsModalOpen(true);
        }
      }
    }
  }, [location.search, orders, form]);

  const filteredGrns = grns.filter((g) => {
    const matchSearch =
      g.grnNumber.toLowerCase().includes(search.toLowerCase()) ||
      g.poNumber.toLowerCase().includes(search.toLowerCase()) ||
      g.supplierName.toLowerCase().includes(search.toLowerCase()) ||
      g.qcInspector.toLowerCase().includes(search.toLowerCase());
    
    // Normalize QC statuses
    let currentQcStatus = g.qcStatus;
    if (currentQcStatus === 'QC Failed with Rejections') currentQcStatus = 'Partially Passed' as any;
    if (currentQcStatus === 'Under Inspection') currentQcStatus = 'QC In Progress' as any;

    const matchTab =
      activeTab === 'ALL' ||
      g.qcStatus === activeTab ||
      currentQcStatus === activeTab;

    return matchSearch && matchTab;
  });

  // Calculate Metrics strictly from store
  const totalReceipts = grns.length;
  const qcPassedCount = grns.filter((g) => g.qcStatus === 'QC Passed').length;
  const rejectionsCount = grns.filter(
    (g) =>
      g.qcStatus === 'QC Failed' ||
      g.qcStatus === 'Rejected' ||
      g.qcStatus === 'Partially Passed' ||
      g.qcStatus === 'QC Failed with Rejections'
  ).length;
  const totalAcceptedUnits = grns.reduce(
    (acc, g) => acc + g.items.reduce((sum, itm) => sum + itm.acceptedQty, 0),
    0
  );

  // Quick Start Transfer: When user enters GRN Number + PO Number and clicks "Start Transfer"
  const handleQuickStartTransfer = (poNumToUse?: string, grnNumToUse?: string) => {
    const targetPo = (poNumToUse || quickPoInput).trim();
    const targetGrn = (grnNumToUse || quickGrnNumber).trim() || `GRN-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`;

    if (!targetPo) {
      message.error('Please select or enter a Purchase Order Code (PO #) to start transfer.');
      return;
    }

    const matchedPo = orders.find(
      (o) => o.poNumber.toLowerCase() === targetPo.toLowerCase()
    );

    if (!matchedPo) {
      message.error(`Purchase Order "${targetPo}" not found. Please select from the dropdown or verify the code.`);
      return;
    }

    // Populate all details directly from the matched Purchase Order
    const poItem = matchedPo.items && matchedPo.items[0] ? matchedPo.items[0] : null;
    const ordQty = (matchedPo as any).quantity || poItem?.orderedQty || 10;
    const unitCost = (matchedPo as any).unitPurchasePrice || poItem?.unitPrice || 35000;
    const discPct = poItem?.discountPercent || 5;
    const gstRate = poItem?.taxPercent || 18;
    const marginPct = 20;

    const discountedCost = unitCost * (1 - discPct / 100);
    const sellingPrice = Math.round(discountedCost * (1 + gstRate / 100) * (1 + marginPct / 100));
    const grossVal = Math.round(ordQty * unitCost * (1 + gstRate / 100));
    const discAmt = Math.round((grossVal * discPct) / 100);
    const netVal = grossVal - discAmt;

    const autoItems: GrnItemLine[] = matchedPo.items && matchedPo.items.length > 0
      ? matchedPo.items.map((it, idx) => {
          const itemQty = it.orderedQty || 10;
          const itemCost = it.unitPrice || 35000;
          const itemDisc = it.discountPercent || 5;
          const itemGst = it.taxPercent || 18;
          const itemNet = Math.round(itemQty * itemCost * (1 - itemDisc / 100) * (1 + itemGst / 100));
          return {
            productId: it.productId || `P-${100 + idx}`,
            productName: it.productName,
            brand: it.brand || 'Industrial Standard',
            sku: it.sku || `SKU-${idx + 1}`,
            category: it.category || 'Industrial Consignment',
            uom: it.unit || 'Units',
            orderedQty: itemQty,
            receivedQty: itemQty,
            acceptedQty: itemQty,
            rejectedQty: 0,
            costPrice: itemCost,
            discountPercent: itemDisc,
            discountAmount: Math.round((itemCost * itemQty * itemDisc) / 100),
            gstRate: itemGst,
            gstType: 'INTRA (CGST+SGST)',
            marginPercent: 20,
            sellingPrice: Math.round(itemCost * (1 - itemDisc / 100) * (1 + itemGst / 100) * 1.2),
            itemTotal: itemNet,
          };
        })
      : [
          {
            productId: 'P-GEN',
            productName: (matchedPo as any).product || 'Industrial Consignment',
            brand: (matchedPo as any).brand || 'Industrial Std',
            sku: 'SKU-GEN',
            category: 'Industrial Consignment',
            uom: 'Units',
            orderedQty: ordQty,
            receivedQty: ordQty,
            acceptedQty: ordQty,
            rejectedQty: 0,
            costPrice: unitCost,
            discountPercent: discPct,
            discountAmount: discAmt,
            gstRate: gstRate,
            gstType: 'INTRA (CGST+SGST)',
            marginPercent: marginPct,
            sellingPrice: sellingPrice,
            itemTotal: netVal,
          },
        ];

    const newTransferredGrn: GrnInspectionRecord = {
      id: `GRN-${Date.now()}`,
      grnNumber: targetGrn,
      grnDate: dayjs().format('YYYY-MM-DD HH:mm'),
      poNumber: matchedPo.poNumber,
      supplierName: matchedPo.supplierName,
      supplierGstin: matchedPo.supplierGstin || '33AABCS8891Q1Z8',
      supplierDeliveryChallan: `DC-${matchedPo.poNumber.slice(-4)}-${Math.floor(100 + Math.random() * 900)}`,
      warehouseName: matchedPo.deliveryWarehouse || 'Main Central Hub - Chennai',
      batchLotNumber: `LOT-${dayjs().format('YYYY')}-${Math.floor(10 + Math.random() * 90)}`,
      qcInspector: 'Dinesh Kumar (QA Lead)',
      items: autoItems,
      qcStatus: 'QC Passed',
      status: 'Verified & Stocked',
      supplierInvoiceNumber: `INV-${matchedPo.poNumber.slice(-4)}-01`,
      supplierInvoiceDate: dayjs().format('YYYY-MM-DD'),
      invoiceAmount: grossVal,
      discountPercentage: discPct,
      discountAmount: discAmt,
      netPayableAmount: netVal,
      paymentType: 'Credit',
      creditPeriodDays: 30,
      remarks: `Instant automated GRN transfer initiated for PO ${matchedPo.poNumber}. Transferred directly to inventory register.`,
      returnGenerated: false,
    };

    // 1. Instantly transfer to GRN Table
    setGrns([newTransferredGrn, ...grns]);

    // 2. Mark PO as Completely Received
    setOrders((prev) =>
      prev.map((o) =>
        o.poNumber === matchedPo.poNumber ? { ...o, grnStatus: 'Completely Received' } : o
      )
    );

    // 3. Clear quick bar input & generate next GRN number
    setQuickPoInput('');
    setQuickGrnNumber(`GRN-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`);

    message.success(
      `Instant Transfer Success! PO ${matchedPo.poNumber} data transferred to GRN ${targetGrn} with all products, quantities, supplier rates & taxes!`
    );
  };

  const handleOpenEditModal = (record: GrnInspectionRecord) => {
    setEditingGrn(record);
    const item = record.items[0];
    const cost = item?.costPrice || (record.invoiceAmount ? Math.round(record.invoiceAmount / (item?.receivedQty || 1)) : 45000);
    const gst = item?.gstRate || 18;
    const disc = record.discountPercentage || item?.discountPercent || 0;
    const margin = item?.marginPercent || 20;

    form.setFieldsValue({
      poNumber: record.poNumber,
      supplierName: record.supplierName,
      supplierDeliveryChallan: record.supplierDeliveryChallan,
      warehouseName: record.warehouseName,
      productName: item?.productName || 'Industrial Consignment',
      brand: item?.brand || 'Industrial Std',
      sku: item?.sku || 'SKU-GEN',
      orderedQty: item?.orderedQty || 10,
      receivedQty: item?.receivedQty || 10,
      acceptedQty: item?.acceptedQty || 10,
      rejectedQty: item?.rejectedQty || 0,
      rejectionReason: item?.rejectionReason,
      batchLotNumber: record.batchLotNumber,
      qcInspector: record.qcInspector,
      costPrice: cost,
      gstRate: gst,
      discountPercentage: disc,
      marginPercent: margin,
      supplierInvoiceNumber: record.supplierInvoiceNumber || `BILL-${record.grnNumber.slice(-4)}`,
      paymentType: record.paymentType || 'Credit',
      creditPeriodDays: record.creditPeriodDays || 30,
      remarks: record.remarks,
    });
    setIsModalOpen(true);
  };

  const handleCreateSubmit = (values: any) => {
    const ordered = Number(values.orderedQty) || 1;
    const received = Number(values.receivedQty) || 1;
    const accepted = Number(values.acceptedQty) || 0;
    const rejected = Number(values.rejectedQty) || 0;

    // Strict validation: Received = Accepted + Rejected
    if (accepted + rejected !== received) {
      message.error('Validation Error: Received Qty must strictly equal Accepted Qty + Rejected Qty.');
      return;
    }

    if (received > ordered) {
      message.error('Validation Error: Received Qty cannot exceed PO Ordered Qty without change order.');
      return;
    }

    // Financial calculations: Cost Price, Discounts, Margins & GST
    const cost = Number(values.costPrice) || 45000;
    const discPct = Number(values.discountPercentage) || 0;
    const gstRate = Number(values.gstRate) || 18;
    const marginPct = Number(values.marginPercent) || 20;

    // Effective unit purchase cost after discount + GST
    const discountedCost = cost * (1 - discPct / 100);
    const costWithGst = discountedCost * (1 + gstRate / 100);
    // Recommended Selling Price with profit margin
    const recSellingPrice = Math.round(costWithGst * (1 + marginPct / 100));

    // Gross Bill amount for actually received quantity
    const grossReceivedVal = Math.round(received * cost * (1 + gstRate / 100));
    const discAmt = Math.round((grossReceivedVal * discPct) / 100);
    const netPayable = Math.max(0, grossReceivedVal - discAmt);
    const supplierInvNum = values.supplierInvoiceNumber || `BILL-${Math.floor(1000 + Math.random() * 9000)}`;

    const itemPayload: GrnItemLine = {
      productId: 'P-GEN',
      productName: values.productName || 'Industrial Consignment',
      brand: values.brand || 'Industrial Std',
      sku: values.sku || 'SKU-GEN',
      orderedQty: ordered,
      receivedQty: received,
      acceptedQty: accepted,
      rejectedQty: rejected,
      costPrice: cost,
      discountPercent: discPct,
      gstRate: gstRate,
      marginPercent: marginPct,
      sellingPrice: recSellingPrice,
      itemTotal: netPayable,
      rejectionReason: rejected > 0 ? values.rejectionReason : undefined,
    };

    const itemsList: GrnItemLine[] = [itemPayload];

    // Check if replacement/substitute product was supplied
    if (values.substituteProductName && Number(values.substituteQty) > 0) {
      const subQty = Number(values.substituteQty);
      const subCost = Number(values.substituteCostPrice) || cost;
      const subTotal = Math.round(subQty * subCost * (1 + gstRate / 100));
      itemsList.push({
        productId: 'P-SUB',
        productName: values.substituteProductName,
        brand: 'Replacement / Substitute Delivery',
        sku: values.substituteSku || 'SKU-SUB',
        orderedQty: 0,
        receivedQty: subQty,
        acceptedQty: subQty,
        rejectedQty: 0,
        costPrice: subCost,
        discountPercent: 0,
        gstRate: gstRate,
        marginPercent: marginPct,
        sellingPrice: Math.round(subCost * 1.2),
        itemTotal: subTotal,
        isSubstitutedOrAdditional: true,
        substitutionReason: values.substitutionReason || 'Delivered by supplier as substitution for short PO balance.',
      });
    }

    if (editingGrn) {
      // Update existing GRN
      const updatedGrn: GrnInspectionRecord = {
        ...editingGrn,
        supplierDeliveryChallan: values.supplierDeliveryChallan || editingGrn.supplierDeliveryChallan,
        warehouseName: values.warehouseName || editingGrn.warehouseName,
        batchLotNumber: values.batchLotNumber || editingGrn.batchLotNumber,
        qcInspector: values.qcInspector || editingGrn.qcInspector,
        items: itemsList,
        qcStatus: rejected > 0 ? 'QC Failed with Rejections' : 'QC Passed',
        remarks: values.remarks,
        supplierInvoiceNumber: supplierInvNum,
        invoiceAmount: grossReceivedVal,
        discountPercentage: discPct,
        discountAmount: discAmt,
        netPayableAmount: netPayable,
        paymentType: values.paymentType || 'Credit',
        creditPeriodDays: values.creditPeriodDays || 30,
      };

      setGrns((prev) => prev.map((g) => (g.id === editingGrn.id ? updatedGrn : g)));
      message.success(`GRN ${editingGrn.grnNumber} updated successfully! Received: ${received}/${ordered} units (Accepted: ${accepted}, Rejected: ${rejected}).`);
      setIsModalOpen(false);
      setEditingGrn(null);
      form.resetFields();
      return;
    }

    const newGrn: GrnInspectionRecord = {
      id: `GRN-${Date.now()}`,
      grnNumber: `GRN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      grnDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      poNumber: values.poNumber,
      supplierName: values.supplierName,
      supplierDeliveryChallan: values.supplierDeliveryChallan || `DC-${Math.floor(10000 + Math.random() * 90000)}`,
      warehouseName: values.warehouseName || 'Main Central Hub - Chennai',
      batchLotNumber: values.batchLotNumber || `LOT-${new Date().getFullYear()}-01`,
      qcInspector: values.qcInspector || 'Dinesh Kumar (QA Lead)',
      items: itemsList,
      qcStatus: rejected > 0 ? 'QC Failed with Rejections' : 'QC Passed',
      status: 'Verified & Stocked',
      remarks: values.remarks,
      returnGenerated: false,
      supplierInvoiceNumber: supplierInvNum,
      supplierInvoiceDate: values.supplierInvoiceDate || new Date().toISOString().slice(0, 10),
      invoiceAmount: grossReceivedVal,
      discountPercentage: discPct,
      discountAmount: discAmt,
      netPayableAmount: netPayable,
      paymentType: values.paymentType || 'Credit',
      creditPeriodDays: values.creditPeriodDays || 30,
    };

    setGrns([newGrn, ...grns]);

    // Update PO grnStatus
    setOrders((prev) =>
      prev.map((o) =>
        o.poNumber === values.poNumber
          ? {
              ...o,
              grnStatus: accepted >= ordered ? 'Completely Received' : 'Partially Received',
            }
          : o
      )
    );

    // 1. Auto-sync Supplier Credit Bill into erp_purchase_bills_list
    try {
      const existingBillsRaw = localStorage.getItem('erp_purchase_bills_list');
      const existingBills = existingBillsRaw ? JSON.parse(existingBillsRaw) : [];
      const newBill = {
        id: `PB-${Date.now()}`,
        billNumber: supplierInvNum,
        poNumber: values.poNumber,
        grnNumber: newGrn.grnNumber,
        supplierName: values.supplierName,
        supplierGstin: '33AABCS8891Q1Z8',
        billDate: values.supplierInvoiceDate || new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + (values.creditPeriodDays || 30) * 86400000).toISOString().slice(0, 10),
        taxableAmount: Math.round(netPayable / (1 + gstRate / 100)),
        gstAmount: Math.round(netPayable - netPayable / (1 + gstRate / 100)),
        totalBillAmount: netPayable,
        amountPaid: 0,
        outstandingBalance: netPayable,
        status: 'Unpaid',
        paymentTerms: `Credit ${values.creditPeriodDays || 30} Days`,
        branch: values.warehouseName || 'Chennai HQ',
      };
      localStorage.setItem('erp_purchase_bills_list', JSON.stringify([newBill, ...existingBills]));
    } catch (e) {
      console.warn('Could not sync purchase bill to localStorage', e);
    }

    // 2. If rejected items exist, automatically issue Purchase Return and Debit Note
    if (rejected > 0) {
      const unitRate = cost;
      const rejectedNetVal = Math.round(rejected * unitRate * (1 - discPct / 100) * (1 + gstRate / 100));
      const dnNumber = `DN-2026-${Math.floor(100 + Math.random() * 900)}`;

      const newReturn = {
        id: `RET-${Date.now()}`,
        returnNumber: `PRN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        returnDate: new Date().toISOString().slice(0, 10),
        poNumber: values.poNumber,
        grnNumber: newGrn.grnNumber,
        supplierName: values.supplierName,
        items: [
          {
            productName: values.productName || 'Industrial Consignment',
            quantity: rejected,
            unitPrice: unitRate,
            totalAmount: rejectedNetVal,
            reason: values.rejectionReason || 'Quality check rejected goods - Returned to supplier.',
          },
        ],
        totalReturnAmount: rejectedNetVal,
        actionTaken: 'Supplier Debit Note' as const,
        debitNoteNumber: dnNumber,
        debitNoteAmount: rejectedNetVal,
        status: 'Approved' as const,
        notes: `Auto-generated Debit Note for ${rejected} rejected/damaged units from GRN ${newGrn.grnNumber}.`,
      };

      setReturns([newReturn, ...returns]);

      // Sync to billing Debit Notes
      try {
        const rawDebit = localStorage.getItem('erp_billing_debit_notes');
        const listDebit = rawDebit ? JSON.parse(rawDebit) : [];
        const newDebitRecord = {
          id: `DN-${Date.now()}`,
          debitNoteNumber: dnNumber,
          referenceInvoice: supplierInvNum,
          partyName: values.supplierName,
          partyType: 'Supplier',
          partyCode: 'SUP-GEN',
          debitNoteDate: new Date().toISOString().slice(0, 10),
          reason: 'Quantity Difference',
          taxableAmount: Math.round(rejectedNetVal / (1 + gstRate / 100)),
          taxAmount: Math.round(rejectedNetVal - rejectedNetVal / (1 + gstRate / 100)),
          totalDebitAmount: rejectedNetVal,
          adjustmentStatus: 'Applied',
          status: 'Issued',
          notes: `Debit Note issued for goods rejected under GRN ${newGrn.grnNumber}. Adjusted from Credit Bill ${supplierInvNum}.`,
        };
        localStorage.setItem('erp_billing_debit_notes', JSON.stringify([newDebitRecord, ...listDebit]));
      } catch (e) {
        console.warn('Could not sync debit note', e);
      }

      message.success(`GRN ${newGrn.grnNumber} generated! Received: ${received}/${ordered} units. Supplier Credit Bill (${supplierInvNum}) logged with ${discPct}% discount. Auto Debit Note ${dnNumber} issued for ₹${rejectedNetVal.toLocaleString('en-IN')}. Navigating to Supplier Ledger...`);
    } else {
      message.success(`GRN ${newGrn.grnNumber} generated! Received: ${received}/${ordered} units. Supplier Credit Bill (${supplierInvNum}) for ₹${netPayable.toLocaleString('en-IN')} (Discount: ₹${discAmt.toLocaleString('en-IN')}) successfully added. Navigating to Supplier Ledger...`);
    }

    setIsModalOpen(false);
    setEditingGrn(null);
    form.resetFields();

    // Instant automatic navigation to Supplier Ledger with supplier pre-selected
    setTimeout(() => {
      navigate(`/app/sales/purchase-bills?supplier=${encodeURIComponent(values.supplierName)}`);
    }, 800);
  };

  const handleGenerateReturn = (grn: GrnInspectionRecord) => {
    const rejectedItem = grn.items.find((i) => i.rejectedQty > 0);
    if (!rejectedItem) return;

    const newReturn = {
      id: `RET-${Date.now()}`,
      returnNumber: `PRN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      returnDate: new Date().toISOString().slice(0, 10),
      poNumber: grn.poNumber,
      grnNumber: grn.grnNumber,
      supplierName: grn.supplierName,
      items: [
        {
          productName: rejectedItem.productName,
          quantity: rejectedItem.rejectedQty,
          unitPrice: 45000,
          totalAmount: rejectedItem.rejectedQty * 45000 * 1.18,
          reason: rejectedItem.rejectionReason || 'Quality inspection failed at warehouse intake.',
        },
      ],
      totalReturnAmount: rejectedItem.rejectedQty * 45000 * 1.18,
      actionTaken: 'Supplier Debit Note' as const,
      debitNoteNumber: `DN-2026-${Math.floor(100 + Math.random() * 900)}`,
      debitNoteAmount: rejectedItem.rejectedQty * 45000 * 1.18,
      status: 'Approved' as const,
      notes: `Generated automatically from failed GRN ${grn.grnNumber}.`,
    };

    setReturns([newReturn, ...returns]);
    setGrns((prev) =>
      prev.map((g) => (g.id === grn.id ? { ...g, returnGenerated: true } : g))
    );

    message.success(`Purchase Return ${newReturn.returnNumber} & Debit Note issued for ${rejectedItem.rejectedQty} rejected units.`);
  };

  const columns = [
    {
      title: 'Order Code (PO)',
      key: 'poNumber',
      width: 140,
      render: (_: any, r: GrnInspectionRecord) => (
        <div>
          <Tag
            color="geekblue"
            style={{
              fontWeight: 800,
              borderRadius: 6,
              fontSize: 12,
              padding: '2px 8px',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/app/sales/purchase-orders')}
          >
            {r.poNumber}
          </Tag>
          <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 3 }}>
            DC: <span style={{ fontFamily: 'monospace', color: '#0F172A', fontWeight: 600 }}>{r.supplierDeliveryChallan}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'GRN Code & Date',
      key: 'grnNumber',
      width: 155,
      render: (_: any, r: GrnInspectionRecord) => (
        <div>
          <span
            onClick={() => setSelectedGrn(r)}
            style={{
              fontWeight: 800,
              color: '#4338CA',
              backgroundColor: '#EEF2FF',
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: 12,
              cursor: 'pointer',
              display: 'inline-block',
              letterSpacing: '-0.01em',
            }}
          >
            {r.grnNumber}
          </span>
          <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} style={{ color: '#94A3B8' }} />
            <span>{r.grnDate}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Supplier Name',
      key: 'supplierName',
      width: 200,
      render: (_: any, r: GrnInspectionRecord) => (
        <div>
          <div style={{ fontWeight: 800, color: '#0F172A', fontSize: 12.5, lineHeight: 1.25 }}>
            {r.supplierName}
          </div>
          {r.supplierGstin && (
            <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 2, fontFamily: 'monospace' }}>
              GST: {r.supplierGstin}
            </div>
          )}
          <div style={{ fontSize: 10.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Building2 size={11} style={{ color: '#6366F1' }} />
            <span>{r.warehouseName}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Company Name',
      key: 'companyName',
      width: 160,
      render: () => (
        <div>
          <div style={{ fontWeight: 800, color: '#1E293B', fontSize: 12 }}>
            {selectedCompany?.name || 'PQR Solutions & Services'}
          </div>
          <Tag color="purple" style={{ fontSize: 10, padding: '0 6px', borderRadius: 4, marginTop: 3, fontWeight: 700 }}>
            {selectedCompany?.code || 'ERP'} Hub
          </Tag>
        </div>
      ),
    },
    {
      title: 'Products & Quantities',
      key: 'productsAndQuantities',
      width: 220,
      render: (_: any, r: GrnInspectionRecord) => {
        const items = r.items || [];
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {items.map((it, idx) => {
              const rec = it.receivedQty ?? it.currentReceivedQty ?? it.orderedQty;
              return (
                <div key={idx} style={{ fontSize: 11.5, borderBottom: idx < items.length - 1 ? '1px dashed #E2E8F0' : 'none', paddingBottom: 4 }}>
                  <div style={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.25 }}>
                    {it.productName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2, fontSize: 10.5 }}>
                    <span style={{ color: '#475569' }}>Ord: <strong>{it.orderedQty}</strong></span>
                    <span style={{ color: '#0284C7', fontWeight: 800 }}>Recv: {rec}</span>
                    <span style={{ color: '#16A34A', fontWeight: 800 }}>Acc: {it.acceptedQty}</span>
                    {it.rejectedQty > 0 && (
                      <span style={{ color: '#DC2626', fontWeight: 800 }}>Rej: {it.rejectedQty}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );
      },
    },
    {
      title: 'Category & Subcategory',
      key: 'categorySubcategory',
      width: 170,
      render: (_: any, r: GrnInspectionRecord) => {
        const item = r.items[0];
        const category = item?.category || 'Industrial Machinery';
        // Derive subcategory from brand / SKU or category breakdown
        const subcategory = item?.brand ? `${item.brand} Equipment` : (item?.sku?.split('-')[0] || 'Standard');

        return (
          <div>
            <Tag color="blue" style={{ fontWeight: 700, borderRadius: 6, fontSize: 10.5, margin: 0 }}>
              {category}
            </Tag>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4, fontWeight: 600 }}>
              Sub: <span style={{ color: '#0F172A' }}>{subcategory}</span>
            </div>
            {item?.sku && (
              <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2, fontFamily: 'monospace' }}>
                SKU: {item.sku}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: '1st Bill (Initial Quote/Supplier Rate)',
      key: 'firstBill',
      width: 160,
      render: (_: any, r: GrnInspectionRecord) => {
        const rawFirstBill = r.invoiceAmount || (r.items.reduce((s, it) => s + (it.orderedQty * (it.costPrice || 45000)), 0) * 1.18);
        return (
          <div>
            <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>Supplier Quoted:</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#475569', textDecoration: r.discountPercentage ? 'line-through' : 'none' }}>
              ₹{Math.round(rawFirstBill).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>
              {r.supplierInvoiceNumber || `BILL-${r.grnNumber.slice(-4)}`}
            </div>
          </div>
        );
      },
    },
    {
      title: '2nd Bill (After Discount Negotiated)',
      key: 'secondBill',
      width: 180,
      render: (_: any, r: GrnInspectionRecord) => {
        const netPayable = r.netPayableAmount || (r.items[0]?.acceptedQty || 1) * 45000;
        const discPct = r.discountPercentage || r.items[0]?.discountPercent || 0;
        const discAmt = r.discountAmount || (r.invoiceAmount ? Math.round((r.invoiceAmount * discPct) / 100) : 0);

        return (
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 900, color: '#15803D', fontVariantNumeric: 'tabular-nums' }}>
              ₹{Math.round(netPayable).toLocaleString('en-IN')}
            </div>
            {discPct > 0 ? (
              <div style={{ marginTop: 2 }}>
                <Tag color="success" style={{ fontSize: 10, borderRadius: 4, fontWeight: 800, padding: '0 4px' }}>
                  {discPct}% Negotiated (-₹{discAmt.toLocaleString('en-IN')})
                </Tag>
              </div>
            ) : (
              <span style={{ fontSize: 10.5, color: '#64748B' }}>Net as billed</span>
            )}
          </div>
        );
      },
    },
    {
      title: 'Margin & Selling Price',
      key: 'marginPrice',
      width: 155,
      render: (_: any, r: GrnInspectionRecord) => {
        const item = r.items[0];
        const marginPct = item?.marginPercent || 20;
        const sellingPrice = item?.sellingPrice || Math.round((item?.costPrice || 45000) * 1.25);

        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <TrendingUp size={12} color="#059669" />
              <span style={{ fontSize: 11, fontWeight: 800, color: '#059669' }}>
                +{marginPct}% Profit Margin
              </span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 3 }}>
              Sell: ₹{sellingPrice.toLocaleString('en-IN')}
            </div>
          </div>
        );
      },
    },
    {
      title: 'All GST (CGST/SGST/IGST)',
      key: 'allGst',
      width: 165,
      render: (_: any, r: GrnInspectionRecord) => {
        const item = r.items[0];
        const gstRate = item?.gstRate || 18;
        const isInterState = r.igst && r.igst > 0;
        const cgstVal = r.cgst || (isInterState ? 0 : Math.round((r.netPayableAmount || 45000) * 0.09));
        const sgstVal = r.sgst || (isInterState ? 0 : Math.round((r.netPayableAmount || 45000) * 0.09));
        const igstVal = r.igst || (isInterState ? Math.round((r.netPayableAmount || 45000) * 0.18) : 0);

        return (
          <div style={{ fontSize: 11 }}>
            <Tag color="purple" style={{ fontWeight: 800, borderRadius: 4, fontSize: 10, padding: '0 4px', margin: 0 }}>
              GST {gstRate}%
            </Tag>
            {isInterState ? (
              <div style={{ marginTop: 3, color: '#4338CA', fontWeight: 700 }}>
                IGST: ₹{igstVal.toLocaleString('en-IN')}
              </div>
            ) : (
              <div style={{ marginTop: 3, display: 'flex', flexDirection: 'column', gap: 1, color: '#334155', fontWeight: 600 }}>
                <span>CGST: ₹{cgstVal.toLocaleString('en-IN')}</span>
                <span>SGST: ₹{sgstVal.toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'QC Status',
      dataIndex: 'qcStatus',
      key: 'qcStatus',
      width: 140,
      render: (st: string, r: GrnInspectionRecord) => {
        let color = 'default';
        if (st === 'QC Passed') color = 'success';
        else if (st === 'Partially Passed') color = 'warning';
        else if (st === 'QC Failed' || st === 'Rejected' || st === 'QC Failed with Rejections') color = 'error';
        else if (st === 'QC In Progress' || st === 'Under Inspection') color = 'processing';
        else if (st === 'QC Pending') color = 'default';

        return (
          <div>
            <Tag color={color} style={{ fontWeight: 800, borderRadius: 6, padding: '2px 8px', fontSize: 11 }}>
              {st}
            </Tag>
            {r.items[0]?.rejectedQty > 0 && (
              <div style={{ marginTop: 3 }}>
                <Tag color="volcano" style={{ fontSize: 9.5, borderRadius: 4, fontWeight: 700 }}>
                  Debit Note Active
                </Tag>
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center' as const,
      width: 80,
      fixed: 'right' as const,
      render: (_: any, record: GrnInspectionRecord) => {
        const isApproved = record.status === 'Approved' || record.status === 'Verified & Stocked';
        const isQcPending = record.qcStatus === 'QC Pending' || record.qcStatus === 'QC In Progress';

        const menuItems: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View GRN Details',
            icon: <Eye size={15} style={{ color: '#4338CA' }} />,
            onClick: () => setSelectedGrn(record),
          },
          {
            key: 'download',
            label: 'Download GRN PDF',
            icon: <Download size={15} style={{ color: '#583EC7' }} />,
            onClick: () => setPrintLandscapeGrn(record),
          },
          {
            key: 'approve',
            label: isApproved ? 'Already Approved' : 'Approve GRN',
            icon: <Check size={15} style={{ color: '#16A34A' }} />,
            disabled: isApproved,
            onClick: () => {
              setGrns((prev) =>
                prev.map((g) =>
                  g.id === record.id
                    ? {
                        ...g,
                        status: 'Approved',
                        qcStatus: 'QC Passed',
                      }
                    : g
                )
              );
              message.success(`GRN ${record.grnNumber} approved and posted to inventory.`);
            },
          },
          {
            type: 'divider' as const,
          },
          {
            key: 'qc',
            label: 'Quality Control (QC) Inspection',
            icon: <ShieldCheck size={15} style={{ color: '#2563EB' }} />,
            onClick: () => setQcInspectGrn(record),
          },
          {
            key: 'edit',
            label: 'Edit Quantities & Costs',
            icon: <Edit size={15} style={{ color: '#059669' }} />,
            onClick: () => handleOpenEditModal(record),
          },
          {
            key: 'ledger',
            label: 'View Supplier Ledger',
            icon: <BookOpen size={15} style={{ color: '#16A34A' }} />,
            onClick: () => navigate(`/app/sales/purchase-bills?supplier=${encodeURIComponent(record.supplierName)}`),
          },
          ...(record.qcStatus === 'QC Failed with Rejections' ||
          record.qcStatus === 'QC Failed' ||
          record.qcStatus === 'Partially Passed' ||
          record.qcStatus === 'Rejected'
            ? [
                {
                  key: 'return',
                  label: 'Initiate Return & Debit Note',
                  icon: <Undo2 size={15} style={{ color: '#DC2626' }} />,
                  disabled: record.returnGenerated,
                  onClick: () => handleGenerateReturn(record),
                },
              ]
            : []),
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar - Single Clean Line (Title + Search + Export + Create GRN) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'nowrap',
          gap: 20,
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        {/* Left: Icon + Title & Subtitle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)',
              flexShrink: 0,
            }}
          >
            <FileCheck size={22} />
          </div>
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <h1
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: '#0F172A',
                margin: 0,
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Goods Received (GRN) Inward Register
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#64748B',
                margin: '2px 0 0 0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Record warehouse shipments, quality inspections, accepted stock intake, and rejection manifests.
            </p>
          </div>
        </div>

        {/* Right: Search Input + Export Register Button + Create GRN Button in a Single Line */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '0 12px',
              height: 40,
              width: 210,
            }}
          >
            <Search size={14} color="#64748B" style={{ marginRight: 8, flexShrink: 0 }} />
            <input
              placeholder="Search GRN #, PO #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: 13,
                color: '#0F172A',
                width: '100%',
              }}
            />
          </div>

          <Button
            icon={<FileSpreadsheet size={14} />}
            onClick={() => message.success('Exporting GRN Manifest...')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              borderColor: '#E2E8F0',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
              height: 40,
              padding: '0 14px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Export Register
          </Button>

          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              form.resetFields();
              setIsModalOpen(true);
            }}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13,
              background: '#2563EB',
              borderColor: '#2563EB',
              color: '#FFFFFF',
              height: 40,
              padding: '0 16px',
              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Create GRN
          </Button>
        </div>
      </div>

      {/* QUICK INSTANT TRANSFER BAR: Enter GRN Number + Purchase Order Code -> Click Start Transfer */}
      <div
        style={{
          background: 'linear-gradient(135deg, #2A0864 0%, #3B0D85 50%, #4C15A1 100%)',
          borderRadius: 14,
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          boxShadow: '0 4px 18px rgba(74, 21, 157, 0.22)',
          color: '#FFFFFF',
          flexWrap: 'wrap',
        }}
      >
        {/* Left Indicator Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 240 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FDE047',
              flexShrink: 0,
            }}
          >
            <Zap size={22} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>Instant GRN Data Transfer</span>
              <Tag color="gold" style={{ fontSize: 10, fontWeight: 800, padding: '0 6px', borderRadius: 4, margin: 0 }}>Auto Transfer</Tag>
            </div>
            <div style={{ fontSize: 11.5, color: '#DDD6FE', marginTop: 2 }}>
              Enter GRN Number & PO Code &bull; Click <strong>Start Transfer</strong> to auto-import all products & values.
            </div>
          </div>
        </div>

        {/* Input Fields & Action CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* GRN Number Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#E9D5FF' }}>GRN Number</span>
            <input
              type="text"
              value={quickGrnNumber}
              onChange={(e) => setQuickGrnNumber(e.target.value)}
              placeholder="e.g. GRN-2026-0485"
              style={{
                height: 38,
                padding: '0 12px',
                borderRadius: 8,
                border: '1px solid rgba(255, 255, 255, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                color: '#FFFFFF',
                fontSize: 12.5,
                fontWeight: 700,
                outline: 'none',
                width: 170,
                fontFamily: 'monospace',
              }}
            />
          </div>

          {/* PO Code Selector / Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#E9D5FF' }}>Purchase Order Code</span>
            <Select
              showSearch
              placeholder="Select or enter PO #"
              value={quickPoInput || undefined}
              onChange={(val) => setQuickPoInput(val)}
              style={{ width: 260, height: 38 }}
              options={orders.map((o) => ({
                label: `${o.poNumber} • ${o.supplierName}`,
                value: o.poNumber,
              }))}
            />
          </div>

          {/* Start Transfer Button */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignSelf: 'flex-end' }}>
            <span style={{ fontSize: 11, opacity: 0 }}>Action</span>
            <Button
              type="primary"
              icon={<Play size={15} style={{ fill: '#0F172A', color: '#0F172A' }} />}
              onClick={() => handleQuickStartTransfer()}
              style={{
                height: 38,
                borderRadius: 8,
                backgroundColor: '#FDE047',
                borderColor: '#FDE047',
                color: '#0F172A',
                fontWeight: 900,
                fontSize: 13,
                boxShadow: '0 4px 14px rgba(253, 224, 71, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 18px',
              }}
            >
              Start Transfer
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Top 4 High-Impact KPI Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Total Receipts (GRN)',
            value: `${totalReceipts} Inward`,
            growth: 'Warehouse Intake',
            isDark: true,
            icon: <FileCheck size={20} color="#5421A8" />,
            pillExtra: 'Logged',
          },
          {
            title: 'QC Inspected & Cleared',
            value: `${qcPassedCount} Passed`,
            growth: '100% QA Tested',
            isDark: false,
            icon: <CheckCircle size={20} color="#10B981" />,
            pillExtra: 'Added to Stock',
          },
          {
            title: 'Rejections Quarantined',
            value: `${rejectionsCount} Shipments`,
            growth: 'Return Mandated',
            isPositive: false,
            isDark: true,
            icon: <AlertTriangle size={20} color="#EF4444" />,
            pillExtra: 'Excluded from Stock',
          },
          {
            title: 'Stocked Inward Qty',
            value: `${totalAcceptedUnits} Units`,
            growth: 'Available Live',
            isPositive: true,
            isDark: false,
            icon: <Truck size={20} color="#0284C7" />,
            pillExtra: 'Inventoried',
          },
        ]}
      />

      {/* 3. Main Data Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
          overflow: 'hidden',
          padding: '18px 20px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {([
              'ALL',
              'QC Pending',
              'QC In Progress',
              'QC Passed',
              'QC Failed',
              'Partially Passed',
              'Rejected',
            ] as const).map((tab) => (
              <Button
                key={tab}
                size="small"
                onClick={() => setActiveTab(tab)}
                style={{
                  borderRadius: 14,
                  fontWeight: 700,
                  fontSize: 12,
                  background: activeTab === tab ? '#2563EB' : '#F1EDF9',
                  color: activeTab === tab ? '#FFFFFF' : '#64748B',
                  borderColor: activeTab === tab ? '#2563EB' : '#ECE8F6',
                }}
              >
                {tab}
              </Button>
            ))}
          </div>

          <div style={{ fontSize: 12, color: '#64748B' }}>
            Showing <strong>{filteredGrns.length}</strong> of {grns.length} goods received notes
          </div>
        </div>

        {/* Premium Enterprise Table */}
        <Table
          dataSource={filteredGrns}
          columns={columns}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total, range) => (
              <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
                Showing {range[0]} to {range[1]} of {total} GRN intake records
              </span>
            ),
          }}
          scroll={{ x: 1950 }}
          style={{
            borderRadius: 12,
          }}
        />
      </div>

      {/* Create / Edit GRN Modal */}
      <Modal
        title={editingGrn ? `Edit Goods Received Note (GRN) • ${editingGrn.grnNumber}` : 'Create Goods Received Note (GRN) & QA Inspection'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingGrn(null);
          form.resetFields();
        }}
        footer={null}
        width={760}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateSubmit} className="mt-4">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="poNumber"
                label="Reference Purchase Order #"
                rules={[{ required: true, message: 'Please select or enter PO #' }]}
              >
                <Select
                  placeholder="Select approved PO"
                  options={orders.map((o) => ({
                    label: `${o.poNumber} • ${o.supplierName}`,
                    value: o.poNumber,
                  }))}
                  onChange={(poNum) => {
                    const match = orders.find((o) => o.poNumber === poNum);
                    if (match) {
                      const itm = match.items && match.items[0] ? match.items[0] : null;
                      const q = (match as any).quantity || itm?.orderedQty || 10;
                      const price = (match as any).unitPurchasePrice || itm?.unitPrice || 45000;
                      const disc = itm?.discountPercent || 5;
                      const gst = itm?.taxPercent || 18;
                      const gross = Math.round(q * price * (1 + gst / 100));

                      form.setFieldsValue({
                        supplierName: match.supplierName,
                        productName: (match as any).product || itm?.productName || 'Industrial Consignment',
                        brand: (match as any).brand || itm?.brand || 'Industrial Std',
                        sku: itm?.sku || 'SKU-GEN',
                        orderedQty: q,
                        receivedQty: q,
                        acceptedQty: q,
                        rejectedQty: 0,
                        costPrice: price,
                        discountPercentage: disc,
                        gstRate: gst,
                        marginPercent: 20,
                        invoiceAmount: gross,
                        supplierInvoiceNumber: `INV-${match.poNumber.slice(-4)}-01`,
                        warehouseName: match.deliveryWarehouse || 'Main Central Hub - Chennai',
                        paymentType: 'Credit',
                        creditPeriodDays: 30,
                      });
                      message.info(`PO ${match.poNumber} details imported into GRN form!`);
                    }
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="supplierName" label="Supplier / Vendor" rules={[{ required: true }]}>
                <Input placeholder="Supplier trade name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="supplierDeliveryChallan" label="Delivery Challan / Bill of Lading" rules={[{ required: true }]}>
                <Input placeholder="e.g. DC-2026-9921" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="warehouseName" label="Intake Receiving Warehouse" initialValue="Main Central Hub - Chennai">
                <Select
                  options={[
                    { value: 'Main Central Hub - Chennai', label: 'Main Central Hub - Chennai' },
                    { value: 'R&D Testing Facility - Bengaluru', label: 'R&D Testing Facility - Bengaluru' },
                    { value: 'Ambattur Sub-Plant', label: 'Ambattur Sub-Plant' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Product Specifications, Cost Price, GST & Margin Structure */}
          <div style={{ background: '#FAF5FF', padding: '14px 16px', borderRadius: 10, border: '1px solid #E9D5FF', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#5421A8' }}>
                <Package size={16} color="#7544D6" />
                <span>Product Financials: Cost Price, GST Tax, Margins & Selling Rate</span>
              </div>
              <Tag color="purple" style={{ fontWeight: 700 }}>Auto-Pricing Engine</Tag>
            </div>

            <Row gutter={16}>
              <Col span={10}>
                <Form.Item name="productName" label="Product Name / Item Description" rules={[{ required: true }]}>
                  <Input placeholder="Item Description" />
                </Form.Item>
              </Col>
              <Col span={7}>
                <Form.Item name="brand" label="Brand" initialValue="Industrial Std">
                  <Input placeholder="Brand name" />
                </Form.Item>
              </Col>
              <Col span={7}>
                <Form.Item name="sku" label="SKU / Item Code" initialValue="SKU-GEN">
                  <Input placeholder="SKU Code" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={6}>
                <Form.Item
                  name="costPrice"
                  label="Unit Cost Price (₹)"
                  rules={[{ required: true, message: 'Cost price required' }]}
                  initialValue={5000}
                >
                  <InputNumber style={{ width: '100%' }} min={1} placeholder="₹ Base Cost" prefix={<DollarSign size={14} color="#64748B" />} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="gstRate" label="Applicable GST (%)" initialValue={18}>
                  <Select
                    options={[
                      { value: 0, label: '0% (Exempted)' },
                      { value: 5, label: '5% GST' },
                      { value: 12, label: '12% GST' },
                      { value: 18, label: '18% Standard GST' },
                      { value: 28, label: '28% Luxury / Heavy' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="marginPercent" label="Target Profit Margin (%)" initialValue={20}>
                  <InputNumber style={{ width: '100%' }} min={0} max={200} placeholder="e.g. 20%" prefix={<TrendingUp size={14} color="#16A34A" />} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <div style={{ marginTop: 24, padding: '6px 12px', background: '#FFFFFF', borderRadius: 8, border: '1px solid #DDD6FE', fontSize: 11.5 }}>
                  <div style={{ color: '#64748B' }}>Rec. Selling Price:</div>
                  <strong style={{ color: '#7544D6', fontSize: 13 }}>
                    ₹{Math.round(
                      (Number(watchCostPrice || 5000) * (1 - Number(watchDiscountPct || 0) / 100)) *
                      (1 + Number(watchGstRate || 18) / 100) *
                      (1 + Number(watchMarginPct || 20) / 100)
                    ).toLocaleString('en-IN')}
                  </strong>
                </div>
              </Col>
            </Row>
          </div>

          {/* Quantities Verification (e.g. Ordered 100, Received 90) */}
          <div style={{ background: '#FFFFFF', padding: '12px 14px', borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <FileCheck size={15} color="#2563EB" />
              <span>Intake Quantity Verification (e.g. Ordered 100, Received 90):</span>
            </div>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item name="orderedQty" label="PO Ordered Qty" rules={[{ required: true }]}>
                  <InputNumber className="w-full" min={1} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  name="receivedQty"
                  label="Actual Received Qty"
                  rules={[{ required: true }]}
                  help="Edit here if supplier supplied less (e.g. 90/100)"
                >
                  <InputNumber
                    className="w-full"
                    min={1}
                    onChange={(val) => {
                      const num = Number(val) || 0;
                      form.setFieldsValue({
                        acceptedQty: num,
                        rejectedQty: 0,
                      });
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="acceptedQty" label="Accepted Qty (QC OK)" rules={[{ required: true }]}>
                  <InputNumber
                    className="w-full"
                    min={0}
                    onChange={(val) => {
                      const accepted = Number(val) || 0;
                      const received = Number(form.getFieldValue('receivedQty')) || 0;
                      form.setFieldsValue({
                        rejectedQty: Math.max(0, received - accepted),
                      });
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="rejectedQty" label="Rejected Qty (QC Fail)" initialValue={0}>
                  <InputNumber
                    className="w-full"
                    min={0}
                    onChange={(val) => {
                      const rejected = Number(val) || 0;
                      const received = Number(form.getFieldValue('receivedQty')) || 0;
                      form.setFieldsValue({
                        acceptedQty: Math.max(0, received - rejected),
                      });
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* Replacement / Substitute Product Intake (e.g. PO Ordered 100 of Product A; Supplier supplied 90 of Product A + 10 of Product B) */}
          <div style={{ background: '#FFFBEB', padding: '12px 14px', borderRadius: 10, border: '1px solid #FDE68A', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#B45309', display: 'flex', alignItems: 'center', gap: 6 }}>
                <TrendingUp size={15} color="#D97706" />
                <span>Replacement / Substituted Item Supplied (Optional - e.g. 10 Pcs of Product B):</span>
              </div>
              <Tag color="gold" style={{ fontWeight: 700 }}>Variance Support</Tag>
            </div>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="substituteProductName" label="Substituted Product Name">
                  <Input placeholder="e.g. Alternate Heavy Bearing B-10" />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="substituteSku" label="Substitute SKU">
                  <Input placeholder="e.g. SKU-ALT-02" />
                </Form.Item>
              </Col>
              <Col span={5}>
                <Form.Item name="substituteQty" label="Supplied Qty">
                  <InputNumber className="w-full" min={0} placeholder="e.g. 10" />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="substituteCostPrice" label="Agreed Cost (₹)">
                  <InputNumber className="w-full" min={0} placeholder="e.g. 4800" />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="substitutionReason" label="Reason for Product Substitution & Manager Approval" style={{ marginBottom: 0 }}>
              <Input placeholder="e.g. Supplier out of stock for Product A; supplied compatible grade Product B with prior manager approval." />
            </Form.Item>
          </div>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="batchLotNumber" label="Batch / Lot Tracking Number" initialValue={`LOT-${new Date().getFullYear()}-01`}>
                <Input placeholder="e.g. LOT-SIEM-2026-B1" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="qcInspector" label="QC QA Inspector Name" initialValue="Dinesh Kumar (QA Lead)">
                <Input placeholder="Inspector Name" />
              </Form.Item>
            </Col>
          </Row>

          {/* Supplier Credit Bill & Negotiated Discount Section */}
          <div style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#1E293B', marginBottom: 10 }}>
              <Receipt size={16} color="#4318FF" />
              <span>Supplier Credit Bill & Negotiated Discount Entry</span>
            </div>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  name="supplierInvoiceNumber"
                  label="Supplier Bill / Invoice #"
                  rules={[{ required: true, message: 'Please enter bill #' }]}
                  initialValue={`BILL-${Math.floor(1000 + Math.random() * 9000)}`}
                >
                  <Input placeholder="e.g. BILL-2026-4401" prefix={<Receipt size={14} color="#64748B" />} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="invoiceAmount"
                  label="Gross Bill Amount (₹)"
                  rules={[{ required: true, message: 'Enter invoice amount' }]}
                  initialValue={450000}
                >
                  <InputNumber style={{ width: '100%' }} min={1} placeholder="₹ Total bill amount" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="discountPercentage"
                  label="Negotiated Discount (%)"
                  initialValue={5}
                >
                  <InputNumber style={{ width: '100%' }} min={0} max={100} placeholder="e.g. 5%" prefix={<BadgePercent size={14} color="#059669" />} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="paymentType" label="Billing / Settlement Mode" initialValue="Credit">
                  <Select
                    options={[
                      { value: 'Credit', label: 'Credit Bill (Payment Terms / Due Date)' },
                      { value: 'Cash', label: 'Cash / Immediate Payment' },
                      { value: 'Partial', label: 'Partial Advance Adjusted' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="creditPeriodDays" label="Credit Period Allowed (Days)" initialValue={30}>
                  <Select
                    options={[
                      { value: 15, label: '15 Days Credit' },
                      { value: 30, label: '30 Days Credit (Standard)' },
                      { value: 45, label: '45 Days Credit' },
                      { value: 60, label: '60 Days Credit' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <Form.Item name="rejectionReason" label="Rejection Reason & Goods Defect Notes (If Rejected Qty > 0 -> Generates Debit Note)">
            <Input.TextArea rows={2} placeholder="Specify defect details (physical damage, spec deviation, leakage, etc.) for auto-issuing Supplier Debit Note" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => {
              setIsModalOpen(false);
              setEditingGrn(null);
              form.resetFields();
            }}>
              Cancel
            </Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#5421A8', borderColor: '#5421A8' }}>
              {editingGrn ? 'Save Changes & Update Inventory' : 'Confirm GRN & Update Inventory'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Comprehensive 10-Section Goods Received Note Detail Modal */}
      <GrnDetailComprehensiveModal
        open={!!selectedGrn}
        grn={selectedGrn}
        supplier={suppliers.find((s) => s.supplierName === selectedGrn?.supplierName) || null}
        onClose={() => setSelectedGrn(null)}
        onPrintLandscape={(record) => {
          setSelectedGrn(null);
          setPrintLandscapeGrn(record);
        }}
        onOpenQcInspect={(record) => {
          setSelectedGrn(null);
          setQcInspectGrn(record);
        }}
      />
      {/* Certified Landscape Print & PDF Download Modal */}
      <GrnLandscapePrintModal
        open={!!printLandscapeGrn}
        onClose={() => setPrintLandscapeGrn(null)}
        grn={printLandscapeGrn}
      />
      {/* Quality Control (QC) Product Inspection Modal */}
      <QcInspectionModal
        open={!!qcInspectGrn}
        grn={qcInspectGrn}
        onClose={() => setQcInspectGrn(null)}
        onSaveQc={(updatedGrn) => {
          setGrns((prev) => prev.map((g) => (g.id === updatedGrn.id ? updatedGrn : g)));
          // Sync with PO grnStatus
          const totalAcc = updatedGrn.items.reduce((s, it) => s + (it.acceptedQty || 0), 0);
          const totalOrd = updatedGrn.items.reduce((s, it) => s + (it.orderedQty || 0), 0);
          setOrders((prev) =>
            prev.map((o) =>
              o.poNumber === updatedGrn.poNumber
                ? {
                    ...o,
                    grnStatus: totalAcc >= totalOrd ? 'Completely Received' : 'Partially Received',
                  }
                : o
            )
          );
        }}
      />
    </div>
  );
};
