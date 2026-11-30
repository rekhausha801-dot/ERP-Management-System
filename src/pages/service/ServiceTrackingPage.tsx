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
  MapPin,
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
  Zap,
} from 'lucide-react';

interface ServiceTrackingRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  status: 'Active / Approved' | 'Scheduled' | 'Completed' | 'On Hold';
  date: string;
  assignedTo: string;
  notes?: string;
}

const INITIAL_TRACKING: ServiceTrackingRecord[] = [
  {
    id: '1',
    code: 'SVC-001',
    name: 'Apex Precision Tools',
    category: 'Machine Repair',
    status: 'Active / Approved',
    date: '21-11-2026',
    assignedTo: 'Murugan K',
    notes: 'Technician on-site inspecting the gear assembly.',
  },
  {
    id: '2',
    code: 'SVC-002',
    name: 'ABC Industries',
    category: 'AC Maintenance',
    status: 'Scheduled',
    date: '21-11-2026',
    assignedTo: 'Dinesh V',
    notes: 'Scheduled for afternoon 2:30 PM inspection visit.',
  },
  {
    id: '3',
    code: 'SVC-003',
    name: 'Sri Traders',
    category: 'Installation',
    status: 'Completed',
    date: '20-11-2026',
    assignedTo: 'Suresh R',
    notes: 'Compressor installation completed and sign-off received.',
  },
  {
    id: '4',
    code: 'SVC-004',
    name: 'Global Tech',
    category: 'Electrical Repair',
    status: 'On Hold',
    date: '19-11-2026',
    assignedTo: 'Murugan K',
    notes: 'Waiting for replacement power supply module delivery.',
  },
];

export const ServiceTrackingPage: React.FC = () => {
  const [trackingList, setTrackingList] = useState<ServiceTrackingRecord[]>(INITIAL_TRACKING);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ServiceTrackingRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleExportExcel = () => {
    message.success('Exporting Service Tracking records to Excel...');
  };

  const handleExportPDF = () => {
    message.success('Exporting Service Tracking statement to PDF...');
  };

  const handleAddRecord = (values: any) => {
    const newRecord: ServiceTrackingRecord = {
      id: Date.now().toString(),
      code: `SVC-00${trackingList.length + 1}`,
      name: values.name,
      category: values.category,
      status: values.status || 'Active / Approved',
      date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      assignedTo: values.assignedTo || 'Murugan K',
      notes: values.notes,
    };
    setTrackingList([newRecord, ...trackingList]);
    message.success('New Service Tracking entry created successfully!');
    setIsModalOpen(false);
    form.resetFields();
  };

  const filteredRecords = trackingList.filter((item) => {
    const q = searchText.toLowerCase();
    return (
      item.code.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.assignedTo.toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status: ServiceTrackingRecord['status']) => {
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
              color: '#EA580C',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FFEDD5',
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
            <MapPin size={22} color="#FFFFFF" />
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
              Service Tracking
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Enterprise multi-tenant data records, operational auditing, and real-time processing for Service Tracking.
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
              placeholder="Search Service Tracking..."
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
              {filteredRecords.map((r, i) => (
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
                  <td style={{ padding: '14px 14px' }}>
                    <span
                      style={{
                        backgroundColor: '#F5F3FF',
                        color: '#4C1D95',
                        fontSize: 11.5,
                        fontWeight: 700,
                        padding: '3px 9px',
                        borderRadius: 14,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {r.category === 'Electrical Repair' ? <Zap size={11} /> : <Wrench size={11} />}
                      {r.category}
                    </span>
                  </td>
                  <td style={{ padding: '14px 14px' }}>
                    {getStatusBadge(r.status)}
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
                  <td style={{ padding: '14px 14px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      icon={<Eye size={13} />}
                      onClick={() => {
                        setSelectedRecord(r);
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

      {/* Add New Tracking Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Create Service Tracking Record</span>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleAddRecord} style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Customer Name" rules={[{ required: true, message: 'Please enter customer name' }]}>
            <Input placeholder="e.g. Apex Precision Tools" />
          </Form.Item>
          <Form.Item name="category" label="Category / Job Type" rules={[{ required: true, message: 'Please select category' }]}>
            <Select
              options={[
                { label: 'Machine Repair', value: 'Machine Repair' },
                { label: 'AC Maintenance', value: 'AC Maintenance' },
                { label: 'Installation', value: 'Installation' },
                { label: 'Electrical Repair', value: 'Electrical Repair' },
                { label: 'Preventive Overhaul', value: 'Preventive Overhaul' },
              ]}
              placeholder="Select category"
            />
          </Form.Item>
          <Form.Item name="status" label="Initial Tracking Status" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'Active / Approved', value: 'Active / Approved' },
                { label: 'Scheduled', value: 'Scheduled' },
                { label: 'Completed', value: 'Completed' },
                { label: 'On Hold', value: 'On Hold' },
              ]}
              defaultValue="Active / Approved"
            />
          </Form.Item>
          <Form.Item name="assignedTo" label="Assign To Field Engineer">
            <Select
              options={[
                { label: 'Murugan K', value: 'Murugan K' },
                { label: 'Dinesh V', value: 'Dinesh V' },
                { label: 'Suresh R', value: 'Suresh R' },
                { label: 'Admin', value: 'Admin' },
              ]}
              defaultValue="Murugan K"
            />
          </Form.Item>
          <Form.Item name="notes" label="Tracking Notes">
            <Input.TextArea rows={3} placeholder="Add on-site tracking observations..." />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8' }}>
              Save Tracking
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        title={<span style={{ fontWeight: 800, color: '#1E1B4B' }}>Tracking Record - {selectedRecord?.code}</span>}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsViewModalOpen(false)} style={{ background: '#5421A8' }}>
            Close
          </Button>,
        ]}
      >
        {selectedRecord && (
          <div style={{ padding: '8px 0', fontSize: 13 }}>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Customer: </span>
              <strong>{selectedRecord.name}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Category: </span>
              <strong>{selectedRecord.category}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Status: </span>
              {getStatusBadge(selectedRecord.status)}
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Date: </span>
              <strong>{selectedRecord.date}</strong>
            </div>
            <div style={{ marginBottom: 12 }}>
              <span style={{ color: '#6B7280' }}>Field Engineer: </span>
              <strong>{selectedRecord.assignedTo}</strong>
            </div>
            <div style={{ marginTop: 14, padding: 12, backgroundColor: '#F9F8FD', borderRadius: 10, border: '1px solid #ECE8F6' }}>
              <span style={{ color: '#6B7280', display: 'block', marginBottom: 4, fontWeight: 700 }}>Notes / Activity Log:</span>
              <span>{selectedRecord.notes || 'No activity notes logged.'}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

