import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  Space,
  Slider,
  message,
} from 'antd';
import {
  FileText,
  Wrench,
  Zap,
  CheckCircle,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  Search,
  Calendar,
  Clock,
  IndianRupee,
  User,
  Settings,
  Download,
  FileSpreadsheet,
  Upload,
  Image as ImageIcon,
  Check,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Share2,
  Copy,
  Printer,
  Mail,
  Phone,
  MapPin,
  CreditCard,
} from 'lucide-react';

export interface ServiceInvoiceRecord {
  id: string;
  invoiceId: string;
  customerName: string;
  serviceOrder: string;
  serviceType: string;
  invoiceNo: string;
  amount: number;
  paidAmount?: number;
  balanceDue?: number;
  paymentStatus: 'Paid' | 'Pending' | 'Partially Paid';
  paymentTerms?: string;
  date: string;
  dueDate?: string;
  notes?: string;
  items?: Array<{
    description: string;
    qty: number;
    unitPrice: number;
    total: number;
  }>;
}

const INITIAL_SERVICE_INVOICES: ServiceInvoiceRecord[] = [
  {
    id: '1',
    invoiceId: 'INV-2026-001',
    customerName: 'ABC Constructions',
    serviceOrder: 'SO-001',
    serviceType: 'Machine Repair',
    invoiceNo: 'INV-2026-001',
    amount: 5500,
    paidAmount: 5500,
    balanceDue: 0,
    paymentStatus: 'Paid',
    paymentTerms: '15 Days',
    date: '11 Nov 2026',
    dueDate: '26 Nov 2026',
    notes: 'Structural machine servicing and alignment completed.',
    items: [
      { description: 'Construction Equipment Maintenance', qty: 1, unitPrice: 4500, total: 4500 },
      { description: 'Spare Parts & Lubrication', qty: 1, unitPrice: 1000, total: 1000 },
    ],
  },
  {
    id: '2',
    invoiceId: 'INV-2026-002',
    customerName: 'Green Homes',
    serviceOrder: 'SO-002',
    serviceType: 'AC Maintenance',
    invoiceNo: 'INV-2026-002',
    amount: 6200,
    paidAmount: 6200,
    balanceDue: 0,
    paymentStatus: 'Paid',
    paymentTerms: '15 Days',
    date: '09 Nov 2026',
    dueDate: '24 Nov 2026',
    notes: 'Eco HVAC compressor testing and deep cleaning.',
    items: [
      { description: 'HVAC Compressor Inspection & Cleaning', qty: 1, unitPrice: 5000, total: 5000 },
      { description: 'Eco Refrigerant Refill', qty: 1, unitPrice: 1200, total: 1200 },
    ],
  },
  {
    id: '3',
    invoiceId: 'INV-2026-003',
    customerName: 'Sky Builders',
    serviceOrder: 'SO-003',
    serviceType: 'Installation',
    invoiceNo: 'INV-2026-003',
    amount: 4800,
    paidAmount: 0,
    balanceDue: 4800,
    paymentStatus: 'Pending',
    paymentTerms: '15 Days',
    date: '07 Nov 2026',
    dueDate: '22 Nov 2026',
    notes: 'Tower hoist electrical setup & motor installation.',
    items: [
      { description: 'Hoist Motor Installation & Testing', qty: 1, unitPrice: 4000, total: 4000 },
      { description: 'Safety Switch Configuration', qty: 1, unitPrice: 800, total: 800 },
    ],
  },
  {
    id: '4',
    invoiceId: 'INV-2026-004',
    customerName: 'Dream Interiors',
    serviceOrder: 'SO-004',
    serviceType: 'Electrical Repair',
    invoiceNo: 'INV-2026-004',
    amount: 6100,
    paidAmount: 6100,
    balanceDue: 0,
    paymentStatus: 'Paid',
    paymentTerms: '15 Days',
    date: '05 Nov 2026',
    dueDate: '20 Nov 2026',
    notes: 'Commercial lighting automation controller repair.',
    items: [
      { description: 'Lighting Automation Controller Service', qty: 1, unitPrice: 4800, total: 4800 },
      { description: 'Circuit Surge Suppressor Replacement', qty: 1, unitPrice: 1300, total: 1300 },
    ],
  },
  {
    id: '5',
    invoiceId: 'INV-2026-005',
    customerName: 'Modern Enterprises',
    serviceOrder: 'SO-005',
    serviceType: 'AC Repair',
    invoiceNo: 'INV-2026-005',
    amount: 3150,
    paidAmount: 3150,
    balanceDue: 0,
    paymentStatus: 'Paid',
    paymentTerms: '15 Days',
    date: '03 Nov 2026',
    dueDate: '18 Nov 2026',
    notes: 'Office split AC blower fan servicing & filter replacement.',
    items: [
      { description: 'Split AC Blower Motor Repair', qty: 1, unitPrice: 2400, total: 2400 },
      { description: 'Air Mesh & Anti-Bacterial Filter', qty: 1, unitPrice: 750, total: 750 },
    ],
  },
];

