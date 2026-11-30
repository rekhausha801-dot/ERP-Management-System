import React, { useState } from 'react';
import {
  Row,
  Col,
  Table,
  Button,
  Tag,
  Select,
  Tabs,
  Space,
  message,
} from 'antd';
import {
  Wallet,
  CheckCircle,
  Clock,
  Eye,
  FileSpreadsheet,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';

export interface ItcRecord {
  id: string;
  supplierName: string;
  gstin: string;
  invoiceNo: string;
  invoiceDate: string;
  taxableValue: number;
  itcEligible: number;
  reconciliationStatus: 'Matched (2B)' | 'Pending Supplier Filing' | 'Mismatch';
}

const INITIAL_ITC: ItcRecord[] = [
  {
    id: '1',
    supplierName: 'Siemens India Ltd',
    gstin: '27AAACS1234F1Z1',
    invoiceNo: 'SIEM-INV-9901',
    invoiceDate: '18-11-2026',
    taxableValue: 450000,
    itcEligible: 81000,
    reconciliationStatus: 'Matched (2B)',
  },
  {
    id: '2',
    supplierName: 'ABB Power Products',
    gstin: '29AABCA5678K1Z5',
    invoiceNo: 'ABB-BL-4011',
    invoiceDate: '16-11-2026',
    taxableValue: 320000,
    itcEligible: 57600,
    reconciliationStatus: 'Matched (2B)',
  },
  {
    id: '3',
    supplierName: 'Schneider Electric Components',
    gstin: '33AABCS9912M1Z8',
    invoiceNo: 'SCH-INV-0082',
    invoiceDate: '12-11-2026',
    taxableValue: 180000,
    itcEligible: 32400,
    reconciliationStatus: 'Pending Supplier Filing',
  },
  {
    id: '4',
    supplierName: 'L&T Precision Drives',
    gstin: '33AAACL8890N1ZQ',
    invoiceNo: 'LT-2026-440',
    invoiceDate: '10-11-2026',
    taxableValue: 560000,
    itcEligible: 100800,
    reconciliationStatus: 'Matched (2B)',
  },
];

export const InputTaxCreditPage: React.FC = () => {
  const [itcList] = useState<ItcRecord[]>(INITIAL_ITC);
  const [filter, setFilter] = useState('ALL');

  const filtered = itcList.filter((item) => {
    if (filter === 'ALL') return true;
    return item.reconciliationStatus === filter;
  });

  return (
    <div style={{ padding: '0 0 28px', maxWidth: 1600, margin: '0 auto' }}>
      {/* 1. Header Hero Card matching purple theme */}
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
            <Wallet size={26} color="#FFFFFF" />
          </div>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', margin: 0, lineHeight: 1.2 }}>
              Input Tax Credit (ITC)
            </h1>
            <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>
              Auto-reconciled GSTR-2B input credit claims against purchase invoices.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            type="primary"
            icon={<FileSpreadsheet size={15} />}
            onClick={() => message.success('Exporting GSTR-2B ITC report...')}
            style={{
              background: 'linear-gradient(135deg, #7544D6 0%, #5421A8 100%)',
              borderColor: '#5421A8',
              borderRadius: 24,
              fontWeight: 800,
              height: 38,
              padding: '0 20px',
              fontSize: 13,
            }}
          >
            Reconcile ITC
          </Button>
        </div>
      </div>

      {/* 2. Deep Purple Table */}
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
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  👥 Supplier & GSTIN
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📄 Invoice #
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📅 Invoice Date
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ₹ Taxable Value
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ₹ Eligible ITC
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ⚡ GSTR-2B Status
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  ⚙ Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                  }}
                >
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>{item.supplierName}</div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>GSTIN: {item.gstin}</div>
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
                      }}
                    >
                      {item.invoiceNo}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontSize: 12, color: '#374151', fontWeight: 600 }}>{item.invoiceDate}</span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 13 }}>
                      ₹{item.taxableValue.toLocaleString()}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#059669', fontSize: 13.5 }}>
                      ₹{item.itcEligible.toLocaleString()}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {item.reconciliationStatus === 'Matched (2B)' ? (
                      <span
                        style={{
                          backgroundColor: '#F0FDF4',
                          color: '#16A34A',
                          fontWeight: 800,
                          fontSize: 11.5,
                          padding: '4px 14px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          border: '1px solid #DCFCE7',
                        }}
                      >
                        <CheckCircle size={13} color="#16A34A" /> Matched (2B)
                      </span>
                    ) : (
                      <span
                        style={{
                          backgroundColor: '#FFFBEB',
                          color: '#D97706',
                          fontWeight: 800,
                          fontSize: 11.5,
                          padding: '4px 14px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          border: '1px solid #FEF3C7',
                        }}
                      >
                        <Clock size={13} color="#D97706" /> Pending Filing
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => message.info(`Viewing ITC details for ${item.invoiceNo}`)}
                      style={{
                        borderRadius: 16,
                        borderColor: '#DDD6FE',
                        color: '#4C1D95',
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '0 12px',
                        height: 28,
                        backgroundColor: '#FAF5FF',
                      }}
                    >
                      <Eye size={12} /> View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InputTaxCreditPage;

