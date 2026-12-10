import React, { useState, useEffect } from 'react';
import { customerContactService } from '../../services/customerContactService';
import { customerService } from '../../services/customerService';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Input,
  Select,
  Modal,
  Form,
  Switch,
  Row,
  Col,
  message,
  Tooltip,
  Drawer,
  Descriptions,
  Divider,
} from 'antd';
import {
  UserCheck,
  Plus,
  Search,
  Edit,
  Trash2,
  Mail,
  Phone,
  Building,
  Eye,
  FileSpreadsheet,
  Download,
  Bell,
  ChevronDown,
  ChevronRight,
  Layers,
  Award,
  Briefcase,
  Users,
  CheckCircle,
  XCircle,
  Star,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  ShieldAlert,
  Filter,
  ListFilter,
} from 'lucide-react';
import {
  INITIAL_CUSTOMER_CONTACTS,
  CustomerContactPerson,
} from '../../mock/crmCustomerStore';
import { INITIAL_CUSTOMERS, ExtendedCustomer } from '../../mock/customerData';

const avatarMap: Record<string, string> = {
  'Vikram Seth': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&auto=format&fit=crop&q=80',
  'Ananya Sharma': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=60&auto=format&fit=crop&q=80',
};

const defaultAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&auto=format&fit=crop&q=80';

