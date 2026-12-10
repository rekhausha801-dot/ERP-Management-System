import React, { useEffect, useState } from 'react';
import { workOrderService } from '../../services/workOrderService';
import { apiClient } from '../../services/apiClient';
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
  Dropdown,
} from 'antd';
import {
  HardHat,
  Search,
  Filter,
  Plus,
  Eye,
  CheckCircle,
  Clock,
  Briefcase,
  Wrench,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MapPin,
  User,
  Calendar,
} from 'lucide-react';

export interface FieldJobRecord {
  id: string;
  jobNumber: string;
  ticketReference: string;
  clientName: string;
  siteLocation: string;
  scheduledDate: string;
  scheduledTime: string;
  technicianName: string;
  jobType: 'Repair' | 'Inspection' | 'Installation' | 'Maintenance';
  status: 'Scheduled' | 'Assigned' | 'Accepted' | 'In Progress' | 'Completed' | 'Pending';
  progress?: number;
  scopeNotes?: string;
}

const INITIAL_JOBS: FieldJobRecord[] = [];

export const ServiceJobsPage: React.FC = () => {
  const { message } = App.useApp();
  const [jobList, setJobList] = useState<FieldJobRecord[]>(INITIAL_JOBS);
  const [searchText, setSearchText] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<FieldJobRecord | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
  const [form] = Form.useForm();

  const fetchEmployees = () => {
    apiClient.get<any>('/employees', { params: { limit: 100 } }).then((res) => {
      const raw =
        res.data?.data?.items ||
        res.data?.data?.employees ||
        res.data?.data ||
        res.data?.items ||
        res.data ||
        [];
      if (Array.isArray(raw)) {
        setEmployees(
          raw.map((e: any) => ({
            id: e.id,
            name: `${e.firstName || ''} ${e.lastName || ''}`.trim() || e.email || e.employeeCode || 'Employee',
          }))
        );
      }
    }).catch(() => {});
  };

  useEffect(() => {
    fetchEmployees();
    workOrderService.getAll({ limit: 100 }).then((list) => {
      if (Array.isArray(list)) {
        const mapped: FieldJobRecord[] = list.map((wo: any) => ({
          id: wo.id,
          jobNumber: wo.orderNumber || `WO-${String(wo.id).slice(-4).toUpperCase()}`,
          ticketReference: wo.serviceRequest?.requestNumber || '-',
          clientName: wo.customerSite || wo.serviceRequest?.customerName || 'Customer Site',
          siteLocation: wo.serviceRequest?.location || wo.customerSite || '-',
          scheduledDate: wo.scheduledDate ? wo.scheduledDate.split('T')[0] : (wo.orderDate ? wo.orderDate.split('T')[0] : '-'),
          scheduledTime: '10:00',
          technicianName: wo.employeeName || 'Assigned Technician',
          jobType: 'Repair',
          status:
            wo.status === 'COMPLETED' || (wo.progress ?? 0) >= 100
              ? 'Completed'
              : wo.status === 'IN_PROGRESS'
              ? 'In Progress'
              : wo.status === 'ACCEPTED'
              ? 'Accepted'
              : wo.status === 'ASSIGNED'
              ? 'Assigned'
              : 'Pending',
          progress: wo.progress ?? 0,
          scopeNotes: wo.description || wo.notes || '',
        }));
        setJobList(mapped);
      }
    }).catch(() => {});
  }, []);

  const handleCreateNew = async (values: any) => {
    try {
      const matchedEmp = employees.find((e) => e.id === values.employeeId);
      const created = await workOrderService.create({
        employeeId: values.employeeId,
        customerSite: values.clientName,
        orderDate: new Date().toISOString().split('T')[0],
        scheduledDate: values.scheduledDate || new Date().toISOString().split('T')[0],
        priority: 'MEDIUM',
        description: values.scopeNotes || values.jobType || 'Field service work order',
        notes: values.siteLocation,
      });
      const newRecord: FieldJobRecord = {
        id: created?.id || String(Date.now()),
        jobNumber: created?.orderNumber || `WO-${Date.now().toString().slice(-4)}`,
        ticketReference: values.ticketReference || 'TCK-2026-704',
        clientName: values.clientName,
        siteLocation: values.siteLocation || 'Industrial Complex, Chennai',
        scheduledDate: values.scheduledDate || '2026-11-18',
        scheduledTime: values.scheduledTime || '10:00',
        technicianName: matchedEmp?.name || values.technicianName || 'Assigned Technician',
        jobType: values.jobType || 'Repair',
        status: values.status || 'Scheduled',
        scopeNotes: values.scopeNotes || 'Field service dispatched per client order.',
      };
      setJobList([newRecord, ...jobList]);
      message.success(`Work Order ${newRecord.jobNumber} dispatched successfully!`);
      setIsModalOpen(false);
      form.resetFields();
    } catch {
      message.error('Failed to dispatch Work Order. Please ensure you are logged in.');
    }
  };

  const filteredRecords = jobList.filter(
    (item) =>
      item.jobNumber.toLowerCase().includes(searchText.toLowerCase()) ||
      item.ticketReference.toLowerCase().includes(searchText.toLowerCase()) ||
      item.clientName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.siteLocation.toLowerCase().includes(searchText.toLowerCase()) ||
      item.technicianName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.jobType.toLowerCase().includes(searchText.toLowerCase()) ||
      item.status.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderStatusBadge = (status: FieldJobRecord['status']) => {
    switch (status) {
      case 'Accepted':
        return (
          <span
            style={{
              backgroundColor: '#DCFCE7',
              color: '#15803D',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #BBF7D0',
            }}
          >
            <CheckCircle size={12} /> Accepted
          </span>
        );
      case 'Assigned':
        return (
          <span
            style={{
              backgroundColor: '#DBEAFE',
              color: '#1D4ED8',
              fontWeight: 700,
              fontSize: 11,
              padding: '4px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: '1px solid #BFDBFE',
            }}
          >
            <User size={12} /> Assigned
          </span>
        );
      case 'Scheduled':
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
            <CheckCircle size={12} /> Scheduled
          </span>
        );
      case 'In Progress':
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
            <Clock size={12} /> In Progress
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
      case 'Pending':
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
            <Clock size={12} /> Pending
          </span>
        );
      default:
        return null;
    }
  };

  const renderJobTypeBadge = (jobType: FieldJobRecord['jobType']) => {
    switch (jobType) {
      case 'Repair':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DBEAFE',
            }}
          >
            <Wrench size={11} /> Repair
          </span>
        );
      case 'Inspection':
        return (
          <span
            style={{
              backgroundColor: '#FAF5FF',
              color: '#4C1D95',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #F3E8FF',
            }}
          >
            <Search size={11} /> Inspection
          </span>
        );
      case 'Maintenance':
        return (
          <span
            style={{
              backgroundColor: '#F0FDF4',
              color: '#16A34A',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #DCFCE7',
            }}
          >
            <CheckCircle size={11} /> Maintenance
          </span>
        );
      case 'Installation':
        return (
          <span
            style={{
              backgroundColor: '#FFFBEB',
              color: '#D97706',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 14,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              border: '1px solid #FEF3C7',
            }}
          >
            <Plus size={11} /> Installation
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
              Field Job Management & Work Orders
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Dispatch and verify on-site customer service work orders.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Search & Controls Bar */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 280 }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 320,
            }}
          >
            <Search
              size={15}
              color="#9CA3AF"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}
            />
            <Input
              placeholder="Search jobs..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                borderRadius: 22,
                paddingLeft: 38,
                backgroundColor: '#FFFFFF',
                borderColor: '#ECE8F6',
                height: 40,
                fontSize: 13,
                boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              }}
            />
          </div>

          <Button
            icon={<Filter size={14} color="#4C1D95" />}
            style={{
              borderRadius: 22,
              fontWeight: 600,
              fontSize: 13,
              borderColor: '#ECE8F6',
              color: '#4C1D95',
              height: 40,
              padding: '0 18px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            Advanced Filters
          </Button>
        </div>

        <Button
          type="primary"
          icon={<Plus size={15} />}
          onClick={() => setIsModalOpen(true)}
          style={{
            background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
            borderColor: '#5421A8',
            borderRadius: 22,
            fontWeight: 800,
            height: 40,
            padding: '0 20px',
            boxShadow: '0 4px 14px rgba(84, 33, 168, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
          }}
        >
          Create Work Order
        </Button>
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
        <div
          style={{
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            borderBottom: '1px solid #ECE8F6',
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Wrench size={18} color="#4C1D95" />
            <span style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              Assigned Service Works
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Input
              placeholder="Search by Service ID, Customer..."
              prefix={<Search size={14} color="#6B7280" />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                width: 240,
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            />
            <Button
              onClick={() => setIsModalOpen(true)}
              style={{
                backgroundColor: '#5B21B6',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 10,
                fontWeight: 700,
                height: 34,
                padding: '0 16px',
              }}
            >
              Assign Work
            </Button>
          </div>
        </div>

        <div style={{ overflowX: 'auto', width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF' }}>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>#</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Service ID</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Service Name</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Customer / Site</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Employee</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Assigned Date</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Scheduled Date</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Priority</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Status</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700 }}>Progress</th>
                <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 700, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: '36px 0', color: '#6B7280' }}>
                    No matching work orders found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, index) => {
                  const progressPct =
                    item.progress !== undefined
                      ? item.progress
                      : item.status === 'Completed'
                      ? 100
                      : item.status === 'In Progress'
                      ? 50
                      : 0;
                  const priorityLabel =
                    item.jobType === 'Repair'
                      ? 'High'
                      : item.jobType === 'Maintenance'
                      ? 'Low'
                      : 'Medium';
                  const priorityStyle =
                    priorityLabel === 'High'
                      ? { bg: '#FEE2E2', color: '#DC2626' }
                      : priorityLabel === 'Low'
                      ? { bg: '#DCFCE7', color: '#16A34A' }
                      : { bg: '#FEF3C7', color: '#D97706' };

                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid #F3F4F6',
                        backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: '#374151' }}>
                        {index + 1}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 700, color: '#1E1B4B', whiteSpace: 'nowrap' }}>
                        {item.jobNumber}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: '#1F2937' }}>
                        {item.jobType}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <div style={{ fontWeight: 600, color: '#1E1B4B', fontSize: 13 }}>{item.clientName}</div>
                        <div style={{ color: '#6B7280', fontSize: 11 }}>{item.siteLocation}</div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 13, color: '#374151', fontWeight: 500 }}>
                        {item.technicianName}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#374151', whiteSpace: 'nowrap' }}>
                        {item.scheduledDate}
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 12.5, color: '#374151', whiteSpace: 'nowrap' }}>
                        {item.scheduledDate}
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: 14,
                            backgroundColor: priorityStyle.bg,
                            color: priorityStyle.color,
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          {priorityLabel}
                        </span>
                      </td>
                      <td style={{ padding: '12px 14px' }}>
                        {renderStatusBadge(item.status)}
                      </td>
                      <td style={{ padding: '12px 14px', minWidth: 110 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 6, borderRadius: 4, backgroundColor: '#EDE9FE', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${progressPct}%`,
                                height: '100%',
                                backgroundColor: progressPct === 100 ? '#16A34A' : '#10B981',
                                borderRadius: 4,
                              }}
                            />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#1E1B4B', minWidth: 32 }}>
                            {progressPct}%
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedJob(item);
                              setIsViewModalOpen(true);
                            }}
                            style={{
                              borderRadius: 8,
                              border: 'none',
                              color: '#FFFFFF',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: '#5B21B6',
                            }}
                          >
                            <Eye size={12} /> View
                          </Button>
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedJob(item);
                              setIsViewModalOpen(true);
                            }}
                            style={{
                              borderRadius: 8,
                              border: 'none',
                              color: '#FFFFFF',
                              fontSize: 11.5,
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '0 10px',
                              height: 28,
                              backgroundColor: item.status === 'Scheduled' ? '#059669' : '#38BDF8',
                            }}
                          >
                            {item.status === 'Scheduled' ? 'Start' : 'Update'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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

      {/* Create Work Order Modal */}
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
              Dispatch On-Site Work Order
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
            jobType: 'Repair',
            status: 'Scheduled',
            technicianName: 'Murugan Selvam',
          }}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="clientName"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Customer / Client Name</span>}
            rules={[{ required: true, message: 'Please enter client name' }]}
          >
            <Input placeholder="e.g. Apex Precision Tools Ltd" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <Form.Item
            name="siteLocation"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Site Location / Address</span>}
            rules={[{ required: true, message: 'Please enter site location' }]}
          >
            <Input placeholder="e.g. Plot 4B, Ambattur Industrial Estate, Chennai" style={{ borderRadius: 10, height: 38 }} />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="ticketReference"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Ticket Reference</span>}
            >
              <Input placeholder="e.g. TCK-2026-701" style={{ borderRadius: 10, height: 38 }} />
            </Form.Item>

            <Form.Item
              name="jobType"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Job Type</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Repair', value: 'Repair' },
                  { label: 'Inspection', value: 'Inspection' },
                  { label: 'Maintenance', value: 'Maintenance' },
                  { label: 'Installation', value: 'Installation' },
                ]}
              />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item
              name="employeeId"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Technician Dispatched</span>}
            >
              <Select
                placeholder="Select Employee"
                style={{ height: 38 }}
                options={employees.map((e) => ({ label: e.name, value: e.id }))}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={<span style={{ fontWeight: 700, fontSize: 12 }}>Status</span>}
            >
              <Select
                style={{ height: 38 }}
                options={[
                  { label: 'Scheduled', value: 'Scheduled' },
                  { label: 'In Progress', value: 'In Progress' },
                  { label: 'Completed', value: 'Completed' },
                  { label: 'Pending', value: 'Pending' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="scopeNotes"
            label={<span style={{ fontWeight: 700, fontSize: 12 }}>Scope of Work / Instructions</span>}
          >
            <Input.TextArea
              rows={3}
              placeholder="Instructions for technician on-site..."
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
              Dispatch Work Order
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
              {selectedJob?.jobNumber}
            </span>
            <span style={{ fontWeight: 800, fontSize: 16, color: '#1E1B4B' }}>
              Work Order Details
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
        width={520}
      >
        {selectedJob && (
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Client:</span>
              <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{selectedJob.clientName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Site Location:</span>
              <span style={{ fontWeight: 700, color: '#374151', fontSize: 12 }}>{selectedJob.siteLocation}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Ticket Reference:</span>
              <span style={{ fontWeight: 700, color: '#4C1D95', fontSize: 12 }}>{selectedJob.ticketReference}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Scheduled Timing:</span>
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 12 }}>{selectedJob.scheduledDate} {selectedJob.scheduledTime}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Technician:</span>
              <span style={{ fontWeight: 700, color: '#1E1B4B', fontSize: 12.5 }}>{selectedJob.technicianName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Job Type:</span>
              <span>{renderJobTypeBadge(selectedJob.jobType)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F3F4F6', paddingBottom: 8 }}>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600 }}>Status:</span>
              <span>{renderStatusBadge(selectedJob.status)}</span>
            </div>
            <div>
              <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Scope Notes / Instructions:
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
                {selectedJob.scopeNotes}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ServiceJobsPage;

