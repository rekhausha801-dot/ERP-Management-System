import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ShieldCheck, DollarSign, Download, CheckCircle2, ArrowLeft } from 'lucide-react';
import { message } from 'antd';

interface ServicePfRecord {
  id: string;
  code: string;
  name: string;
  uanNo: string;
  pfAccountNo: string;
  basicSalary: number;
  employeePf: number;
  employerPf: number;
  esiContribution: number;
  status: string;
}

const SERVICE_PF_RECORDS: ServicePfRecord[] = [
  {
    id: '1',
    code: 'SRV-001',
    name: 'Ramesh Kumar',
    uanNo: '100928374619',
    pfAccountNo: 'TN/CHN/0048192/001',
    basicSalary: 30000,
    employeePf: 3600,
    employerPf: 3600,
    esiContribution: 975,
    status: 'Remitted',
  },
  {
    id: '2',
    code: 'SRV-002',
    name: 'Suresh Babu',
    uanNo: '100928374620',
    pfAccountNo: 'TN/CHN/0048192/002',
    basicSalary: 25000,
    employeePf: 3000,
    employerPf: 3000,
    esiContribution: 812,
    status: 'Remitted',
  },
  {
    id: '3',
    code: 'SRV-003',
    name: 'Karthik V.',
    uanNo: '100928374621',
    pfAccountNo: 'TN/CHN/0048192/003',
    basicSalary: 35000,
    employeePf: 4200,
    employerPf: 4200,
    esiContribution: 1137,
    status: 'Remitted',
  },
  {
    id: '4',
    code: 'SRV-004',
    name: 'Dinesh Raja',
    uanNo: '100928374622',
    pfAccountNo: 'TN/CHN/0048192/004',
    basicSalary: 22000,
    employeePf: 2640,
    employerPf: 2640,
    esiContribution: 715,
    status: 'Pending Submission',
  },
];

export const ServicePfManagementPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      padding: '16px 20px',
      backgroundColor: '#F8F9FE',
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
            <ShieldCheck size={26} color="#ffffff" strokeWidth={2.2} />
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
              PF & Statutory Management
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#64748B',
                margin: 0,
                fontWeight: 400,
              }}
            >
              Provident Fund (PF), ESI deductions, and statutory compliance details.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => message.success('Exporting EPFO ECR Text File...')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              borderRadius: 24,
              backgroundColor: '#FFFFFF',
              color: '#7544D6',
              fontWeight: 700,
              fontSize: 13,
              border: '1px solid #ECE8F6',
              cursor: 'pointer',
            }}
          >
            <Download size={16} />
            Export ECR File
          </button>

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
              <th style={{ padding: '14px 18px' }}>Staff ID & Name</th>
              <th style={{ padding: '14px 18px' }}>UAN Number</th>
              <th style={{ padding: '14px 18px' }}>PF Account No</th>
              <th style={{ padding: '14px 18px' }}>Basic Wage</th>
              <th style={{ padding: '14px 18px' }}>Employee PF (12%)</th>
              <th style={{ padding: '14px 18px' }}>Employer PF (12%)</th>
              <th style={{ padding: '14px 18px' }}>ESI Contrib</th>
              <th style={{ padding: '14px 18px' }}>ECR Status</th>
            </tr>
          </thead>
          <tbody>
            {SERVICE_PF_RECORDS.map((pf) => (
              <tr key={pf.id} style={{ borderBottom: '1px solid #F3F1F8' }}>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>
                  <div>{pf.name}</div>
                  <div style={{ fontSize: 11, color: '#7544D6' }}>{pf.code}</div>
                </td>
                <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: '#4B5563' }}>{pf.uanNo}</td>
                <td style={{ padding: '14px 18px', fontSize: 12, color: '#6B7280' }}>{pf.pfAccountNo}</td>
                <td style={{ padding: '14px 18px', fontWeight: 700 }}>₹{pf.basicSalary.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>₹{pf.employeePf.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', fontWeight: 700, color: '#1E1B4B' }}>₹{pf.employerPf.toLocaleString()}</td>
                <td style={{ padding: '14px 18px', color: '#4B5563' }}>₹{pf.esiContribution.toLocaleString()}</td>
                <td style={{ padding: '14px 18px' }}>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 12,
                    backgroundColor: pf.status === 'Remitted' ? '#DCFCE7' : '#FEF3C7',
                    color: pf.status === 'Remitted' ? '#15803D' : '#D97706',
                  }}>
                    {pf.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ServicePfManagementPage;

