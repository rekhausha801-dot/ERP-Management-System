import React from 'react';
import { Modal, Tag } from 'antd';
import { Briefcase, Building, MapPin, Layers, Users, Calendar } from 'lucide-react';
import { DesignationItem } from '../types/designation.types';

interface Props {
  open: boolean;
  onClose: () => void;
  designation: DesignationItem | null;
}

export const DesignationDetails: React.FC<Props> = ({ open, onClose, designation }) => {
  if (!designation) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      centered
      width={680}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: '#FAF5FF',
              border: '1px solid #E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#4C1D95',
            }}
          >
            <Briefcase size={20} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#1E1B4B' }}>
              {designation.name}
            </div>
            <div style={{ fontSize: 11.5, color: '#6B7280' }}>
              Profile Details • {designation.code}
            </div>
          </div>
        </div>
      }
    >
      <div style={{ marginTop: 14 }}>
        {/* Top Info Banner */}
        <div
          style={{
            backgroundColor: '#FAF5FF',
            border: '1px solid #E9D5FF',
            borderRadius: 14,
            padding: '16px 20px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Company
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginTop: 2 }}>
              <Building size={14} color="#7C3AED" />
              {designation.companyName}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Branch & Location
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginTop: 2 }}>
              <MapPin size={14} color="#7C3AED" />
              {designation.branchName}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Department
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#1E1B4B', marginTop: 2 }}>
              <Layers size={14} color="#7C3AED" />
              {designation.departmentName}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
              Level & Status
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <Tag color="purple" style={{ fontWeight: 700 }}>{designation.level}</Tag>
              <Tag color={designation.status === 'Active' ? 'green' : 'red'}>{designation.status}</Tag>
            </div>
          </div>
        </div>

        {/* Job Description */}
        <div style={{ marginBottom: 18, backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#6B7280', textTransform: 'uppercase' }}>
            Job Description & Remit
          </div>
          <p style={{ fontSize: 13, color: '#334155', margin: '4px 0 0', lineHeight: 1.5 }}>
            {designation.description || 'No formal description provided for this job title.'}
          </p>
        </div>

        {/* Assigned Employees Sub-Table */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: '#1E1B4B' }}>
              <Users size={16} color="#4C1D95" />
              Personnel Holding Designation ({designation.employees.length} shown)
            </div>
            <Tag color="blue" style={{ fontWeight: 700 }}>{designation.totalEmployees} Assigned</Tag>
          </div>

          <div style={{ border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E5E7EB' }}>
                  <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>EMP CODE</th>
                  <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Employee Name</th>
                  <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Email & Phone</th>
                  <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Joining Date</th>
                  <th style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 700, color: '#475569' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {designation.employees.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '16px', textAlign: 'center', color: '#94A3B8' }}>
                      No staff members currently assigned to this designation profile.
                    </td>
                  </tr>
                ) : (
                  designation.employees.map((emp) => (
                    <tr key={emp.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: '#4C1D95' }}>{emp.id}</td>
                      <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1E293B' }}>{emp.name}</td>
                      <td style={{ padding: '8px 12px', color: '#64748B' }}>
                        <div>{emp.email}</div>
                        <div style={{ fontSize: 11, color: '#94A3B8' }}>{emp.phone}</div>
                      </td>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} color="#94A3B8" />
                          {emp.joiningDate}
                        </div>
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <Tag color={emp.status === 'Active' ? 'green' : emp.status === 'On Leave' ? 'orange' : 'default'}>
                          {emp.status}
                        </Tag>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 20px',
              backgroundColor: '#4C1D95',
              border: 'none',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              color: '#FFFFFF',
              cursor: 'pointer',
            }}
          >
            Close Details
          </button>
        </div>
      </div>
    </Modal>
  );
};
