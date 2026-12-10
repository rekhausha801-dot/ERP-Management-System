import React from 'react';
import { Briefcase, CheckCircle2, Building, Users } from 'lucide-react';
import { DesignationItem } from '../types/designation.types';

interface Props {
  designations: DesignationItem[];
}

export const DesignationSummaryCards: React.FC<Props> = ({ designations }) => {
  const totalDesignations = designations.length;
  const activeDesignations = designations.filter((d) => d.status === 'Active').length;
  const uniqueDepartments = new Set(designations.map((d) => d.departmentName)).size;
  const totalAssignedStaff = designations.reduce((acc, curr) => acc + curr.totalEmployees, 0);

  const cards = [
    {
      title: 'Total Designations',
      count: totalDesignations,
      desc: 'Configured role profiles',
      icon: <Briefcase size={22} />,
      bg: 'linear-gradient(135deg, #FAF7FF 0%, #F5F0FF 100%)',
      border: 'rgba(124, 58, 237, 0.22)',
      iconBg: '#EDE9FE',
      iconColor: '#4C1D95',
      countColor: '#4C1D95',
    },
    {
      title: 'Active Designations',
      count: activeDesignations,
      desc: 'Available for staff assignment',
      icon: <CheckCircle2 size={22} />,
      bg: 'linear-gradient(135deg, #F8FFF9 0%, #EEFDF3 100%)',
      border: 'rgba(16, 185, 129, 0.22)',
      iconBg: '#DCFCE7',
      iconColor: '#10B981',
      countColor: '#059669',
    },
    {
      title: 'Total Departments',
      count: uniqueDepartments,
      desc: 'Functional divisions mapped',
      icon: <Building size={22} />,
      bg: 'linear-gradient(135deg, #F8FAFF 0%, #F0F6FF 100%)',
      border: 'rgba(59, 130, 246, 0.22)',
      iconBg: '#DBEAFE',
      iconColor: '#2563EB',
      countColor: '#1D4ED8',
    },
    {
      title: 'Assigned Employees',
      count: totalAssignedStaff,
      desc: 'Active personnel holding titles',
      icon: <Users size={22} />,
      bg: 'linear-gradient(135deg, #FFFDF8 0%, #FEF9EE 100%)',
      border: 'rgba(245, 158, 11, 0.22)',
      iconBg: '#FEF3C7',
      iconColor: '#D97706',
      countColor: '#B45309',
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 16,
        marginBottom: 20,
      }}
    >
      {cards.map((card, idx) => (
        <div
          key={idx}
          style={{
            background: card.bg,
            border: `1px solid ${card.border}`,
            borderRadius: 16,
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
            transition: 'all 0.2s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: card.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: card.iconColor,
                flexShrink: 0,
              }}
            >
              {card.icon}
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#6B7280' }}>{card.title}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: card.countColor, marginTop: 2 }}>
                {card.count}
              </div>
              <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>{card.desc}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