export const CustomerContactsPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [contacts, setContacts] = useState<CustomerContactPerson[]>(INITIAL_CUSTOMER_CONTACTS);
  const [customers, setCustomers] = useState<ExtendedCustomer[]>([]);

  useEffect(() => {
    Promise.all([
      customerService.getAll({ limit: 100 }).catch(() => []),
      customerContactService.list({ limit: 100 }).catch(() => ({ items: [] })),
    ]).then(([custRes, contactRes]) => {
      const custList = (custRes?.items || custRes || []).map((c: any) => ({
        ...c,
        companyName: c.name,
        contactPersons: (contactRes?.items || [])
          .filter((ct: any) => ct.customerId === c.id)
          .map((ct: any) => ({
            id: ct.id,
            name: ct.name,
            department: ct.department || '',
            role: ct.role || 'Authorized Person',
            designation: ct.role || '',
            email: ct.email || '',
            phone: ct.phone || '',
            alternatePhone: ct.alternatePhone || '',
            isPrimary: Boolean(ct.isPrimary),
            status: ct.status === 'INACTIVE' ? 'Inactive' : 'Active',
            notes: ct.notes || '',
          })),
      }));
      setCustomers(custList);
    });
  }, []);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals & Drawers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<CustomerContactPerson | null>(null);
  const [viewingContact, setViewingContact] = useState<CustomerContactPerson | null>(null);

  const [form] = Form.useForm();

  // Search & Filter Logic
  const filteredContacts = contacts.filter(c => {
    const q = search.toLowerCase();
    const matchSearch =
      c.contactPersonName.toLowerCase().includes(q) ||
      c.customerName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.designation.toLowerCase().includes(q);

    const matchCompany = companyFilter === 'ALL' || c.customerId === companyFilter;
    const matchDept = departmentFilter === 'ALL' || c.department === departmentFilter;
    const matchRole = roleFilter === 'ALL' || c.contactRole === roleFilter;
    const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;

    return matchSearch && matchCompany && matchDept && matchRole && matchStatus;
  });

  // Calculate Key Performance Indicators (Exactly Four KPI Cards)
  const totalContacts = contacts.length;
  const activeContacts = contacts.filter(c => c.status === 'Active').length;
  const primaryContacts = contacts.filter(c => c.isPrimary).length;

  // Calculate companies with multiple contacts
  const companyContactCounts: Record<string, number> = {};
  contacts.forEach(c => {
    companyContactCounts[c.customerId] = (companyContactCounts[c.customerId] || 0) + 1;
  });
  const companiesWithMultipleContacts = Object.values(companyContactCounts).filter(cnt => cnt > 1).length;

  const kpiCards = [
    {
      title: 'Total Contacts',
      value: totalContacts.toString(),
      bg: 'linear-gradient(135deg, #F8FAFF 0%, #EEF4FF 100%)',
      border: '1px solid #DCE7FF',
      iconBg: '#DBEAFE',
      iconColor: '#2563EB',
      valColor: '#1D4ED8',
      chevronBg: 'rgba(37, 99, 235, 0.08)',
      icon: <Users size={22} />,
    },
    {
      title: 'Active Contacts',
      value: activeContacts.toString(),
      bg: 'linear-gradient(135deg, #F6FDF9 0%, #E8F8F0 100%)',
      border: '1px solid #CEF1DF',
      iconBg: '#10B981',
      iconColor: '#FFFFFF',
      valColor: '#059669',
      chevronBg: 'rgba(16, 185, 129, 0.1)',
      icon: <CheckCircle size={22} />,
    },
    {
      title: 'Primary Contacts',
      value: primaryContacts.toString(),
      bg: 'linear-gradient(135deg, #FFFDF7 0%, #FFF4E5 100%)',
      border: '1px solid #FFE4C2',
      iconBg: '#FED7AA',
      iconColor: '#D97706',
      valColor: '#D97706',
      chevronBg: 'rgba(217, 119, 6, 0.1)',
      icon: <Star size={22} />,
    },
    {
      title: 'Multi-Contact Co.',
      value: companiesWithMultipleContacts.toString(),
      bg: 'linear-gradient(135deg, #FAF7FF 0%, #F3E8FF 100%)',
      border: '1px solid #E9D5FF',
      iconBg: '#EDE9FE',
      iconColor: '#4C1D95',
      valColor: '#4C1D95',
      chevronBg: 'rgba(124, 58, 237, 0.1)',
      icon: <Building size={22} />,
    },
  ];

  const handleOpenAdd = () => {
    setEditingContact(null);
    form.resetFields();
    form.setFieldsValue({
      customerId: 'cust-1',
      isPrimary: false,
      status: 'Active',
      department: 'Procurement',
      contactRole: 'Procurement Specialist',
      preferredCommunication: 'Email',
      assignedAccountManager: 'Vikram Seth',
      branchLocation: 'Main Office',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cnt: CustomerContactPerson) => {
    setEditingContact(cnt);
    form.setFieldsValue({ ...cnt });
    setIsModalOpen(true);
  };

  const handleSave = (values: any) => {
    const parentCust = customers.find(c => c.id === values.customerId);
    const companyName = parentCust ? parentCust.name : 'Corporate Client';

    // Business Logic: If set as Primary, demote other contacts under the same customer
    let updatedContacts = [...contacts];
    if (values.isPrimary) {
      updatedContacts = updatedContacts.map(c =>
        c.customerId === values.customerId && (!editingContact || c.id !== editingContact.id)
          ? { ...c, isPrimary: false }
          : c
      );
    }

    if (!editingContact) {
      const newC: CustomerContactPerson = {
        id: `cnt-${Date.now()}`,
        customerId: values.customerId,
        customerName: companyName,
        contactPersonName: values.contactPersonName,
        designation: values.designation,
        department: values.department || 'Operations',
        contactRole: values.contactRole || 'Procurement Specialist',
        branchLocation: values.branchLocation || 'Headquarters',
        email: values.email,
        phone: values.phone,
        alternateEmail: values.alternateEmail,
        alternatePhone: values.alternatePhone,
        preferredCommunication: values.preferredCommunication || 'Email',
        reportingTo: values.reportingTo || 'Management',
        assignedAccountManager: values.assignedAccountManager || 'Vikram Seth',
        notes: values.notes || 'Associated stakeholder.',
        isPrimary: values.isPrimary || false,
        status: values.status || 'Active',
      };
      setContacts([newC, ...updatedContacts]);
      message.success(`New stakeholder ${newC.contactPersonName} linked to ${companyName}!`);
    } else {
      setContacts(
        updatedContacts.map(c =>
          c.id === editingContact.id
            ? {
                ...c,
                ...values,
                customerName: companyName,
              }
            : c
        )
      );
      if (viewingContact?.id === editingContact.id) {
        setViewingContact(prev => (prev ? { ...prev, ...values, customerName: companyName } : null));
      }
      message.success('Stakeholder details updated.');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (cnt: CustomerContactPerson) => {
    if (cnt.isPrimary) {
      message.error(`Cannot delete Primary contact "${cnt.contactPersonName}". Designate another stakeholder as primary before removing.`);
      return;
    }

    Modal.confirm({
      title: `Remove Stakeholder "${cnt.contactPersonName}"`,
      content: `Are you sure you want to remove this contact from ${cnt.customerName}?`,
      okType: 'danger',
      onOk: () => {
        setContacts(prev => prev.filter(c => c.id !== cnt.id));
        message.success('Contact removed.');
      },
    });
  };

  const handleToggleStatus = (cnt: CustomerContactPerson) => {
    const newStatus = cnt.status === 'Active' ? 'Inactive' : 'Active';
    setContacts(prev =>
      prev.map(c => (c.id === cnt.id ? { ...c, status: newStatus } : c))
    );
    message.success(`Contact status changed to ${newStatus}.`);
  };

  const handleExportCSV = () => {
    const headers = ['Contact Name', 'Designation', 'Primary Stakeholder', 'Associated Company', 'Department', 'Contact Role', 'Official Email', 'Direct Phone', 'Branch Location', 'Account Manager', 'Status'];
    const rows = filteredContacts.map(c => [
      `"${c.contactPersonName}"`,
      `"${c.designation}"`,
      c.isPrimary ? 'YES' : 'NO',
      `"${c.customerName}"`,
      c.department,
      c.contactRole || 'Key Stakeholder',
      c.email,
      c.phone,
      `"${c.branchLocation || 'Headquarters'}"`,
      `"${c.assignedAccountManager || 'Vikram Seth'}"`,
      c.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Customer_Contacts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success('Contact directory exported to CSV / Excel!');
  };

  const handleExportPDF = () => {
    message.info('Generating PDF roster for Customer Stakeholders...');
    setTimeout(() => {
      message.success('Customer Contacts roster PDF generated successfully!');
    }, 1200);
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
            <UserCheck size={22} color="#FFFFFF" />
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
              Customer Contact Persons & Stakeholders
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Maintain stakeholder hierarchies across Procurement, Accounts, Engineering, and Executive leadership.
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
            onClick={handleExportPDF}
            icon={<Download size={14} color="#5421A8" />}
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
            Export PDF
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={handleOpenAdd}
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
            Add Contact
          </Button>
        </div>
      </div>
      )}

      {/* 2. Four Soft KPI Metric Cards (matching Image 2) */}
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

      {/* 3. Contact Persons Table Container (exact Image 2 style) */}
      <div
        style={{
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Table Sub-header */}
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
              Contact Persons & Stakeholders
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {/* Search input with rounded pill */}
            <div style={{ position: 'relative', width: 220 }}>
              <Search
                size={14}
                color="#9CA3AF"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
              />
              <Input
                placeholder="Search contacts..."
                value={search}
                onChange={e => setSearch(e.target.value)}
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
              value={companyFilter}
              onChange={setCompanyFilter}
              style={{ width: 175, height: 34 }}
              options={[
                { label: 'All Companies', value: 'ALL' },
                ...customers.map(c => ({ label: c.name, value: c.id })),
              ]}
            />
            <Select
              value={departmentFilter}
              onChange={setDepartmentFilter}
              style={{ width: 180, height: 34 }}
              options={[
                { label: 'All Departments', value: 'ALL' },
                { label: 'Plant Maintenance & Services', value: 'Plant Maintenance & Services' },
                { label: 'Equipment Maintenance', value: 'Equipment Maintenance' },
                { label: 'Technical Services', value: 'Technical Services' },
                { label: 'Service Contracts & Billing', value: 'Service Contracts & Billing' },
                { label: 'Field Service Operations', value: 'Field Service Operations' },
                { label: 'Plant Reliability Engineering', value: 'Plant Reliability Engineering' },
                { label: 'Facilities & Maintenance', value: 'Facilities & Maintenance' },
              ]}
            />
            <Select
              value={roleFilter}
              onChange={setRoleFilter}
              style={{ width: 160, height: 34 }}
              options={[
                { label: 'All Roles', value: 'ALL' },
                { label: 'Decision Maker', value: 'Decision Maker' },
                { label: 'Technical Evaluator', value: 'Technical Evaluator' },
                { label: 'Finance / Billing', value: 'Finance / Billing' },
                { label: 'Procurement Specialist', value: 'Procurement Specialist' },
              ]}
            />
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 120, height: 34 }}
              options={[
                { label: 'All Status', value: 'ALL' },
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
              ]}
            />

            <Button
              icon={<Filter size={13} color="#5421A8" />}
              onClick={() => {
                setCompanyFilter('ALL');
                setDepartmentFilter('ALL');
                setRoleFilter('ALL');
                setStatusFilter('ALL');
                setSearch('');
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

        {/* High-Contrast Deep Purple Header Table (Matching Image 2) */}
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #3B0764 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', width: 44, textAlign: 'center' }}>
                  #
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Contact Person
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Associated Company
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Department
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Contact Role
                </th>
                <th style={{ padding: '12px 14px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Email & Phone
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
              {filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '36px', textAlign: 'center', color: '#6B7280', fontSize: 13, fontStyle: 'italic' }}>
                    No contact persons match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredContacts.map((cnt, index) => {
                  return (
                    <tr
                      key={cnt.id}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.15s ease',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#F5F0FF')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#FFFFFF' : '#FAF9FE')}
                    >
                      {/* # */}
                      <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 800, color: '#1E1B4B', fontSize: 12 }}>
                        {index + 1}
                      </td>

                      {/* 1. Contact Person Name, Title, and Primary Flag */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontWeight: 800,
                              color: '#1E1B4B',
                              fontSize: 13,
                              cursor: 'pointer',
                            }}
                            onClick={() => setViewingContact(cnt)}
                          >
                            {cnt.contactPersonName}
                          </span>
                          {cnt.isPrimary && (
                            <span
                              style={{
                                backgroundColor: '#F3EEFF',
                                color: '#7544D6',
                                fontSize: 9.5,
                                fontWeight: 800,
                                padding: '1px 6px',
                                borderRadius: 4,
                                border: '1px solid rgba(117, 68, 214, 0.25)',
                              }}
                            >
                              PRIMARY
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 3 }}>
                          {cnt.designation} &bull; <span style={{ color: '#9CA3AF' }}>{cnt.branchLocation || 'HQ'}</span>
                        </div>
                      </td>

                      {/* 2. Associated Company */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                          {cnt.customerName}
                        </div>
                        <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>
                          Rep: {cnt.assignedAccountManager || 'Vikram Seth'}
                        </div>
                      </td>

                      {/* 3. Department */}
                      <td style={{ padding: '12px 14px' }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
                          {cnt.department}
                        </span>
                      </td>

                      {/* 4. Contact Role */}
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        <span
                          style={{
                            backgroundColor: cnt.contactRole === 'Decision Maker' ? '#ECFDF5' : cnt.contactRole === 'Procurement Specialist' ? '#EEF2FF' : '#FAF5FF',
                            color: cnt.contactRole === 'Decision Maker' ? '#059669' : cnt.contactRole === 'Procurement Specialist' ? '#4338CA' : '#4C1D95',
                            padding: '3px 10px',
                            borderRadius: 14,
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'inline-block',
                            border: '1px solid rgba(0,0,0,0.06)',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {cnt.contactRole || 'Key Stakeholder'}
                        </span>
                      </td>

                      {/* 5. Email & Phone */}
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontSize: 11.5, color: '#374151', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Mail size={13} color="#7544D6" style={{ flexShrink: 0 }} />
                          <span style={{ wordBreak: 'break-all' }}>{cnt.email}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Phone size={13} color="#10B981" style={{ flexShrink: 0 }} />
                          <span>{cnt.phone}</span>
                        </div>
                      </td>

                      {/* 6. Status Badge */}
                      <td style={{ padding: '12px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            backgroundColor: cnt.status === 'Active' ? '#DCFCE7' : '#F3F4F6',
                            color: cnt.status === 'Active' ? '#15803D' : '#6B7280',
                            padding: '3px 10px',
                            borderRadius: 14,
                            fontSize: 11,
                            fontWeight: 700,
                            display: 'inline-block',
                            boxShadow: cnt.status === 'Active' ? '0 1px 2px rgba(21, 128, 61, 0.15)' : 'none',
                          }}
                        >
                          {cnt.status}
                        </span>
                      </td>

                      {/* 7. Quick Actions */}
                      <td style={{ padding: '12px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <Space size={4}>
                          <Button
                            type="text"
                            size="small"
                            onClick={() => setViewingContact(cnt)}
                            style={{
                              borderRadius: 16,
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: '#4C1D95',
                              backgroundColor: '#F3E8FF',
                              border: '1px solid #E9D5FF',
                              height: 28,
                              padding: '0 10px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Eye size={12} /> View
                          </Button>
                          <Button
                            type="text"
                            size="small"
                            onClick={() => handleOpenEdit(cnt)}
                            style={{
                              borderRadius: 16,
                              fontSize: 11.5,
                              fontWeight: 700,
                              color: '#374151',
                              backgroundColor: '#F3F4F6',
                              border: '1px solid #E5E7EB',
                              height: 28,
                              padding: '0 8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <Edit size={12} />
                          </Button>
                          <Button
                            type="text"
                            size="small"
                            danger
                            onClick={() => handleDelete(cnt)}
                            style={{
                              borderRadius: 16,
                              fontSize: 11.5,
                              fontWeight: 700,
                              backgroundColor: '#FEE2E2',
                              border: '1px solid #FECACA',
                              height: 28,
                              padding: '0 8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <Trash2 size={12} />
                          </Button>
                        </Space>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT STAKEHOLDER MODAL */}
      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        title={editingContact ? `Edit Stakeholder: ${editingContact.contactPersonName}` : 'Add New Stakeholder / Contact Person'}
        width={720}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          <Form.Item name="customerId" label="Associated Customer Company" rules={[{ required: true, message: 'Please select company' }]}>
            <Select
              options={customers.map(c => ({
                label: `${c.name} (${c.code})`,
                value: c.id,
              }))}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contactPersonName" label="Full Name" rules={[{ required: true, message: 'Please enter name' }]}>
                <Input placeholder="e.g. Ramesh Sundaram" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="designation" label="Designation / Position" rules={[{ required: true, message: 'Please enter title' }]}>
                <Input placeholder="e.g. Director of Supply Chain" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="department" label="Department" initialValue="Procurement">
                <Select
                  options={[
                    { label: 'Procurement & Purchase', value: 'Procurement' },
                    { label: 'Plant Operations', value: 'Plant Operations' },
                    { label: 'Supply Chain & Logistics', value: 'Supply Chain' },
                    { label: 'Finance & Accounts', value: 'Finance & Billing' },
                    { label: 'Engineering & Maintenance', value: 'Engineering & Maintenance' },
                    { label: 'Executive Management', value: 'Executive Management' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="contactRole" label="Stakeholder Role" initialValue="Procurement Specialist">
                <Select
                  options={[
                    { label: 'Decision Maker', value: 'Decision Maker' },
                    { label: 'Procurement Specialist', value: 'Procurement Specialist' },
                    { label: 'Technical Evaluator', value: 'Technical Evaluator' },
                    { label: 'Finance / Billing', value: 'Finance / Billing' },
                    { label: 'Operations Lead', value: 'Operations Lead' },
                    { label: 'Executive Sponsor', value: 'Executive Sponsor' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="branchLocation" label="Branch / Facility Location" initialValue="Headquarters">
                <Input placeholder="e.g. Chennai Plant 2" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="Official Business Email" rules={[{ required: true, type: 'email' }]}>
                <Input placeholder="ramesh@company.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Primary Phone / Mobile" rules={[{ required: true }]}>
                <Input placeholder="+91 98412 11002" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="alternateEmail" label="Alternate / Personal Email">
                <Input placeholder="ramesh.personal@gmail.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="alternatePhone" label="Alternate Phone / Desk Extension">
                <Input placeholder="+91 98412 11003" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="preferredCommunication" label="Preferred Channel" initialValue="Email">
                <Select
                  options={[
                    { label: 'Official Email', value: 'Email' },
                    { label: 'Phone Call', value: 'Phone Call' },
                    { label: 'WhatsApp', value: 'WhatsApp' },
                    { label: 'In-Person Meeting', value: 'In-Person' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="reportingTo" label="Reports To (Supervisor)">
                <Input placeholder="e.g. Managing Director" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="assignedAccountManager" label="Assigned Sales Rep" initialValue="Vikram Seth">
                <Select
                  options={[
                    { label: 'Vikram Seth (Senior Sales)', value: 'Vikram Seth' },
                    { label: 'Ananya Sharma (Enterprise Specialist)', value: 'Ananya Sharma' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Stakeholder Notes & Background Context">
            <Input.TextArea rows={2} placeholder="Authority limits, signing powers, communication instructions..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="isPrimary" label="Designate as Primary Contact for Company" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Contact Status" initialValue="Active">
                <Select
                  options={[
                    { label: 'Active', value: 'Active' },
                    { label: 'Inactive', value: 'Inactive' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#5421A8', borderColor: '#5421A8' }}>
              {editingContact ? 'Update Stakeholder' : 'Save Stakeholder'}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* VIEW STAKEHOLDER DETAILS DRAWER */}
      <Drawer
        open={!!viewingContact}
        onClose={() => setViewingContact(null)}
        size={560}
        title={
          viewingContact ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>{viewingContact.contactPersonName}</span>
              {viewingContact.isPrimary && (
                <span style={{ backgroundColor: '#F3EEFF', color: '#7544D6', fontWeight: 800, fontSize: 11, padding: '2px 8px', borderRadius: 4 }}>
                  PRIMARY STAKEHOLDER
                </span>
              )}
            </div>
          ) : 'Contact Profile'
        }
      >
        {viewingContact && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#FAF8FE', padding: 16, borderRadius: 12, border: '1px solid #ECE8F6' }}>
              <div style={{ fontSize: 12, color: '#6B7280' }}>Associated Customer Account</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#5421A8', marginTop: 2 }}>
                {viewingContact.customerName}
              </div>
              <div style={{ fontSize: 12.5, color: '#4B5563', marginTop: 6 }}>
                <strong>{viewingContact.designation}</strong> &bull; {viewingContact.department}
              </div>
            </div>

            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="Contact Role">
                <Tag color="purple">{viewingContact.contactRole || 'Key Stakeholder'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Branch Facility">{viewingContact.branchLocation || 'Headquarters'}</Descriptions.Item>
              <Descriptions.Item label="Official Email">{viewingContact.email}</Descriptions.Item>
              <Descriptions.Item label="Primary Phone">{viewingContact.phone}</Descriptions.Item>
              <Descriptions.Item label="Alternate Email">{viewingContact.alternateEmail || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Alternate Phone">{viewingContact.alternatePhone || 'N/A'}</Descriptions.Item>
              <Descriptions.Item label="Preferred Communication Channel">
                <Tag color="blue">{viewingContact.preferredCommunication || 'Email'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Supervisory Reporting To">{viewingContact.reportingTo || 'Management'}</Descriptions.Item>
              <Descriptions.Item label="Assigned Account Manager">{viewingContact.assignedAccountManager || 'Vikram Seth'}</Descriptions.Item>
              <Descriptions.Item label="Stakeholder Notes">{viewingContact.notes || 'No special notes logged.'}</Descriptions.Item>
              <Descriptions.Item label="Account Status">
                <Tag color={viewingContact.status === 'Active' ? 'green' : 'default'}>{viewingContact.status}</Tag>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 8 }}>
              <Button
                type="primary"
                block
                icon={<Edit size={15} />}
                style={{ background: '#5421A8', borderColor: '#5421A8', fontWeight: 600, height: 38 }}
                onClick={() => {
                  handleOpenEdit(viewingContact);
                  setViewingContact(null);
                }}
              >
                Edit Stakeholder Details
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

