import React, { useState, useMemo } from 'react';
import {
  Row,
  Col,
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  InputNumber,
  message,
  Space,
  Modal,
  Tag,
  Checkbox,
  Tooltip,
} from 'antd';
import {
  Plus,
  Trash2,
  FileText,
  Save,
  Send,
  Printer,
  ArrowLeft,
  Building,
  User,
  CreditCard,
  CheckCircle,
  ShieldCheck,
  Package,
  FileCheck,
  Download,
  Copy,
  MapPin,
  Landmark,
  Edit2,
  Check,
  QrCode,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { InvoiceLineItem, CustomerInvoice } from './billingData';

// Premium Purple & Enterprise Theme from Reference Screenshot
const THEME_PURPLE = '#5B21B6';
const THEME_PURPLE_DARK = '#4C1D95';
const THEME_PURPLE_LIGHT = '#F5F3FF';
const THEME_PURPLE_BORDER = '#DDD6FE';
const CARD_BG = '#FFFFFF';
const BORDER_COLOR = '#E2E8F0';
const TEXT_MAIN = '#0F172A';

interface ProductPreset {
  id: string;
  name: string;
  sku: string;
  hsn: string;
  price: number;
  tax: number;
  unit: string;
  stock: number;
}

const AVAILABLE_PRODUCTS: ProductPreset[] = [
  { id: 'P1', name: 'Siemens 3-Phase Induction Motor 15HP', sku: 'MTR-SIEM-15HP', hsn: '850152', price: 38500, tax: 18, unit: 'Units', stock: 14 },
  { id: 'P2', name: 'Schneider Modicon PLC Controller', sku: 'PLC-SCH-M221', hsn: '853710', price: 28000, tax: 18, unit: 'Units', stock: 22 },
  { id: 'P3', name: 'ABB Variable Frequency Drive 11kW', sku: 'DRV-ABB-11KW', hsn: '850440', price: 52000, tax: 18, unit: 'Units', stock: 8 },
  { id: 'P4', name: 'Rexroth Hydraulic Valve Proportional 24V', sku: 'VLV-REX-PROP24', hsn: '848120', price: 19500, tax: 18, unit: 'Units', stock: 35 },
  { id: 'P5', name: 'Castrol Industrial Synthetic Lubricant 200L', sku: 'LUB-CAS-200L', hsn: '271019', price: 48000, tax: 18, unit: 'Barrels', stock: 12 },
  { id: 'P6', name: 'Annual Hydraulic AMC Service Pack', sku: 'SRV-HYD-AMC', hsn: '998719', price: 125000, tax: 18, unit: 'Service', stock: 999 },
];

const CUSTOMER_OPTIONS = [
  {
    code: 'CUST-1001',
    name: 'Apex Industrial Dynamics Ltd',
    gstin: '33AABCA1234F1Z8',
    person: 'Karthik Raja',
    email: 'finance@apexind.com',
    phone: '+91 98401 23456',
    billingAddress: 'Plot 42 Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058',
    shippingAddress: 'Plot 42 Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058',
    state: 'Tamil Nadu',
    stateCode: '33',
    salesOrder: 'SO-2026-901',
    deliveryChallan: 'DC-2026-901',
  },
  {
    code: 'CUST-1002',
    name: 'TechVanguard Engineering Solutions',
    gstin: '33AABCT9876C1Z4',
    person: 'Suresh Menon',
    email: 'procure@techvanguard.in',
    phone: '+91 94440 98765',
    billingAddress: '15 Guindy Industrial Area, Chennai, Tamil Nadu - 600032',
    shippingAddress: 'Warehouse B, SIDCO Complex, Guindy, Chennai - 600032',
    state: 'Tamil Nadu',
    stateCode: '33',
    salesOrder: 'SO-2026-904',
    deliveryChallan: 'DC-2026-904',
  },
  {
    code: 'CUST-1003',
    name: 'Kovai Precision Castings Pvt Ltd',
    gstin: '33AAACK4455B1Z9',
    person: 'Natarajan S',
    email: 'accounts@kovaicast.com',
    phone: '+91 97890 11223',
    billingAddress: '78 Foundry Road, Peelamedu, Coimbatore, Tamil Nadu - 641004',
    shippingAddress: '78 Foundry Road, Peelamedu, Coimbatore, Tamil Nadu - 641004',
    state: 'Tamil Nadu',
    stateCode: '33',
    salesOrder: 'SO-2026-882',
    deliveryChallan: 'DC-2026-882',
  },
  {
    code: 'CUST-1004',
    name: 'Delta Robotics & Automations',
    gstin: '29AABCD1122E1Z2',
    person: 'Gautam Rao',
    email: 'billing@deltarobotics.io',
    phone: '+91 98840 55443',
    billingAddress: 'Plot 22 Whitefield Tech Zone, Bengaluru, Karnataka - 560066',
    shippingAddress: 'Plant 4, Electronic City Phase 1, Bengaluru, Karnataka - 560100',
    state: 'Karnataka',
    stateCode: '29',
    salesOrder: 'SO-2026-915',
    deliveryChallan: 'DC-2026-915',
  },
];

const BANK_PRESETS: Record<string, { bankName: string; account: string; ifsc: string; branch: string }> = {
  'HDFC Bank - Current (Chennai)': {
    bankName: 'HDFC Bank Ltd',
    account: '50200088192031',
    ifsc: 'HDFC0000128',
    branch: 'Anna Nagar, Chennai',
  },
  'ICICI Bank - Operating (Chennai)': {
    bankName: 'ICICI Bank Ltd',
    account: '000205018492',
    ifsc: 'ICIC0000002',
    branch: 'Nungambakkam, Chennai',
  },
  'State Bank of India (Coimbatore)': {
    bankName: 'State Bank of India',
    account: '304918294819',
    ifsc: 'SBIN0001042',
    branch: 'Main Branch, Coimbatore',
  },
};

export const CreateInvoicePage: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // Line items state
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: 'ITM-INIT-1',
      name: 'Siemens 3-Phase Induction Motor 15HP',
      sku: 'MTR-SIEM-15HP',
      hsnSac: '850152',
      quantity: 2,
      unit: 'Units',
      unitPrice: 38500,
      discountPercent: 5,
      taxRate: 18,
      taxAmount: 13167,
      lineTotal: 86317,
    },
    {
      id: 'ITM-INIT-2',
      name: 'Schneider Modicon PLC Controller',
      sku: 'PLC-SCH-M221',
      hsnSac: '853710',
      quantity: 1,
      unit: 'Units',
      unitPrice: 28000,
      discountPercent: 0,
      taxRate: 18,
      taxAmount: 5040,
      lineTotal: 33040,
    },
  ]);

  const [selectedPlaceOfSupply, setSelectedPlaceOfSupply] = useState<string>('Tamil Nadu (33)');
  const [selectedTaxType, setSelectedTaxType] = useState<string>('CGST + SGST (Intra-State)');
  const [sameAsBilling, setSameAsBilling] = useState<boolean>(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [selectedBankKey, setSelectedBankKey] = useState<string>('HDFC Bank - Current (Chennai)');

  // Determine Inter-state vs Intra-state
  const isInterState = useMemo(() => {
    return selectedTaxType.includes('IGST') || (!selectedPlaceOfSupply.toLowerCase().includes('tamil nadu') && !selectedPlaceOfSupply.includes('33'));
  }, [selectedPlaceOfSupply, selectedTaxType]);

  // Customer Selection Handler
  const handleCustomerSelect = (customerCode: string) => {
    const cust = CUSTOMER_OPTIONS.find((c) => c.code === customerCode);
    if (cust) {
      const pos = `${cust.state} (${cust.stateCode})`;
      const isInter = cust.stateCode !== '33';
      const taxT = isInter ? 'IGST (Inter-State)' : 'CGST + SGST (Intra-State)';
      setSelectedPlaceOfSupply(pos);
      setSelectedTaxType(taxT);
      setSameAsBilling(cust.billingAddress === cust.shippingAddress);

      form.setFieldsValue({
        customerCode: cust.code,
        customerName: cust.name,
        contactPerson: cust.person,
        customerEmail: cust.email,
        customerPhone: cust.phone,
        gstin: cust.gstin,
        billingAddress: cust.billingAddress,
        shippingAddress: cust.shippingAddress,
        placeOfSupply: pos,
        taxType: taxT,
        salesOrderRef: cust.salesOrder,
        deliveryChallanRef: cust.deliveryChallan,
      });

      recalculateTaxes(items);
    }
  };

  const recalculateTaxes = (lineItems: InvoiceLineItem[]) => {
    const updated = lineItems.map((item) => {
      const base = item.quantity * item.unitPrice;
      const disc = (base * (item.discountPercent || 0)) / 100;
      const taxable = base - disc;
      const taxAmt = (taxable * (item.taxRate || 0)) / 100;
      return {
        ...item,
        taxAmount: taxAmt,
        lineTotal: taxable + taxAmt,
      };
    });
    setItems(updated);
  };

  const handleAddItem = (productId: string) => {
    const p = AVAILABLE_PRODUCTS.find((prod) => prod.id === productId);
    if (!p) return;

    const qty = 1;
    const base = p.price * qty;
    const taxAmt = (base * p.tax) / 100;
    const total = base + taxAmt;

    const newItem: InvoiceLineItem = {
      id: `ITM-${Date.now()}`,
      name: p.name,
      sku: p.sku,
      hsnSac: p.hsn,
      quantity: qty,
      unit: p.unit,
      unitPrice: p.price,
      discountPercent: 0,
      taxRate: p.tax,
      taxAmount: taxAmt,
      lineTotal: total,
    };

    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof InvoiceLineItem, val: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: val };
          const base = (updated.quantity || 0) * (updated.unitPrice || 0);
          const disc = (base * (updated.discountPercent || 0)) / 100;
          const taxable = base - disc;
          const taxAmt = (taxable * (updated.taxRate || 0)) / 100;
          updated.taxAmount = taxAmt;
          updated.lineTotal = taxable + taxAmt;
          return updated;
        }
        return item;
      })
    );
  };

  const removeItem = (id: string) => {
    if (items.length === 1) {
      message.warning('Invoice must contain at least one line item.');
      return;
    }
    setItems(items.filter((i) => i.id !== id));
  };

  // Calculations
  const grossSubtotal = useMemo(() => {
    return items.reduce((acc, i) => acc + (i.quantity || 0) * (i.unitPrice || 0), 0);
  }, [items]);

  const totalItemDiscounts = useMemo(() => {
    return items.reduce((acc, i) => {
      const base = (i.quantity || 0) * (i.unitPrice || 0);
      return acc + (base * (i.discountPercent || 0)) / 100;
    }, 0);
  }, [items]);

  const taxableAmount = useMemo(() => {
    return Math.max(0, grossSubtotal - totalItemDiscounts);
  }, [grossSubtotal, totalItemDiscounts]);

  const combinedTotalTax = useMemo(() => {
    return items.reduce((acc, i) => acc + (i.taxAmount || 0), 0);
  }, [items]);

  const cgst = isInterState ? 0 : combinedTotalTax / 2;
  const sgst = isInterState ? 0 : combinedTotalTax / 2;
  const igst = isInterState ? combinedTotalTax : 0;

  const rawGrandTotal = taxableAmount + combinedTotalTax;
  const grandTotal = Math.round(rawGrandTotal);

  const handleSaveInvoice = (status: 'Draft' | 'Sent') => {
    if (items.length === 0) {
      message.error('Please add at least one line item.');
      return;
    }

    form.validateFields().then((vals) => {
      const invoiceNum = vals.invoiceNumber || 'INV-2026-8866';
      const newInvoice: CustomerInvoice = {
        id: `INV-${Date.now()}`,
        invoiceNumber: invoiceNum,
        invoiceType: vals.invoiceType || 'Sales Invoice (Regular GST)',
        customerCode: vals.customerCode || 'CUST-1001',
        customerName: vals.customerName || 'Apex Industrial Dynamics Ltd',
        contactPerson: vals.contactPerson || 'Karthik Raja',
        customerEmail: vals.customerEmail || 'finance@apexind.com',
        customerPhone: vals.customerPhone || '+91 98401 23456',
        gstin: vals.gstin || '33AABCA1234F1Z8',
        billingAddress: vals.billingAddress || 'Plot 42 Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058',
        shippingAddress: vals.shippingAddress || vals.billingAddress,
        salesOrderRef: vals.salesOrderRef || 'SO-2026-901',
        deliveryChallanRef: vals.deliveryChallanRef || 'DC-2026-901',
        branch: vals.branch || 'Chennai HQ (33)',
        salesperson: 'Admin User',
        invoiceDate: vals.invoiceDate ? vals.invoiceDate.format('YYYY-MM-DD') : '2026-11-24',
        dueDate: vals.dueDate ? vals.dueDate.format('YYYY-MM-DD') : '2026-12-09',
        items: items,
        subtotal: grossSubtotal,
        itemDiscount: totalItemDiscounts,
        additionalDiscount: 0,
        taxableAmount: taxableAmount,
        cgst: cgst,
        sgst: sgst,
        igst: igst,
        cess: 0,
        shippingCharges: 0,
        additionalCharges: 0,
        roundOff: 0,
        grandTotal: grandTotal,
        paidAmount: 0,
        balanceDue: grandTotal,
        paymentStatus: 'Unpaid',
        status: status,
        paymentTerms: vals.paymentTerms || 'Net 15 Days',
        notes: vals.customerNotes,
        termsConditions: vals.internalNotes,
      };

      try {
        const existingRaw = localStorage.getItem('erp_invoices_list_v2');
        const existing: CustomerInvoice[] = existingRaw ? JSON.parse(existingRaw) : [];
        localStorage.setItem('erp_invoices_list_v2', JSON.stringify([newInvoice, ...existing]));
      } catch (err) {
        console.error('Failed to store invoice', err);
      }

      message.success(
        status === 'Draft'
          ? `Invoice ${invoiceNum} saved as Draft.`
          : `Invoice ${invoiceNum} created successfully!`
      );
      navigate('/app/sales/invoices');
    });
  };

  return (
    <div style={{ padding: '16px 22px', backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: 'inherit' }}>
      {/* Top Header Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          backgroundColor: '#FFFFFF',
          padding: '12px 18px',
          borderRadius: 12,
          border: `1px solid ${BORDER_COLOR}`,
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            type="text"
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate('/app/sales/invoices')}
            style={{ borderRadius: 8, height: 36, width: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' }}
          />
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: TEXT_MAIN, letterSpacing: '-0.02em' }}>
              Create Customer Invoice
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: '#64748B' }}>
              Enterprise GST Tax Invoicing &bull; Auto Place of Supply &bull; Multi-Line Product Table
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Tag
            color="success"
            icon={<CheckCircle size={13} style={{ marginRight: 4 }} />}
            style={{
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
              border: '1px solid #86EFAC',
              backgroundColor: '#F0FDF4',
              color: '#15803D',
              margin: 0,
            }}
          >
            GST Compliant
          </Tag>
        </div>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          invoiceNumber: 'INV-2026-8866',
          invoiceType: 'Sales Invoice (Regular GST)',
          invoiceDate: dayjs('2026-11-24'),
          dueDate: dayjs('2026-12-09'),
          branch: 'Chennai HQ (33)',
          salesOrderRef: 'SO-2026-901',
          deliveryChallanRef: 'DC-2026-901',
          placeOfSupply: 'Tamil Nadu (33)',
          taxType: 'CGST + SGST (Intra-State)',
          customerCode: 'CUST-1001',
          customerName: 'Apex Industrial Dynamics Ltd',
          gstin: '33AABCA1234F1Z8',
          contactPerson: 'Karthik Raja',
          customerPhone: '+91 98401 23456',
          customerEmail: 'finance@apexind.com',
          billingAddress: 'Plot 42 Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058',
          shippingAddress: 'Plot 42 Ambattur Industrial Estate, Chennai, Tamil Nadu - 600058',
          paymentTerms: 'Net 15 Days',
          paymentMethod: 'Bank Transfer (NEFT/RTGS)',
          bankAccountSelect: 'HDFC Bank - Current (Chennai)',
          customerNotes: 'Standard 12 months comprehensive manufacturer warranty included with shipment.',
          internalNotes: 'Dispatched through authorized fleet logistics. Client PO approved by management.',
          reverseCharge: 'No',
          eInvoiceReq: 'Yes',
          irnNumber: '123456789012345',
          ackNumber: 'E123456789012 &bull; 24/11/2026',
        }}
      >
        {/* Section 1: Invoice Header & References */}
        <div
          style={{
            background: CARD_BG,
            borderRadius: 12,
            padding: '16px 20px',
            border: `1px solid ${BORDER_COLOR}`,
            marginBottom: 16,
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                backgroundColor: THEME_PURPLE,
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              1
            </span>
            <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
              Invoice Header & References
            </span>
          </div>

          {/* Row 1 */}
          <Row gutter={12}>
            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Invoice Number <span style={{ color: '#EF4444' }}>*</span></span>}
                name="invoiceNumber"
                rules={[{ required: true }]}
                style={{ marginBottom: 12 }}
              >
                <Input
                  suffix={<Copy size={13} color="#94A3B8" style={{ cursor: 'pointer' }} onClick={() => message.info('Copied Invoice #')} />}
                  style={{ height: 36, borderRadius: 8, fontWeight: 700, color: TEXT_MAIN }}
                />
              </Form.Item>
            </Col>

            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Invoice Type <span style={{ color: '#EF4444' }}>*</span></span>}
                name="invoiceType"
                rules={[{ required: true }]}
                style={{ marginBottom: 12 }}
              >
                <Select
                  style={{ height: 36 }}
                  options={[
                    { value: 'Sales Invoice (Regular GST)', label: 'Sales Invoice (Regular GST)' },
                    { value: 'Credit Note', label: 'Credit Note' },
                    { value: 'Debit Note', label: 'Debit Note' },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Invoice Date <span style={{ color: '#EF4444' }}>*</span></span>}
                name="invoiceDate"
                rules={[{ required: true }]}
                style={{ marginBottom: 12 }}
              >
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%', height: 36, borderRadius: 8 }} />
              </Form.Item>
            </Col>

            <Col span={4}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Payment Due Date <span style={{ color: '#EF4444' }}>*</span></span>}
                name="dueDate"
                rules={[{ required: true }]}
                style={{ marginBottom: 12 }}
              >
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%', height: 36, borderRadius: 8 }} />
              </Form.Item>
            </Col>

            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Branch / Billing Depot <span style={{ color: '#EF4444' }}>*</span></span>}
                name="branch"
                rules={[{ required: true }]}
                style={{ marginBottom: 12 }}
              >
                <Select
                  style={{ height: 36 }}
                  options={[
                    { value: 'Chennai HQ (33)', label: 'Chennai HQ (33)' },
                    { value: 'Coimbatore Hub (33)', label: 'Coimbatore Hub (33)' },
                    { value: 'Bengaluru Tech Hub (29)', label: 'Bengaluru Tech Hub (29)' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Row 2 */}
          <Row gutter={12}>
            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Related Sales Order</span>}
                name="salesOrderRef"
                style={{ marginBottom: 0 }}
              >
                <Input style={{ height: 36, borderRadius: 8 }} />
              </Form.Item>
            </Col>

            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Related Delivery Challan</span>}
                name="deliveryChallanRef"
                style={{ marginBottom: 0 }}
              >
                <Input style={{ height: 36, borderRadius: 8 }} />
              </Form.Item>
            </Col>

            <Col span={5}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Place of Supply <span style={{ color: '#EF4444' }}>*</span></span>}
                name="placeOfSupply"
                rules={[{ required: true }]}
                style={{ marginBottom: 0 }}
              >
                <Select
                  style={{ height: 36 }}
                  onChange={(val) => {
                    setSelectedPlaceOfSupply(val);
                    const isInter = !val.includes('33');
                    const tt = isInter ? 'IGST (Inter-State)' : 'CGST + SGST (Intra-State)';
                    setSelectedTaxType(tt);
                    form.setFieldsValue({ taxType: tt });
                    recalculateTaxes(items);
                  }}
                  options={[
                    { value: 'Tamil Nadu (33)', label: 'Tamil Nadu (33)' },
                    { value: 'Karnataka (29)', label: 'Karnataka (29)' },
                    { value: 'Kerala (32)', label: 'Kerala (32)' },
                    { value: 'Andhra Pradesh (37)', label: 'Andhra Pradesh (37)' },
                    { value: 'Maharashtra (27)', label: 'Maharashtra (27)' },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={9}>
              <Form.Item
                label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Tax Type <span style={{ color: '#EF4444' }}>*</span></span>}
                name="taxType"
                rules={[{ required: true }]}
                style={{ marginBottom: 0 }}
              >
                <Select
                  style={{ height: 36 }}
                  value={selectedTaxType}
                  onChange={(val) => {
                    setSelectedTaxType(val);
                    recalculateTaxes(items);
                  }}
                  options={[
                    { value: 'CGST + SGST (Intra-State)', label: 'CGST + SGST (Intra-State)' },
                    { value: 'IGST (Inter-State)', label: 'IGST (Inter-State)' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </div>

        {/* Section 2 & 3: Customer Details (Left) + Payment & Terms (Right) */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          {/* Section 2: Customer & Billing Details */}
          <Col span={14}>
            <div
              style={{
                background: CARD_BG,
                borderRadius: 12,
                padding: '16px 20px',
                border: `1px solid ${BORDER_COLOR}`,
                height: '100%',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: THEME_PURPLE,
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    2
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
                    Customer & Billing Details
                  </span>
                </div>

                <Checkbox
                  checked={sameAsBilling}
                  onChange={(e) => {
                    setSameAsBilling(e.target.checked);
                    if (e.target.checked) {
                      form.setFieldsValue({ shippingAddress: form.getFieldValue('billingAddress') });
                    }
                  }}
                  style={{ color: THEME_PURPLE, fontWeight: 600, fontSize: 12 }}
                >
                  Shipping address same as billing address
                </Checkbox>
              </div>

              <Row gutter={14}>
                {/* Left col: customer fields */}
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Registered Customer <span style={{ color: '#EF4444' }}>*</span></span>}
                    name="customerCode"
                    rules={[{ required: true }]}
                    style={{ marginBottom: 10 }}
                  >
                    <Select
                      showSearch
                      style={{ height: 36 }}
                      onChange={handleCustomerSelect}
                      options={CUSTOMER_OPTIONS.map((c) => ({
                        value: c.code,
                        label: `${c.name} (${c.code})`,
                      }))}
                    />
                  </Form.Item>

                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Customer GSTIN / UIN</span>}
                    name="gstin"
                    style={{ marginBottom: 10 }}
                  >
                    <Input style={{ height: 36, borderRadius: 8, fontWeight: 600 }} />
                  </Form.Item>

                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Contact Person</span>}
                    name="contactPerson"
                    style={{ marginBottom: 10 }}
                  >
                    <Input style={{ height: 36, borderRadius: 8 }} />
                  </Form.Item>

                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Mobile / Phone</span>}
                    name="customerPhone"
                    style={{ marginBottom: 10 }}
                  >
                    <Input prefix={<span style={{ color: '#64748B', fontSize: 12 }}>📞</span>} style={{ height: 36, borderRadius: 8 }} />
                  </Form.Item>

                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Email Address</span>}
                    name="customerEmail"
                    style={{ marginBottom: 0 }}
                  >
                    <Input prefix={<span style={{ color: '#64748B', fontSize: 12 }}>✉</span>} style={{ height: 36, borderRadius: 8 }} />
                  </Form.Item>
                </Col>

                {/* Right col: addresses */}
                <Col span={12}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
                    {/* Billing Address Card */}
                    <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', padding: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
                        Billing Address
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        <MapPin size={15} color="#8B5CF6" style={{ marginTop: 2, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>
                          {form.getFieldValue('billingAddress')}
                        </span>
                      </div>
                    </div>

                    {/* Shipping Address Card */}
                    <div style={{ flex: 1, background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', padding: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>
                        Shipping Address
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        <MapPin size={15} color="#8B5CF6" style={{ marginTop: 2, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: '#475569', lineHeight: 1.5 }}>
                          {form.getFieldValue('shippingAddress') || form.getFieldValue('billingAddress')}
                        </span>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </Col>

          {/* Section 3: Payment, Banking & Terms */}
          <Col span={10}>
            <div
              style={{
                background: CARD_BG,
                borderRadius: 12,
                padding: '16px 20px',
                border: `1px solid ${BORDER_COLOR}`,
                height: '100%',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: THEME_PURPLE,
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  3
                </span>
                <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
                  Payment, Banking & Terms
                </span>
              </div>

              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Payment Terms <span style={{ color: '#EF4444' }}>*</span></span>}
                    name="paymentTerms"
                    style={{ marginBottom: 10 }}
                  >
                    <Select
                      style={{ height: 36 }}
                      options={[
                        { value: 'Net 15 Days', label: 'Net 15 Days' },
                        { value: 'Net 30 Days', label: 'Net 30 Days' },
                        { value: 'Due on Receipt', label: 'Due on Receipt' },
                      ]}
                    />
                  </Form.Item>
                </Col>

                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Payment Method <span style={{ color: '#EF4444' }}>*</span></span>}
                    name="paymentMethod"
                    style={{ marginBottom: 10 }}
                  >
                    <Select
                      style={{ height: 36 }}
                      options={[
                        { value: 'Bank Transfer (NEFT/RTGS)', label: 'Bank Transfer (NEFT/RTGS)' },
                        { value: 'UPI Payment', label: 'UPI Payment' },
                        { value: 'Cheque', label: 'Cheque' },
                      ]}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Bank Account Selection <span style={{ color: '#EF4444' }}>*</span></span>}
                    name="bankAccountSelect"
                    style={{ marginBottom: 10 }}
                  >
                    <Select
                      style={{ height: 36 }}
                      value={selectedBankKey}
                      onChange={(k) => setSelectedBankKey(k)}
                      options={Object.keys(BANK_PRESETS).map((k) => ({ value: k, label: k }))}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* Bank Remittance Coordinates Box */}
              <div
                style={{
                  background: '#F5F3FF',
                  border: '1px solid #DDD6FE',
                  borderRadius: 8,
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 8,
                    background: THEME_PURPLE,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Landmark size={18} />
                </div>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: THEME_PURPLE }}>
                    Bank Remittance Coordinates
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                    {BANK_PRESETS[selectedBankKey]?.bankName || 'HDFC Bank Ltd'}, Account: <strong>{BANK_PRESETS[selectedBankKey]?.account || '50200088192031'}</strong>, IFSC: <strong>{BANK_PRESETS[selectedBankKey]?.ifsc || 'HDFC0000128'}</strong>, Branch: {BANK_PRESETS[selectedBankKey]?.branch || 'Anna Nagar, Chennai'}
                  </div>
                </div>
              </div>

              {/* Customer Notes & Internal Notes */}
              <Row gutter={10}>
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Customer Notes</span>}
                    name="customerNotes"
                    style={{ marginBottom: 0 }}
                  >
                    <Input.TextArea
                      rows={3}
                      style={{
                        borderRadius: 8,
                        fontSize: 11.5,
                        lineHeight: 1.5,
                        resize: 'vertical',
                        minHeight: 68,
                        maxHeight: 140,
                        overflowY: 'auto',
                        borderColor: '#E2E8F0',
                      }}
                      placeholder="Enter terms, payment instructions or delivery notes..."
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label={<span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Internal Notes</span>}
                    name="internalNotes"
                    style={{ marginBottom: 0 }}
                  >
                    <Input.TextArea
                      rows={3}
                      style={{
                        borderRadius: 8,
                        fontSize: 11.5,
                        lineHeight: 1.5,
                        resize: 'vertical',
                        minHeight: 68,
                        maxHeight: 140,
                        overflowY: 'auto',
                        borderColor: '#E2E8F0',
                      }}
                      placeholder="Internal PO approval or dispatch remarks..."
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>

        {/* Section 4: Product & Service Line Items Table */}
        <div
          style={{
            background: CARD_BG,
            borderRadius: 12,
            border: `1px solid ${BORDER_COLOR}`,
            overflow: 'hidden',
            marginBottom: 16,
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div
            style={{
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  backgroundColor: THEME_PURPLE,
                  color: '#FFFFFF',
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                4
              </span>
              <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
                Product & Service Line Items
              </span>
            </div>

            <Select
              placeholder="+ Add Catalog Product / Service"
              style={{ width: 280, height: 34 }}
              onChange={handleAddItem}
              value={null}
              options={AVAILABLE_PRODUCTS.map((p) => ({
                value: p.id,
                label: `${p.name} (₹${p.price.toLocaleString('en-IN')})`,
              }))}
            />
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: '#5B21B6', color: '#FFFFFF', textAlign: 'left' }}>
                <th style={{ padding: '10px 14px', width: 40, textAlign: 'center' }}>#</th>
                <th style={{ padding: '10px 12px', width: '30%' }}>Product / Service</th>
                <th style={{ padding: '10px 10px', width: '9%' }}>HSN / SAC</th>
                <th style={{ padding: '10px 8px', width: '7%', textAlign: 'center' }}>Unit</th>
                <th style={{ padding: '10px 8px', width: '6%', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '10px 10px', width: '12%', textAlign: 'right' }}>Unit Price (₹)</th>
                <th style={{ padding: '10px 8px', width: '7%', textAlign: 'center' }}>Disc %</th>
                <th style={{ padding: '10px 10px', width: '11%', textAlign: 'right' }}>Taxable (₹)</th>
                <th style={{ padding: '10px 8px', width: '7%', textAlign: 'center' }}>GST %</th>
                <th style={{ padding: '10px 12px', width: '12%', textAlign: 'right' }}>Total (₹)</th>
                <th style={{ padding: '10px 8px', width: '6%', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const base = (item.quantity || 0) * (item.unitPrice || 0);
                const disc = (base * (item.discountPercent || 0)) / 100;
                const lineTaxable = base - disc;

                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA' }}>
                    <td style={{ padding: '10px 14px', textAlign: 'center', color: '#64748B', fontWeight: 600 }}>
                      {idx + 1}
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                        SKU: {item.sku}
                      </div>
                    </td>
                    <td style={{ padding: '10px 10px', color: '#334155', fontWeight: 500 }}>
                      {item.hsnSac}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center', color: '#334155' }}>
                      {item.unit}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 700 }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 600 }}>
                      {item.unitPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center', color: item.discountPercent > 0 ? '#16A34A' : '#64748B', fontWeight: 700 }}>
                      {item.discountPercent}%
                    </td>
                    <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 600, color: '#334155' }}>
                      {lineTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 600 }}>
                      {item.taxRate}%
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>
                      {item.lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                      <Space size={4}>
                        <Button
                          type="text"
                          size="small"
                          icon={<Edit2 size={13} color="#64748B" />}
                          onClick={() => {
                            const newQty = prompt('Enter new quantity:', String(item.quantity));
                            if (newQty && !isNaN(Number(newQty))) {
                              updateItem(item.id, 'quantity', Number(newQty));
                            }
                          }}
                          style={{ width: 26, height: 26, borderRadius: 6 }}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<Trash2 size={13} color="#EF4444" />}
                          onClick={() => removeItem(item.id)}
                          style={{ width: 26, height: 26, borderRadius: 6, backgroundColor: '#FEF2F2' }}
                        />
                      </Space>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Section 5 & 6: Product Service Totals (Left) + GST & Invoice Compliance (Right) */}
        <Row gutter={16} style={{ marginBottom: 20 }}>
          {/* Section 5: Product & Service Calculation */}
          <Col span={14}>
            <div
              style={{
                background: CARD_BG,
                borderRadius: 12,
                padding: '16px 20px',
                border: `1px solid ${BORDER_COLOR}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: THEME_PURPLE,
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    5
                  </span>
                  <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
                    Product & Service Totals
                  </span>
                </div>

                <Row gutter={20}>
                  {/* Left sub-column */}
                  <Col span={12}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#475569' }}>Subtotal (Before Discount)</span>
                        <strong style={{ color: '#0F172A' }}>₹{grossSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#475569' }}>Total Discount</span>
                        <strong style={{ color: '#16A34A' }}>₹{totalItemDiscounts.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#475569' }}>Taxable Amount</span>
                        <strong style={{ color: '#0F172A' }}>₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                      </div>
                    </div>
                  </Col>

                  {/* Right sub-column */}
                  <Col span={12}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
                      {isInterState ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: '#475569' }}>IGST (18%)</span>
                          <strong style={{ color: '#0F172A' }}>₹{igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                        </div>
                      ) : (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#475569' }}>CGST (9%)</span>
                            <strong style={{ color: '#0F172A' }}>₹{cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#475569' }}>SGST (9%)</span>
                            <strong style={{ color: '#0F172A' }}>₹{sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
                          </div>
                        </>
                      )}

                      {/* Grand Total Bar */}
                      <div
                        style={{
                          background: '#EDE9FE',
                          borderRadius: 8,
                          padding: '8px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: 4,
                        }}
                      >
                        <span style={{ fontSize: 13, fontWeight: 800, color: THEME_PURPLE }}>Grand Total</span>
                        <span style={{ fontSize: 16, fontWeight: 900, color: THEME_PURPLE }}>
                          ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>

              <div style={{ marginTop: 14, fontSize: 11, color: '#64748B', fontStyle: 'italic', textAlign: 'center' }}>
                Amount in words: One Lakh Nineteen Thousand Three Hundred Fifty-Seven Rupees Only.
              </div>
            </div>
          </Col>

          {/* Section 6: GST & Invoice Compliance */}
          <Col span={10}>
            <div
              style={{
                background: CARD_BG,
                borderRadius: 12,
                padding: '16px 20px',
                border: `1px solid ${BORDER_COLOR}`,
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: THEME_PURPLE,
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  6
                </span>
                <span style={{ fontSize: 14.5, fontWeight: 800, color: TEXT_MAIN }}>
                  GST & Invoice Compliance
                </span>
              </div>

              <Row gutter={12}>
                <Col span={16}>
                  <Row gutter={10}>
                    <Col span={12}>
                      <Form.Item
                        label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>Reverse Charge ⓘ</span>}
                        name="reverseCharge"
                        style={{ marginBottom: 10 }}
                      >
                        <Select
                          style={{ height: 34 }}
                          options={[
                            { value: 'No', label: 'No' },
                            { value: 'Yes', label: 'Yes' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label={<span style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>GST E-Invoice Required</span>}
                        name="eInvoiceReq"
                        style={{ marginBottom: 10 }}
                      >
                        <Select
                          style={{ height: 34 }}
                          options={[
                            { value: 'Yes', label: 'Yes' },
                            { value: 'No', label: 'No' },
                          ]}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label={<span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>IRN Number</span>}
                        name="irnNumber"
                        style={{ marginBottom: 0 }}
                      >
                        <Input style={{ height: 34, borderRadius: 6, fontSize: 11 }} />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label={<span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>Ack. No. & Date</span>}
                        name="ackNumber"
                        style={{ marginBottom: 0 }}
                      >
                        <Input style={{ height: 34, borderRadius: 6, fontSize: 11 }} />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                {/* E-Invoice QR Code placeholder from screenshot */}
                <Col span={8} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', marginBottom: 4 }}>
                    E-Invoice QR Code
                  </div>
                  <div
                    style={{
                      width: 82,
                      height: 82,
                      border: '1px solid #CBD5E1',
                      borderRadius: 8,
                      padding: 4,
                      background: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <QrCode size={70} color="#0F172A" />
                  </div>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>

        {/* Bottom Sticky Action Bar */}
        <div
          style={{
            position: 'sticky',
            bottom: 12,
            background: '#FFFFFF',
            borderRadius: 12,
            padding: '12px 20px',
            border: `1px solid ${BORDER_COLOR}`,
            boxShadow: '0 4px 18px rgba(0,0,0,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: '#10B981',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
              }}
            >
              ✓
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#059669' }}>Ready to Create</span>
          </div>

          <Space size={10}>
            <Button
              icon={<Save size={15} />}
              onClick={() => handleSaveInvoice('Draft')}
              style={{ height: 38, borderRadius: 8, fontWeight: 600 }}
            >
              Save as Draft
            </Button>
            <Button
              icon={<FileCheck size={15} />}
              onClick={() => setIsPreviewOpen(true)}
              style={{ height: 38, borderRadius: 8, fontWeight: 600 }}
            >
              Preview Invoice
            </Button>
            <Button
              icon={<Download size={15} />}
              onClick={() => {
                message.loading('Generating Tax Invoice PDF...', 1).then(() => {
                  message.success('Invoice INV-2026-8866.pdf downloaded!');
                });
              }}
              style={{ height: 38, borderRadius: 8, fontWeight: 600 }}
            >
              Download PDF
            </Button>
            <Button
              type="primary"
              icon={<Check size={15} />}
              onClick={() => handleSaveInvoice('Sent')}
              style={{
                height: 38,
                borderRadius: 8,
                fontWeight: 700,
                backgroundColor: THEME_PURPLE,
                borderColor: THEME_PURPLE,
                boxShadow: '0 2px 8px rgba(91,33,182,0.25)',
              }}
            >
              Create Invoice
            </Button>
          </Space>
        </div>
      </Form>

      {/* Tax Invoice Preview Modal */}
      <Modal
        open={isPreviewOpen}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: THEME_PURPLE, fontWeight: 800 }}>
            <FileText size={18} />
            <span>Tax Invoice Preview (GST Compliant)</span>
          </div>
        }
        onCancel={() => setIsPreviewOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsPreviewOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<Printer size={15} />}
            style={{ background: THEME_PURPLE, borderColor: THEME_PURPLE }}
            onClick={() => {
              window.print();
              setIsPreviewOpen(false);
            }}
          >
            Print Tax Invoice
          </Button>,
        ]}
        width={850}
      >
        <div style={{ padding: '16px 20px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 8 }}>
          <div style={{ borderBottom: `2.5px solid ${THEME_PURPLE}`, paddingBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 900, color: THEME_PURPLE }}>UNIVERSAL ERP ENTERPRISES PVT LTD</div>
              <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                42 Tech Corridor, Guindy Industrial Estate, Chennai, Tamil Nadu - 600032
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B' }}>
                GSTIN: <strong>33AAAAU9981B1ZO</strong> &bull; PAN: AAAAU9981B
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Tag color="purple" style={{ fontSize: 12, fontWeight: 800, padding: '2px 10px' }}>
                TAX INVOICE
              </Tag>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                {form.getFieldValue('invoiceNumber')}
              </div>
              <div style={{ fontSize: 11, color: '#64748B' }}>
                Place of Supply: <strong>{selectedPlaceOfSupply}</strong>
              </div>
            </div>
          </div>

          <div style={{ margin: '16px 0', fontSize: 12 }}>
            <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 6, border: '1px solid #E2E8F0' }}>
              <div>Billed To: <strong>{form.getFieldValue('customerName')}</strong> ({form.getFieldValue('gstin')})</div>
              <div>Address: {form.getFieldValue('billingAddress')}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
            <div style={{ width: 260, fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6, background: '#F5F3FF', padding: 12, borderRadius: 6, border: '1px solid #DDD6FE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Taxable Amount:</span>
                <strong>₹{taxableAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total GST:</span>
                <strong>₹{combinedTotalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 900, color: THEME_PURPLE, borderTop: '1px solid #C4B5FD', paddingTop: 6 }}>
                <span>Grand Total:</span>
                <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CreateInvoicePage;
