import React, { useEffect, useState } from 'react';
import { quotationService } from '../../services/quotationService';
import {
  Row,
  Col,
  Card,
  Table,
  Button,
  Input,
  Tag,
  Space,
  Modal,
  Form,
  Select,
  DatePicker,
  Descriptions,
  App,
  Dropdown,
  Tooltip,
} from 'antd';
import {
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Plus,
  Eye,
  Edit,
  Download,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  Send,
  Calendar,
  DollarSign,
  FileCheck,
} from 'lucide-react';
import { PageHeader } from '../../components';

interface ServiceQuotation {
  key: string;
  quotationNo: string;
  quotationType: 'Providing' | 'Purchasing';
  customerName: string;
  serviceCategory: string;
  serviceType: string;
  quotationDate: string;
  validUntil: string;
  totalAmount: string;
  rawAmount: number;
  status: 'Sent' | 'Approved' | 'Draft' | 'Rejected' | 'Expired';
}

const INITIAL_QUOTATIONS: ServiceQuotation[] = [
  {
    key: '1',
    quotationNo: 'SQ-2026-001',
    quotationType: 'Providing',
    customerName: 'Apex Precision Tools',
    serviceCategory: 'Mechanical',
    serviceType: 'Machine Repair',
    quotationDate: '18-11-2026',
    validUntil: '30-11-2026',
    totalAmount: '₹15,000',
    rawAmount: 15000,
    status: 'Sent',
  },
  {
    key: '2',
    quotationNo: 'SQ-2026-002',
    quotationType: 'Purchasing',
    customerName: 'ABC Industries',
    serviceCategory: 'IT Services',
    serviceType: 'IT Maintenance',
    quotationDate: '17-11-2026',
    validUntil: '29-11-2026',
    totalAmount: '₹8,500',
    rawAmount: 8500,
    status: 'Approved',
  },
  {
    key: '3',
    quotationNo: 'SQ-2026-003',
    quotationType: 'Providing',
    customerName: 'Sri Traders',
    serviceCategory: 'Electrical',
    serviceType: 'Installation',
    quotationDate: '16-11-2026',
    validUntil: '28-11-2026',
    totalAmount: '₹12,000',
    rawAmount: 12000,
    status: 'Draft',
  },
  {
    key: '4',
    quotationNo: 'SQ-2026-004',
    quotationType: 'Purchasing',
    customerName: 'Global Tech Solutions',
    serviceCategory: 'Facility Management',
    serviceType: 'Office Maintenance',
    quotationDate: '15-11-2026',
    validUntil: '27-11-2026',
    totalAmount: '₹5,000',
    rawAmount: 5000,
    status: 'Rejected',
  },
  {
    key: '5',
    quotationNo: 'SQ-2026-005',
    quotationType: 'Providing',
    customerName: 'Southern Automations',
    serviceCategory: 'Mechanical',
    serviceType: 'Hydraulic Overhaul',
    quotationDate: '10-11-2026',
    validUntil: '20-11-2026',
    totalAmount: '₹42,000',
    rawAmount: 42000,
    status: 'Approved',
  },
  {
    key: '6',
    quotationNo: 'SQ-2026-006',
    quotationType: 'Providing',
    customerName: 'Metro Rail Workshop',
    serviceCategory: 'Electrical',
    serviceType: 'Substation Servicing',
    quotationDate: '01-11-2026',
    validUntil: '12-11-2026',
    totalAmount: '₹95,000',
    rawAmount: 95000,
    status: 'Expired',
  },
];

