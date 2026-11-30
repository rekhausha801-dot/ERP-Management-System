import React, { useState } from 'react';
import { Card, Table, Tag, Space, Button, Typography, Modal, Form, Input, Select, message, Row, Col } from 'antd';
import {
  Users,
  Eye,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  FolderTree,
  Building,
  CheckCircle,
  Clock,
  ShieldCheck,
  ListFilter,
  FileSpreadsheet,
} from 'lucide-react';

const { Text } = Typography;

export interface CustomerGroupItem {
  id: string;
  sNo: number;
  groupCode: string;
  groupName: string;
  description: string;
  customerCount: number;
  status: 'Active' | 'Inactive';
}

const INITIAL_GROUPS: CustomerGroupItem[] = [
  {
    id: '1',
    sNo: 1,
    groupCode: 'CG-001',
    groupName: 'Corporate Customers',
    description: 'Enterprise companies',
    customerCount: 25,
    status: 'Active',
  },
  {
    id: '2',
    sNo: 2,
    groupCode: 'CG-002',
    groupName: 'Retail Customers',
    description: 'Individual customers',
    customerCount: 120,
    status: 'Active',
  },
  {
    id: '3',
    sNo: 3,
    groupCode: 'CG-003',
    groupName: 'VIP Customers',
    description: 'Priority service customers',
    customerCount: 15,
    status: 'Active',
  },
  {
    id: '4',
    sNo: 4,
    groupCode: 'CG-004',
    groupName: 'Dealers',
    description: 'Business partners',
    customerCount: 30,
    status: 'Active',
  },
];

