import React, { useEffect, useState } from 'react';
import { technicianService } from '../../services/technicianService';
import { workOrderService } from '../../services/workOrderService';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  App,
  Space,
  Tag,
} from 'antd';
import {
  HardHat,
  Eye,
  Star,
  Phone,
  Calendar,
  Wrench,
  Zap,
  Snowflake,
  ChevronLeft,
  ChevronRight,
  User,
  Plus,
} from 'lucide-react';
import { TbStarFilled } from 'react-icons/tb';

export interface TechnicianRecord {
  id: string;
  badgeCode: string;
  name: string;
  phone: string;
  specialization: string;
  specializationType: 'cnc' | 'voltage' | 'chillers' | 'general';
  experienceYears: number;
  rating: number;
  status: 'On Job' | 'Available' | 'On Leave';
  certifications?: string;
}

const INITIAL_TECHNICIANS: TechnicianRecord[] = [
  {
    id: '1',
    badgeCode: 'TECH-101',
    name: 'Murugan Selvam',
    phone: '+91 94432 88901',
    specialization: 'CNC Drives & Inverters',
    specializationType: 'cnc',
    experienceYears: 8,
    rating: 4.9,
    status: 'On Job',
    certifications: 'Siemens Certified Drive Specialist, Level 3 Inverter Troubleshooting',
  },
  {
    id: '2',
    badgeCode: 'TECH-102',
    name: 'Rajesh Kannan',
    phone: '+91 98421 88772',
    specialization: 'High Voltage Transformers & Switchgear',
    specializationType: 'voltage',
    experienceYears: 8,
    rating: 4.8,
    status: 'On Job',
    certifications: 'HV Safety Certified, Schneider Substation Testing Specialist',
  },
  {
    id: '3',
    badgeCode: 'TECH-103',
    name: 'Deepak Varma',
    phone: '+91 97929 44532',
    specialization: 'Chillers & HVAC Automation',
    specializationType: 'chillers',
    experienceYears: 5,
    rating: 4.7,
    status: 'Available',
    certifications: 'Carrier HVAC Systems Specialist, BMS Integration Tech',
  },
];

