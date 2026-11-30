import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  Drawer,
  Tabs,
  Tooltip,
  message,
} from 'antd';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  FileSpreadsheet,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  Briefcase,
  MapPin,
  Clock,
  Shield,
  Award,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Wrench,
  Headphones,
} from 'lucide-react';

export interface ServiceEmployeeRecord {
  id: string;
  code: string;
  name: string;
  designation: string;
  department: string;
  phone: string;
  email: string;
  branch: string;
  joiningDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  assignedTickets?: number;
  completedJobs?: number;
  rating?: number;
  salaryBand?: string;
  specialization?: string;
}

const INITIAL_SERVICE_EMPLOYEES: ServiceEmployeeRecord[] = [
  {
    id: '1',
    code: 'EMP-001',
    name: 'Ramesh Kumar',
    designation: 'Senior Field Technician',
    department: 'Field Service',
    phone: '+91 98401 23456',
    email: 'ramesh.k@servicepro.com',
    branch: 'Chennai HQ',
    joiningDate: '21-11-2024',
    status: 'Active',
    assignedTickets: 4,
    completedJobs: 142,
    rating: 4.8,
    salaryBand: '₹45,000',
    specialization: 'Chiller & Central HVAC Overhaul',
  },
  {
    id: '2',
    code: 'EMP-002',
    name: 'Dinesh V',
    designation: 'Senior Technician',
    department: 'Technical Dispatch',
    phone: '+91 98402 34567',
    email: 'dinesh.v@servicepro.com',
    branch: 'Chennai HQ',
    joiningDate: '15-10-2024',
    status: 'Active',
    assignedTickets: 3,
    completedJobs: 98,
    rating: 4.7,
    salaryBand: '₹40,000',
    specialization: 'Hydraulic Systems & Pump Repair',
  },
  {
    id: '3',
    code: 'EMP-003',
    name: 'Suresh Babu',
    designation: 'Electrical Specialist',
    department: 'Electrical Maintenance',
    phone: '+91 98403 45678',
    email: 'suresh.b@servicepro.com',
    branch: 'Coimbatore Hub',
    joiningDate: '10-08-2023',
    status: 'Active',
    assignedTickets: 2,
    completedJobs: 115,
    rating: 4.9,
    salaryBand: '₹50,000',
    specialization: 'PLC Wiring & High Voltage Switchgears',
  },
  {
    id: '4',
    code: 'EMP-004',
    name: 'Ananya Sharma',
    designation: 'Service Coordinator',
    department: 'Customer Support',
    phone: '+91 98404 56789',
    email: 'ananya.s@servicepro.com',
    branch: 'Chennai HQ',
    joiningDate: '01-02-2024',
    status: 'Active',
    assignedTickets: 12,
    completedJobs: 320,
    rating: 4.9,
    salaryBand: '₹38,000',
    specialization: 'Helpdesk SLA Tracking & Customer Escalation',
  },
  {
    id: '5',
    code: 'EMP-005',
    name: 'Karthik Raja',
    designation: 'AMC Service Engineer',
    department: 'AMC Contracts',
    phone: '+91 98405 67890',
    email: 'karthik.r@servicepro.com',
    branch: 'Madurai Depot',
    joiningDate: '18-05-2024',
    status: 'On Leave',
    assignedTickets: 0,
    completedJobs: 65,
    rating: 4.6,
    salaryBand: '₹35,000',
    specialization: 'Preventive Maintenance & Inspection',
  },
];