export const ServiceQuotationsPage: React.FC = () => {
  const { message } = App.useApp();
  const [data, setData] = useState<ServiceQuotation[]>([]);
  const [search, setSearch] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<ServiceQuotation | null>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    quotationService.getAll({ limit: 100 }).then((list) => {
      if (Array.isArray(list)) {
        const mapped: ServiceQuotation[] = list.map((q: any) => ({
          key: String(q.id),
          quotationNo: q.quotationNumber || `SQ-${String(q.id).slice(-4).toUpperCase()}`,
          quotationType: q.quotationType === 'Purchasing' ? 'Purchasing' : 'Providing',
          customerName: q.customer?.name || 'Customer',
          serviceCategory: q.serviceCategory || 'Service',
          serviceType: q.serviceType || q.notes || 'Service Work',
          quotationDate: q.quotationDate ? q.quotationDate.split('T')[0] : '-',
          validUntil: q.validUntil ? q.validUntil.split('T')[0] : '-',
          totalAmount: `₹${Number(q.total || 0).toLocaleString('en-IN')}`,
          rawAmount: Number(q.total || 0),
          status:
            q.status === 'CONFIRMED'
              ? 'Approved'
              : q.status === 'CANCELLED'
              ? 'Rejected'
              : 'Draft',
        }));
        setData(mapped);
      }
    }).catch(() => {});
  }, []);

  // Filtered
  const filtered = data.filter((item) =>
    item.quotationNo.toLowerCase().includes(search.toLowerCase()) ||
    item.customerName.toLowerCase().includes(search.toLowerCase()) ||
    item.serviceCategory.toLowerCase().includes(search.toLowerCase()) ||
    item.serviceType.toLowerCase().includes(search.toLowerCase())
  );

  // Statistics Calculation
  const totalCount = data.length;
  const draftCount = data.filter((d) => d.status === 'Draft').length;
  const sentCount = data.filter((d) => d.status === 'Sent').length;
  const approvedCount = data.filter((d) => d.status === 'Approved').length;
  const rejectedCount = data.filter((d) => d.status === 'Rejected').length;
  const expiredCount = data.filter((d) => d.status === 'Expired').length;

  const handleAccept = (quote: ServiceQuotation) => {
    setData((prev) =>
      prev.map((q) => (q.key === quote.key ? { ...q, status: 'Approved' } : q))
    );
    if (selectedQuote && selectedQuote.key === quote.key) {
      setSelectedQuote({ ...selectedQuote, status: 'Approved' });
    }
    message.success(`Quotation ${quote.quotationNo} has been APPROVED / ACCEPTED.`);
    setViewModalOpen(false);
  };

  const handleReject = (quote: ServiceQuotation) => {
    setData((prev) =>
      prev.map((q) => (q.key === quote.key ? { ...q, status: 'Rejected' } : q))
    );
    if (selectedQuote && selectedQuote.key === quote.key) {
      setSelectedQuote({ ...selectedQuote, status: 'Rejected' });
    }
    message.error(`Quotation ${quote.quotationNo} has been REJECTED.`);
    setViewModalOpen(false);
  };

  const handleAddSubmit = async (values: any) => {
    try {
      const created = await quotationService.create({
        customerId: values.customerId || 'default-customer',
        quotationDate: values.quotationDate ? values.quotationDate.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
        validUntil: values.validUntil ? values.validUntil.format('YYYY-MM-DD') : undefined,
        quotationType: values.quotationType || 'Providing',
        serviceCategory: values.serviceCategory,
        serviceType: values.serviceType,
        serviceLocation: values.serviceLocation,
        priority: values.priority || 'MEDIUM',
        terms: values.terms,
        notes: values.notes || values.serviceDescription,
        items: [
          {
            description: values.serviceDescription || values.serviceType || 'Service Quotation',
            quantity: Number(values.quantity) || 1,
            unitPrice: Number(values.totalAmount) || 0,
            taxRate: Number(values.taxRate) || 0,
            discount: Number(values.discount) || 0,
          },
        ],
      });
      const newQuote: ServiceQuotation = {
        key: String(created?.id || Date.now()),
        quotationNo: created?.quotationNumber || `SQ-2026-00${data.length + 1}`,
        quotationType: values.quotationType || 'Providing',
        customerName: values.customerName,
        serviceCategory: values.serviceCategory,
        serviceType: values.serviceType,
        quotationDate: values.quotationDate ? values.quotationDate.format('DD-MM-YYYY') : new Date().toISOString().split('T')[0],
        validUntil: values.validUntil ? values.validUntil.format('DD-MM-YYYY') : '-',
        totalAmount: `₹${Number(values.totalAmount).toLocaleString()}`,
        rawAmount: Number(values.totalAmount),
        status: 'Draft',
      };
      setData([newQuote, ...data]);
      message.success('New service quotation created successfully!');
      setAddModalOpen(false);
      form.resetFields();
    } catch {
      message.error('Failed to create quotation');
    }
  };

  const handleDownloadPdf = (record: ServiceQuotation) => {
    const win = window.open('', '_blank', 'width=850,height=900');
    if (!win) {
      message.error('Please allow popups to download the PDF');
      return;
    }
    win.document.write(`
      <html>
        <head>
          <title>Quotation - ${record.quotationNo}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 36px; color: #1E293B; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #5B21B6; padding-bottom: 16px; margin-bottom: 24px; }
            .title { color: #5B21B6; font-size: 24px; font-weight: bold; }
            .meta { text-align: right; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #E2E8F0; padding: 10px 14px; text-align: left; font-size: 13px; }
            th { background: #F5F3FF; color: #4C1D95; }
            .total { text-align: right; font-size: 18px; font-weight: bold; color: #4C1D95; margin-top: 20px; }
            .footer { margin-top: 48px; display: flex; justify-content: space-between; font-size: 12px; color: #64748B; }
            .actions { display: flex; gap: 10px; justify-content: flex-end; margin-bottom: 20px; }
            .btn { padding: 8px 16px; border-radius: 8px; border: none; font-weight: bold; cursor: pointer; font-size: 13px; text-decoration: none; }
            .btn-pdf { background: #5B21B6; color: #fff; }
            .btn-wa { background: #16A34A; color: #fff; }
            @media print { .actions { display: none; } }
          </style>
        </head>
        <body>
          <div class="actions">
            <button class="btn btn-pdf" onclick="window.print()">Print / Save PDF</button>
            <button class="btn btn-wa" onclick="window.open('https://wa.me/?text=${encodeURIComponent(
              `*Service Quotation: ${record.quotationNo}*\nCustomer: ${record.customerName}\nService: ${record.serviceCategory} - ${record.serviceType}\nTotal Amount: ${record.totalAmount}\nValid Until: ${record.validUntil}\nStatus: ${record.status}`
            )}', '_blank')">Share on WhatsApp</button>
          </div>
          <div class="header">
            <div>
              <div class="title">SERVICE QUOTATION</div>
              <div>PQR Solutions &amp; Services</div>
            </div>
            <div class="meta">
              <div><strong>Quotation No:</strong> ${record.quotationNo}</div>
              <div><strong>Date:</strong> ${record.quotationDate}</div>
              <div><strong>Valid Until:</strong> ${record.validUntil}</div>
              <div><strong>Status:</strong> ${record.status}</div>
            </div>
          </div>
          <div><strong>Customer:</strong> ${record.customerName}</div>
          <div><strong>Quotation Type:</strong> ${record.quotationType}</div>
          <table>
            <thead>
              <tr>
                <th>Service Category</th>
                <th>Service Type</th>
                <th>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${record.serviceCategory}</td>
                <td>${record.serviceType}</td>
                <td>${record.totalAmount}</td>
              </tr>
            </tbody>
          </table>
          <div class="total">Grand Total: ${record.totalAmount}</div>
          <div class="footer">
            <div>Terms &amp; Conditions apply.</div>
            <div>Authorized Signature</div>
          </div>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const columns = [
    {
      title: 'Quotation No',
      dataIndex: 'quotationNo',
      key: 'quotationNo',
      render: (val: string) => (
        <span
          style={{
            backgroundColor: '#F3E8FF',
            color: '#4C1D95',
            fontWeight: 800,
            fontSize: 12,
            padding: '4px 12px',
            borderRadius: 14,
            display: 'inline-block',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      title: 'Quotation Type',
      dataIndex: 'quotationType',
      key: 'quotationType',
      render: (type: 'Providing' | 'Purchasing') => (
        <span
          style={{
            borderRadius: 16,
            padding: '4px 14px',
            fontWeight: 700,
            fontSize: 11.5,
            display: 'inline-block',
            backgroundColor: type === 'Providing' ? '#E0F2FE' : '#F3E8FF',
            color: type === 'Providing' ? '#0284C7' : '#4C1D95',
            border: type === 'Providing' ? '1px solid #BAE6FD' : '1px solid #E9D5FF',
            whiteSpace: 'nowrap',
          }}
        >
          {type}
        </span>
      ),
    },
    {
      title: 'Customer Name',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (val: string) => (
        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Service Category',
      dataIndex: 'serviceCategory',
      key: 'serviceCategory',
      render: (val: string) => (
        <span style={{ color: '#4B5563', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Service Type',
      dataIndex: 'serviceType',
      key: 'serviceType',
      render: (val: string) => (
        <span style={{ color: '#4B5563', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Quotation Date',
      dataIndex: 'quotationDate',
      key: 'quotationDate',
      render: (val: string) => (
        <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Valid Until',
      dataIndex: 'validUntil',
      key: 'validUntil',
      render: (val: string) => (
        <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Total Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (val: string) => (
        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13, whiteSpace: 'nowrap' }}>{val}</span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (st: string) => {
        let bg = '#F3F4F6';
        let text = '#6B7280';
        if (st === 'Sent') {
          bg = '#E0F2FE';
          text = '#0284C7';
        } else if (st === 'Approved') {
          bg = '#F3E8FF';
          text = '#4C1D95';
        } else if (st === 'Draft') {
          bg = '#F3F4F6';
          text = '#4B5563';
        } else if (st === 'Rejected') {
          bg = '#FEE2E2';
          text = '#EF4444';
        } else if (st === 'Expired') {
          bg = '#F3E8FF';
          text = '#5B21B6';
        }
        return (
          <Tag
            style={{
              borderRadius: 16,
              padding: '2px 14px',
              fontWeight: 600,
              border: 'none',
              backgroundColor: bg,
              color: text,
              whiteSpace: 'nowrap',
            }}
          >
            {st}
          </Tag>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      render: (_: any, record: ServiceQuotation) => {
        const moreItems = [
          {
            key: 'pdf',
            label: 'Download PDF',
            icon: <Download size={14} />,
            onClick: () => message.success(`Downloading ${record.quotationNo} PDF...`),
          },
          {
            key: 'email',
            label: 'Send Email to Client',
            icon: <Send size={14} />,
            onClick: () => message.info(`Quotation ${record.quotationNo} sent via email.`),
          },
        ];

        return (
          <Space size="small" style={{ whiteSpace: 'nowrap' }}>
            <Tooltip title="View Details">
              <Button
                type="text"
                size="small"
                icon={<Eye size={16} color="#3B82F6" />}
                onClick={() => {
                  setSelectedQuote(record);
                  setViewModalOpen(true);
                }}
              />
            </Tooltip>
            <Tooltip title="Edit Quotation">
              <Button
                type="text"
                size="small"
                icon={<Edit size={16} color="#6366F1" />}
                onClick={() => message.info(`Editing ${record.quotationNo}`)}
              />
            </Tooltip>
            <Tooltip title="Download">
              <Button
                type="text"
                size="small"
                icon={<Download size={16} color="#3B82F6" />}
                onClick={() => handleDownloadPdf(record)}
              />
            </Tooltip>
            <Tooltip title="Share via WhatsApp">
              <Button
                type="text"
                size="small"
                icon={<Send size={15} color="#16A34A" />}
                onClick={() => {
                  const text = encodeURIComponent(
                    `*Service Quotation: ${record.quotationNo}*\nCustomer: ${record.customerName}\nService: ${record.serviceCategory} - ${record.serviceType}\nTotal Amount: ${record.totalAmount}\nValid Until: ${record.validUntil}\nStatus: ${record.status}`
                  );
                  window.open(`https://wa.me/?text=${text}`, '_blank');
                }}
              />
            </Tooltip>
            <Dropdown menu={{ items: moreItems }} placement="bottomRight" trigger={['click']}>
              <Button type="text" size="small" icon={<MoreVertical size={16} color="#6B7280" />} />
            </Dropdown>
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      {/* Top Header */}
      <PageHeader
        title="Service Quotations"
        subtitle="Manage, create, send and track service quotations."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Button
              icon={<FileSpreadsheet size={15} color="#4C1D95" />}
              onClick={() => message.success('Exporting Service Quotations to Excel...')}
              style={{
                borderRadius: 10,
                fontWeight: 600,
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              Export Excel
            </Button>
            <Button
              icon={<FileText size={15} color="#EF4444" />}
              onClick={() => message.success('Generating Service Quotations PDF...')}
              style={{
                borderRadius: 10,
                fontWeight: 600,
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              Export PDF
            </Button>
            <Button
              type="primary"
              icon={<Plus size={15} />}
              style={{
                backgroundColor: '#6E56CF',
                borderRadius: 12,
                fontWeight: 600,
                boxShadow: '0 6px 20px rgba(110, 86, 207, 0.35)',
              }}
              onClick={() => setAddModalOpen(true)}
            >
              Add New Quotation
            </Button>

            <Input
              prefix={<Search size={15} color="#A5A1BE" />}
              placeholder="Search quotation number, customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: 280,
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
              }}
            />

            <Button
              icon={<Filter size={14} />}
              style={{
                borderRadius: 10,
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
                border: '1px solid rgba(226, 232, 240, 0.8)',
              }}
            >
              Advanced Filters
            </Button>
          </div>
        }
      />

      {/* 7 Clean White KPI Metric Cards with Enhanced Deep Box Shadow & Scaled Fonts */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: 12,
          marginBottom: 16,
          width: '100%',
        }}
      >
        {/* Total Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              flexShrink: 0,
            }}
          >
            <FileCheck size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#1E40AF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Total Quotations</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{totalCount}</div>
          </div>
        </Card>

        {/* Draft Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#FDE68A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#D97706',
              flexShrink: 0,
            }}
          >
            <Clock size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#B45309', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Draft Quotations</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{draftCount}</div>
          </div>
        </Card>

        {/* Sent Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#BFDBFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              flexShrink: 0,
            }}
          >
            <Send size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#1E40AF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Sent Quotations</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{sentCount}</div>
          </div>
        </Card>

        {/* Approved Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#F3E8FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
              flexShrink: 0,
            }}
          >
            <CheckCircle size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#4C1D95', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Approved</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{approvedCount}</div>
          </div>
        </Card>

        {/* Rejected Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#FECACA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#DC2626',
              flexShrink: 0,
            }}
          >
            <XCircle size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#B91C1C', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Rejected</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{rejectedCount}</div>
          </div>
        </Card>

        {/* Expired Quotations */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#7E22CE',
              flexShrink: 0,
            }}
          >
            <Calendar size={16} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#7E22CE', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Expired</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>{expiredCount}</div>
          </div>
        </Card>

        {/* Total Quotation Value */}
        <Card variant="borderless"  style={{
            borderRadius: 20,
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04)',
            border: '1px solid rgba(226, 232, 240, 0.8)',
            backgroundColor: '#FFFFFF',
          }}
          styles={{ body: { padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 10 } }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: '#DDD6FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
              fontSize: 16,
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            ₹
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#4C1D95', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Total Value</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E293B', lineHeight: 1.2 }}>₹4.8 L</div>
          </div>
        </Card>
      </div>

      {/* Main Quotations Table with Signature Deep Purple Gradient */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
          marginTop: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px 14px',
            borderBottom: '1px solid #F5F3FB',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #F3E8FF 0%, #EDE9FE 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={18} color="#7544D6" />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#1E1B4B' }}>
                Quotation Directory
              </div>
              <div style={{ fontSize: 11.5, color: '#6B7280' }}>
                All providing & purchasing service quotations with real-time status tracking
              </div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>
            Showing <strong style={{ color: '#5421A8' }}>{filtered.length}</strong> of{' '}
            <strong style={{ color: '#111827' }}>{data.length}</strong> quotations
          </div>
        </div>

        {/* Deep Purple Gradient Table */}
        <div style={{ overflowX: 'auto', width: '100%', padding: '0 16px 16px' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    borderTopLeftRadius: 10,
                    borderBottomLeftRadius: 10,
                    minWidth: 130,
                  }}
                >
                  Quotation No
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 140,
                    textAlign: 'center',
                  }}
                >
                  Quotation Type
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 190,
                  }}
                >
                  Customer Name
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 150,
                  }}
                >
                  Service Category
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 150,
                  }}
                >
                  Service Type
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 120,
                  }}
                >
                  Quotation Date
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 120,
                  }}
                >
                  Valid Until
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    minWidth: 120,
                  }}
                >
                  Total Amount
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    width: 110,
                    textAlign: 'center',
                  }}
                >
                  Status
                </th>
                <th
                  style={{
                    padding: '12px 14px',
                    fontSize: 11,
                    color: '#FFFFFF',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    borderTopRightRadius: 10,
                    borderBottomRightRadius: 10,
                    width: 120,
                    textAlign: 'center',
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '36px 20px', color: '#9CA3AF' }}>
                    No quotations found matching your search.
                  </td>
                </tr>
              ) : (
                filtered.map((record, index) => {
                  let statusBg = '#F3F4F6';
                  let statusText = '#4B5563';
                  if (record.status === 'Sent') {
                    statusBg = '#E0F2FE';
                    statusText = '#0284C7';
                  } else if (record.status === 'Approved') {
                    statusBg = '#DEF7EC';
                    statusText = '#03543F';
                  } else if (record.status === 'Draft') {
                    statusBg = '#F3F4F6';
                    statusText = '#4B5563';
                  } else if (record.status === 'Rejected') {
                    statusBg = '#FEE2E2';
                    statusText = '#DC2626';
                  } else if (record.status === 'Expired') {
                    statusBg = '#F3E8FF';
                    statusText = '#4C1D95';
                  }

                  return (
                    <tr
                      key={record.key}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAFAFD',
                        transition: 'background-color 0.15s ease',
                      }}
                    >
                      {/* Quotation No */}
                      <td style={{ padding: '12px 14px' }}>
                        <span
                          style={{
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            fontWeight: 800,
                            fontSize: 12,
                            padding: '4px 12px',
                            borderRadius: 14,
                            display: 'inline-block',
                          }}
                        >
                          {record.quotationNo}
                        </span>
                      </td>

                      {/* Quotation Type */}
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <span
                          style={{
                            borderRadius: 16,
                            padding: '4px 14px',
                            fontWeight: 700,
                            fontSize: 11.5,
                            display: 'inline-block',
                            backgroundColor: record.quotationType === 'Providing' ? '#E0F2FE' : '#F3E8FF',
                            color: record.quotationType === 'Providing' ? '#0284C7' : '#4C1D95',
                            border:
                              record.quotationType === 'Providing'
                                ? '1px solid #BAE6FD'
                                : '1px solid #E9D5FF',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {record.quotationType}
                        </span>
                      </td>

                      {/* Customer Name */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13, whiteSpace: 'nowrap' }}>
                          {record.customerName}
                        </span>
                      </td>

                      {/* Service Category */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ color: '#4B5563', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                          {record.serviceCategory}
                        </span>
                      </td>

                      {/* Service Type */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ color: '#4B5563', fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                          {record.serviceType}
                        </span>
                      </td>

                      {/* Quotation Date */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {record.quotationDate}
                        </span>
                      </td>

                      {/* Valid Until */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {record.validUntil}
                        </span>
                      </td>

                      {/* Total Amount */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13, whiteSpace: 'nowrap' }}>
                          {record.totalAmount}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            borderRadius: 14,
                            padding: '3px 12px',
                            fontWeight: 700,
                            fontSize: 11,
                            backgroundColor: statusBg,
                            color: statusText,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {record.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                          <Tooltip title="View Details">
                            <button
                              onClick={() => {
                                setSelectedQuote(record);
                                setViewModalOpen(true);
                              }}
                              style={{
                                border: 'none',
                                background: '#FAF5FF',
                                color: '#7544D6',
                                padding: '5px 8px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Eye size={14} />
                            </button>
                          </Tooltip>

                          <Tooltip title="Edit Quotation">
                            <button
                              onClick={() => message.info(`Editing ${record.quotationNo}`)}
                              style={{
                                border: 'none',
                                background: '#EEF2FF',
                                color: '#4F46E5',
                                padding: '5px 8px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Edit size={14} />
                            </button>
                          </Tooltip>

                          <Tooltip title="Download PDF">
                            <button
                              onClick={() => handleDownloadPdf(record)}
                              style={{
                                border: 'none',
                                background: '#EFF6FF',
                                color: '#2563EB',
                                padding: '5px 8px',
                                borderRadius: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <Download size={14} />
                            </button>
                          </Tooltip>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Details Modal with Accept and Reject buttons */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 17, fontWeight: 700, color: '#181433' }}>
              Service Quotation Details
            </span>
            {selectedQuote && (
              <span style={{ color: '#6E56CF', fontWeight: 600, fontSize: 14 }}>
                ({selectedQuote.quotationNo})
              </span>
            )}
          </div>
        }
        open={viewModalOpen}
        onCancel={() => setViewModalOpen(false)}
        width={680}
        footer={
          selectedQuote ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 }}>
              <Button onClick={() => setViewModalOpen(false)}>Close</Button>
              <Space>
                <Button
                  danger
                  icon={<XCircle size={15} />}
                  onClick={() => handleReject(selectedQuote)}
                  style={{ borderRadius: 6, fontWeight: 600 }}
                >
                  Reject
                </Button>
                <Button
                  type="primary"
                  icon={<CheckCircle size={15} />}
                  onClick={() => handleAccept(selectedQuote)}
                  style={{
                    backgroundColor: '#4C1D95',
                    borderColor: '#4C1D95',
                    borderRadius: 6,
                    fontWeight: 600,
                  }}
                >
                  Accept
                </Button>
              </Space>
            </div>
          ) : null
        }
      >
        {selectedQuote && (
          <div style={{ paddingTop: 8 }}>
            <Descriptions bordered column={2} size="middle">
              <Descriptions.Item label="Quotation No">
                <span style={{ fontWeight: 700, color: '#6E56CF' }}>{selectedQuote.quotationNo}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Type">
                <Tag color={selectedQuote.quotationType === 'Providing' ? 'blue' : 'purple'}>
                  {selectedQuote.quotationType}
                </Tag>
              </Descriptions.Item>

              <Descriptions.Item label="Customer Name" span={2}>
                <span style={{ fontWeight: 700, color: '#181433' }}>{selectedQuote.customerName}</span>
              </Descriptions.Item>

              <Descriptions.Item label="Service Category">
                {selectedQuote.serviceCategory}
              </Descriptions.Item>
              <Descriptions.Item label="Service Type">
                {selectedQuote.serviceType}
              </Descriptions.Item>

              <Descriptions.Item label="Quotation Date">
                {selectedQuote.quotationDate}
              </Descriptions.Item>
              <Descriptions.Item label="Valid Until">
                <span style={{ color: '#DC2626', fontWeight: 600 }}>{selectedQuote.validUntil}</span>
              </Descriptions.Item>

              <Descriptions.Item label="Total Amount" span={2}>
                <span style={{ fontSize: 18, fontWeight: 800, color: '#4C1D95' }}>
                  {selectedQuote.totalAmount}
                </span>
              </Descriptions.Item>

              <Descriptions.Item label="Current Status" span={2}>
                <Tag
                  color={
                    selectedQuote.status === 'Approved'
                      ? '#4C1D95'
                      : selectedQuote.status === 'Sent'
                        ? 'blue'
                        : selectedQuote.status === 'Rejected'
                          ? 'red'
                          : 'default'
                  }
                  style={{
                    fontWeight: 600,
                    padding: '2px 12px',
                    borderRadius: 12,
                    backgroundColor: selectedQuote.status === 'Approved' ? '#F3E8FF' : undefined,
                    borderColor: selectedQuote.status === 'Approved' ? '#DDD6FE' : undefined,
                    color: selectedQuote.status === 'Approved' ? '#4C1D95' : undefined,
                  }}
                >
                  {selectedQuote.status}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      {/* Add New Quotation Modal */}
      <Modal
        title="Create New Service Quotation"
        open={addModalOpen}
        onCancel={() => setAddModalOpen(false)}
        footer={null}
        width={620}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddSubmit}
          onValuesChange={(changed, all) => {
            if ('totalAmount' in changed) return;
            const num = (v: any) => parseFloat(String(v ?? 0).replace(/[^\d.-]/g, '')) || 0;
            const qty = num(all.quantity) || 1;
            const unitPrice = num(all.unitPrice);
            const serviceCharges = num(all.serviceCharges);
            const labourCharges = num(all.labourCharges);
            const spareParts = num(all.sparePartsCharges);
            const additional = num(all.additionalCharges);
            const discount = num(all.discount);
            const taxRate = num(all.taxRate);
            const subtotal = qty * unitPrice + serviceCharges + labourCharges + spareParts + additional;
            const taxable = Math.max(0, subtotal - discount);
            const grandTotal = Math.round(taxable + (taxable * taxRate) / 100);
            form.setFieldsValue({ totalAmount: grandTotal });
          }}
          style={{ marginTop: 16 }}
        >
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Quotation Type" name="quotationType" initialValue="Providing" rules={[{ required: true }]}>
                <Select>
                  <Select.Option value="Providing">Providing</Select.Option>
                  <Select.Option value="Purchasing">Purchasing</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Customer / Client Name" name="customerName" rules={[{ required: true }]}>
                <Input placeholder="e.g. Apex Precision Tools" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Service Category" name="serviceCategory" rules={[{ required: true }]}>
                <Select placeholder="Select category">
                  <Select.Option value="Mechanical">Mechanical</Select.Option>
                  <Select.Option value="Electrical">Electrical</Select.Option>
                  <Select.Option value="IT Services">IT Services</Select.Option>
                  <Select.Option value="Facility Management">Facility Management</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Service Type" name="serviceType" rules={[{ required: true }]}>
                <Input placeholder="e.g. Machine Repair / Installation" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Quotation Date" name="quotationDate">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Valid Until" name="validUntil">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Customer Contact" name="customerContact">
                <Input placeholder="e.g. +91 9876543210" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Email" name="customerEmail">
                <Input placeholder="e.g. contact@company.com" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Address" name="customerAddress">
                <Input placeholder="Customer address" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Service Location" name="serviceLocation">
                <Input placeholder="e.g. Plant 2, Ambattur" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Priority" name="priority" initialValue="MEDIUM">
                <Select>
                  <Select.Option value="LOW">Low</Select.Option>
                  <Select.Option value="MEDIUM">Medium</Select.Option>
                  <Select.Option value="HIGH">High</Select.Option>
                  <Select.Option value="CRITICAL">Critical</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={3}>
              <Form.Item label="Qty" name="quantity" initialValue={1}>
                <Input inputMode="numeric" />
              </Form.Item>
            </Col>
            <Col span={3}>
              <Form.Item label="Unit Price" name="unitPrice" initialValue={0}>
                <Input inputMode="numeric" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Service Description" name="serviceDescription">
            <Input.TextArea rows={2} placeholder="Describe the service scope..." />
          </Form.Item>

          <Row gutter={12}>
            <Col span={6}>
              <Form.Item label="Service Charges (₹)" name="serviceCharges" initialValue={0}>
                <Input inputMode="numeric" prefix="₹" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Labour Charges (₹)" name="labourCharges" initialValue={0}>
                <Input inputMode="numeric" prefix="₹" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Spare Parts (₹)" name="sparePartsCharges" initialValue={0}>
                <Input inputMode="numeric" prefix="₹" />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item label="Additional (₹)" name="additionalCharges" initialValue={0}>
                <Input inputMode="numeric" prefix="₹" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item label="Discount (₹)" name="discount" initialValue={0}>
                <Input inputMode="numeric" prefix="₹" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Tax / GST (%)" name="taxRate" initialValue={18}>
                <Input inputMode="numeric" suffix="%" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Total Estimated Amount (₹)" name="totalAmount" rules={[{ required: true }]}>
                <Input placeholder="15000" prefix="₹" inputMode="numeric" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item label="Payment Terms" name="paymentTerms">
                <Input placeholder="e.g. 50% Advance, 50% on Completion" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Terms and Conditions" name="terms">
                <Input placeholder="Standard warranty & service terms" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Notes" name="notes">
            <Input.TextArea rows={2} placeholder="Additional notes (optional)" />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button htmlType="submit" style={{ borderRadius: 8 }}>
              Save as Draft
            </Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#6E56CF', borderColor: '#6E56CF', borderRadius: 8 }}>
              Send Quotation
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ServiceQuotationsPage;

