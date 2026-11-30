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
  ShieldAlert,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  User,
  Phone,
  Wrench,
  Calendar,
  ShieldCheck,
  ChevronDown,
  Star,
  AlertTriangle,
} from 'lucide-react';

interface ComplaintRecord {
  id: string;
  code: string;
  name: string;
  complaintType: string;
  details: string;
  priority: 'High' | 'Medium' | 'Low';
  date: string;
  assignedTo: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed' | 'Pending';
}

const INITIAL_COMPLAINTS: ComplaintRecord[] = [
  {
    id: '1',
    code: 'CMP-001',
    name: 'Apex Precision Tools',
    complaintType: 'Machine Breakdown',
    details: 'Machine working issue',
    priority: 'High',
    date: '21-11-2026',
    assignedTo: 'Murugan K',
    status: 'Open',
  },
  {
    id: '2',
    code: 'CMP-002',
    name: 'ABC Industries',
    complaintType: 'Service Delay',
    details: 'Technician late',
    priority: 'Medium',
    date: '21-11-2026',
    assignedTo: 'Dinesh V',
    status: 'In Progress',
  },
  {
    id: '3',
    code: 'CMP-003',
    name: 'Sri Traders',
    complaintType: 'Installation Issue',
    details: 'Installation complete',
    priority: 'High',
    date: '20-11-2026',
    assignedTo: 'Suresh R',
    status: 'Resolved',
  },
  {
    id: '4',
    code: 'CMP-004',
    name: 'Global Tech',
    complaintType: 'Product Complaint',
    details: 'Spare part defective',
    priority: 'Low',
    date: '19-11-2026',
    assignedTo: 'Admin',
    status: 'Closed',
  },
  {
    id: '5',
    code: 'CMP-005',
    name: 'Mega Builders',
    complaintType: 'Billing Issue',
    details: 'Incorrect billing amount',
    priority: 'Medium',
    date: '18-11-2026',
    assignedTo: 'Finance Lead',
    status: 'Pending',
  },
];

