import React from 'react';
import { Tooltip } from 'antd';
import { Eye, Edit2, Trash2, Users, Building, MapPin, Briefcase } from 'lucide-react';
import { DesignationItem, DesignationLevel } from '../types/designation.types';

interface Props {
  designations: DesignationItem[];
  loading: boolean;
  onView: (item: DesignationItem) => void;
  onEdit: (item: DesignationItem) => void;
  onDelete: (item: DesignationItem) => void;
}

export const DesignationTable: React.FC<Props> = ({
  designations,
  loading,
  onView,
  onEdit,
  onDelete,
}) => {
  const getLevelBadge = (level: DesignationLevel) => {
    switch (level) {
      case 'Head':
      case 'Manager':
        return (
          <span
            style={{
              backgroundColor: '#FAF5FF',
              color: '#6B21A8',
              border: '1px solid #E9D5FF',
              padding: '3px 10px',
              borderRadius: 12,
              fontSize: 11.5,
              fontWeight: 700,
              display: 'inline-block',
            }}
          >
            {level}
          </span>
        );
      case 'Team Leader':
      case 'Senior':
        return (
          <span
            style={{
              backgroundColor: '#EFF6FF',
              color: '#1D4ED8',
              border: '1px solid #BFDBFE',
              padding: '3px 10px',
              borderRadius: 12,
              fontSize: 11.5,
              fontWeight: 700,
              display: 'inline-block',
            }}
          >
            {level}
          </span>
        );
      case 'Mid-Level':
        return (
          <span
            style={{
              backgroundColor: '#ECFEFF',
              color: '#0E7490',
              border: '1px solid #A5F3FC',
              padding: '3px 10px',
              borderRadius: 12,
              fontSize: 11.5,
              fontWeight: 600,
              display: 'inline-block',
            }}
          >
            {level}
          </span>
        );
      case 'Junior':
      default:
        return (
          <span
            style={{
              backgroundColor: '#F8FAFC',
              color: '#475569',
              border: '1px solid #E2E8F0',
              padding: '3px 10px',
              borderRadius: 12,
              fontSize: 11.5,
              fontWeight: 600,
              display: 'inline-block',
            }}
          >
            {level}
          </span>
        );
    }
  };

  return (
    <div
      style={{
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        border: '1px solid #ECE8F6',
        boxShadow: '0 4px 20px rgba(84, 33, 168, 0.05)',
        overflow: 'hidden',
        marginBottom: 20,
      }}
    >
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr
              style={{
                background: 'linear-gradient(90deg, #4C1D95 0%, #3B0764 100%)',
                color: '#FFFFFF',
              }}
            >
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                DESIGNATION CODE
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                DESIGNATION NAME
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                COMPANY & BRANCH
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                DEPARTMENT
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                LEVEL
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                TOTAL EMPLOYEES
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                STATUS
              </th>
              <th
                style={{
                  padding: '16px 20px',
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  textAlign: 'center',
                }}
              >
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {designations.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#9CA3AF' }}>
                  <Briefcase size={36} color="#CBD5E1" style={{ margin: '0 auto 8px' }} />
                  <p style={{ margin: 0, fontWeight: 600 }}>No designations matching your criteria.</p>
                </td>
              </tr>
            ) : (
              designations.map((item, idx) => {
                const isActive = item.status === 'Active';
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: '1px solid #F3F4F6',
                      backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                      transition: 'background-color 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F5F3FF')}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        idx % 2 === 0 ? '#FFFFFF' : '#FAF9FE')
                    }
                  >
                    {/* Code */}
                    <td style={{ padding: '16px 20px' }}>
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

                    {/* Name & Desc */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ fontWeight: 700, color: '#1F2937', fontSize: 13.5 }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#9CA3AF', marginTop: 2 }}>
                        {item.description ? `${item.description.slice(0, 52)}...` : 'Standard ERP job title profile'}
                      </div>
                    </td>

                    {/* Company & Branch */}
                    <td style={{ padding: '16px 20px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: '#334155',
                        }}
                      >
                        <Building size={13} color="#7C3AED" />
                        {item.companyName}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 11.5,
                          color: '#64748B',
                          marginTop: 2,
                        }}
                      >
                        <MapPin size={12} color="#94A3B8" />
                        {item.branchName}
                      </div>
                    </td>

                    {/* Department */}
                    <td style={{ padding: '16px 20px', fontSize: 13, fontWeight: 700, color: '#1E293B' }}>
                      {item.departmentName}
                    </td>

                    {/* Level */}
                    <td style={{ padding: '16px 20px' }}>
                      {getLevelBadge(item.level)}
                    </td>

                    {/* Total Employees */}
                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#111827', fontSize: 13 }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          backgroundColor: '#EFF6FF',
                          color: '#1D4ED8',
                          padding: '3px 10px',
                          borderRadius: 12,
                          fontSize: 11.5,
                          fontWeight: 700,
                        }}
                      >
                        <Users size={12} />
                        {item.totalEmployees} Members
                      </span>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '16px 20px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          backgroundColor: isActive ? '#ECFDF5' : '#F1F5F9',
                          color: isActive ? '#15803D' : '#64748B',
                          padding: '3px 10px',
                          borderRadius: 16,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: isActive ? '#16A34A' : '#94A3B8',
                          }}
                        />
                        {item.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Tooltip title="View Designation Personnel">
                          <button
                            onClick={() => onView(item)}
                            style={{
                              backgroundColor: '#FAF5FF',
                              border: '1px solid #E9D5FF',
                              color: '#4C1D95',
                              padding: '5px 10px',
                              borderRadius: 10,
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Eye size={13} /> View
                          </button>
                        </Tooltip>

                        <Tooltip title="Edit Designation Details">
                          <button
                            onClick={() => onEdit(item)}
                            style={{
                              backgroundColor: '#F8FAFC',
                              border: '1px solid #E2E8F0',
                              color: '#475569',
                              padding: '5px 8px',
                              borderRadius: 8,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <Edit2 size={13} />
                          </button>
                        </Tooltip>

                        <Tooltip title="Delete Designation">
                          <button
                            onClick={() => onDelete(item)}
                            style={{
                              backgroundColor: '#FEF2F2',
                              border: '1px solid #FECACA',
                              color: '#DC2626',
                              padding: '5px 8px',
                              borderRadius: 8,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