export const ServiceTechniciansPage: React.FC = () => {
  const { message } = App.useApp();
  const [technicians, setTechnicians] = useState<TechnicianRecord[]>([]);
  const [taskOverview, setTaskOverview] = useState<any[]>([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [searchEmployee, setSearchEmployee] = useState('');
  const [selectedEmpOverview, setSelectedEmpOverview] = useState<any | null>(null);
  const [empTasks, setEmpTasks] = useState<any[]>([]);
  const [empTasksLoading, setEmpTasksLoading] = useState(false);
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false);
  const [selectedTech, setSelectedTech] = useState<TechnicianRecord | null>(null);

  const fetchTaskOverview = async () => {
    setTaskLoading(true);
    setTaskError(null);
    try {
      const rows = await workOrderService.getEmployeeTaskOverview();
      setTaskOverview(Array.isArray(rows) ? rows : []);
    } catch {
      setTaskError('Failed to load employee task overview.');
    } finally {
      setTaskLoading(false);
    }
  };

  const handleOpenEmpDetails = async (emp: any) => {
    setSelectedEmpOverview(emp);
    setIsEmpModalOpen(true);
    setEmpTasksLoading(true);
    try {
      const tasks = await workOrderService.getEmployeeTasks(emp.employeeId);
      setEmpTasks(Array.isArray(tasks) ? tasks : []);
    } catch {
      setEmpTasks([]);
    } finally {
      setEmpTasksLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskOverview();
    technicianService.getAll().then((list) => {
      if (Array.isArray(list)) {
        setTechnicians(
          list.map((t: any) => ({
            id: String(t.id),
            badgeCode: t.badgeCode || 'TECH-001',
            name: t.employee
              ? `${t.employee.firstName || ''} ${t.employee.lastName || ''}`.trim()
              : 'Technician',
            phone: t.employee?.phone || '-',
            specialization: t.specialization || 'General',
            specializationType: 'general',
            experienceYears: Number(t.experienceYears || 0),
            rating: Number(t.rating || 5.0),
            status: (t.status as any) || 'Available',
            certifications: t.certifications || '',
          }))
        );
      }
    }).catch(() => {});
  }, []);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleCreateNew = (values: any) => {
    const nextSeq = String(100 + technicians.length + 1);
    const newRecord: TechnicianRecord = {
      id: String(Date.now()),
      badgeCode: `TECH-${nextSeq}`,
      name: values.name,
      phone: values.phone || '+91 98000 00000',
      specialization: values.specialization || 'Industrial Automation',
      specializationType: 'general',
      experienceYears: Number(values.experienceYears) || 3,
      rating: 4.8,
      status: values.status || 'Available',
      certifications: values.certifications || 'General Certified Technical Engineer',
    };

    setTechnicians([...technicians, newRecord]);
    message.success(`Technician ${newRecord.name} added successfully!`);
    setIsAddModalOpen(false);
    form.resetFields();
  };

  const renderSpecialization = (item: TechnicianRecord) => {
    let icon = <Wrench size={14} color="#4C1D95" />;
    if (item.specializationType === 'voltage') {
      icon = <Zap size={14} color="#4C1D95" />;
    } else if (item.specializationType === 'chillers') {
      icon = <Snowflake size={14} color="#2563EB" />;
    }

    return (
      <span
        style={{
          backgroundColor: '#F5F3FF',
          color: '#4C1D95',
          fontSize: 12,
          fontWeight: 700,
          padding: '6px 14px',
          borderRadius: 16,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          border: '1px solid #EDE9FE',
        }}
      >
        {icon}
        {item.specialization}
      </span>
    );
  };

  const renderStatus = (status: TechnicianRecord['status']) => {
    if (status === 'On Job') {
      return (
        <span
          style={{
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            fontWeight: 700,
            fontSize: 11.5,
            padding: '4px 12px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #BBF7D0',
          }}
        >
          <span style={{ fontSize: 9, color: '#16A34A' }}>â—</span> On Job
        </span>
      );
    }
    if (status === 'Available') {
      return (
        <span
          style={{
            backgroundColor: '#DCFCE7',
            color: '#15803D',
            fontWeight: 700,
            fontSize: 11.5,
            padding: '4px 12px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #BBF7D0',
          }}
        >
          <span style={{ fontSize: 9, color: '#16A34A' }}>â—</span> Available
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#FEE2E2',
          color: '#DC2626',
          fontWeight: 700,
          fontSize: 11.5,
          padding: '4px 12px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #FECACA',
        }}
      >
        <span style={{ fontSize: 9, color: '#DC2626' }}>â—</span> On Leave
      </span>
    );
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
            <HardHat size={22} color="#FFFFFF" />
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
              Field Service Technicians & Engineers
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Roster, certifications, skill matrices, and live field availability.
            </p>
          </div>
        </div>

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
          Add Technician
        </Button>
      </div>


      {/* Add Technician Modal */}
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
              <HardHat size={16} color="#4C1D95" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Add Field Technician
            </span>
          </div>
        }
        open={isAddModalOpen}
        onCancel={() => {
          setIsAddModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNew}
          initialValues={{
            status: 'Available',
            experienceYears: 5,
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Technician Name</span>}
            rules={[{ required: true, message: 'Please enter technician name' }]}
          >
            <Input placeholder="e.g. Murugan Selvam" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="phone"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Phone Number</span>}
            rules={[{ required: true, message: 'Please enter phone number' }]}
          >
            <Input placeholder="+91 94432 88901" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="specialization"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Technical Specialization</span>}
            rules={[{ required: true, message: 'Please enter specialization' }]}
          >
            <Input placeholder="e.g. CNC Drives & Inverters" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="experienceYears"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Years of Experience</span>}
            >
              <Input type="number" placeholder="8" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Available', value: 'Available' },
                  { label: 'On Job', value: 'On Job' },
                  { label: 'On Leave', value: 'On Leave' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="certifications"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Certifications & Skills</span>}
          >
            <Input.TextArea rows={2} placeholder="Relevant engineering certificates..." style={{ borderRadius: 10 }} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setIsAddModalOpen(false)} style={{ borderRadius: 18 }}>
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
              Save Technician
            </Button>
          </div>
        </Form>
      </Modal>

      {/* View Details Modal */}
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
              {selectedTech?.badgeCode}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Technician Profile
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
        width={480}
      >
        {selectedTech && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Name:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedTech.name}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Contact Phone:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedTech.phone}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Specialization:</span>
              <span>{renderSpecialization(selectedTech)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Experience:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedTech.experienceYears} Years</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Rating:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <TbStarFilled size={13} color="#F59E0B" /> {selectedTech.rating}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span>{renderStatus(selectedTech.status)}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Certifications:
              </span>
              <div
                style={{
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 10,
                  padding: '10px 14px',
                  color: '#374151',
                  fontSize: 12,
                  lineHeight: 1.4,
                }}
              >
                {selectedTech.certifications}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Employee-wise Task Tracking */}
      <div
        style={{
          marginTop: 24,
          borderRadius: 20,
          backgroundColor: '#FFFFFF',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid #ECE8F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
            Employee-wise Task Tracking
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Input
              placeholder="Search employee..."
              value={searchEmployee}
              onChange={(e) => setSearchEmployee(e.target.value)}
              style={{ width: 200, borderRadius: 10 }}
              allowClear
            />
            <Button onClick={fetchTaskOverview} loading={taskLoading} style={{ borderRadius: 10, fontWeight: 600 }}>
              Refresh
            </Button>
            <span style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>
              {taskOverview.length} Employees
            </span>
          </div>
        </div>
        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Employee ID</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Employee Name</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Department</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Experience</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Rating</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Total</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Pending</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Accepted</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Working</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Completed</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Current Task</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Progress</th>
              </tr>
            </thead>
            <tbody>
              {taskLoading ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: '24px 0', color: '#6B7280' }}>
                    Loading employee task data...
                  </td>
                </tr>
              ) : taskError ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: '24px 0', color: '#DC2626' }}>
                    {taskError}
                  </td>
                </tr>
              ) : taskOverview.filter((emp) =>
                !searchEmployee.trim() ||
                emp.employeeName?.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                emp.employeeCode?.toLowerCase().includes(searchEmployee.toLowerCase())
              ).length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: '24px 0', color: '#6B7280' }}>
                    No employee task data found.
                  </td>
                </tr>
              ) : (
                taskOverview
                  .filter((emp) =>
                    !searchEmployee.trim() ||
                    emp.employeeName?.toLowerCase().includes(searchEmployee.toLowerCase()) ||
                    emp.employeeCode?.toLowerCase().includes(searchEmployee.toLowerCase())
                  )
                  .map((emp, idx) => {
                  const tech = technicians.find(
                    (t) => t.id === emp.employeeId || t.name === emp.employeeName
                  );
                  return (
                  <tr
                    key={emp.employeeId}
                    style={{
                      borderBottom: '1px solid #F3F4F6',
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    }}
                  >
                    <td
                      onClick={() => handleOpenEmpDetails(emp)}
                      style={{ padding: '12px 14px', fontSize: 12.5, fontWeight: 700, color: '#4C1D95', cursor: 'pointer' }}
                    >
                      {emp.employeeCode || '-'}
                    </td>
                    <td
                      onClick={() => handleOpenEmpDetails(emp)}
                      style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: '#1E1B4B', cursor: 'pointer' }}
                    >
                      {emp.employeeName}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#475569' }}>
                      {emp.department}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#374151', fontWeight: 600 }}>
                      {tech ? `${tech.experienceYears} Years` : '-'}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#1E1B4B', fontWeight: 700 }}>
                      {tech ? `★ ${tech.rating.toFixed(1)}` : '-'}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700 }}>{emp.totalAssigned}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#D97706', fontWeight: 700 }}>{emp.pending}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#059669', fontWeight: 700 }}>{emp.accepted}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#2563EB', fontWeight: 700 }}>{emp.currentlyWorking}</td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#16A34A', fontWeight: 700 }}>{emp.completed}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#1E293B' }}>
                      {emp.currentWorkOrderId ? `${emp.currentWorkOrderId} â€“ ${emp.currentServiceName || ''} (${emp.currentCustomer || ''})` : '-'}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12.5, fontWeight: 700, color: '#4C1D95' }}>
                      {emp.currentWorkOrderId ? `${emp.currentProgress}%` : '-'}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Task Details Modal */}
      <Modal
        title={
          <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
            Employee Task Details – {selectedEmpOverview?.employeeName || ''}
          </span>
        }
        open={isEmpModalOpen}
        onCancel={() => {
          setIsEmpModalOpen(false);
          setSelectedEmpOverview(null);
          setEmpTasks([]);
        }}
        footer={null}
        width={900}
      >
        {selectedEmpOverview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, padding: 12, background: '#FAF9FE', borderRadius: 12, border: '1px solid #ECE8F6' }}>
              <div><strong>Employee ID:</strong> {selectedEmpOverview.employeeCode || '-'}</div>
              <div><strong>Name:</strong> {selectedEmpOverview.employeeName}</div>
              <div><strong>Department:</strong> {selectedEmpOverview.department}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
              <div style={{ padding: 10, borderRadius: 10, background: '#F3E8FF', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#4C1D95', fontWeight: 700 }}>Total</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>{selectedEmpOverview.totalAssigned}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: '#FEF3C7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#D97706', fontWeight: 700 }}>Pending</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#92400E' }}>{selectedEmpOverview.pending}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: '#D1FAE5', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#059669', fontWeight: 700 }}>Accepted</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#065F46' }}>{selectedEmpOverview.accepted}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: '#DBEAFE', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#2563EB', fontWeight: 700 }}>In Progress</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#1E40AF' }}>{selectedEmpOverview.currentlyWorking}</div>
              </div>
              <div style={{ padding: 10, borderRadius: 10, background: '#DCFCE7', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>Completed</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#166534' }}>{selectedEmpOverview.completed}</div>
              </div>
            </div>
            <Table
              loading={empTasksLoading}
              dataSource={empTasks}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 5 }}
              scroll={{ x: 750 }}
              columns={[
                { title: 'Work Order ID', dataIndex: 'orderNumber', key: 'orderNumber' },
                { title: 'Service Name', dataIndex: 'description', key: 'description' },
                { title: 'Customer', dataIndex: 'customerSite', key: 'customerSite' },
                { title: 'Priority', dataIndex: 'priority', key: 'priority' },
                { title: 'Progress', dataIndex: 'progress', key: 'progress', render: (v: number) => `${v ?? 0}%` },
                { title: 'Status', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'COMPLETED' ? 'green' : s === 'IN_PROGRESS' ? 'blue' : 'orange'}>{s}</Tag> },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceTechniciansPage;

