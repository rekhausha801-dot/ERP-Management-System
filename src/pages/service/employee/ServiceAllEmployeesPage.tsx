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
  message,
} from 'antd';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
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
  Wrench,
  UserCheck,
  Building2,
  HardHat,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
  assignedTickets: number;
  completedJobs: number;
  rating: number;
  salaryBand: string;
  specialization: string;
}

export const SERVICE_ONLY_EMPLOYEES: ServiceEmployeeRecord[] = [
  {
    id: '1',
    code: 'SRV-001',
    name: 'Ramesh Kumar',
    designation: 'Senior Field Technician',
    department: 'Field Service',
    phone: '+91 98401 23456',
    email: 'ramesh.service@abctraders.com',
    branch: 'Chennai HQ',
    joiningDate: '21-11-2023',
    status: 'Active',
    assignedTickets: 4,
    completedJobs: 142,
    rating: 4.8,
    salaryBand: '₹45,000',
    specialization: 'Central AC, Chillers & Compressors',
  },
  {
    id: '2',
    code: 'SRV-002',
    name: 'Suresh Babu',
    designation: 'Workshop Overhaul Mechanic',
    department: 'Workshop & Repairs',
    phone: '+91 98402 34567',
    email: 'suresh.babu@abctraders.com',
    branch: 'Chennai Guindy Workshop',
    joiningDate: '15-02-2024',
    status: 'Active',
    assignedTickets: 2,
    completedJobs: 98,
    rating: 4.6,
    salaryBand: '₹38,000',
    specialization: 'Motor Rewinding, Lathe & Valve Fitting',
  },
  {
    id: '3',
    code: 'SRV-003',
    name: 'Karthik V.',
    designation: 'HVAC & Refrigeration Specialist',
    department: 'HVAC & Diagnostics',
    phone: '+91 98403 45678',
    email: 'karthik.v@abctraders.com',
    branch: 'Coimbatore Hub',
    joiningDate: '10-06-2023',
    status: 'Active',
    assignedTickets: 3,
    completedJobs: 165,
    rating: 4.9,
    salaryBand: '₹52,000',
    specialization: 'VRV/VRF Systems, Duct Inverters',
  },
  {
    id: '4',
    code: 'SRV-004',
    name: 'Dinesh Raja',
    designation: 'Field Service Engineer',
    department: 'Field Service',
    phone: '+91 98404 56789',
    email: 'dinesh.raja@abctraders.com',
    branch: 'Madurai Depot',
    joiningDate: '01-08-2024',
    status: 'On Leave',
    assignedTickets: 0,
    completedJobs: 44,
    rating: 4.5,
    salaryBand: '₹34,000',
    specialization: 'Emergency Breakdown & Electrical Panels',
  },
  {
    id: '5',
    code: 'SRV-005',
    name: 'Vijay Anand',
    designation: 'AMC Maintenance Supervisor',
    department: 'AMC & Contracts',
    phone: '+91 98405 67890',
    email: 'vijay.anand@abctraders.com',
    branch: 'Chennai HQ',
    joiningDate: '18-03-2022',
    status: 'Active',
    assignedTickets: 5,
    completedJobs: 230,
    rating: 4.9,
    salaryBand: '₹58,000',
    specialization: 'Quarterly Preventive Maintenance, SLA Audits',
  },
  {
    id: '6',
    code: 'SRV-006',
    name: 'Meena Kumari',
    designation: 'Service Helpdesk Coordinator',
    department: 'Service Helpdesk',
    phone: '+91 98406 78901',
    email: 'meena.support@abctraders.com',
    branch: 'Chennai HQ',
    joiningDate: '05-01-2024',
    status: 'Active',
    assignedTickets: 12,
    completedJobs: 310,
    rating: 4.7,
    salaryBand: '₹32,000',
    specialization: 'Ticket Dispatch, Customer ETA Updates',
  },
];

