import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Modal,
  Space,
  message,
} from 'antd';
import {
  TrendingUp,
  TrendingDown,
  Check,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

export interface ProfitLossStatementRecord {
  id: string;
  category: string;
  accountName: string;
  quarter: string;
  revenueOrIncome: number;
  expenses: number;
  netProfit: number;
  status: 'Profitable' | 'Deficit' | 'Balanced';
  date: string;
}

const INITIAL_PROFIT_LOSS: ProfitLossStatementRecord[] = [
  {
    id: '1',
    category: 'Commercial Field Services',
    accountName: 'Direct Service Invoicing & AMC',
    quarter: 'Q3 - 2026',
    revenueOrIncome: 12480000,
    expenses: 7850000,
    netProfit: 4630000,
    status: 'Profitable',
    date: '21-11-2026',
  },
  {
    id: '2',
    category: 'Spares & Parts Sales',
    accountName: 'Machinery Components Replacement',
    quarter: 'Q3 - 2026',
    revenueOrIncome: 4200000,
    expenses: 2890000,
    netProfit: 1310000,
    status: 'Profitable',
    date: '21-11-2026',
  },
  {
    id: '3',
    category: 'Technical Workforce Operations',
    accountName: 'Field Logistics, Travel & Allowances',
    quarter: 'Q3 - 2026',
    revenueOrIncome: 850000,
    expenses: 1240000,
    netProfit: -390000,
    status: 'Deficit',
    date: '20-11-2026',
  },
  {
    id: '4',
    category: 'Corporate & Overheads',
    accountName: 'Facility Maintenance & Administration',
    quarter: 'Q3 - 2026',
    revenueOrIncome: 350000,
    expenses: 320000,
    netProfit: 30000,
    status: 'Profitable',
    date: '19-11-2026',
  },
];

export const ProfitLossPage: React.FC = () => {
  const [records, setRecords] = useState<ProfitLossStatementRecord[]>(INITIAL_PROFIT_LOSS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState<ProfitLossStatementRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.quarter.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const renderStatus = (st: ProfitLossStatementRecord['status']) => {
    if (st === 'Profitable') {
      return (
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
          <ArrowUpRight size={13} color="#16A34A" /> Profitable
        </span>
      );
    }
    if (st === 'Deficit') {
      return (
        <span
          style={{
            backgroundColor: '#FEF2F2',
            color: '#EF4444',
            fontWeight: 800,
            fontSize: 11.5,
            padding: '4px 14px',
            borderRadius: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #FEE2E2',
          }}
        >
          <ArrowDownRight size={13} color="#EF4444" /> Deficit
        </span>
      );
    }
    return (
      <span
        style={{
          backgroundColor: '#EFF6FF',
          color: '#2563EB',
          fontWeight: 800,
          fontSize: 11.5,
          padding: '4px 14px',
          borderRadius: 20,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: '1px solid #DBEAFE',
        }}
      >
        Balanced
      </span>
    );
  };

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
          position: 'relative',
          overflow: 'hidden',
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
            <TrendingUp size={26} color="#FFFFFF" />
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
              Profit & Loss Statement
            </h1>
            <p
              style={{
                fontSize: 12,
                color: '#6B7280',
                margin: '4px 0 0',
                lineHeight: 1.3,
              }}
            >
              Comprehensive financial performance, operating margins, revenue vs expense analysis.
            </p>
          </div>
        </div>

        <Button
          onClick={() => message.success('Exporting official Profit & Loss report to Excel...')}
          style={{
            borderRadius: 24,
            fontWeight: 800,
            height: 38,
            padding: '0 20px',
            borderColor: '#DDD6FE',
            color: '#4C1D95',
            backgroundColor: '#FAF5FF',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
          }}
        >
          Export P&L Report
        </Button>
      </div>

      {/* 2. High-Contrast Purple Header Table */}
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
                  ⚏ Category
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📄 Account Description
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  📅 Period / Quarter
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ₹ Total Revenue
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ₹ Total Expenses
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ₹ Net Margin (P&L)
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  ⚡ Status
                </th>
                <th style={{ padding: '14px 18px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
                  ⚙ Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((item, index) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid #F3F4F6',
                    backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#FAF9FE',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {/* Category */}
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
                        letterSpacing: '0.2px',
                      }}
                    >
                      {item.category}
                    </span>
                  </td>

                  {/* Account Description */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13 }}>
                      {item.accountName}
                    </div>
                  </td>

                  {/* Period / Quarter */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 700, color: '#374151', fontSize: 12.5 }}>
                      {item.quarter}
                    </span>
                  </td>

                  {/* Total Revenue */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#059669', fontSize: 13.5 }}>
                      ₹{item.revenueOrIncome.toLocaleString()}
                    </span>
                  </td>

                  {/* Total Expenses */}
                  <td style={{ padding: '14px 18px' }}>
                    <span style={{ fontWeight: 800, color: '#DC2626', fontSize: 13.5 }}>
                      ₹{item.expenses.toLocaleString()}
                    </span>
                  </td>

                  {/* Net Margin */}
                  <td style={{ padding: '14px 18px' }}>
                    <span
                      style={{
                        fontWeight: 900,
                        color: item.netProfit >= 0 ? '#059669' : '#DC2626',
                        fontSize: 13.5,
                      }}
                    >
                      {item.netProfit >= 0 ? '+' : ''}₹{item.netProfit.toLocaleString()}
                    </span>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {renderStatus(item.status)}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedRecord(item);
                        setIsDetailModalOpen(true);
                      }}
                      style={{
                        borderRadius: 16,
                        borderColor: '#DDD6FE',
                        color: '#4C1D95',
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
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
            Total Statement Records : {filteredRecords.length}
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

      {/* VIEW P&L DETAIL MODAL */}
      <Modal
        title={null}
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={500}
      >
        {selectedRecord && (
          <div style={{ padding: '8px 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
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
                <TrendingUp size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1E1B4B' }}>
                  {selectedRecord.category}
                </h3>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>
                  {selectedRecord.accountName}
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
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Period</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>{selectedRecord.quarter}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Date</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4C1D95' }}>{selectedRecord.date}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Revenue</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#059669' }}>₹{selectedRecord.revenueOrIncome.toLocaleString()}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Total Expenses</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#DC2626' }}>₹{selectedRecord.expenses.toLocaleString()}</div>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>Net Profit / Margin</div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: selectedRecord.netProfit >= 0 ? '#059669' : '#DC2626',
                  }}
                >
                  {selectedRecord.netProfit >= 0 ? '+' : ''}₹{selectedRecord.netProfit.toLocaleString()}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={() => setIsDetailModalOpen(false)} style={{ borderRadius: 18 }}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProfitLossPage;