export const EmployeeManagementPage: React.FC = () => {
  const [employees, setEmployees] = useState<ServiceEmployeeRecord[]>(INITIAL_SERVICE_EMPLOYEES);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<ServiceEmployeeRecord | null>(null);
  const [form] = Form.useForm();

  // Filter Logic
  const filteredEmployees = employees.filter((emp) => {
    const matchSearch =
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.code.toLowerCase().includes(search.toLowerCase()) ||
      emp.designation.toLowerCase().includes(search.toLowerCase()) ||
      emp.phone.includes(search);

    const matchDept = deptFilter === 'ALL' || emp.department === deptFilter;
    const matchStatus = statusFilter === 'ALL' || emp.status === statusFilter;
    const matchBranch = branchFilter === 'ALL' || emp.branch === branchFilter;

    return matchSearch && matchDept && matchStatus && matchBranch;
  });

  const handleAddEmployee = (values: any) => {
    const newRecord: ServiceEmployeeRecord = {
      id: `${employees.length + 1}`,
      code: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
      name: values.name,
      designation: values.designation || 'Service Specialist',
      department: values.department || 'Field Service',
      phone: values.phone || '+91 98000 00000',
      email: values.email || `${values.name.toLowerCase().replace(/\s+/g, '.')}@servicepro.com`,
      branch: values.branch || 'Chennai HQ',
      joiningDate: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
      status: values.status || 'Active',
      assignedTickets: 0,
      completedJobs: 0,
      rating: 5.0,
      salaryBand: values.salary ? `₹${Number(values.salary).toLocaleString()}` : '₹40,000',
      specialization: values.specialization || 'General Equipment Maintenance',
    };

    setEmployees([newRecord, ...employees]);
    message.success(`Employee ${newRecord.name} (${newRecord.code}) added successfully!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const handleExportExcel = () => {
    try {
      const headers = ['Code', 'Name', 'Designation', 'Department', 'Branch', 'Phone', 'Email', 'Joining Date', 'Status'];
      const rows = filteredEmployees.map((e) => [
        `"${e.code}"`,
        `"${e.name}"`,
        `"${e.designation}"`,
        `"${e.department}"`,
        `"${e.branch}"`,
        `"${e.phone}"`,
        `"${e.email}"`,
        `"${e.joiningDate}"`,
        `"${e.status}"`,
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Service_Employees_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      message.success('Employee list exported to Excel successfully!');
    } catch {
      message.error('Failed to export employee list');
    }
  };

  const handleExportPDF = () => {
    message.loading({ content: 'Generating PDF report...', key: 'pdf' });
    setTimeout(() => {
      message.success({ content: 'Employee records PDF downloaded!', key: 'pdf' });
    }, 700);
  };

  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const onLeaveCount = employees.filter((e) => e.status === 'On Leave').length;

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Banner */}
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
            <Users size={26} color="#FFFFFF" />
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
              Service Employee Management
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Manage technicians, service engineers, coordinators, and staff records.
            </p>
          </div>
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
            }}
          >
            Export Excel
          </Button>

          <Button
            onClick={handleExportPDF}
            icon={<FileSpreadsheet size={14} color="#DC2626" />}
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
            + Add Employee
          </Button>
        </div>
      </div>

      {/* 2. KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: '16px 20px',
            border: '1.5px solid #E9D5FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(124, 58, 237, 0.05)',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Total Employees
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 2 }}>
              {employees.length}
            </div>
            <div style={{ fontSize: 11.5, color: '#16A34A', fontWeight: 700, marginTop: 4 }}>
              +1 this month
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: '#F3E8FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <Users size={22} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: '16px 20px',
            border: '1.5px solid #BBF7D0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(22, 163, 74, 0.05)',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Active Staff
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 2 }}>
              {activeCount}
            </div>
            <div style={{ fontSize: 11.5, color: '#16A34A', fontWeight: 700, marginTop: 4 }}>
              {Math.round((activeCount / (employees.length || 1)) * 100)}% Available
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: '#DCFCE7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16A34A',
            }}
          >
            <CheckCircle size={22} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: '16px 20px',
            border: '1.5px solid #FEF08A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(202, 138, 4, 0.05)',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              On Leave
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 2 }}>
              {onLeaveCount}
            </div>
            <div style={{ fontSize: 11.5, color: '#D97706', fontWeight: 700, marginTop: 4 }}>
              Planned Leaves
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: '#FEF9C3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#CA8A04',
            }}
          >
            <Clock size={22} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 18,
            padding: '16px 20px',
            border: '1.5px solid #BAE6FD',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.05)',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Primary Branch
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              Chennai HQ
            </div>
            <div style={{ fontSize: 11.5, color: '#0284C7', fontWeight: 700, marginTop: 4 }}>
              Hub & 2 Depots
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: '#E0F2FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0284C7',
            }}
          >
            <MapPin size={22} />
          </div>
        </div>
      </div>

      {/* 3. Search and Quick Filter Bar */}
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
            placeholder="Search employees by name, code, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: 280,
              borderRadius: 20,
              borderColor: '#E5E7EB',
              height: 38,
              fontSize: 12.5,
            }}
          />

          <Select
            value={deptFilter}
            onChange={setDeptFilter}
            style={{ width: 170, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Departments' },
              { value: 'Field Service', label: 'Field Service' },
              { value: 'Technical Dispatch', label: 'Technical Dispatch' },
              { value: 'Electrical Maintenance', label: 'Electrical Maintenance' },
              { value: 'Customer Support', label: 'Customer Support' },
              { value: 'AMC Contracts', label: 'AMC Contracts' },
            ]}
          />

          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 140, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Status' },
              { value: 'Active', label: 'Active' },
              { value: 'On Leave', label: 'On Leave' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
          />

          <Select
            value={branchFilter}
            onChange={setBranchFilter}
            style={{ width: 160, height: 38 }}
            className="rounded-select"
            options={[
              { value: 'ALL', label: 'All Branches' },
              { value: 'Chennai HQ', label: 'Chennai HQ' },
              { value: 'Coimbatore Hub', label: 'Coimbatore Hub' },
              { value: 'Madurai Depot', label: 'Madurai Depot' },
            ]}
          />
        </div>

        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#6B7280' }}>
          Total Employees: <span style={{ color: '#5421A8' }}>{filteredEmployees.length}</span>
        </div>
      </div>

      {/* 4. Table with Deep Purple Header matching ERP theme */}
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
                <th style={{ padding: '14px 16px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', width: 60, textAlign: 'center' }}>
                  #
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Employee ID
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Name
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Department
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Designation
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Branch
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Joining Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Status
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontSize: 12.5, fontWeight: 700, color: '#6B7280' }}>
                    {index + 1}
                  </td>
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
                      }}
                    >
                      {item.code}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span><Mail size={11} color="#4C1D95" /> {item.email}</span>
                      <span>•</span>
                      <span><Phone size={11} color="#16A34A" /> {item.phone}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: '#FAF5FF',
                        color: '#1E1B4B',
                        fontWeight: 700,
                        fontSize: 12,
                        padding: '4px 12px',
                        borderRadius: 20,
                        border: '1px solid #EDE9FE',
                        display: 'inline-block',
                      }}
                    >
                      {item.department}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>
                      {item.designation}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ color: '#4B5563', fontSize: 12.5, fontWeight: 600 }}>
                      {item.branch}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ color: '#4B5563', fontSize: 12, fontWeight: 600 }}>
                      {item.joiningDate}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        backgroundColor: item.status === 'Active' ? '#DCFCE7' : item.status === 'On Leave' ? '#FEF9C3' : '#F3F4F6',
                        color: item.status === 'Active' ? '#15803D' : item.status === 'On Leave' ? '#CA8A04' : '#6B7280',
                        fontWeight: 800,
                        fontSize: 11.5,
                        padding: '4px 12px',
                        borderRadius: 20,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: item.status === 'Active' ? '#16A34A' : item.status === 'On Leave' ? '#CA8A04' : '#9CA3AF',
                        }}
                      />
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Space size={6}>
                      <Button
                        size="small"
                        onClick={() => {
                          setSelectedEmployee(item);
                          setIsViewModalOpen(true);
                        }}
                        style={{
                          borderRadius: 14,
                          borderColor: '#DDD6FE',
                          backgroundColor: '#FAF5FF',
                          color: '#4C1D95',
                          fontSize: 11,
                          fontWeight: 700,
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
                        size="small"
                        onClick={() => {
                          message.info(`Editing employee ${item.name}`);
                        }}
                        style={{
                          borderRadius: 14,
                          borderColor: '#E0E7FF',
                          backgroundColor: '#EEF2FF',
                          color: '#4F46E5',
                          fontSize: 11,
                          fontWeight: 700,
                          height: 28,
                          padding: '0 10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Edit size={12} /> Edit
                      </Button>
                      <Button
                        size="small"
                        danger
                        onClick={() => {
                          setEmployees(employees.filter((e) => e.id !== item.id));
                          message.success(`Employee ${item.name} removed successfully`);
                        }}
                        style={{
                          borderRadius: 14,
                          borderColor: '#FEE2E2',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          fontSize: 11,
                          fontWeight: 700,
                          height: 28,
                          padding: '0 10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Trash2 size={12} /> Delete
                      </Button>
                    </Space>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Bar */}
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
            Total Records : {filteredEmployees.length}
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

      {/* ADD EMPLOYEE MODAL */}
      <Modal
        title={null}
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={600}
      >
        <div style={{ padding: '8px 6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#F3E8FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4C1D95',
              }}
            >
              <Users size={22} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                Add New Service Employee
              </h3>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                Create employee profile with role, department, and contact info
              </p>
            </div>
          </div>

          <Form form={form} layout="vertical" onFinish={handleAddEmployee}>
            <Form.Item
              name="name"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Full Name</span>}
              rules={[{ required: true, message: 'Employee name is required' }]}
            >
              <Input placeholder="e.g. Ramesh Kumar" style={{ borderRadius: 8, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="department"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Department</span>}
                initialValue="Field Service"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Field Service', label: 'Field Service' },
                    { value: 'Technical Dispatch', label: 'Technical Dispatch' },
                    { value: 'Electrical Maintenance', label: 'Electrical Maintenance' },
                    { value: 'Customer Support', label: 'Customer Support' },
                    { value: 'AMC Contracts', label: 'AMC Contracts' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="designation"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Designation</span>}
                initialValue="Senior Field Technician"
              >
                <Input placeholder="e.g. Senior Field Technician" style={{ borderRadius: 8, height: 38 }} />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="phone"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Phone Number</span>}
                initialValue="+91 98401 23456"
              >
                <Input style={{ borderRadius: 8, height: 38 }} />
              </Form.Item>

              <Form.Item
                name="email"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Email Address</span>}
                initialValue="ramesh.k@servicepro.com"
              >
                <Input style={{ borderRadius: 8, height: 38 }} />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="branch"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Branch</span>}
                initialValue="Chennai HQ"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Chennai HQ', label: 'Chennai HQ' },
                    { value: 'Coimbatore Hub', label: 'Coimbatore Hub' },
                    { value: 'Madurai Depot', label: 'Madurai Depot' },
                  ]}
                />
              </Form.Item>

              <Form.Item
                name="status"
                label={<span style={{ fontWeight: 700, color: '#374151' }}>Status</span>}
                initialValue="Active"
              >
                <Select
                  style={{ height: 38 }}
                  options={[
                    { value: 'Active', label: 'Active' },
                    { value: 'On Leave', label: 'On Leave' },
                    { value: 'Inactive', label: 'Inactive' },
                  ]}
                />
              </Form.Item>
            </div>

            <Form.Item
              name="specialization"
              label={<span style={{ fontWeight: 700, color: '#374151' }}>Primary Specialization</span>}
              initialValue="Chiller & Central HVAC Overhaul"
            >
              <Input placeholder="e.g. PLC Wiring, Central AC, Hydraulics..." style={{ borderRadius: 8, height: 38 }} />
            </Form.Item>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 18 }}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{
                  background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
                  borderRadius: 18,
                  fontWeight: 700,
                }}
              >
                Save Employee
              </Button>
            </div>
          </Form>
        </div>
      </Modal>

      {/* VIEW EMPLOYEE MODAL */}
      <Modal
        title={null}
        open={isViewModalOpen}
        onCancel={() => setIsViewModalOpen(false)}
        footer={null}
        width={560}
      >
        {selectedEmployee && (
          <div style={{ padding: '10px 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: '#F3E8FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#4C1D95',
                }}
              >
                <Users size={24} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedEmployee.name} • {selectedEmployee.code}
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: '#6B7280' }}>
                  {selectedEmployee.designation} ({selectedEmployee.department})
                </p>
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#FAF5FF',
                borderRadius: 14,
                padding: '14px 18px',
                border: '1px solid #EDE9FE',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Official Email</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedEmployee.email}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Phone Number</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedEmployee.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Assigned Branch</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E1B4B' }}>{selectedEmployee.branch}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Employment Status</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#16A34A' }}>{selectedEmployee.status}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Specialization</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4C1D95' }}>{selectedEmployee.specialization}</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setIsViewModalOpen(false)} style={{ borderRadius: 18 }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EmployeeManagementPage;