export const ServiceAllEmployeesPage: React.FC = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<ServiceEmployeeRecord[]>(SERVICE_ONLY_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [drawerEmployee, setDrawerEmployee] = useState<ServiceEmployeeRecord | null>(null);

  const filtered = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || emp.department === selectedDept;
    const matchesStatus = selectedStatus === 'ALL' || emp.status === selectedStatus;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '16px 20px',
      backgroundColor: '#F8F9FE',
      minHeight: '100vh',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* 1. HERO HEADER BANNER */}
      <div style={{
        borderRadius: 24,
        padding: '24px 30px',
        background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
        border: '1px solid #ECE8F6',
        boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
          }}>
            <Users size={28} />
          </div>
          <div>
            <h1 style={{
              fontSize: 24,
              fontWeight: 900,
              color: '#1E1B4B',
              margin: 0,
              letterSpacing: '-0.3px',
            }}>
              Service Team & Employees
            </h1>
            <p style={{
              fontSize: 13,
              color: '#6B7280',
              margin: '4px 0 0 0',
              fontWeight: 600,
            }}>
              Manage active technicians, field engineers, workshop mechanics, and service coordinators.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/services/employee/add')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 13,
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(117, 68, 214, 0.35)',
          }}
        >
          <Plus size={16} />
          Add Service Employee
        </button>
      </div>

      {/* 2. STATS CARDS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16,
      }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Service Technicians
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>
              {employees.length}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#15803D', marginTop: 4 }}>
              100% Dedicated to Service
            </div>
          </div>
          <div style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: '#EDE9FE', color: '#7544D6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HardHat size={22} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Active on Field
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#15803D', marginTop: 4 }}>
              5
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#15803D', marginTop: 4 }}>
              Handling service jobs
            </div>
          </div>
          <div style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: '#DCFCE7', color: '#15803D', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UserCheck size={22} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Jobs Completed (Month)
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#7544D6', marginTop: 4 }}>
              480
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#7544D6', marginTop: 4 }}>
              ↑ 12% team productivity
            </div>
          </div>
          <div style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: '#EDE9FE', color: '#7544D6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Wrench size={22} />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 20,
          padding: '18px 20px',
          border: '1px solid #ECE8F6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Avg Customer Rating
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', marginTop: 4 }}>
              4.75 ★
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#D97706', marginTop: 4 }}>
              High SLA satisfaction
            </div>
          </div>
          <div style={{ width: 46, height: 46, borderRadius: '50%', backgroundColor: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award size={22} />
          </div>
        </div>
      </div>

      {/* 3. MAIN TABLE CARD */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.03)',
      }}>
        {/* Table Filter Bar */}
        <div style={{
          padding: '14px 20px',
          background: 'linear-gradient(135deg, #7544D6 0%, #6335C2 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <HardHat size={20} />
            <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
              Service Personnel Roster
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: 10,
              padding: '6px 12px',
              gap: 8,
              width: 240,
            }}>
              <Search size={14} color="#9CA3AF" />
              <input
                type="text"
                placeholder="Search technician, skill, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: 12.5,
                  width: '100%',
                  color: '#1E1B4B',
                }}
              />
            </div>

            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: '6px 12px',
                border: 'none',
                outline: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Departments</option>
              <option value="Field Service">Field Service</option>
              <option value="Workshop & Repairs">Workshop & Repairs</option>
              <option value="HVAC & Diagnostics">HVAC & Diagnostics</option>
              <option value="AMC & Contracts">AMC & Contracts</option>
              <option value="Service Helpdesk">Service Helpdesk</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 10,
                padding: '6px 12px',
                border: 'none',
                outline: 'none',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#374151',
                cursor: 'pointer',
              }}
            >
              <option value="ALL">All Status</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 13,
            fontFamily: "'Inter', sans-serif",
          }}>
            <thead>
              <tr style={{
                background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                <th style={{ padding: '14px 18px' }}>Staff ID</th>
                <th style={{ padding: '14px 18px' }}>Employee Name</th>
                <th style={{ padding: '14px 18px' }}>Designation & Dept</th>
                <th style={{ padding: '14px 18px' }}>Specialization</th>
                <th style={{ padding: '14px 18px' }}>Contact</th>
                <th style={{ padding: '14px 18px' }}>Active Tickets</th>
                <th style={{ padding: '14px 18px' }}>Rating</th>
                <th style={{ padding: '14px 18px' }}>Status</th>
                <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr
                  key={emp.id}
                  style={{
                    borderBottom: '1px solid #F3F1F8',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAF9FD')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#7544D6' }}>
                    {emp.code}
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>
                    {emp.name}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 600, color: '#1E1B4B' }}>{emp.designation}</div>
                    <div style={{ fontSize: 11.5, color: '#6B7280' }}>{emp.department} • {emp.branch}</div>
                  </td>
                  <td style={{ padding: '14px 18px', color: '#4B5563', fontSize: 12 }}>
                    <span style={{
                      backgroundColor: '#F3F4F6',
                      padding: '3px 8px',
                      borderRadius: 6,
                      display: 'inline-block',
                      maxWidth: 220,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {emp.specialization}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', fontSize: 12, color: '#6B7280' }}>
                    <div>{emp.phone}</div>
                    <div style={{ fontSize: 11, color: '#9CA3AF' }}>{emp.email}</div>
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 800, color: emp.assignedTickets > 0 ? '#7544D6' : '#9CA3AF' }}>
                    {emp.assignedTickets} Jobs
                  </td>
                  <td style={{ padding: '14px 18px', fontWeight: 700, color: '#D97706' }}>
                    {emp.rating} ★
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 700,
                      backgroundColor: emp.status === 'Active' ? '#DCFCE7' : '#FEF3C7',
                      color: emp.status === 'Active' ? '#15803D' : '#D97706',
                    }}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                      <button
                        onClick={() => setDrawerEmployee(emp)}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          backgroundColor: '#EDE9FE',
                          color: '#7544D6',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                        title="View Profile"
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Profile Drawer */}
      <Drawer
        title={
          <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
            Service Personnel File - {drawerEmployee?.name}
          </div>
        }
        open={Boolean(drawerEmployee)}
        onClose={() => setDrawerEmployee(null)}
        size={420}
      >
        {drawerEmployee && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ textAlign: 'center', padding: '16px 0', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                backgroundColor: '#7544D6',
                color: '#FFFFFF',
                fontSize: 24,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 10px auto',
              }}>
                {drawerEmployee.name.charAt(0)}
              </div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#1E1B4B' }}>{drawerEmployee.name}</h3>
              <p style={{ margin: '2px 0', color: '#6B7280', fontSize: 12.5 }}>{drawerEmployee.designation}</p>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 10, backgroundColor: '#DCFCE7', color: '#15803D' }}>
                {drawerEmployee.status}
              </span>
            </div>

            <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div><strong>Staff Code:</strong> {drawerEmployee.code}</div>
              <div><strong>Department:</strong> {drawerEmployee.department}</div>
              <div><strong>Branch Depot:</strong> {drawerEmployee.branch}</div>
              <div><strong>Skill Focus:</strong> {drawerEmployee.specialization}</div>
              <div><strong>Phone:</strong> {drawerEmployee.phone}</div>
              <div><strong>Email:</strong> {drawerEmployee.email}</div>
              <div><strong>Joining Date:</strong> {drawerEmployee.joiningDate}</div>
              <div><strong>Completed Jobs:</strong> {drawerEmployee.completedJobs} Tickets</div>
              <div><strong>Customer Rating:</strong> {drawerEmployee.rating} / 5.0</div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ServiceAllEmployeesPage;