export const ComplaintManagementPage: React.FC = () => {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>(INITIAL_COMPLAINTS);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleExportExcel = () => {
    message.success('Exporting Complaints to Excel...');
  };

  const handleExportPDF = () => {
    message.success('Exporting Complaints to PDF statement...');
  };

  const handleAddRecord = (values: any) => {
    const newRecord: ComplaintRecord = {
      id: Date.now().toString(),
      code: `CMP-00${complaints.length + 1}`,
      name: values.name,
      complaintType: values.complaintType,
      details: values.details,
      priority: values.priority || 'Medium',
      date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      assignedTo: values.assignedTo || 'Murugan K',
      status: 'Open',
    };
    setComplaints([newRecord, ...complaints]);
    message.success('New Complaint created successfully!');
    setIsModalOpen(false);
    form.resetFields();
  };

  const filteredComplaints = complaints.filter((item) => {
    const q = searchText.toLowerCase();
    return (
      item.code.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.complaintType.toLowerCase().includes(q) ||
      item.details.toLowerCase().includes(q) ||
      item.assignedTo.toLowerCase().includes(q)
    );
  });

  const getPriorityBadge = (priority: ComplaintRecord['priority']) => {
    switch (priority) {
      case 'High':
        return (
          <span
            style={{
              backgroundColor: '#FEE2E2',
              color: '#DC2626',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            ★ High
          </span>
        );
      case 'Medium':
        return (
          <span
            style={{
              backgroundColor: '#FEF3C7',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            ★ Medium
          </span>
        );
      case 'Low':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 9px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            ★ Low
          </span>
        );
      default:
        return null;
    }
  };

  const getStatusBadge = (status: ComplaintRecord['status']) => {
    switch (status) {
      case 'Open':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#2563EB' }} /> Open
          </span>
        );
      case 'In Progress':
        return (
          <span
            style={{
              backgroundColor: '#FFFBEB',
              color: '#D97706',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#D97706' }} /> In Progress
          </span>
        );
      case 'Resolved':
        return (
          <span
            style={{
              backgroundColor: '#ECFDF5',
              color: '#059669',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#059669' }} /> Resolved
          </span>
        );
      case 'Closed':
        return (
          <span
            style={{
              backgroundColor: '#F3E8FF',
              color: '#4C1D95',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#4C1D95' }} /> Closed
          </span>
        );
      case 'Pending':
        return (
          <span
            style={{
              backgroundColor: '#FFF7ED',
              color: '#EA580C',
              fontWeight: 700,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EA580C' }} /> Pending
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
            <ShieldAlert size={22} color="#FFFFFF" />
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
              Complaint Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Enterprise multi-tenant data records, operational auditing, and real-time processing for Complaint Management.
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
              placeholder="Search Complaint..."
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
            Showing {filteredComplaints.length} live records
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
                  Complaint Type
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Details
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Priority
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Date
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Assigned To
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((r, i) => (
                <tr
                  key={r.id}
                  style={{
                    backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#FAFAFE',
                    borderBottom: '1px solid #F3F0FA',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? '#FFFFFF' : '#FAFAFE')}
                >
                  <td style={{ padding: '14px 14px' }}>
                    <span
                      style={{
                        backgroundColor: '#F3E8FF',
                        color: '#4C1D95',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '4px 10px',
                        borderRadius: 8,
                        display: 'inline-block',
                      }}
                    >
                      {r.code}
                    </span>
                  </td>
                  <td style={{ padding: '14px 14px', fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>
                    {r.name}
                  </td>
                  <td style={{ padding: '14px 14px', color: '#374151', fontSize: 12, fontWeight: 600 }}>
                    {r.complaintType}
                  </td>
                  <td style={{ padding: '14px 14px', color: '#4B5563', fontSize: 12 }}>
                    {r.details}
                  </td>
                  <td style={{ padding: '14px 14px' }}>
                    {getPriorityBadge(r.priority)}
                  </td>
                  <td style={{ padding: '14px 14px', color: '#6B7280', fontSize: 11.5 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Calendar size={12} color="#4C1D95" /> {r.date}
                    </span>
                  </td>
                  <td style={{ padding: '14px 14px', color: '#374151', fontSize: 12, fontWeight: 600 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <User size={13} color="#4C1D95" /> {r.assignedTo}
                    </span>
                  </td>
                  <td style={{ padding: '14px 14px' }}>
                    {getStatusBadge(r.status)}
                  </td>
                  <td style={{ padding: '14px 14px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      icon={<Eye size={13} />}
                      onClick={() => {
                        setSelectedComplaint(r);
                        setIsViewModalOpen(true);
                      }}
                      style={{
                        borderRadius: 14,
                        fontWeight: 700,
                        fontSize: 11.5,
                        color: '#4C1D95',
                        borderColor: '#DDD6FE',
                        backgroundColor: '#F5F3FF',
                      }}
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Complaint Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Create New Complaint Record</span>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleAddRecord} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Customer / Account Name" rules={[{ required: true, message: 'Please enter customer name' }]}>
            <Input placeholder="e.g. Apex Precision Tools" />
          </Form.Item>
          <Form.Item name="complaintType" label="Complaint Type" rules={[{ required: true, message: 'Please select complaint type' }]}>
            <Select
              options={[
                { label: 'Machine Breakdown', value: 'Machine Breakdown' },
                { label: 'Service Delay', value: 'Service Delay' },
                { label: 'Installation Issue', value: 'Installation Issue' },
                { label: 'Product Complaint', value: 'Product Complaint' },
                { label: 'Billing Issue', value: 'Billing Issue' },
              ]}
              placeholder="Select complaint category"
            />
          </Form.Item>
          <Form.Item name="priority" label="Priority Level" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'High Priority', value: 'High' },
                { label: 'Medium Priority', value: 'Medium' },
                { label: 'Low Priority', value: 'Low' },
              ]}
              defaultValue="Medium"
            />
          </Form.Item>
          <Form.Item name="assignedTo" label="Assign To Support / Tech">
            <Select
              options={[
                { label: 'Murugan K', value: 'Murugan K' },
                { label: 'Dinesh V', value: 'Dinesh V' },
                { label: 'Suresh R', value: 'Suresh R' },
                { label: 'Finance Lead', value: 'Finance Lead' },
                { label: 'Admin', value: 'Admin' },
              ]}
              defaultValue="Murugan K"
            />
          </Form.Item>
          <Form.Item name="details" label="Complaint Details" rules={[{ required: true, message: 'Please provide issue details' }]}>
            <Input.TextArea rows={3} placeholder="Describe the complaint details and observations..." />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8' }}>
              Save Complaint
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Complaint Record - {selectedComplaint?.code}</span>}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsViewModalOpen(false)} style={{ background: '#5421A8' }}>
            Close
          </Button>,
        ]}
      >
        {selectedComplaint && (
          <div style={{ padding: '8px 0', fontSize: 13 }}>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Account Name: </span>
              <strong>{selectedComplaint.name}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Complaint Type: </span>
              <strong>{selectedComplaint.complaintType}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Priority: </span>
              {getPriorityBadge(selectedComplaint.priority)}
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Status: </span>
              {getStatusBadge(selectedComplaint.status)}
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Date Logged: </span>
              <strong>{selectedComplaint.date}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Assigned Person: </span>
              <strong>{selectedComplaint.assignedTo}</strong>
            </div>
            <div style={{ marginTop: 14, padding: 12, backgroundColor: '#F9F8FD', borderRadius: 10, border: '1px solid #ECE8F6' }}>
              <span style={{ color: '#6B7280', display: 'block', marginBottom: 4, fontWeight: 700 }}>Issue Details:</span>
              <span>{selectedComplaint.details}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

