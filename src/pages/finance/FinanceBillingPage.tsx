import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Row,
  Col,
  Space,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Divider,
  Typography,
  message,
  Tabs,
  Tooltip,
} from 'antd';
import {
  Plus,
  Search,
  Download,
  Printer,
  Mail,
  Receipt,
  CreditCard,
  DollarSign,
  AlertCircle,
  Clock,
  CheckCircle2,
  FileText,
  Trash2,
  Eye,
  RefreshCw,
  Building,
  CheckCircle,
  TrendingUp,
  FileSpreadsheet,
  IndianRupee,
  Users,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Star,
} from 'lucide-react';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useAuth } from '../../context/AuthContext';
import type { ErpPackageId } from '../../config/erpPackageConfig';

export interface InvoiceItem {
  key: string;
  description: string;
  type: 'Product' | 'Labour' | 'Spare Part' | 'AMC';
  hsnCode: string;
  qty: number;
  rate: number;
  gstRate: number; // e.g. 18%
  amount: number;
}

export const FinanceBillingPage: React.FC = () => {
  const { selectedCompany } = useAuth();
  const currentPkg: ErpPackageId = (selectedCompany?.packageType as ErpPackageId) || 'COMPLETE';

  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Line items for creation
  const [items, setItems] = useState<InvoiceItem[]>([
    {
      key: '1',
      description: '3-Phase Frequency Inverter 15kW with Filter',
      type: 'Product',
      hsnCode: '85044090',
      qty: 2,
      rate: 45000,
      gstRate: 18,
      amount: 90000,
    },
  ]);

  const [customer, setCustomer] = useState('Apex Precision Tools Ltd');
  const [gstType, setGstType] = useState<'INTRA' | 'INTER'>('INTRA');
  const [discountPercent, setDiscountPercent] = useState<number>(5);

  // Calculation formulas
  const subtotal = items.reduce((acc, curr) => acc + curr.qty * curr.rate, 0);
  const discountAmount = (subtotal * discountPercent) / 100;
  const taxableAmount = subtotal - discountAmount;
  const totalGst = items.reduce((acc, curr) => {
    const itemNet = curr.qty * curr.rate * (1 - discountPercent / 100);
    return acc + (itemNet * curr.gstRate) / 100;
  }, 0);
  const grandTotal = taxableAmount + totalGst;

  // Mock Invoice Database
  const [invoices, setInvoices] = useState([
    {
      key: '1',
      invoiceNumber: 'INV-2026-0941',
      date: '2026-11-16',
      dueDate: '2026-11-30',
      customer: 'Apex Precision Tools Ltd',
      gstin: '33AABCA1234F1Z6',
      billingType: 'Commercial GST Sales Invoice',
      subtotal: 145000,
      gst: 26100,
      grandTotal: 171100,
      paidAmount: 171100,
      status: 'Paid',
      category: 'Sales',
    },
    {
      key: '2',
      invoiceNumber: 'SRV-2026-0418',
      date: '2026-11-15',
      dueDate: '2026-11-25',
      customer: 'Metro Rail Consortium',
      gstin: '33AAACM5541L1Z9',
      billingType: 'Technical Service & Labour Billing',
      subtotal: 85000,
      gst: 15300,
      grandTotal: 100300,
      paidAmount: 50000,
      status: 'Partially Paid',
      category: 'Service',
    },
    {
      key: '3',
      invoiceNumber: 'INV-2026-0940',
      date: '2026-11-12',
      dueDate: '2026-11-20',
      customer: 'Omni Infra Ventures Ltd',
      gstin: '29AABCO9922K1Z4',
      billingType: 'Interstate GST Tax Invoice',
      subtotal: 420000,
      gst: 75600,
      grandTotal: 495600,
      paidAmount: 0,
      status: 'Overdue',
      category: 'Sales',
    },
    {
      key: '4',
      invoiceNumber: 'AMC-2026-0082',
      date: '2026-11-10',
      dueDate: '2026-11-24',
      customer: 'Southern Automation Works',
      gstin: '33AAECS4412M1Z0',
      billingType: 'Annual Maintenance Contract Renewal',
      subtotal: 120000,
      gst: 21600,
      grandTotal: 141600,
      paidAmount: 141600,
      status: 'Paid',
      category: 'Service',
    },
    {
      key: '5',
      invoiceNumber: 'PRF-2026-0129',
      date: '2026-11-16',
      dueDate: '2026-12-01',
      customer: 'Dynamic Motors Corp',
      gstin: '33AABCD7781N1ZX',
      billingType: 'Preliminary Proforma Invoice',
      subtotal: 95000,
      gst: 17100,
      grandTotal: 112100,
      paidAmount: 0,
      status: 'Draft',
      category: 'Sales',
    },
  ]);

  // Package & Search Filter for billing
  const filteredInvoices = invoices.filter((inv) => {
    if (currentPkg === 'SALES' && inv.category === 'Service') return false;
    if (currentPkg === 'SERVICE' && inv.category === 'Sales') return false;
    if (activeTab === 'sales' && inv.category !== 'Sales') return false;
    if (activeTab === 'service' && inv.category !== 'Service') return false;
    if (activeTab === 'unpaid' && inv.status !== 'Partially Paid' && inv.status !== 'Overdue') return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customer.toLowerCase().includes(q) ||
        inv.gstin.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.grandTotal, 0);
  const totalPaid = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalPending = totalInvoiced - totalPaid;
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  const addItemRow = () => {
    const newItem: InvoiceItem = {
      key: `${items.length + 1}`,
      description: 'High Pressure Hydraulic Seal Kit',
      type: 'Spare Part',
      hsnCode: '84841000',
      qty: 1,
      rate: 8500,
      gstRate: 18,
      amount: 8500,
    };
    setItems([...items, newItem]);
  };

  const handleCreateInvoice = () => {
    const newInv = {
      key: `${invoices.length + 1}`,
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      dueDate: '2026-12-05',
      customer,
      gstin: '33AABCA1234F1Z6',
      billingType: 'Commercial GST Sales Invoice',
      subtotal,
      gst: totalGst,
      grandTotal,
      paidAmount: 0,
      status: 'Pending',
      category: 'Sales',
    };
    setInvoices([newInv, ...invoices]);
    setIsCreateModalOpen(false);
    message.success(`Official GST Tax Invoice ${newInv.invoiceNumber} generated!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Hero Card matching screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <Users size={24} color="#FFFFFF" />
          </div>
          <div>
            <h1
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#1E1B4B',
                margin: 0,
                letterSpacing: '-0.3px',
                lineHeight: 1.2,
              }}
            >
              Finance & Accounts Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              End-to-end tracking of payments, receipts, billing, and accounts receivable.
            </p>
          </div>
        </div>

        {/* Action Controls matching screenshot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Input
            prefix={<Search size={14} color="#6B7280" />}
            placeholder="Search Invoice #, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 230,
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12,
            }}
          />

          <Button
            onClick={() => message.success('Exporting GST Compliant GSTR-1 Ledger...')}
            icon={<FileSpreadsheet size={14} color="#374151" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E5E7EB',
              color: '#374151',
              height: 38,
              padding: '0 16px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            }}
          >
            Export GSTR-1
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsCreateModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 24,
              fontWeight: 800,
              height: 38,
              padding: '0 20px',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
            }}
          >
            New Invoice
          </Button>
        </div>
      </div>

      {/* 2. Top 4 High-Impact KPI Cards matching screenshot */}
      <Row gutter={[16, 16]} style={{ marginBottom: 4, width: '100%', margin: 0 }}>
        {/* Card 1: Total Invoiced */}
        <Col xs={24} sm={12} md={6} style={{ padding: '0 8px 12px 8px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F8F6FE 0%, #EDE7FA 100%)',
              border: '1px solid #E4DAF8',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(109, 40, 217, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#4C1D95',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Calendar size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Total Invoiced
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                  ₹{(totalInvoiced / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
                  ↑ +16.4% <span style={{ color: '#6B7280', fontWeight: 500 }}>• {invoices.length} Invoices</span>
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(124, 58, 237, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 2: Paid Collections */}
        <Col xs={24} sm={12} md={6} style={{ padding: '0 8px 12px 8px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F6FDF9 0%, #E8F8F0 100%)',
              border: '1px solid #CEF1DF',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <CheckCircle size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Paid Collections
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                  ₹{(totalPaid / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', marginTop: 4 }}>
                  ↑ +36% <span style={{ color: '#6B7280', fontWeight: 500 }}>• Cleared</span>
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 3: Receivables */}
        <Col xs={24} sm={12} md={6} style={{ padding: '0 8px 12px 8px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFDF7 0%, #FFF4E5 100%)',
              border: '1px solid #FFE4C2',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#F59E0B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Star size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Receivables
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                  ₹{(totalPending / 100000).toFixed(2)}L
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#D97706', marginTop: 4 }}>
                  ↑ +30 Days <span style={{ color: '#6B7280', fontWeight: 500 }}>• Active Due</span>
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(217, 119, 6, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>

        {/* Card 4: Overdue Dues */}
        <Col xs={24} sm={12} md={6} style={{ padding: '0 8px 12px 8px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F0F7FF 0%, #E0EFFF 100%)',
              border: '1px solid #BFDBFE',
              borderRadius: 20,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.05)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Building size={22} />
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                  Overdue Dues
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', lineHeight: 1.1 }}>
                  {overdueCount} Critical
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#DC2626', marginTop: 4 }}>
                  ↓ -5.2% <span style={{ color: '#6B7280', fontWeight: 500 }}>• Immediate Action</span>
                </div>
              </div>
            </div>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#2563EB',
              }}
            >
              <ChevronRight size={15} />
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Navigation Filter Pills Bar */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
          padding: '10px 16px',
          marginBottom: 6,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <button
          onClick={() => setActiveTab('all')}
          style={{
            border: activeTab === 'all' ? '1.5px solid #7C3AED' : '1px solid transparent',
            backgroundColor: activeTab === 'all' ? '#FAF5FF' : 'transparent',
            color: activeTab === 'all' ? '#4C1D95' : '#4B5563',
            fontWeight: 700,
            fontSize: 12.5,
            padding: '6px 16px',
            borderRadius: 20,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          All Invoices ({filteredInvoices.length})
        </button>

        <button
          onClick={() => setActiveTab('service')}
          style={{
            border: activeTab === 'service' ? '1.5px solid #7C3AED' : '1px solid transparent',
            backgroundColor: activeTab === 'service' ? '#FAF5FF' : 'transparent',
            color: activeTab === 'service' ? '#4C1D95' : '#4B5563',
            fontWeight: 700,
            fontSize: 12.5,
            padding: '6px 16px',
            borderRadius: 20,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          Service & AMC Billings
        </button>

        <button
          onClick={() => setActiveTab('unpaid')}
          style={{
            border: activeTab === 'unpaid' ? '1.5px solid #7C3AED' : '1px solid transparent',
            backgroundColor: activeTab === 'unpaid' ? '#FAF5FF' : 'transparent',
            color: activeTab === 'unpaid' ? '#4C1D95' : '#4B5563',
            fontWeight: 700,
            fontSize: 12.5,
            padding: '6px 16px',
            borderRadius: 20,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          Unpaid & Overdue
        </button>
      </div>

      {/* 4. High-Contrast Purple Header Table */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📄 Invoice #
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  👤 Customer & GSTIN
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📅 Invoice Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📅 Due Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  💰 Grand Total (Inc. GST)
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  🏷 Status
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  ⚙ Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv, index) => (
                <tr
                  key={inv.key}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Invoice # */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 12,
                        padding: '4px 12px',
                        borderRadius: 14,
                        display: 'inline-block',
                        letterSpacing: '0.2px',
                        cursor: 'pointer',
                      }}
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setIsPreviewModalOpen(true);
                      }}
                    >
                      {inv.invoiceNumber}
                    </span>
                  </td>

                  {/* Customer & GSTIN */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{inv.customer}</div>
                    <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>GSTIN: {inv.gstin}</div>
                  </td>

                  {/* Invoice Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{inv.date}</span>
                  </td>

                  {/* Due Date */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontSize: 12, color: '#2563EB', fontWeight: 700 }}>{inv.dueDate}</span>
                  </td>

                  {/* Grand Total */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#059669', fontSize: 13.5 }}>
                      ₹{inv.grandTotal.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 11, color: '#6B7280', marginTop: 1 }}>
                      Due: ₹{(inv.grandTotal - inv.paidAmount).toLocaleString()}
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {inv.status === 'Paid' ? (
                      <span
                        style={{
                          backgroundColor: '#F0FDF4',
                          color: '#16A34A',
                          fontWeight: 700,
                          fontSize: 11.5,
                          padding: '4px 12px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
                        Paid
                      </span>
                    ) : inv.status === 'Partially Paid' ? (
                      <span
                        style={{
                          backgroundColor: '#FFFBEB',
                          color: '#D97706',
                          fontWeight: 700,
                          fontSize: 11.5,
                          padding: '4px 12px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D97706' }} />
                        Partially Paid
                      </span>
                    ) : inv.status === 'Overdue' ? (
                      <span
                        style={{
                          backgroundColor: '#FEF2F2',
                          color: '#EF4444',
                          fontWeight: 700,
                          fontSize: 11.5,
                          padding: '4px 12px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} />
                        Overdue
                      </span>
                    ) : (
                      <span
                        style={{
                          backgroundColor: '#F3F4F6',
                          color: '#6B7280',
                          fontWeight: 700,
                          fontSize: 11.5,
                          padding: '4px 12px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#6B7280' }} />
                        {inv.status}
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setIsPreviewModalOpen(true);
                      }}
                      style={{
                        borderRadius: 16,
                        borderColor: '#DDD6FE',
                        color: '#4C1D95',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '0 12px',
                        height: 28,
                        backgroundColor: '#FAF5FF',
                      }}
                    >
                      <Eye size={12} /> View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar matching screenshot */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: 12, fontWeight: 700 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 900,
              }}
            >
              i
            </span>
            Total Invoices : {filteredInvoices.length}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                disabled
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                  color: '#9CA3AF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'not-allowed',
                }}
              >
                <ChevronLeft size={14} />
              </button>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: '#5421A8',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                1
              </span>
              <button
                disabled
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#FFFFFF',
                  color: '#9CA3AF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'not-allowed',
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                color: '#374151',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: 14,
                padding: '4px 10px',
              }}
            >
              10 / page ▾
            </span>
          </div>
        </div>
      </div>

      {/* CREATE INVOICE MODAL - PREMIUM REDESIGN */}
      <Modal
        title={null}
        open={isCreateModalOpen}
        onCancel={() => setIsCreateModalOpen(false)}
        width={920}
        footer={null}
        styles={{ body: { padding: 0 } }}
      >
        <div style={{ borderRadius: 20, overflow: 'hidden', background: '#FFFFFF' }}>
          {/* Modal Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #2D1065 0%, #4C1D95 60%, #6D28D9 100%)',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: 'rgba(255, 255, 255, 0.18)',
                  backdropFilter: 'blur(8px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                }}
              >
                <Receipt size={22} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                  Create Official GST Tax Invoice
                </h3>
                <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.8)', marginTop: 2 }}>
                  GST Compliant Invoicing • Auto HSN/SAC Tax Computations • Universal Multi-Tenant Billing
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                width: 32,
                height: 32,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#FFFFFF',
                fontSize: 16,
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ maxHeight: 'calc(80vh - 120px)', overflowY: 'auto', padding: '24px' }}>
            {/* Top Config Cards */}
            <div
              style={{
                background: '#F9F8FD',
                borderRadius: 16,
                padding: '16px 20px',
                border: '1px solid #ECE8F6',
                marginBottom: 20,
              }}
            >
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.4px' }}>
                    Select Customer / Client
                  </div>
                  <Select
                    value={customer}
                    onChange={setCustomer}
                    style={{ width: '100%' }}
                    size="large"
                    options={[
                      { value: 'Apex Precision Tools Ltd', label: 'Apex Precision Tools Ltd (GSTIN: 33AABCA1234F1Z6)' },
                      { value: 'Metro Rail Consortium', label: 'Metro Rail Consortium (GSTIN: 33AAACM5541L1Z9)' },
                      { value: 'Omni Infra Ventures Ltd', label: 'Omni Infra Ventures Ltd (GSTIN: 29AABCO9922K1Z4)' },
                    ]}
                  />
                </Col>
                <Col xs={24} sm={6}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.4px' }}>
                    GST Jurisdiction
                  </div>
                  <Select
                    value={gstType}
                    onChange={setGstType}
                    style={{ width: '100%' }}
                    size="large"
                    options={[
                      { value: 'INTRA', label: 'Intra-State (CGST + SGST)' },
                      { value: 'INTER', label: 'Inter-State (IGST 18%)' },
                    ]}
                  />
                </Col>
                <Col xs={24} sm={6}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.4px' }}>
                    Trade Discount (%)
                  </div>
                  <InputNumber
                    min={0}
                    max={50}
                    value={discountPercent}
                    onChange={(val) => setDiscountPercent(val || 0)}
                    style={{ width: '100%', borderRadius: 8 }}
                    size="large"
                    prefix={<span style={{ color: '#9CA3AF', fontSize: 12 }}>%</span>}
                  />
                </Col>
              </Row>
            </div>

            {/* Billed Items Section Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 4, height: 16, background: '#7544D6', borderRadius: 2, display: 'inline-block' }} />
                <span style={{ fontSize: 13, fontWeight: 800, color: '#1E1B4B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Billed Products & Services
                </span>
                <Tag color="#7544D6" style={{ borderRadius: 12, fontSize: 10.5, fontWeight: 700, margin: 0, padding: '0 8px' }}>
                  {items.length} Items
                </Tag>
              </div>

              <Button
                type="dashed"
                icon={<Plus size={13} strokeWidth={2.5} />}
                onClick={addItemRow}
                style={{
                  borderColor: '#7544D6',
                  color: '#5421A8',
                  borderRadius: 20,
                  fontWeight: 700,
                  fontSize: 11.5,
                  padding: '0 14px',
                  height: 32,
                  background: '#F9F8FD',
                }}
              >
                Add Item Row
              </Button>
            </div>

            {/* Item Table */}
            <div
              style={{
                borderRadius: 14,
                overflow: 'hidden',
                border: '1px solid #ECE8F6',
                background: '#FFFFFF',
              }}
            >
              <Table
                size="middle"
                pagination={false}
                dataSource={items}
                columns={[
                  {
                    title: 'Item Description',
                    dataIndex: 'description',
                    key: 'description',
                    render: (text) => (
                      <div style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 13 }}>{text}</div>
                    ),
                  },
                  {
                    title: 'HSN / SAC',
                    dataIndex: 'hsnCode',
                    key: 'hsnCode',
                    width: 110,
                    render: (code) => (
                      <Tag style={{ background: '#F3F0F9', color: '#5421A8', border: '1px solid #ECE8F6', borderRadius: 6, fontWeight: 700, fontSize: 11 }}>
                        {code}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Qty',
                    dataIndex: 'qty',
                    key: 'qty',
                    width: 80,
                    align: 'center',
                    render: (qty) => <span style={{ fontWeight: 800, color: '#334155' }}>{qty}</span>,
                  },
                  {
                    title: 'Rate (₹)',
                    dataIndex: 'rate',
                    key: 'rate',
                    width: 120,
                    align: 'right',
                    render: (v) => <span style={{ fontWeight: 600, color: '#334155' }}>₹{v.toLocaleString()}</span>,
                  },
                  {
                    title: 'GST %',
                    dataIndex: 'gstRate',
                    key: 'gstRate',
                    width: 90,
                    align: 'center',
                    render: (v) => (
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#4C1D95', background: '#F5F3FF', padding: '2px 8px', borderRadius: 10 }}>
                        {v}%
                      </span>
                    ),
                  },
                  {
                    title: 'Amount (₹)',
                    dataIndex: 'amount',
                    key: 'amount',
                    width: 140,
                    align: 'right',
                    render: (v) => (
                      <span style={{ fontWeight: 900, color: '#0F172A', fontSize: 14 }}>
                        ₹{v.toLocaleString()}
                      </span>
                    ),
                  },
                ]}
              />
            </div>

            {/* Calculations Breakdown Card & Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 24, gap: 20 }}>
              {/* Payment Terms Note */}
              <div
                style={{
                  flex: 1,
                  background: '#F9F8FD',
                  borderRadius: 14,
                  padding: '14px 18px',
                  border: '1px solid #ECE8F6',
                  fontSize: 11.5,
                  color: '#64748B',
                  lineHeight: 1.6,
                }}
              >
                <div style={{ fontWeight: 700, color: '#1E1B4B', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle size={14} color="#16A34A" /> Statutory Invoicing Notes
                </div>
                Amounts calculated according to Central Goods and Services Tax Act 2017. Trade discount applies to base taxable value prior to SGST/CGST/IGST assessment.
              </div>

              {/* Total Calculation Capsule */}
              <div
                style={{
                  width: 340,
                  fontSize: 12.5,
                  background: 'linear-gradient(180deg, #FAF8FE 0%, #F5F1FD 100%)',
                  padding: '18px 20px',
                  borderRadius: 16,
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 6px 18px rgba(109, 40, 217, 0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>Subtotal:</span>
                  <span style={{ fontWeight: 700, color: '#1E1B4B' }}>₹{subtotal.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>Trade Discount ({discountPercent}%):</span>
                  <span style={{ color: '#EF4444', fontWeight: 700 }}>-₹{discountAmount.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>Taxable Value:</span>
                  <span style={{ fontWeight: 700, color: '#1E1B4B' }}>₹{taxableAmount.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#64748B', fontWeight: 600 }}>GST ({gstType === 'INTRA' ? 'CGST 9% + SGST 9%' : 'IGST 18%'}):</span>
                  <span style={{ color: '#4C1D95', fontWeight: 800 }}>₹{totalGst.toLocaleString()}</span>
                </div>
                <Divider style={{ margin: '10px 0', borderColor: '#E5E7EB' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#1E1B4B' }}>Grand Total Due:</span>
                  <span style={{ color: '#16A34A', fontSize: 18, fontWeight: 900 }}>₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 12,
                marginTop: 24,
                paddingTop: 16,
                borderTop: '1px solid #ECE8F6',
              }}
            >
              <Button
                onClick={() => setIsCreateModalOpen(false)}
                style={{
                  borderRadius: 22,
                  height: 40,
                  padding: '0 22px',
                  fontWeight: 600,
                  fontSize: 13,
                  borderColor: '#E2E8F0',
                  color: '#475569',
                }}
              >
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleCreateInvoice}
                icon={<Receipt size={16} />}
                style={{
                  background: 'linear-gradient(135deg, #3B1678 0%, #581C87 50%, #6D28D9 100%)',
                  border: 'none',
                  borderRadius: 22,
                  height: 40,
                  padding: '0 26px',
                  fontWeight: 800,
                  fontSize: 13.5,
                  boxShadow: '0 6px 18px rgba(88, 28, 135, 0.35)',
                }}
              >
                Generate & Finalize Invoice
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* PREVIEW INVOICE MODAL */}
      <Modal
        title={selectedInvoice ? `Invoice Document: ${selectedInvoice.invoiceNumber}` : 'Invoice Preview'}
        open={isPreviewModalOpen}
        onCancel={() => setIsPreviewModalOpen(false)}
        footer={null}
        width={650}
      >
        {selectedInvoice && (
          <div style={{ padding: '10px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #ECE8F6', paddingBottom: 14, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, color: '#5421A8', fontWeight: 800 }}>{selectedCompany?.name || 'Enterprise Sales ERP'}</h3>
                <div style={{ fontSize: 11, color: '#6B7280' }}>Tax Invoice & Accounts Ledger</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontWeight: 800, color: '#1F2937', fontSize: 14 }}>{selectedInvoice.invoiceNumber}</span>
                <div style={{ fontSize: 11, color: '#6B7280' }}>Date: {selectedInvoice.date}</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#FAF9FE', padding: 14, borderRadius: 10, marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#1F2937' }}>Billed To:</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#5421A8' }}>{selectedInvoice.customer}</div>
              <div style={{ fontSize: 11.5, color: '#6B7280' }}>GSTIN: {selectedInvoice.gstin}</div>
              <div style={{ fontSize: 11.5, color: '#0284C7', marginTop: 4 }}>Due Date: {selectedInvoice.dueDate}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 0' }}>
              <span>Invoice Subtotal:</span>
              <span>₹{selectedInvoice.subtotal.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 0' }}>
              <span>Total GST:</span>
              <span>₹{selectedInvoice.gst.toLocaleString()}</span>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 900, padding: '8px 0' }}>
              <span>Grand Total:</span>
              <span style={{ color: '#10B981' }}>₹{selectedInvoice.grandTotal.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <Button icon={<Printer size={14} />} onClick={() => message.success('Printing Tax Invoice...')}>
                Print Invoice
              </Button>
              <Button type="primary" icon={<Download size={14} />} style={{ background: '#5421A8', borderColor: '#5421A8' }} onClick={() => message.success('Downloading Official PDF...')}>
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

