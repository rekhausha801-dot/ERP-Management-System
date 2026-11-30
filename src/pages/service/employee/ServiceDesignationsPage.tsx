import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Award, Shield, UserCheck, HardHat, ArrowLeft } from 'lucide-react';

interface ServiceDesignation {
  id: string;
  title: string;
  grade: string;
  department: string;
  reqSkill: string;
  staffCount: number;
}

const SERVICE_DESIGNATIONS: ServiceDesignation[] = [
  {
    id: '1',
    title: 'Senior Field Technician',
    grade: 'Grade-T3 (Senior Expert)',
    department: 'Field Service',
    reqSkill: 'Chiller Diagnostics, Multimeter, High Voltage Cert',
    staffCount: 5,
  },
  {
    id: '2',
    title: 'Field Service Engineer',
    grade: 'Grade-E2 (Technical Executive)',
    department: 'Field Service',
    reqSkill: 'On-site Overhaul, Client Consultation, SLA Resolution',
    staffCount: 7,
  },
  {
    id: '3',
    title: 'Workshop Overhaul Mechanic',
    grade: 'Grade-T2 (Specialist)',
    department: 'Workshop & Repairs',
    reqSkill: 'Lathe Precision Turning, Pump Impeller Balancing',
    staffCount: 4,
  },
  {
    id: '4',
    title: 'HVAC & Refrigeration Specialist',
    grade: 'Grade-E3 (Principal Specialist)',
    department: 'HVAC & Diagnostics',
    reqSkill: 'EPA Certified Refrigerant Handling, VRV Inverter Tuning',
    staffCount: 3,
  },
  {
    id: '5',
    title: 'AMC Maintenance Supervisor',
    grade: 'Grade-M1 (Supervisory Staff)',
    department: 'AMC & Contracts',
    reqSkill: 'Contract Management, Maintenance Audit, Schedule Compliance',
    staffCount: 2,
  },
  {
    id: '6',
    title: 'Service Helpdesk Coordinator',
    grade: 'Grade-S1 (Operations Support)',
    department: 'Service Helpdesk',
    reqSkill: 'Ticket Telemetry, Dispatch Coordination, Spares Allocation',
    staffCount: 4,
  },
];

export const ServiceDesignationsPage: React.FC = () => {
  const navigate = useNavigate();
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
      {/* 1. HERO HEADER BANNER matching Branch Management */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, #F3EEFD 0%, #EBE4FB 100%)',
          borderRadius: '20px',
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          border: '1px solid #E4DAF8',
          boxShadow: '0 2px 10px rgba(114, 46, 209, 0.04)',
          overflow: 'hidden',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 1 }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.28)',
              color: '#ffffff',
            }}
          >
            <Briefcase size={26} color="#ffffff" strokeWidth={2.2} />
          </div>
          <div>
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 700,
                color: '#1E1B4B',
                margin: '0 0 4px 0',
                letterSpacing: '-0.3px',
              }}
            >
              Designations
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#64748B',
                margin: 0,
                fontWeight: 400,
              }}
            >
              Manage designation roles, employee grades, and job specifications.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/dashboard')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ffffff',
            color: '#1E1B4B',
            border: '1px solid #E2E8F0',
            borderRadius: '24px',
            padding: '8px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
            transition: 'all 0.15s ease',
          }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>
      </div>

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        border: '1px solid #ECE8F6',
        overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'linear-gradient(135deg, #5B21B6 0%, #4C1D95 100%)', color: '#FFFFFF', fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <th style={{ padding: '14px 18px' }}>Designation Title</th>
              <th style={{ padding: '14px 18px' }}>Grade / Level</th>
              <th style={{ padding: '14px 18px' }}>Service Department</th>
              <th style={{ padding: '14px 18px' }}>Core Skills & Certification</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Active Team</th>
            </tr>
          </thead>
          <tbody>
            {SERVICE_DESIGNATIONS.map((desig) => (
              <tr key={desig.id} style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>{desig.title}</td>
                <td style={{ padding: '14px 18px' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 8, backgroundColor: '#EDE9FE', color: '#7544D6' }}>
                    {desig.grade}
                  </span>
                </td>
                <td style={{ padding: '14px 18px', color: '#4B5563', fontWeight: 600 }}>{desig.department}</td>
                <td style={{ padding: '14px 18px', color: '#6B7280', fontSize: 12 }}>{desig.reqSkill}</td>
                <td style={{ padding: '14px 18px', textAlign: 'right', fontWeight: 800, color: '#7544D6' }}>
                  {desig.staffCount} Staff
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServiceDesignationsPage;

