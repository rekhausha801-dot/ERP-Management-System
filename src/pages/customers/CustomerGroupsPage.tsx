import React, { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  Typography,
  Modal,
  Form,
  Input,
  Select,
  message,
  Row,
  Col,
  Tooltip,
  Drawer,
  Popconfirm,
  Descriptions,
} from 'antd';
import {
  Users,
  Eye,
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  FolderTree,
  Building,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  Layers,
  Award,
  CreditCard,
  Receipt,
  FileSpreadsheet,
  Building2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../../components';
import {
  INITIAL_CUSTOMER_GROUPS,
  CustomerGroup,
} from '../../mock/crmCustomerStore';
import { INITIAL_CUSTOMERS, ExtendedCustomer } from '../../mock/customerData';

const { Text } = Typography;

export interface CustomerGroupsPageProps {
  embedded?: boolean;
}

export const CustomerGroupsPage: React.FC<CustomerGroupsPageProps> = ({ embedded = false }) => {
  const [groups, setGroups] = useState<CustomerGroup[]>(INITIAL_CUSTOMER_GROUPS);
  const [customers] = useState<ExtendedCustomer[]>(INITIAL_CUSTOMERS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  // Modals & Drawers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<CustomerGroup | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [selectedGroupForDetail, setSelectedGroupForDetail] = useState<CustomerGroup | null>(null);

  // Assign Customer Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedGroupForAssign, setSelectedGroupForAssign] = useState<CustomerGroup | null>(null);
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<string[]>([]);

  const [form] = Form.useForm();

  // Filtered Groups
  const filteredGroups = useMemo(() => {
    return groups.filter((g) => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        g.code.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        (g.assignedManager && g.assignedManager.toLowerCase().includes(q));

      const matchStatus = statusFilter === 'ALL' || g.status === statusFilter;
      const matchType = typeFilter === 'ALL' || g.groupType === typeFilter;

      return matchSearch && matchStatus && matchType;
    });
  }, [groups, searchTerm, statusFilter, typeFilter]);

  // KPI Calculations
  const totalGroups = groups.length;
  const activeGroups = groups.filter((g) => g.status === 'Active').length;
  const totalAssignedCustomers = groups.reduce((acc, g) => acc + (g.customerCount || 0), 0);
  const corporateDistributorGroups = groups.filter(
    (g) => g.groupType === 'Enterprise' || g.groupType === 'Distributor'
  ).length;

  const kpiCards = [
    {
      title: 'Total Customer Groups',
      value: totalGroups.toString(),
      growth: `${activeGroups} Active`,
      isDark: true,
      cardBg: 'linear-gradient(135deg, #3A1078 0%, #5421A8 50%, #43148F 100%)',
      titleColor: 'rgba(255, 255, 255, 0.85)',
      valueColor: '#FFFFFF',
      growthColor: '#4ADE80',
      icon: <FolderTree size={20} color="#5421A8" />,
      iconBg: '#FFFFFF',
      boxShadow: '0 8px 20px rgba(58, 16, 120, 0.22)',
    },
    {
      title: 'Assigned Clients',
      value: totalAssignedCustomers.toString(),
      growth: 'Across Segments',
      isDark: false,
      cardBg: '#FFFFFF',
      titleColor: '#6B7280',
      valueColor: '#111827',
      growthColor: '#10B981',
      icon: <Users size={18} color="#FFFFFF" />,
      iconBg: '#0284C7',
      boxShadow: '0 4px 14px rgba(2, 132, 199, 0.08)',
    },
    {
      title: 'Enterprise & Distributors',
      value: corporateDistributorGroups.toString(),
      growth: 'Key B2B Accounts',
      isDark: true,
      cardBg: 'linear-gradient(135deg, #2A0D5C 0%, #4C1D95 50%, #3B0764 100%)',
      titleColor: 'rgba(255, 255, 255, 0.85)',
      valueColor: '#FFFFFF',
      growthColor: '#4ADE80',
      icon: <Award size={20} color="#4C1D95" />,
      iconBg: '#FFFFFF',
      boxShadow: '0 8px 20px rgba(42, 13, 92, 0.22)',
    },
    {
      title: 'Active Segments',
      value: `${Math.round((activeGroups / (totalGroups || 1)) * 100)}%`,
      growth: 'Operational Tiers',
      isDark: false,
      cardBg: '#FFFFFF',
      titleColor: '#6B7280',
      valueColor: '#111827',
      growthColor: '#10B981',
      icon: <ShieldCheck size={18} color="#FFFFFF" />,
      iconBg: '#10B981',
      boxShadow: '0 4px 14px rgba(16, 185, 129, 0.08)',
    },
  ];

  // Open Create / Edit Modal
  const handleOpenModal = (record?: CustomerGroup) => {
    if (record) {
      setEditingGroup(record);
      form.setFieldsValue({
        code: record.code,
        name: record.name,
        description: record.description,
        groupType: record.groupType || 'Enterprise',
        pricingType: record.pricingType || 'Standard Pricing',
        paymentTerms: record.paymentTerms || 'Net 30',
        defaultCreditLimit: record.defaultCreditLimit || 1000000,
        discountPercentage: record.discountPercentage || 0,
        creditDays: record.creditDays || 30,
        assignedManager: record.assignedManager || 'Vikram Seth',
        customerCount: record.customerCount || 0,
        status: record.status || 'Active',
      });
    } else {
      setEditingGroup(null);
      form.resetFields();
      form.setFieldsValue({
        code: `GRP-00${groups.length + 1}`,
        groupType: 'Enterprise',
        pricingType: 'Group-based Pricing',
        paymentTerms: 'Net 30',
        defaultCreditLimit: 1000000,
        discountPercentage: 10,
        creditDays: 30,
        assignedManager: 'Vikram Seth',
        customerCount: 0,
        status: 'Active',
      });
    }
    setIsModalOpen(true);
  };

  // Save Customer Group
  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingGroup) {
        setGroups((prev) =>
          prev.map((g) => (g.id === editingGroup.id ? { ...g, ...values } : g))
        );
        message.success(`Group "${values.name}" updated successfully.`);
      } else {
        const newGroup: CustomerGroup = {
          id: `grp-${Date.now()}`,
          ...values,
        };
        setGroups((prev) => [...prev, newGroup]);
        message.success(`Group "${values.name}" created successfully.`);
      }
      setIsModalOpen(false);
    });
  };

  // Delete Group
  const handleDeleteGroup = (id: string, name: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
    message.success(`Group "${name}" deleted successfully.`);
  };

  // Toggle Status
  const handleToggleStatus = (grp: CustomerGroup) => {
    const newStatus: 'Active' | 'Inactive' = grp.status === 'Active' ? 'Inactive' : 'Active';
    setGroups((prev) =>
      prev.map((g) => (g.id === grp.id ? { ...g, status: newStatus } : g))
    );
    message.success(`Group ${grp.name} is now ${newStatus}.`);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Group Code',
      'Group Name',
      'Classification Type',
      'Pricing Type',
      'Default Discount (%)',
      'Credit Period (Days)',
      'Default Credit Limit (₹)',
      'Payment Terms',
      'Manager',
      'Assigned Accounts',
      'Status',
    ];
    const rows = filteredGroups.map((g) => [
      g.code,
      `"${g.name}"`,
      g.groupType || 'Enterprise',
      g.pricingType || 'Standard Pricing',
      g.discountPercentage,
      g.creditDays,
      g.defaultCreditLimit || 1000000,
      g.paymentTerms || 'Net 30',
      `"${g.assignedManager || 'Vikram Seth'}"`,
      g.customerCount,
      g.status,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Customer_Groups_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Customer groups exported to CSV / Excel!');
  };

  // Export PDF
  const handleExportPDF = () => {
    message.info('Generating PDF statement for Customer Groups & Classification...');
    setTimeout(() => {
      message.success('Customer Groups summary PDF generated successfully!');
    }, 1200);
  };

  // Assign Customer Modal Handlers
  const handleOpenAssignModal = (grp: CustomerGroup) => {
    setSelectedGroupForAssign(grp);
    setSelectedCustomerIds([]);
    setIsAssignModalOpen(true);
  };

  const handleConfirmAssignment = () => {
    if (!selectedGroupForAssign || selectedCustomerIds.length === 0) {
      message.warning('Please select at least one customer account to assign.');
      return;
    }

    setGroups((prev) =>
      prev.map((g) =>
        g.id === selectedGroupForAssign.id
          ? { ...g, customerCount: g.customerCount + selectedCustomerIds.length }
          : g
      )
    );
    message.success(
      `Successfully assigned ${selectedCustomerIds.length} customer(s) to ${selectedGroupForAssign.name}!`
    );
    setIsAssignModalOpen(false);
  };

  // Table Columns
  const columns = [
    {
      title: 'Group Code',
      dataIndex: 'code',
      key: 'code',
      render: (code: string) => (
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#F3E8FF',
            color: '#6D28D9',
            padding: '3px 12px',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 12.5,
          }}
        >
          {code}
        </span>
      ),
    },
    {
      title: 'Group Name & Details',
      dataIndex: 'name',
      key: 'name',
      render: (_: any, record: CustomerGroup) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1E293B', fontSize: 13.5 }}>{record.name}</div>
          <div style={{ color: '#64748B', fontSize: 12, marginTop: 2 }}>{record.description}</div>
        </div>
      ),
    },
    {
      title: 'Classification',
      dataIndex: 'groupType',
      key: 'groupType',
      render: (type?: string) => (
        <Tag color="purple" style={{ borderRadius: 12, fontWeight: 600 }}>
          {type || 'Enterprise'}
        </Tag>
      ),
    },
    {
      title: 'Pricing & Credit',
      key: 'pricing',
      render: (_: any, record: CustomerGroup) => (
        <div style={{ fontSize: 12 }}>
          <div style={{ color: '#334155', fontWeight: 600 }}>
            {record.pricingType || 'Standard'} &bull; Disc: {record.discountPercentage || 0}%
          </div>
          <div style={{ color: '#64748B', marginTop: 1 }}>
            Terms: {record.paymentTerms || 'Net 30'} ({record.creditDays || 30} days)
          </div>
        </div>
      ),
    },
    {
      title: 'Accounts',
      dataIndex: 'customerCount',
      key: 'customerCount',
      align: 'center' as const,
      render: (count: number, record: CustomerGroup) => (
        <Button
          type="text"
          onClick={() => handleOpenAssignModal(record)}
          style={{
            fontWeight: 700,
            color: '#4C1D95',
            backgroundColor: '#FAF5FF',
            borderRadius: 12,
            padding: '0 10px',
            height: 28,
            fontSize: 12,
          }}
        >
          {count || 0} clients
        </Button>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      render: (status: 'Active' | 'Inactive', record: CustomerGroup) => {
        const isActive = status === 'Active';
        return (
          <span
            onClick={() => handleToggleStatus(record)}
            title="Click to toggle status"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              backgroundColor: isActive ? '#DCFCE7' : '#F1F5F9',
              color: isActive ? '#15803D' : '#64748B',
              padding: '4px 14px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: isActive ? '#16A34A' : '#94A3B8',
                display: 'inline-block',
              }}
            />
            {status}
          </span>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center' as const,
      render: (_: any, record: CustomerGroup) => (
        <Space size={6}>
          <Tooltip title="View Group Details">
            <Button
              type="text"
              size="small"
              icon={<Eye size={14} color="#6D28D9" />}
              onClick={() => {
                setSelectedGroupForDetail(record);
                setIsDetailDrawerOpen(true);
              }}
              style={{ backgroundColor: '#F3E8FF', borderRadius: 6 }}
            />
          </Tooltip>
          <Tooltip title="Edit Group">
            <Button
              type="text"
              size="small"
              icon={<Edit size={14} color="#2563EB" />}
              onClick={() => handleOpenModal(record)}
              style={{ backgroundColor: '#EFF6FF', borderRadius: 6 }}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Customer Group"
            description={`Are you sure you want to delete "${record.name}"?`}
            onConfirm={() => handleDeleteGroup(record.id, record.name)}
            okText="Yes, Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Group">
              <Button
                type="text"
                size="small"
                danger
                icon={<Trash2 size={14} />}
                style={{ backgroundColor: '#FEF2F2', borderRadius: 6 }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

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
      {/* 1. Cohesive Header Bar */}
      {!embedded && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            rowGap: 14,
            columnGap: 20,
            padding: '14px 20px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 245, 254, 0.9) 100%)',
            borderRadius: 18,
            border: '1px solid #EAE4F5',
            boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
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
                boxShadow: '0 6px 16px rgba(84, 33, 168, 0.28)',
                color: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              <FolderTree size={22} />
            </div>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 18,
                  fontWeight: 800,
                  color: '#1E1B4B',
                  letterSpacing: '-0.02em',
                }}
              >
                Customer Groups & Classification
              </h1>
              <p
                style={{
                  margin: '3px 0 0 0',
                  fontSize: 12,
                  color: '#64748B',
                  fontWeight: 500,
                }}
              >
                Segment clients by pricing tiers, default discounts, payment terms, and dedicated account managers.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Button
              icon={<FileSpreadsheet size={14} />}
              onClick={handleExportCSV}
              style={{
                borderRadius: 20,
                fontWeight: 600,
                fontSize: 12,
                borderColor: '#ECE8F6',
                color: '#4B5563',
                height: 36,
                padding: '0 14px',
                backgroundColor: '#FFFFFF',
              }}
            >
              Export Excel
            </Button>

            <Button
              icon={<Download size={14} />}
              onClick={handleExportPDF}
              style={{
                borderRadius: 20,
                fontWeight: 600,
                fontSize: 12,
                borderColor: '#ECE8F6',
                color: '#4B5563',
                height: 36,
                padding: '0 14px',
                backgroundColor: '#FFFFFF',
              }}
            >
              Export PDF
            </Button>

            <Button
              type="primary"
              icon={<Plus size={15} />}
              onClick={() => handleOpenModal()}
              style={{
                background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                borderColor: '#5421A8',
                borderRadius: 24,
                fontWeight: 700,
                height: 36,
                padding: '0 18px',
                boxShadow: '0 4px 12px rgba(84, 33, 168, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12.5,
              }}
            >
              Add Customer Group
            </Button>
          </div>
        </div>
      )}

      {/* 2. Top 4 Compact Premium KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          width: '100%',
        }}
      >
        {kpiCards.map((kpi, idx) => (
          <div
            key={idx}
            style={{
              background: kpi.cardBg,
              borderRadius: 16,
              padding: '16px 18px',
              border: kpi.isDark ? 'none' : '1px solid #ECE8F6',
              boxShadow: kpi.boxShadow,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: kpi.titleColor,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: 4,
                }}
              >
                {kpi.title}
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 900,
                  color: kpi.valueColor,
                  lineHeight: 1.1,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                {kpi.value}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: kpi.growthColor,
                  marginTop: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span>{kpi.growth}</span>
                <span
                  style={{
                    color: kpi.isDark ? 'rgba(255, 255, 255, 0.65)' : '#9CA3AF',
                    fontWeight: 500,
                  }}
                >
                  &bull; verified
                </span>
              </div>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: kpi.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: kpi.isDark ? '0 4px 10px rgba(0,0,0,0.18)' : '0 3px 8px rgba(0,0,0,0.06)',
                flexShrink: 0,
              }}
            >
              {kpi.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 3. Group Directory Table Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 16,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 18px rgba(84, 33, 168, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Table Top Header and Filter Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            paddingBottom: 14,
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
                background: '#FAF8FD',
                border: '1px solid #ECE7F6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#5421A8',
              }}
            >
              <FolderTree size={16} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: '#1E1B4B' }}>
                Customer Group Tiers & Policies
              </h2>
              <span style={{ fontSize: 11.5, color: '#64748B' }}>
                Showing {filteredGroups.length} configured customer categories
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FAF8FD',
                border: '1px solid #ECE7F6',
                borderRadius: 30,
                padding: '6px 14px',
                width: 240,
                boxShadow: '0 2px 6px rgba(84, 33, 168, 0.04)',
              }}
            >
              <Search size={14} color="#7544D6" style={{ marginRight: 8, flexShrink: 0 }} />
              <input
                placeholder="Search groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: 12.5,
                  color: '#1F2937',
                  width: '100%',
                }}
              />
            </div>

            {/* Classification Type Filter */}
            <Select
              value={typeFilter}
              onChange={(val) => setTypeFilter(val)}
              style={{ width: 150 }}
            >
              <Select.Option value="ALL">All Types</Select.Option>
              <Select.Option value="Enterprise">Enterprise</Select.Option>
              <Select.Option value="Distributor">Distributor</Select.Option>
              <Select.Option value="SME">SME</Select.Option>
              <Select.Option value="Retail">Retail</Select.Option>
              <Select.Option value="Government / Institutional">Government</Select.Option>
            </Select>

            {/* Status Filter */}
            <Select
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              style={{ width: 120 }}
            >
              <Select.Option value="ALL">All Status</Select.Option>
              <Select.Option value="Active">Active</Select.Option>
              <Select.Option value="Inactive">Inactive</Select.Option>
            </Select>
          </div>
        </div>

        {/* Ant Design Table */}
        <Table
          dataSource={filteredGroups}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: false }}
          size="middle"
        />
      </div>

      {/* Add / Edit Customer Group Modal */}
      <Modal
        title={
          <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 16 }}>
            {editingGroup ? `Edit Group - ${editingGroup.code}` : 'Create Customer Group'}
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSave}
        okText={editingGroup ? 'Save Changes' : 'Create Group'}
        width={560}
        okButtonProps={{
          style: {
            backgroundColor: '#5421A8',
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
                name="code"
                label="Group Code"
                rules={[{ required: true, message: 'Please enter group code' }]}
              >
                <Input placeholder="e.g. GRP-CORP" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status" rules={[{ required: true }]}>
                <Select>
                  <Select.Option value="Active">Active</Select.Option>
                  <Select.Option value="Inactive">Inactive</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="name"
            label="Group Name"
            rules={[{ required: true, message: 'Please enter group name' }]}
          >
            <Input placeholder="e.g. VIP Corporate Accounts" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea rows={2} placeholder="Purpose and details of this client tier..." />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="groupType" label="Classification Type">
                <Select>
                  <Select.Option value="Enterprise">Enterprise</Select.Option>
                  <Select.Option value="Distributor">Distributor</Select.Option>
                  <Select.Option value="SME">SME</Select.Option>
                  <Select.Option value="Retail">Retail</Select.Option>
                  <Select.Option value="Government / Institutional">Government</Select.Option>
                  <Select.Option value="Custom">Custom</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="pricingType" label="Pricing Structure">
                <Select>
                  <Select.Option value="Standard Pricing">Standard Pricing</Select.Option>
                  <Select.Option value="Group-based Pricing">Group-based Pricing</Select.Option>
                  <Select.Option value="Custom Pricing">Custom Pricing</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="discountPercentage" label="Default Discount (%)">
                <Input type="number" min={0} max={100} placeholder="10" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="creditDays" label="Credit Days">
                <Input type="number" min={0} placeholder="30" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="paymentTerms" label="Payment Terms">
                <Select>
                  <Select.Option value="Advance Payment">Advance</Select.Option>
                  <Select.Option value="Net 15">Net 15</Select.Option>
                  <Select.Option value="Net 30">Net 30</Select.Option>
                  <Select.Option value="Net 45">Net 45</Select.Option>
                  <Select.Option value="Net 60">Net 60</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="defaultCreditLimit" label="Default Credit Limit (₹)">
                <Input type="number" placeholder="1000000" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="assignedManager" label="Dedicated Account Manager">
                <Input placeholder="e.g. Vikram Seth" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Group Detail Drawer */}
      <Drawer
        title={
          <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 16 }}>
            {selectedGroupForDetail?.name} ({selectedGroupForDetail?.code})
          </div>
        }
        placement="right"
        width={440}
        open={isDetailDrawerOpen}
        onClose={() => setIsDetailDrawerOpen(false)}
      >
        {selectedGroupForDetail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Group Code">{selectedGroupForDetail.code}</Descriptions.Item>
              <Descriptions.Item label="Group Name">{selectedGroupForDetail.name}</Descriptions.Item>
              <Descriptions.Item label="Classification">{selectedGroupForDetail.groupType || 'Enterprise'}</Descriptions.Item>
              <Descriptions.Item label="Pricing Rule">{selectedGroupForDetail.pricingType || 'Standard'}</Descriptions.Item>
              <Descriptions.Item label="Default Discount">{selectedGroupForDetail.discountPercentage || 0}%</Descriptions.Item>
              <Descriptions.Item label="Credit Period">{selectedGroupForDetail.creditDays || 0} Days</Descriptions.Item>
              <Descriptions.Item label="Payment Terms">{selectedGroupForDetail.paymentTerms || 'Net 30'}</Descriptions.Item>
              <Descriptions.Item label="Credit Limit">
                ₹{(selectedGroupForDetail.defaultCreditLimit || 0).toLocaleString('en-IN')}
              </Descriptions.Item>
              <Descriptions.Item label="Assigned Manager">{selectedGroupForDetail.assignedManager || 'None'}</Descriptions.Item>
              <Descriptions.Item label="Total Accounts">{selectedGroupForDetail.customerCount || 0}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={selectedGroupForDetail.status === 'Active' ? 'green' : 'default'}>
                  {selectedGroupForDetail.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Description">{selectedGroupForDetail.description}</Descriptions.Item>
            </Descriptions>

            <Button
              type="primary"
              onClick={() => {
                setIsDetailDrawerOpen(false);
                handleOpenModal(selectedGroupForDetail);
              }}
              style={{
                backgroundColor: '#5421A8',
                borderColor: '#5421A8',
                borderRadius: 8,
                fontWeight: 700,
                marginTop: 10,
              }}
            >
              Edit This Group
            </Button>
          </div>
        )}
      </Drawer>

      {/* Assign Customers to Group Modal */}
      <Modal
        title={`Assign Accounts to "${selectedGroupForAssign?.name}"`}
        open={isAssignModalOpen}
        onCancel={() => setIsAssignModalOpen(false)}
        onOk={handleConfirmAssignment}
        okText="Assign Selected"
        okButtonProps={{
          style: {
            backgroundColor: '#5421A8',
            borderColor: '#5421A8',
            borderRadius: 8,
            fontWeight: 700,
          },
        }}
      >
        <p style={{ fontSize: 13, color: '#64748B' }}>
          Select registered customer accounts to map to this tier. Discount rules and payment terms will apply automatically.
        </p>
        <Select
          mode="multiple"
          style={{ width: '100%', marginTop: 10 }}
          placeholder="Select customer accounts..."
          value={selectedCustomerIds}
          onChange={(vals) => setSelectedCustomerIds(vals)}
        >
          {customers.map((c) => (
            <Select.Option key={c.id} value={c.id}>
              {c.name} ({c.code}) - {c.companyName}
            </Select.Option>
          ))}
        </Select>
      </Modal>
    </div>
  );
};
export default CustomerGroupsPage;
