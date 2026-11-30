import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  message,
  Space,
  Tag,
  Dropdown,
} from 'antd';
import {
  FileSpreadsheet,
  FileText,
  LifeBuoy,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  PauseCircle,
  User,
  Wrench,
  Calendar,
  ShieldCheck,
  AlertCircle,
  XCircle,
  MoreVertical,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface ServiceTicketRecord {
  id: string;
  code: string;
  name: string;
  asset: string;
  category: string;
  status: 'Active / Approved' | 'Scheduled' | 'Completed' | 'On Hold' | 'Emergency';
  date: string;
  dueDate?: string;
  assignedTo: string;
  issueDescription: string;
}

const INITIAL_TICKETS: ServiceTicketRecord[] = [
  {
    id: '1',
    code: 'TCK-2026-701',
    name: 'Apex Precision Tools',
    asset: 'CNC Milling Drive Unit 4',
    category: 'Machine Repair',
    status: 'Active / Approved',
    date: '21-11-2026',
    dueDate: '2026-11-16 18:00',
    assignedTo: 'Murugan K',
    issueDescription: 'Drive trips in high RPM load cycle.',
  },
  {
    id: '2',
    code: 'TCK-2026-702',
    name: 'ABC Industries',
    asset: 'Main Transformer Cooling Fan',
    category: 'AC Maintenance',
    status: 'Scheduled',
    date: '21-11-2026',
    dueDate: '2026-11-16 14:00',
    assignedTo: 'Dinesh V',
    issueDescription: 'Fan bearing noise and intermittent vibration.',
  },
  {
    id: '3',
    code: 'TCK-2026-703',
    name: 'Sri Traders',
    asset: 'Chiller Water Pump System',
    category: 'Installation',
    status: 'Completed',
    date: '20-11-2026',
    dueDate: '2026-11-14 17:00',
    assignedTo: 'Suresh R',
    issueDescription: 'Quarterly preventative checkup and pressure calibration.',
  },
  {
    id: '4',
    code: 'TCK-2026-704',
    name: 'Global Tech',
    asset: 'HVAC Air Distribution Unit',
    category: 'Electrical Repair',
    status: 'On Hold',
    date: '19-11-2026',
    dueDate: '2026-11-18 12:00',
    assignedTo: 'Murugan K',
    issueDescription: 'Waiting for circuit board replacement from supplier.',
  },
];

export const ServiceTicketsPage: React.FC = () => {
  const [ticketList, setTicketList] = useState<ServiceTicketRecord[]>(INITIAL_TICKETS);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ServiceTicketRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleExportExcel = () => {
    message.success('Exporting Service Tickets records to Excel...');
  };

  const handleExportPDF = () => {
    message.success('Exporting Service Tickets statement to PDF...');
  };

  const handleCreateNew = (values: any) => {
    const nextSeq = String(ticketList.length + 1).padStart(3, '0');
    const newRecord: ServiceTicketRecord = {
      id: String(Date.now()),
      code: `TCK-2026-${nextSeq}`,
      name: values.name,
      asset: values.asset || 'Standard Equipment',
      category: values.category || 'Machine Repair',
      status: values.status || 'Active / Approved',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).replace(/\//g, '-'),
      assignedTo: values.assignedTo || 'Murugan K',
      issueDescription: values.issueDescription || 'New service incident reported by customer.',
    };

    setTicketList([newRecord, ...ticketList]);
    message.success(`Service Ticket ${newRecord.code} created successfully!`);
    setIsModalOpen(false);
    form.resetFields();
  };

  const filteredRecords = ticketList.filter(
    (item) =>
      item.code.toLowerCase().includes(searchText.toLowerCase()) ||
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.category.toLowerCase().includes(searchText.toLowerCase()) ||
      item.assignedTo.toLowerCase().includes(searchText.toLowerCase()) ||
      item.status.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderStatusBadge = (status: ServiceTicketRecord['status']) => {
    switch (status) {
      case 'Active / Approved':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #A7F3D0',
            }}
          >
            <CheckCircle size={12} /> Active / Approved
          </span>
        );
      case 'Scheduled':
        return (
          <span
            style={{
              backgroundColor: '#FFF7ED',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FED7AA',
            }}
          >
            <Clock size={12} /> Scheduled
          </span>
        );
      case 'Completed':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #BFDBFE',
            }}
          >
            <CheckCircle size={12} /> Completed
          </span>
        );
      case 'On Hold':
        return (
          <span
            style={{
              backgroundColor: '#F5F3FF',
              color: '#4C1D95',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DDD6FE',
            }}
          >
            <PauseCircle size={12} /> On Hold
          </span>
        );
      case 'Emergency':
        return (
          <span
            style={{
              backgroundColor: '#FEF2F2',
              color: '#DC2626',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FECACA',
            }}
          >
            <AlertCircle size={12} /> Emergency
          </span>
        );
      default:
        return null;
    }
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
            <LifeBuoy size={22} color="#FFFFFF" />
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
              Service Tickets
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Enterprise multi-tenant data records, operational auditing, and real-time processing for Service Tickets.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Button
            onClick={handleExportExcel}
            icon={<FileSpreadsheet size={14} color="#16A34A" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12,
              borderColor: '#E5E7EB',
              color: '#374151',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            }}
          >
            Export Excel
          </Button>

          <Button
            onClick={handleExportPDF}
            icon={<FileText size={14} color="#DC2626" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12,
              borderColor: '#E5E7EB',
              color: '#374151',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
            }}
          >
            Export PDF
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsModalOpen(true)}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 24,
              fontWeight: 800,
              height: 36,
              padding: '0 18px',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
            }}
          >
            Add New Record
          </Button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div
        style={{
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
          padding: '12px 18px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 280 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 360,
            }}
          >
            <Search
              size={15}
              color="#9CA3AF"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
            />
            <Input
              placeholder="Search Service Tickets..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                borderRadius: 20,
                paddingLeft: 34,
                backgroundColor: '#F9F8FD',
                borderColor: '#ECE8F6',
                height: 36,
                fontSize: 12.5,
              }}
            />
          </div>

          <Button
            icon={<Filter size={14} color="#7544D6" />}
            style={{
              borderRadius: 20,
              fontWeight: 600,
              fontSize: 12,
              borderColor: '#ECE8F6',
              color: '#7544D6',
              height: 36,
              padding: '0 14px',
              backgroundColor: '#F9F8FD',
            }}
          >
            Advanced Filters
          </Button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#6B7280' }}>
            Showing {filteredRecords.length} live records
          </span>
          <span
            style={{
              backgroundColor: '#F3E8FF',
              color: '#4C1D95',
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <ShieldCheck size={12} /> VERIFIED TENANT ISOLATION
          </span>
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
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Code
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Name
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Category
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Date
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Assigned To
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px 0', color: '#6B7280' }}>
                    No matching service tickets found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: '1px solid #F3F4F6',
                      backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                      transition: 'background-color 0.2s',
                    }}
                  >
                    {/* Code */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          backgroundColor: '#F3E8FF',
                          color: '#4C1D95',
                          fontWeight: 800,
                          fontSize: 11,
                          padding: '4px 10px',
                          borderRadius: 14,
                          display: 'inline-block',
                          letterSpacing: '0.2px',
                        }}
                      >
                        {item.code}
                      </span>
                    </td>

                    {/* Name */}
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                        {item.name}
                      </div>
                      <div style={{ color: '#6B7280', fontSize: 11, marginTop: 2 }}>
                        Asset: {item.asset}
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          backgroundColor: '#FAF5FF',
                          color: '#4C1D95',
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '4px 10px',
                          borderRadius: 14,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          border: '1px solid #E9D5FF',
                        }}
                      >
                        <Wrench size={11} /> {item.category}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '12px 14px' }}>
                      {renderStatusBadge(item.status)}
                    </td>

                    {/* Date */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          fontSize: 12,
                          color: '#374151',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Calendar size={13} color="#9CA3AF" />
                        {item.date}
                      </span>
                    </td>

                    {/* Assigned To */}
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          fontSize: 12,
                          color: '#374151',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <User size={13} color="#4C1D95" />
                        {item.assignedTo}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Button
                          size="small"
                          onClick={() => {
                            setSelectedRecord(item);
                            setIsViewModalOpen(true);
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
                            padding: '0 10px',
                            height: 28,
                            backgroundColor: '#FAF5FF',
                          }}
                        >
                          <Eye size={12} /> View
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination Bar */}
        <div
          style={{
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            borderTop: '1px solid #ECE8F6',
            backgroundColor: '#FAF9FE',
          }}
        >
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
              padding: '3px 8px',
            }}
          >
            8 / page ▾
          </span>
        </div>
      </div>

      {/* Add New Record Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LifeBuoy size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Add New Service Ticket
            </span>
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={560}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            status: 'Active / Approved',
            category: 'Machine Repair',
            assignedTo: 'Murugan K',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer / Company Name</span>}
            rules={[{ required: true, message: 'Please enter customer name' }]}
          >
            <Input placeholder="e.g. Apex Precision Tools" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="asset"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Equipment / Asset Model</span>}
            rules={[{ required: true, message: 'Please specify asset' }]}
          >
            <Input placeholder="e.g. CNC Milling Drive Unit 4" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="category"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Service Category</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Machine Repair', value: 'Machine Repair' },
                  { label: 'AC Maintenance', value: 'AC Maintenance' },
                  { label: 'Installation', value: 'Installation' },
                  { label: 'Electrical Repair', value: 'Electrical Repair' },
                  { label: 'Routine Inspection', value: 'Routine Inspection' },
                ]}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Active / Approved', value: 'Active / Approved' },
                  { label: 'Scheduled', value: 'Scheduled' },
                  { label: 'Completed', value: 'Completed' },
                  { label: 'On Hold', value: 'On Hold' },
                  { label: 'Emergency', value: 'Emergency' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="assignedTo"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Assigned Technician</span>}
          >
            <Select
              style={{ height: 38 }}
              options={[
                { label: 'Murugan K', value: 'Murugan K' },
                { label: 'Dinesh V', value: 'Dinesh V' },
                { label: 'Suresh R', value: 'Suresh R' },
                { label: 'Admin', value: 'Admin' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="issueDescription"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Issue Details</span>}
          >
            <Input.TextArea
              rows={3}
              placeholder="Provide symptoms, faulty behavior, or diagnostic details..."
              style={{ borderRadius: 10 }}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button
              onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
              style={{ borderRadius: 18 }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{
                borderRadius: 18,
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                fontWeight: 700,
              }}
            >
              Save Ticket Record
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                backgroundColor: '#F3E8FF',
                color: '#4C1D95',
                fontWeight: 800,
                fontSize: 12,
                padding: '4px 10px',
                borderRadius: 14,
              }}
            >
              {selectedRecord?.code}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Service Ticket Overview
            </span>
          </div>
        }
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
            Close
          </Button>,
        ]}
        width={500}
      >
        {selectedRecord && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Customer Name:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedRecord.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Asset / Equipment:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>{selectedRecord.asset}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Category:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12.5 }}>{selectedRecord.category}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span>{renderStatusBadge(selectedRecord.status)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Date Logged:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedRecord.date}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Assigned Technician:</span>
              <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{selectedRecord.assignedTo}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Issue Description:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12.5,
                  lineHeight: 1.4,
                }}
              >
                {selectedRecord.issueDescription}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceTicketsPage;