export const ServiceBillingPage: React.FC = () => {
  const [invoices, setInvoices] = useState<ServiceInvoiceRecord[]>(INITIAL_SERVICE_INVOICES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<ServiceInvoiceRecord | null>(null);
  const [form] = Form.useForm();

  // Seal & Signature state + Gallery & Size Controls
  const [customSealUrl, setCustomSealUrl] = useState<string | null>(null);
  const [customSignUrl, setCustomSignUrl] = useState<string | null>(null);
  const [signName, setSignName] = useState('R. Vignesh Kumar');
  const [sealText, setSealText] = useState('SERVICEPRO SOLUTIONS');
  const [sealSize, setSealSize] = useState(100); // Seal diameter in px (e.g. 60 - 160)
  const [signatureScale, setSignatureScale] = useState(100); // Signature scale % (e.g. 60 - 150)
  const [sealPosX, setSealPosX] = useState(0); // Offset X in px (-120 to +120)
  const [sealPosY, setSealPosY] = useState(0); // Offset Y in px (-80 to +80)
  const [sealRotation, setSealRotation] = useState(-6); // Rotation in deg (-45 to +45)

  // Filter Logic
  const filteredInvoices = invoices.filter((inv) => {
    const matchSearch =
      inv.invoiceId.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
      inv.serviceOrder.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === 'ALL' || inv.paymentStatus === statusFilter;
    const matchType = serviceTypeFilter === 'ALL' || inv.serviceType === serviceTypeFilter;

    return matchSearch && matchStatus && matchType;
  });

  const handleAddInvoice = (values: any) => {
    const totalAmount = Number(values.totalAmount || values.amount) || 5900;
    const paid = Number(values.advancePaid || 0);
    const balance = Math.max(0, totalAmount - paid);

    const newRecord: ServiceInvoiceRecord = {
      id: `${invoices.length + 1}`,
      invoiceId: `INC-${String(invoices.length + 1).padStart(3, '0')}`,
      customerName: values.customerName || 'Apex Industries Ltd',
      serviceOrder: values.serviceOrder || `SO-${String(invoices.length + 1).padStart(3, '0')}`,
      serviceType: values.serviceName || 'AC Repair',
      invoiceNo: values.invoiceNumber || `INV-${String(invoices.length + 1).padStart(4, '0')}`,
      amount: totalAmount,
      paidAmount: paid,
      balanceDue: balance,
      paymentStatus: balance === 0 ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Pending',
      paymentTerms: values.paymentTerms || '15 Days',
      date: values.invoiceDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      dueDate: values.dueDate || 'Select Date',
      notes: values.notes || 'AC Repair & Maintenance Service',
      items: [
        {
          description: values.description || `${values.serviceName || 'AC Repair'} & Maintenance Service`,
          qty: Number(values.quantity) || 1,
          unitPrice: Number(values.unitPrice) || 5000,
          total: Number(values.itemAmount) || 5000,
        },
      ],
    };

    setInvoices([newRecord, ...invoices]);
    message.success(`Invoice ${newRecord.invoiceNo} generated successfully!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const renderServiceType = (t: string) => {
    let icon = <Wrench size={13} color="#4C1D95" />;
    if (t.includes('Electrical')) {
      icon = <Zap size={13} color="#4C1D95" />;
    }
    return (
      <span
        style={{
          backgroundColor: '#FAF5FF',
          color: '#1E1B4B',
          fontWeight: 700,
          fontSize: 12,
          padding: '4px 12px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #EDE9FE',
        }}
      >
        {icon}
        {t}
      </span>
    );
  };

  const renderStatus = (st: ServiceInvoiceRecord['paymentStatus']) => {
    if (st === 'Paid') {
      return (
        <span
          style={{
            backgroundColor: '#F0FDF4',
            color: '#16A34A',
            fontWeight: 800,
            fontSize: 11.5,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #DCFCE7',
          }}
        >
          <CheckCircle size={13} color="#16A34A" /> Paid
        </span>
      );
    }
    if (st === 'Partially Paid') {
      return (
        <span
          style={{
            backgroundColor: '#FFFBEB',
            color: '#D97706',
            fontWeight: 800,
            fontSize: 11.5,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #FEF3C7',
          }}
        >
          <Clock size={13} color="#D97706" /> Partially Paid
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FFF7ED',
          color: '#EA580C',
          fontWeight: 800,
          fontSize: 11.5,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #FFEDD5',
        }}
      >
        <Clock size={13} color="#EA580C" /> Pending
      </span>
    );
  };

  const handleExportExcel = () => {
    try {
      const headers = ['Invoice ID', 'Customer Name', 'Service Order', 'Service Type', 'Invoice No', 'Amount', 'Payment Status', 'Date'];
      const rows = filteredInvoices.map((inv: ServiceInvoiceRecord) => [
        `"${inv.invoiceId}"`,
        `"${inv.customerName}"`,
        `"${inv.serviceOrder}"`,
        `"${inv.serviceType}"`,
        `"${inv.invoiceNo}"`,
        `"${inv.amount}"`,
        `"${inv.paymentStatus}"`,
        `"${inv.date}"`,
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e: string[]) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Service_Invoices_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      message.success('Invoices exported successfully!');
    } catch {
      message.error('Failed to export invoices');
    }
  };

  const handleExportPDF = () => {
    message.loading({ content: 'Preparing PDF download...', key: 'exportPdf' });
    setTimeout(() => {
      message.success({ content: 'Invoice PDF statement downloaded!', key: 'exportPdf' });
    }, 700);
  };

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching screenshot */}
      <div
        style={{
          borderRadius: 22,
          background: 'linear-gradient(135deg, #F5F1FD 0%, #EDE7FB 100%)',
          border: '1px solid #E4DAF8',
          padding: '20px 24px',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          marginBottom: 16,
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
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <FileText size={26} color="#FFFFFF" />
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
              Invoices Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              View and manage all invoices, track payments and status.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Search & Filter Bar matching screenshot */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Input
            prefix={<Search size={14} color="#6B7280" />}
            placeholder="Search Invoice #, Customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 240,
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12.5,
            }}
          />

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 140, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Status' },
              { value: 'Paid', label: 'Paid' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Partially Paid', label: 'Partially Paid' },
            ]}
          />

          <Select
            value={serviceTypeFilter}
            onChange={setServiceTypeFilter}
            style={{ width: 160, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Service Type' },
              { value: 'Machine Repair', label: 'Machine Repair' },
              { value: 'AC Maintenance', label: 'AC Maintenance' },
              { value: 'Installation', label: 'Installation' },
              { value: 'Electrical Repair', label: 'Electrical Repair' },
            ]}
          />

          <Button
            icon={<Calendar size={14} color="#6B7280" />}
            style={{
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12.5,
              fontWeight: 600,
              color: '#4B5563',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            Select Date ▾
          </Button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Button
            onClick={handleExportExcel}
            icon={<Download size={14} color="#059669" />}
            style={{
              borderRadius: 20,
              borderColor: '#A7F3D0',
              backgroundColor: '#ECFDF5',
              height: 38,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#065F46',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 2px 6px rgba(5, 150, 105, 0.08)',
            }}
          >
            Export Excel
          </Button>

          <Button
            onClick={handleExportPDF}
            icon={<FileText size={14} color="#DC2626" />}
            style={{
              borderRadius: 20,
              borderColor: '#FECACA',
              backgroundColor: '#FEF2F2',
              height: 38,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#991B1B',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 2px 6px rgba(220, 38, 38, 0.08)',
            }}
          >
            Export PDF
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsAddModalOpen(true)}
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

      {/* 3. High-Contrast Purple Header Table */}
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
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px', width: 60 }}>
                  #
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Invoice No.
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Customer Name
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Invoice Date
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Amount
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Status
                </th>
                <th style={{ padding: '14px 20px', fontSize: 13, fontWeight: 800, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center', width: 280 }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: '#FFFFFF',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#FBF9FE'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
                >
                  {/* # */}
                  <td style={{ padding: '16px 20px', fontSize: 13.5, fontWeight: 700, color: '#1E1B4B' }}>
                    {index + 1}
                  </td>

                  {/* Invoice No. */}
                  <td style={{ padding: '16px 20px' }}>
                    <span
                      onClick={() => {
                        setSelectedInvoice(item);
                        setIsViewModalOpen(true);
                      }}
                      style={{
                        fontWeight: 700,
                        fontSize: 13.5,
                        color: '#4C1D95',
                        textDecoration: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {item.invoiceNo}
                    </span>
                  </td>

                  {/* Customer Name */}
                  <td style={{ padding: '16px 20px', fontSize: 13.5, fontWeight: 700, color: '#1E1B4B' }}>
                    {item.customerName}
                  </td>

                  {/* Invoice Date */}
                  <td style={{ padding: '16px 20px', fontSize: 13.5, color: '#1E1B4B', fontWeight: 600 }}>
                    {item.date}
                  </td>

                  {/* Amount */}
                  <td style={{ padding: '16px 20px', fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>
                    ₹ {item.amount.toLocaleString('en-IN')}
                  </td>

                  {/* Status */}
                  <td style={{ padding: '16px 20px' }}>
                    {item.paymentStatus === 'Paid' ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 14px',
                          borderRadius: 20,
                          backgroundColor: '#DCFCE7',
                          color: '#15803D',
                          fontSize: 12.5,
                          fontWeight: 700,
                          border: '1px solid #BBF7D0',
                        }}
                      >
                        <CheckCircle size={14} color="#15803D" /> Paid
                      </span>
                    ) : (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '4px 14px',
                          borderRadius: 20,
                          backgroundColor: '#FFFBEB',
                          color: '#D97706',
                          fontSize: 12.5,
                          fontWeight: 700,
                          border: '1px solid #FDE68A',
                        }}
                      >
                        <Clock size={14} color="#D97706" /> Pending
                      </span>
                    )}
                  </td>

                  {/* Actions matching screenshot: View, Share, Download */}
                  <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      {/* View Button */}
                      <button
                        onClick={() => {
                          setSelectedInvoice(item);
                          setIsViewModalOpen(true);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 14px',
                          borderRadius: 18,
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #DDD6FE',
                          color: '#4C1D95',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          outline: 'none',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EDE9FE'; e.currentTarget.style.borderColor = '#4C1D95'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FAF5FF'; e.currentTarget.style.borderColor = '#DDD6FE'; }}
                      >
                        <Eye size={14} color="#4C1D95" />
                        <span>View</span>
                      </button>

                      {/* Share Button */}
                      <button
                        onClick={() => {
                          const shareText = `Invoice: ${item.invoiceNo}\nCustomer: ${item.customerName}\nDate: ${item.date}\nAmount: ₹${item.amount.toLocaleString()}\nStatus: ${item.paymentStatus}`;
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(shareText);
                            message.success(`Invoice ${item.invoiceNo} details copied to clipboard!`);
                          } else {
                            message.info(`Share ${item.invoiceNo}`);
                          }
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 14px',
                          borderRadius: 18,
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #DDD6FE',
                          color: '#4C1D95',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          outline: 'none',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EDE9FE'; e.currentTarget.style.borderColor = '#4C1D95'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FAF5FF'; e.currentTarget.style.borderColor = '#DDD6FE'; }}
                      >
                        <Share2 size={14} color="#4C1D95" />
                        <span>Share</span>
                      </button>

                      {/* Download Button */}
                      <button
                        onClick={() => {
                          setSelectedInvoice(item);
                          handleExportPDF();
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '6px 10px',
                          borderRadius: 18,
                          backgroundColor: '#FAF5FF',
                          border: '1px solid #DDD6FE',
                          color: '#4C1D95',
                          cursor: 'pointer',
                          outline: 'none',
                          transition: 'all 0.15s ease',
                        }}
                        title="Download Invoice"
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#EDE9FE'; e.currentTarget.style.borderColor = '#4C1D95'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FAF5FF'; e.currentTarget.style.borderColor = '#DDD6FE'; }}
                      >
                        <Download size={14} color="#4C1D95" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Bar matching screenshot */}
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

      {/* CREATE NEW INVOICE MODAL - Matching Images 1, 2, 3 */}
      <Modal
        title={null}
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={720}
        style={{ top: 20 }}
      >
        <div style={{ padding: '8px 10px' }}>
          {/* Header matching Image 1 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0F172A' }}>
                Create New Invoice
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748B' }}>
                Generate an invoice for completed services
              </p>
            </div>
            <span
              style={{
                backgroundColor: '#EFF6FF',
                color: '#3B82F6',
                fontWeight: 700,
                fontSize: 11.5,
                padding: '4px 14px',
                borderRadius: 20,
                border: '1px solid #BFDBFE',
              }}
            >
              Draft
            </span>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleAddInvoice}
            initialValues={{
              invoiceNumber: 'INV-0001 (Auto)',
              invoiceDate: '23 Nov 2026',
              customerName: 'Apex Precision Tools',
              customerPhone: '+91 98765 43210',
              customerEmail: 'contact@apexprecision.com',
              billingAddress: '42, Industrial Estate, Guindy, Chennai, Tamil Nadu',
              serviceName: 'AC Repair',
              quantity: 1,
              unitPrice: 5000,
              itemAmount: 5000,
              description: 'AC Repair & Maintenance Service',
              taxType: 'GST',
              taxRate: '18%',
              paymentTerms: '15 Days',
              paymentMethod: 'Bank Transfer',
              notes: 'Payment due within 15 days of invoice date.',
            }}
          >
            {/* Section 1: Invoice Information (Image 1) */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
                Invoice Information
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Form.Item
                  name="invoiceNumber"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Invoice Number</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>

                <Form.Item
                  name="invoiceDate"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Invoice Date</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>

                <Form.Item
                  name="dueDate"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Due Date</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Select Date" style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>

                <Form.Item
                  name="serviceOrder"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Service Order ID</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    placeholder="Select Service Order"
                    style={{ height: 38 }}
                    options={[
                      { value: 'SO-001', label: 'SO-001 (Machine Repair)' },
                      { value: 'SO-002', label: 'SO-002 (AC Maintenance)' },
                      { value: 'SO-003', label: 'SO-003 (Installation)' },
                      { value: 'SO-004', label: 'SO-004 (Electrical Repair)' },
                      { value: 'SO-005', label: 'SO-005 (AC Repair)' },
                    ]}
                  />
                </Form.Item>
              </div>
            </div>

            {/* Section 2: Customer Details (Image 1) */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
                Customer Details
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Form.Item
                  name="customerName"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Customer Name *</span>}
                  rules={[{ required: true, message: 'Please select customer' }]}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    placeholder="Select Customer"
                    style={{ height: 38 }}
                    options={[
                      { value: 'Apex Industries Ltd', label: 'Apex Industries Ltd' },
                      { value: 'Apex Precision Tools', label: 'Apex Precision Tools' },
                      { value: 'ABC Industries', label: 'ABC Industries' },
                      { value: 'Sri Traders', label: 'Sri Traders' },
                      { value: 'Global Tech', label: 'Global Tech' },
                    ]}
                  />
                </Form.Item>

                <Form.Item
                  name="customerPhone"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Phone Number</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Customer Phone" style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>

                <Form.Item
                  name="customerEmail"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Email</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Customer Email" style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>

                <Form.Item
                  name="billingAddress"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Billing Address</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="Enter Billing Address" style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>
              </div>
            </div>

            {/* Section 3: Service & Charges (Image 2) */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
                Service & Charges
              </div>

              {/* Service Item Box */}
              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  padding: 14,
                  backgroundColor: '#FFFFFF',
                  marginBottom: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>Service Item</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', cursor: 'pointer' }}>+ Add Item</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Form.Item
                    name="serviceName"
                    label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Service Name</span>}
                    style={{ marginBottom: 0 }}
                  >
                    <Input placeholder="AC Repair" style={{ borderRadius: 8, height: 38 }} />
                  </Form.Item>

                  <Form.Item
                    name="quantity"
                    label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Quantity</span>}
                    style={{ marginBottom: 0 }}
                  >
                    <Input type="number" placeholder="1" style={{ borderRadius: 8, height: 38 }} />
                  </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <Form.Item
                    name="unitPrice"
                    label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Unit Price</span>}
                    style={{ marginBottom: 0 }}
                  >
                    <Input placeholder="₹5,000" style={{ borderRadius: 8, height: 38 }} />
                  </Form.Item>

                  <Form.Item
                    name="itemAmount"
                    label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Amount</span>}
                    style={{ marginBottom: 0 }}
                  >
                    <Input placeholder="₹5,000" style={{ borderRadius: 8, height: 38 }} />
                  </Form.Item>
                </div>

                <Form.Item
                  name="description"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Description</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Input placeholder="AC Repair & Maintenance Service" style={{ borderRadius: 8, height: 38 }} />
                </Form.Item>
              </div>
            </div>

            {/* Section 4: Payment & Tax (Image 2) */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
                Payment & Tax
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 12 }}>
                <Form.Item
                  name="taxType"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Tax Type</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    style={{ height: 38 }}
                    options={[
                      { value: 'GST', label: 'GST' },
                      { value: 'None', label: 'None' },
                    ]}
                  />
                </Form.Item>

                <Form.Item
                  name="taxRate"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Tax Rate</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    style={{ height: 38 }}
                    options={[
                      { value: '18%', label: '18%' },
                      { value: '12%', label: '12%' },
                      { value: '5%', label: '5%' },
                      { value: '0%', label: '0%' },
                    ]}
                  />
                </Form.Item>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <Form.Item
                  name="paymentTerms"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Payment Terms</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    style={{ height: 38 }}
                    options={[
                      { value: '15 Days', label: '15 Days' },
                      { value: 'Net 30 Days', label: 'Net 30 Days' },
                      { value: 'Due on Receipt', label: 'Due on Receipt' },
                      { value: '60 Days', label: '60 Days' },
                    ]}
                  />
                </Form.Item>

                <Form.Item
                  name="paymentMethod"
                  label={<span style={{ fontWeight: 600, color: '#475569', fontSize: 12.5 }}>Payment Method</span>}
                  style={{ marginBottom: 0 }}
                >
                  <Select
                    style={{ height: 38 }}
                    options={[
                      { value: 'Bank Transfer', label: 'Bank Transfer' },
                      { value: 'UPI / Online QR', label: 'UPI / Online QR' },
                      { value: 'Cash', label: 'Cash' },
                      { value: 'Cheque', label: 'Cheque' },
                    ]}
                  />
                </Form.Item>
              </div>
            </div>

            {/* Section 5: Invoice Summary (Image 3) */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 12 }}>
                Invoice Summary
              </div>

              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 10,
                  padding: 16,
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
                    <span>Subtotal</span>
                    <span style={{ fontWeight: 600 }}>₹5,000</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
                    <span>Discount</span>
                    <span style={{ fontWeight: 600 }}>₹0</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
                    <span>CGST (9%)</span>
                    <span style={{ fontWeight: 600 }}>₹450</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155' }}>
                    <span>SGST (9%)</span>
                    <span style={{ fontWeight: 600 }}>₹450</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid #E2E8F0',
                      paddingTop: 10,
                      marginTop: 4,
                    }}
                  >
                    <span style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>Total Amount</span>
                    <span style={{ fontSize: 16, fontWeight: 900, color: '#0F172A' }}>₹5,900</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#334155', marginTop: 4 }}>
                    <span>Advance Paid</span>
                    <span style={{ fontWeight: 600 }}>₹0</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 4,
                    }}
                  >
                    <span style={{ fontSize: 14.5, fontWeight: 800, color: '#0F172A' }}>Balance Due</span>
                    <span style={{ fontSize: 16, fontWeight: 900, color: '#0F172A' }}>₹5,900</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 6: Notes (Image 3) */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', marginBottom: 10 }}>
                Notes
              </div>
              <Form.Item name="notes" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={2}
                  placeholder="Additional notes or payment instructions..."
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </div>

            {/* Section 7: Signature with Company Seal On Top (Gallery & Upload) */}
            <div
              style={{
                marginBottom: 22,
                padding: '16px 18px',
                border: '1px solid #E2E8F0',
                borderRadius: 14,
                backgroundColor: '#FAF9FE',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
                    Signature & Company Seal
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>
                    Seal stamped directly over signature • Upload or choose from gallery
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  {/* Upload Seal from Gallery */}
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 16,
                      padding: '4px 10px',
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={12} color="#4C1D95" />
                    <span>Upload Seal</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            setCustomSealUrl(evt.target?.result as string);
                            message.success('Company seal uploaded from gallery!');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  {/* Upload Signature from Gallery */}
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: 16,
                      padding: '4px 10px',
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: '#475569',
                      cursor: 'pointer',
                    }}
                  >
                    <ImageIcon size={12} color="#2563EB" />
                    <span>Upload Signature</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            setCustomSignUrl(evt.target?.result as string);
                            message.success('Signature uploaded from gallery!');
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  {(customSealUrl || customSignUrl || sealSize !== 100 || signatureScale !== 100 || sealPosX !== 0 || sealPosY !== 0 || sealRotation !== -6) && (
                    <Button
                      size="small"
                      onClick={() => {
                        setCustomSealUrl(null);
                        setCustomSignUrl(null);
                        setSealSize(100);
                        setSignatureScale(100);
                        setSealPosX(0);
                        setSealPosY(0);
                        setSealRotation(-6);
                        message.info('Reset position, size, seal and signature to default');
                      }}
                      style={{
                        borderRadius: 16,
                        fontSize: 11,
                        fontWeight: 600,
                        height: 26,
                        padding: '0 8px',
                      }}
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>

              {/* CONTROLS (Size & Position Movement) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: 12,
                  padding: '12px 14px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 10,
                  border: '1px solid #E2E8F0',
                  marginBottom: 14,
                }}
              >
                {/* Seal Size Adjuster */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                      Seal Size: {sealSize}px
                    </span>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button
                        type="button"
                        onClick={() => setSealSize((prev) => Math.max(60, prev - 10))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '1px 5px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => setSealSize((prev) => Math.min(160, prev + 10))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '1px 5px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <Slider
                    min={60}
                    max={160}
                    value={sealSize}
                    onChange={(val) => setSealSize(val)}
                    style={{ margin: '4px 2px 2px' }}
                  />
                </div>

                {/* Signature Size Adjuster */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#475569' }}>
                      Sign Size: {signatureScale}%
                    </span>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button
                        type="button"
                        onClick={() => setSignatureScale((prev) => Math.max(60, prev - 10))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '1px 5px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignatureScale((prev) => Math.min(150, prev + 10))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '1px 5px', cursor: 'pointer', fontSize: 10, fontWeight: 700 }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <Slider
                    min={60}
                    max={150}
                    value={signatureScale}
                    onChange={(val) => setSignatureScale(val)}
                    style={{ margin: '4px 2px 2px' }}
                  />
                </div>

                {/* Move Seal Position (D-Pad / Arrows & Controls) */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Move size={12} color="#4C1D95" /> Move Seal ({sealPosX}, {sealPosY})
                    </span>
                    <button
                      type="button"
                      onClick={() => { setSealPosX(0); setSealPosY(0); }}
                      style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '1px 5px', cursor: 'pointer', fontSize: 10, fontWeight: 600 }}
                    >
                      Center
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 4 }}>
                    <button
                      type="button"
                      title="Move Left"
                      onClick={() => setSealPosX((prev) => Math.max(-140, prev - 15))}
                      style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '3px 8px', cursor: 'pointer' }}
                    >
                      <ArrowLeft size={11} />
                    </button>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <button
                        type="button"
                        title="Move Up"
                        onClick={() => setSealPosY((prev) => Math.max(-100, prev - 15))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '2px 8px', cursor: 'pointer' }}
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        title="Move Down"
                        onClick={() => setSealPosY((prev) => Math.min(100, prev + 15))}
                        style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '2px 8px', cursor: 'pointer' }}
                      >
                        <ArrowDown size={11} />
                      </button>
                    </div>
                    <button
                      type="button"
                      title="Move Right"
                      onClick={() => setSealPosX((prev) => Math.min(140, prev + 15))}
                      style={{ border: '1px solid #CBD5E1', borderRadius: 4, background: '#F8FAFC', padding: '3px 8px', cursor: 'pointer' }}
                    >
                      <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              </div>

              {/* SEAL ON TOP, 2-STEP GAP, SIGNATURE BELOW CONTAINER */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '28px 16px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 14,
                  border: '1px dashed #DDD6FE',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    maxWidth: 360,
                  }}
                >
                  {/* STEP 1: COMPANY SEAL ON TOP (With Move X/Y Controls & Rotation) */}
                  <div
                    style={{
                      transform: `translate(${sealPosX}px, ${sealPosY}px) rotate(${sealRotation}deg)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 20, // 2-Step Gap between Seal and Signature
                      transition: 'transform 0.15s ease',
                      cursor: 'move',
                    }}
                  >
                    {customSealUrl ? (
                      <img
                        src={customSealUrl}
                        alt="Company Seal"
                        style={{
                          width: sealSize,
                          height: sealSize,
                          objectFit: 'contain',
                          opacity: 0.9,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: sealSize,
                          height: sealSize,
                          borderRadius: '50%',
                          border: '2.5px dashed #4C1D95',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: '#FAF5FF',
                          color: '#4C1D95',
                          padding: 6,
                          boxShadow: '0 4px 14px rgba(124, 58, 237, 0.12)',
                          transition: 'width 0.2s, height 0.2s',
                        }}
                      >
                        <div style={{ fontSize: `${Math.round(sealSize * 0.085)}px`, fontWeight: 900, letterSpacing: '0.5px' }}>
                          {sealText}
                        </div>
                        <div style={{ fontSize: `${Math.round(sealSize * 0.07)}px`, fontWeight: 800, margin: '2px 0' }}>
                          ★ OFFICIAL SEAL ★
                        </div>
                        <div style={{ fontSize: `${Math.round(sealSize * 0.065)}px`, fontWeight: 600 }}>CHENNAI • INDIA</div>
                      </div>
                    )}
                  </div>

                  {/* STEP 2: SIGNATURE BELOW (With underlined signature line) */}
                  <div
                    style={{
                      width: '100%',
                      maxWidth: Math.round(260 * (signatureScale / 100)),
                      borderBottom: '2px solid #334155',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      paddingBottom: 6,
                      minHeight: 52,
                      transition: 'max-width 0.2s',
                    }}
                  >
                    {customSignUrl ? (
                      <img
                        src={customSignUrl}
                        alt="Signature"
                        style={{
                          maxHeight: Math.round(52 * (signatureScale / 100)),
                          maxWidth: Math.round(220 * (signatureScale / 100)),
                          objectFit: 'contain',
                        }}
                      />
                    ) : (
                      <span
                        style={{
                          fontFamily: 'cursive',
                          fontSize: `${Math.round(24 * (signatureScale / 100))}px`,
                          fontWeight: 700,
                          color: '#1E1B4B',
                          transform: 'rotate(-4deg)',
                          letterSpacing: '1px',
                          transition: 'font-size 0.2s',
                        }}
                      >
                        {signName}
                      </span>
                    )}
                  </div>

                  {/* Signatory Labels Below Signature Line */}
                  <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>
                      Authorized Signatory
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, marginTop: 2 }}>
                      For SERVICEPRO Solutions
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons (Image 3) */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, borderTop: '1px solid #E2E8F0', paddingTop: 16 }}>
              <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 20, padding: '0 20px', height: 38, fontWeight: 600 }}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  message.info('Saved as draft');
                  setIsAddModalOpen(false);
                }}
                style={{ borderRadius: 20, padding: '0 20px', height: 38, fontWeight: 600 }}
              >
                Save as Draft
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{
                  background: '#16A34A',
                  borderColor: '#16A34A',
                  borderRadius: 20,
                  padding: '0 24px',
                  height: 38,
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                Generate Invoice
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW INVOICE MODAL - FORMAL LETTERHEAD A4 FORMAT */}
      <Modal
        title={null}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={720}
        centered
        style={{ top: 0, paddingBottom: 0 }}
        styles={{
          body: {
            maxHeight: 'calc(90vh - 30px)',
            overflowY: 'auto',
            padding: '16px 18px',
          },
        }}
      >
        {selectedInvoice && (
          <div>
            {/* Top Status Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: 10,
                borderBottom: '1px solid #E2E8F0',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    backgroundColor: '#FAF5FF',
                    color: '#4C1D95',
                    fontSize: 12,
                    fontWeight: 800,
                    padding: '3px 12px',
                    borderRadius: 14,
                    border: '1px solid #EDE9FE',
                  }}
                >
                  Invoice: {selectedInvoice.invoiceNo}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: selectedInvoice.paymentStatus === 'Paid' ? '#15803D' : '#D97706',
                    backgroundColor: selectedInvoice.paymentStatus === 'Paid' ? '#DCFCE7' : '#FEF3C7',
                    padding: '3px 12px',
                    borderRadius: 14,
                  }}
                >
                  {selectedInvoice.paymentStatus}
                </span>
              </div>

              <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
                Reference: <strong style={{ color: '#1E293B' }}>{selectedInvoice.serviceOrder}</strong>
              </div>
            </div>

            {/* LETTERHEAD CONTAINER (Clean, Perfectly Proportioned Letter Format Sheet) */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 8,
                border: '1px solid #E2E8F0',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
                padding: '22px 24px',
                color: '#1E293B',
                fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              }}
            >
              {/* 1. Formal Letterhead Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  borderBottom: '2.5px solid #4C1D95',
                  paddingBottom: 12,
                  marginBottom: 14,
                }}
              >
                {/* Left: Company Identity */}
                <div style={{ maxWidth: '62%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 7,
                        background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF',
                        flexShrink: 0,
                      }}
                    >
                      <Wrench size={18} />
                    </div>
                    <div>
                      <h1
                        style={{
                          margin: 0,
                          fontSize: 16,
                          fontWeight: 900,
                          color: '#4C1D95',
                          letterSpacing: '-0.2px',
                          textTransform: 'uppercase',
                          lineHeight: 1.2,
                        }}
                      >
                        SERVICEPRO SOLUTIONS PVT LTD
                      </h1>
                      <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>
                        Automotive & Industrial Engineering Services
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: 10.5, color: '#475569', marginTop: 6, lineHeight: 1.45 }}>
                    <div>No. 42/B, Tech Park Industrial Corridor, Guindy, Chennai - 600032</div>
                    <div>
                      <strong>GSTIN:</strong> 33AABCS1234F1Z5 &bull; <strong>PAN:</strong> AABCS1234F
                    </div>
                    <div>
                      <strong>Phone:</strong> +91 44 2234 5678 &bull; <strong>Email:</strong> accounts@servicepro.com
                    </div>
                  </div>
                </div>

                {/* Right: TAX INVOICE Title & Metadata */}
                <div style={{ textAlign: 'right', minWidth: 160 }}>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 900,
                      color: '#0F172A',
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                    }}
                  >
                    TAX INVOICE
                  </div>
                  <div style={{ fontSize: 10.5, color: '#475569', marginTop: 4, lineHeight: 1.55 }}>
                    <div>
                      Invoice No: <strong style={{ color: '#0F172A', fontSize: 12 }}>{selectedInvoice.invoiceNo}</strong>
                    </div>
                    <div>
                      Invoice Date: <strong style={{ color: '#0F172A' }}>{selectedInvoice.date}</strong>
                    </div>
                    <div>
                      Due Date: <strong style={{ color: '#0F172A' }}>{selectedInvoice.dueDate || '15 Days'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Clear FROM and TO Letter Format Sections */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                  marginBottom: 14,
                  padding: '12px 14px',
                  backgroundColor: '#F8FAFC',
                  borderRadius: 8,
                  border: '1px solid #E2E8F0',
                }}
              >
                {/* FROM: Service Provider */}
                <div>
                  <div style={{ display: 'inline-block', fontSize: 10, fontWeight: 800, color: '#4C1D95', backgroundColor: '#EDE9FE', padding: '2px 8px', borderRadius: 4, letterSpacing: '0.5px' }}>
                    FROM:
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                    ServicePro Solutions Pvt Ltd
                  </div>
                  <div style={{ fontSize: 11, color: '#334155', marginTop: 2, lineHeight: 1.4 }}>
                    Guindy Industrial Corridor, Chennai - 600032
                  </div>
                  <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>
                    GSTIN: 33AABCS1234F1Z5 &bull; +91 44 2234 5678
                  </div>
                </div>

                {/* TO: Client / Billed Customer */}
                <div style={{ borderLeft: '1px solid #E2E8F0', paddingLeft: 14 }}>
                  <div style={{ display: 'inline-block', fontSize: 10, fontWeight: 800, color: '#15803D', backgroundColor: '#DCFCE7', padding: '2px 8px', borderRadius: 4, letterSpacing: '0.5px' }}>
                    TO:
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                    {selectedInvoice.customerName}
                  </div>
                  <div style={{ fontSize: 11, color: '#334155', marginTop: 2, lineHeight: 1.4 }}>
                    42, Industrial Estate, Guindy, Chennai, TN - 600096
                  </div>
                  <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>
                    Contact: +91 98765 43210 &bull; contact@client.com
                  </div>
                </div>
              </div>

              {/* 3. Formal Line Items Table */}
              <div style={{ marginBottom: 14 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
                  <thead>
                    <tr style={{ backgroundColor: '#4C1D95', color: '#FFFFFF' }}>
                      <th style={{ padding: '7px 10px', textAlign: 'center', width: 36, borderRadius: '4px 0 0 0' }}>#</th>
                      <th style={{ padding: '7px 12px', textAlign: 'left' }}>Description & Service Undertaken</th>
                      <th style={{ padding: '7px 10px', textAlign: 'center', width: 50 }}>Qty</th>
                      <th style={{ padding: '7px 12px', textAlign: 'right', width: 95 }}>Rate (₹)</th>
                      <th style={{ padding: '7px 12px', textAlign: 'right', width: 105, borderRadius: '0 4px 0 0' }}>Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedInvoice.items && selectedInvoice.items.length > 0 ? selectedInvoice.items : [
                      { description: `${selectedInvoice.serviceType} Execution & Service Charges`, qty: 1, unitPrice: selectedInvoice.amount * 0.85, total: selectedInvoice.amount * 0.85 },
                      { description: 'Consumables, Parts & Safety Check Inspection', qty: 1, unitPrice: selectedInvoice.amount * 0.15, total: selectedInvoice.amount * 0.15 },
                    ]).map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '7px 10px', textAlign: 'center', color: '#64748B' }}>{idx + 1}</td>
                        <td style={{ padding: '7px 12px', fontWeight: 600, color: '#0F172A' }}>{item.description}</td>
                        <td style={{ padding: '7px 10px', textAlign: 'center', color: '#334155' }}>{item.qty}</td>
                        <td style={{ padding: '7px 12px', textAlign: 'right', color: '#334155' }}>₹{Math.round(item.unitPrice).toLocaleString('en-IN')}</td>
                        <td style={{ padding: '7px 12px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>₹{Math.round(item.total).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 4. Financial Calculations & Bank Information */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1fr',
                  gap: 16,
                  marginBottom: 14,
                  alignItems: 'flex-start',
                }}
              >
                {/* Left: Bank Details & Remittance */}
                <div
                  style={{
                    backgroundColor: '#FAF9FE',
                    borderRadius: 6,
                    padding: '8px 12px',
                    border: '1px solid #EDE9FE',
                    fontSize: 10.5,
                  }}
                >
                  <div style={{ fontWeight: 800, color: '#4C1D95', textTransform: 'uppercase', marginBottom: 2 }}>
                    Bank Remittance:
                  </div>
                  <div style={{ color: '#334155', lineHeight: 1.45 }}>
                    <div><strong>Bank:</strong> HDFC Bank Ltd &bull; <strong>Branch:</strong> Guindy Branch</div>
                    <div><strong>A/C No:</strong> 50200088192031 &bull; <strong>IFSC:</strong> HDFC0000128</div>
                    <div style={{ marginTop: 2, color: '#4C1D95', fontWeight: 700 }}>
                      UPI: servicepro@hdfcbank
                    </div>
                  </div>
                </div>

                {/* Right: Summary Figures */}
                <div style={{ fontSize: 11.5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: '#475569' }}>
                    <span>Subtotal:</span>
                    <span style={{ fontWeight: 600, color: '#1E293B' }}>₹ {selectedInvoice.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: '#475569' }}>
                    <span>GST (18% Included):</span>
                    <span style={{ fontWeight: 600, color: '#1E293B' }}>₹ {Math.round(selectedInvoice.amount * 0.18 / 1.18).toLocaleString('en-IN')}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '5px 0',
                      borderTop: '1.5px solid #0F172A',
                      marginTop: 2,
                      fontSize: 13.5,
                      fontWeight: 900,
                      color: '#0F172A',
                    }}
                  >
                    <span>Total Amount:</span>
                    <span>₹ {selectedInvoice.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', color: '#15803D', fontWeight: 700 }}>
                    <span>Paid Amount:</span>
                    <span>₹ {(selectedInvoice.paidAmount !== undefined ? selectedInvoice.paidAmount : (selectedInvoice.paymentStatus === 'Paid' ? selectedInvoice.amount : 0)).toLocaleString('en-IN')}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '4px 0',
                      borderTop: '1px dashed #CBD5E1',
                      marginTop: 2,
                      fontSize: 13,
                      fontWeight: 900,
                      color: '#4C1D95',
                    }}
                  >
                    <span>Balance Due:</span>
                    <span>₹ {(selectedInvoice.balanceDue !== undefined ? selectedInvoice.balanceDue : (selectedInvoice.paymentStatus === 'Paid' ? 0 : selectedInvoice.amount)).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* 5. Terms & Official Seal / Signature Block */}
              <div
                style={{
                  borderTop: '1px solid #E2E8F0',
                  paddingTop: 12,
                  display: 'grid',
                  gridTemplateColumns: '1.2fr 1fr',
                  gap: 16,
                  alignItems: 'flex-end',
                }}
              >
                {/* Terms and Conditions */}
                <div style={{ fontSize: 9.5, color: '#64748B', lineHeight: 1.45 }}>
                  <div style={{ fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 2 }}>
                    Terms & Conditions:
                  </div>
                  <div>1. Payment is due as per agreed payment terms.</div>
                  <div>2. 90 days service warranty on replaced parts.</div>
                  <div>3. Computer-generated tax invoice issued by ServicePro Solutions.</div>
                </div>

                {/* Official Seal & Signature */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    {/* Official Seal */}
                    <div
                      style={{
                        transform: `translate(${sealPosX}px, ${sealPosY}px) rotate(${sealRotation}deg)`,
                        marginBottom: 6,
                        transition: 'transform 0.15s ease',
                      }}
                    >
                      {customSealUrl ? (
                        <img
                          src={customSealUrl}
                          alt="Company Seal"
                          style={{
                            width: 60,
                            height: 60,
                            objectFit: 'contain',
                            opacity: 0.9,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 58,
                            height: 58,
                            borderRadius: '50%',
                            border: '1.5px dashed #4C1D95',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#FAF5FF',
                            color: '#4C1D95',
                            padding: 2,
                            boxShadow: '0 1px 6px rgba(124, 58, 237, 0.08)',
                          }}
                        >
                          <div style={{ fontSize: 5.5, fontWeight: 900, letterSpacing: '0.3px' }}>{sealText}</div>
                          <div style={{ fontSize: 4.8, fontWeight: 800, margin: '0.5px 0' }}>★ OFFICIAL SEAL ★</div>
                          <div style={{ fontSize: 4.5, fontWeight: 600 }}>CHENNAI • INDIA</div>
                        </div>
                      )}
                    </div>

                    {/* Signature Line */}
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 160,
                        borderBottom: '1.5px solid #0F172A',
                        paddingBottom: 2,
                        textAlign: 'center',
                      }}
                    >
                      {customSignUrl ? (
                        <img
                          src={customSignUrl}
                          alt="Signature"
                          style={{
                            maxHeight: 28,
                            maxWidth: 140,
                            objectFit: 'contain',
                          }}
                        />
                      ) : (
                        <span
                          style={{
                            fontFamily: 'cursive',
                            fontSize: 15,
                            fontWeight: 700,
                            color: '#1E1B4B',
                            transform: 'rotate(-4deg)',
                            display: 'inline-block',
                          }}
                        >
                          {signName}
                        </span>
                      )}
                    </div>

                    <div style={{ marginTop: 4 }}>
                      <div style={{ fontSize: 10.5, fontWeight: 800, color: '#0F172A' }}>Authorized Signatory</div>
                      <div style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>For SERVICEPRO SOLUTIONS PVT LTD</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Bar (Share, Print/Download, Close at the bottom as requested) */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 10,
                marginTop: 16,
                paddingTop: 12,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <Button
                icon={<Share2 size={13} />}
                onClick={() => {
                  const shareText = `Official Invoice Letter\nInvoice No: ${selectedInvoice.invoiceNo}\nCustomer: ${selectedInvoice.customerName}\nDate: ${selectedInvoice.date}\nTotal Amount: ₹${selectedInvoice.amount.toLocaleString()}\nStatus: ${selectedInvoice.paymentStatus}`;
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(shareText);
                    message.success('Invoice letter details copied to clipboard!');
                  }
                }}
                style={{
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 700,
                  borderColor: '#CBD5E1',
                  color: '#334155',
                  padding: '0 16px',
                  height: 34,
                }}
              >
                Share
              </Button>

              <Button
                type="primary"
                icon={<Printer size={13} />}
                onClick={handleExportPDF}
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 700,
                  padding: '0 18px',
                  height: 34,
                }}
              >
                Print / Download
              </Button>

              <Button
                onClick={() => setIsViewModalOpen(false)}
                style={{
                  borderRadius: 18,
                  fontSize: 12.5,
                  fontWeight: 600,
                  padding: '0 16px',
                  height: 34,
                }}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceBillingPage;