export const CustomerGroupsPage: React.FC = () => {
  const [groups, setGroups] = useState<CustomerGroupItem[]>(INITIAL_GROUPS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<CustomerGroupItem | null>(null);
  const [form] = Form.useForm();

  const totalGroups = groups.length;
  const totalCustomersInGroups = groups.reduce((acc, g) => acc + g.customerCount, 0);
  const activeGroups = groups.filter(g => g.status === 'Active').length;
  const corporateCount = groups.find(g => g.groupCode === 'CG-001')?.customerCount || 25;

  const kpiCards = [
    {
      title: 'Total Groups',
      value: totalGroups.toString(),
      bg: 'linear-gradient(135deg, #F8FAFF 0%, #EEF4FF 100%)',
      border: '1px solid #DCE7FF',
      iconBg: '#DBEAFE',
      iconColor: '#2563EB',
      valColor: '#1D4ED8',
      chevronBg: 'rgba(37, 99, 235, 0.08)',
      icon: <FolderTree size={22} />,
    },
    {
      title: 'Total Customers',
      value: totalCustomersInGroups.toString(),
      bg: 'linear-gradient(135deg, #F6FDF9 0%, #E8F8F0 100%)',
      border: '1px solid #CEF1DF',
      iconBg: '#10B981',
      iconColor: '#FFFFFF',
      valColor: '#059669',
      chevronBg: 'rgba(16, 185, 129, 0.1)',
      icon: <Users size={22} />,
    },
    {
      title: 'Active Segments',
      value: activeGroups.toString(),
      bg: 'linear-gradient(135deg, #FFFDF7 0%, #FFF4E5 100%)',
      border: '1px solid #FFE4C2',
      iconBg: '#FED7AA',
      iconColor: '#D97706',
      valColor: '#D97706',
      chevronBg: 'rgba(217, 119, 6, 0.1)',
      icon: <CheckCircle size={22} />,
    },
    {
      title: 'Corporate Base',
      value: corporateCount.toString(),
      bg: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
      border: '1px solid #E9D5FF',
      iconBg: '#EDE9FE',
      iconColor: '#4C1D95',
      valColor: '#4C1D95',
      chevronBg: 'rgba(124, 58, 237, 0.1)',
      icon: <Building size={22} />,
    },
  ];

  const filteredGroups = groups.filter((g) => {
    const matchesSearch =
      g.groupCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.groupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || g.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenModal = (record?: CustomerGroupItem) => {
    if (record) {
      setEditingGroup(record);
      form.setFieldsValue(record);
    } else {
      setEditingGroup(null);
      form.resetFields();
      form.setFieldsValue({
        groupCode: `CG-00${groups.length + 1}`,
        customerCount: 0,
        status: 'Active',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingGroup) {
        setGroups((prev) =>
          prev.map((g) => (g.id === editingGroup.id ? { ...g, ...values } : g))
        );
        message.success(`Group ${values.groupName} updated successfully.`);
      } else {
        const newGroup: CustomerGroupItem = {
          id: String(Date.now()),
          sNo: groups.length + 1,
          ...values,
        };
        setGroups((prev) => [...prev, newGroup]);
        message.success(`Group ${values.groupName} created successfully.`);
      }
      setIsModalOpen(false);
    });
  };

  const handleExportCSV = () => {
    const headers = ['#', 'Group Code', 'Group Name', 'Description', 'Customer Count', 'Status'];
    const rows = filteredGroups.map((g) => [
      g.sNo,
      `"${g.groupCode}"`,
      `"${g.groupName}"`,
      `"${g.description}"`,
      g.customerCount,
      g.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Customer_Groups_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Customer Groups exported to CSV!');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        minHeight: '100%',
        paddingBottom: 24,
      }}
    >
      {/* 1. Cohesive Header Bar (matching Service Schedule & Contact Persons theme) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          rowGap: 14,
          columnGap: 20,
          padding: '16px 22px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 245, 254, 0.95) 100%)',
          borderRadius: 20,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          backdropFilter: 'blur(8px)',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260, flex: '1 1 auto' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
              flexShrink: 0,
            }}
          >
            <FolderTree size={22} color="#FFFFFF" />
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
              Customer Groups
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Segment and manage client categories, service levels, dealer networks, and pricing tiers.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Button
            onClick={handleExportCSV}
            icon={<FileSpreadsheet size={14} color="#5421A8" />}
            style={{
              borderRadius: 20,
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E5E7EB',
              color: '#5421A8',
              height: 38,
              padding: '0 16px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            Export Excel
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => handleOpenModal()}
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
            Create Customer Group
          </Button>
        </div>
      </div>

      {/* 2. Soft Pastel KPI Metric Cards */}
      <Row gutter={[16, 16]}>
        {kpiCards.map((kpi, idx) => (
          <Col xs={24} sm={12} md={6} key={idx}>
            <div
              style={{
                background: kpi.bg,
                border: kpi.border,
                borderRadius: 20,
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 4px 14px rgba(84, 33, 168, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: kpi.iconBg,
                    color: kpi.iconColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {kpi.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 2 }}>
                    {kpi.title}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: kpi.valColor, lineHeight: 1 }}>
                    {kpi.value}
                  </div>
                </div>
              </div>
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  backgroundColor: kpi.chevronBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: kpi.iconColor,
                }}
              >
                <ChevronRight size={15} />
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* 3. Customer Groups Table Container with Deep Purple Header */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Sub-header & Controls */}
        <div
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            borderBottom: '1px solid #F3F4F6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ListFilter size={18} color="#5421A8" />
            <span style={{ fontSize: 15, fontWeight: 800, color: '#1E1B4B' }}>
              Customer Group Segments
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Search input with rounded pill */}
            <div style={{ position: 'relative', width: 240 }}>
              <Search
                size={14}
                color="#9CA3AF"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
              />
              <Input
                placeholder="Search customer groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  borderRadius: 20,
                  paddingLeft: 34,
                  height: 34,
                  fontSize: 12,
                  borderColor: '#E5E7EB',
                }}
              />
            </div>

            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 130, height: 34 }}
              options={[
                { label: 'All Status', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
              ]}
            />

            <Button
              icon={<Filter size={13} color="#5421A8" />}
              onClick={() => {
                setStatusFilter('ALL');
                setSearchTerm('');
              }}
              style={{
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                borderColor: '#E5E7EB',
                color: '#374151',
                height: 34,
                padding: '0 14px',
              }}
            >
              Filter
            </Button>

            <Button
              icon={<Download size={13} color="#5421A8" />}
              onClick={handleExportCSV}
              style={{
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                borderColor: '#E5E7EB',
                color: '#374151',
                height: 34,
                padding: '0 14px',
              }}
            >
              Export
            </Button>
          </div>
        </div>

        {/* High-Contrast Deep Purple Header Table */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', width: 50, textAlign: 'center' }}>
                  #
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Group Code
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Group Name
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Description
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Customer Count
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Status
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#6B7280', fontSize: 13, fontStyle: 'italic' }}>
                    No customer groups found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredGroups.map((g, index) => {
                  return (
                    <tr
                      key={g.id}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F5F0FF')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                    >
                      {/* # */}
                      <td style={{ padding: '14px 14px', textAlign: 'center', fontWeight: 800, color: '#1E1B4B', fontSize: 12.5 }}>
                        {g.sNo}
                      </td>

                      {/* Group Code */}
                      <td style={{ padding: '14px 14px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            padding: '3px 12px',
                            borderRadius: 8,
                            fontWeight: 800,
                            fontSize: 12,
                            border: '1px solid #E9D5FF',
                          }}
                        >
                          {g.groupCode}
                        </span>
                      </td>

                      {/* Group Name */}
                      <td style={{ padding: '14px 14px' }}>
                        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13.5 }}>
                          {g.groupName}
                        </span>
                      </td>

                      {/* Description */}
                      <td style={{ padding: '14px 14px' }}>
                        <span style={{ color: '#4B5563', fontSize: 12.5, fontWeight: 500 }}>
                          {g.description}
                        </span>
                      </td>

                      {/* Customer Count */}
                      <td style={{ padding: '14px 14px', textAlign: 'center' }}>
                        <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                          {g.customerCount}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            backgroundColor: g.status === 'Active' ? '#DCFCE7' : '#F3F4F6',
                            color: g.status === 'Active' ? '#15803D' : '#6B7280',
                            padding: '3px 12px',
                            borderRadius: 14,
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            boxShadow: g.status === 'Active' ? '0 1px 2px rgba(21, 128, 61, 0.12)' : 'none',
                          }}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor: g.status === 'Active' ? '#16A34A' : '#94A3B8',
                              display: 'inline-block',
                            }}
                          />
                          {g.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <button
                          onClick={() => handleOpenModal(g)}
                          style={{
                            backgroundColor: '#F3E8FF',
                            color: '#4C1D95',
                            border: '1px solid #E9D5FF',
                            fontWeight: 700,
                            borderRadius: 16,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            height: 28,
                            padding: '0 12px',
                            fontSize: 11.5,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <Eye size={12} color="#4C1D95" />
                          <span>View / Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination & Counter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 18px',
            borderTop: '1px solid #F1F5F9',
            backgroundColor: '#FAF9FE',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#4C1D95', fontWeight: 600 }}>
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
                fontSize: 10.5,
                fontWeight: 900,
              }}
            >
              i
            </span>
            <span>
              Showing 1 to {filteredGroups.length} of {filteredGroups.length} entries
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                color: '#94A3B8',
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: '#4C1D95',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              1
            </button>
            <button
              disabled
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'not-allowed',
                color: '#94A3B8',
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Customer Group Modal */}
      <Modal
        title={editingGroup ? `Edit Group - ${editingGroup.groupCode}` : 'Create Customer Group'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText={editingGroup ? 'Save Changes' : 'Create Group'}
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
            borderColor: '#5421A8',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="groupCode"
                label="Group Code"
                rules={[{ required: true, message: 'Please enter group code' }]}
              >
                <Input placeholder="e.g. CG-005" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true }]}
              >
                <Select>
                  <Select.Option value="Active">Active</Select.Option>
                  <Select.Option value="Inactive">Inactive</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="groupName"
            label="Group Name"
            rules={[{ required: true, message: 'Please enter group name' }]}
          >
            <Input placeholder="e.g. Government Agencies" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input placeholder="e.g. Public sector departments" />
          </Form.Item>

          <Form.Item
            name="customerCount"
            label="Customer Count"
            initialValue={0}
          >
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
export default CustomerGroupsPage;
