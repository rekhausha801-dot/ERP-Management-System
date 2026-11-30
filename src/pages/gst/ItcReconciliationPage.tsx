import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Input,
  Select,
  Modal,
  Space,
  Tooltip,
  message,
  Upload,
  Row,
  Col,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  RefreshCw,
  Download,
  Upload as UploadIcon,
  Filter,
  FileSpreadsheet,
  ArrowRightLeft,
  Mail,
  ShieldAlert,
  Building2,
  Calendar,
  ExternalLink,
} from 'lucide-react';

const BRAND_PURPLE = '#441A87';
const BRAND_PURPLE_LIGHT = '#FAF5FF';
const BRAND_BORDER = '#E9D5FF';

type ReconStatus = 'MATCHED' | 'MISSING_IN_2B' | 'MISSING_IN_BOOKS' | 'TAX_MISMATCH';
type ItcEligibility = 'ELIGIBLE' | 'INELIGIBLE_RULE_38_42' | 'PENDING_SUPPLIER_FILING';

interface ItcReconRecord {
  id: string;
  invoiceNo: string;
  invoiceDate: string;
  supplierGstin: string;
  supplierName: string;
  // Books (Purchase Register)
  booksTaxable: number;
  booksCgst: number;
  booksSgst: number;
  booksIgst: number;
  booksTotalTax: number;
  // GSTR-2B (GST Portal Auto-drafted)
  portalTaxable: number;
  portalCgst: number;
  portalSgst: number;
  portalIgst: number;
  portalTotalTax: number;
  // Differences
  taxVariance: number;
  reconStatus: ReconStatus;
  eligibility: ItcEligibility;
  filingPeriod: string;
  supplierFilingDate?: string;
  actionTaken?: string;
}

const INITIAL_RECORDS: ItcReconRecord[] = [
  {
    id: 'recon-1',
    invoiceNo: 'INV-SKF-8891',
    invoiceDate: '2026-11-04',
    supplierGstin: '33AAACS1429B1ZU',
    supplierName: 'SKF India Bearings Ltd',
    booksTaxable: 450000,
    booksCgst: 40500,
    booksSgst: 40500,
    booksIgst: 0,
    booksTotalTax: 81000,
    portalTaxable: 450000,
    portalCgst: 40500,
    portalSgst: 40500,
    portalIgst: 0,
    portalTotalTax: 81000,
    taxVariance: 0,
    reconStatus: 'MATCHED',
    eligibility: 'ELIGIBLE',
    filingPeriod: 'Oct 2026',
    supplierFilingDate: '2026-11-10',
  },
  {
    id: 'recon-2',
    invoiceNo: 'INV-FAG-4412',
    invoiceDate: '2026-11-08',
    supplierGstin: '27AAACF8912P1ZN',
    supplierName: 'Schaeffler Technologies Pvt Ltd',
    booksTaxable: 620000,
    booksCgst: 0,
    booksSgst: 0,
    booksIgst: 111600,
    booksTotalTax: 111600,
    portalTaxable: 620000,
    portalCgst: 0,
    portalSgst: 0,
    portalIgst: 111600,
    portalTotalTax: 111600,
    taxVariance: 0,
    reconStatus: 'MATCHED',
    eligibility: 'ELIGIBLE',
    filingPeriod: 'Oct 2026',
    supplierFilingDate: '2026-11-11',
  },
  {
    id: 'recon-3',
    invoiceNo: 'INV-LUB-9012',
    invoiceDate: '2026-11-12',
    supplierGstin: '33AABCT9981G1Z4',
    supplierName: 'Servo Industrial Lubricants Chennai',
    booksTaxable: 185000,
    booksCgst: 16650,
    booksSgst: 16650,
    booksIgst: 0,
    booksTotalTax: 33300,
    portalTaxable: 0,
    portalCgst: 0,
    portalSgst: 0,
    portalIgst: 0,
    portalTotalTax: 0,
    taxVariance: -33300,
    reconStatus: 'MISSING_IN_2B',
    eligibility: 'PENDING_SUPPLIER_FILING',
    filingPeriod: 'Oct 2026',
  },
  {
    id: 'recon-4',
    invoiceNo: 'INV-ABB-3108',
    invoiceDate: '2026-11-02',
    supplierGstin: '29AAACA2761H1Z9',
    supplierName: 'ABB Power & Drives India Ltd',
    booksTaxable: 850000,
    booksCgst: 0,
    booksSgst: 0,
    booksIgst: 153000,
    booksTotalTax: 153000,
    portalTaxable: 800000,
    portalCgst: 0,
    portalSgst: 0,
    portalIgst: 144000,
    portalTotalTax: 144000,
    taxVariance: -9000,
    reconStatus: 'TAX_MISMATCH',
    eligibility: 'PENDING_SUPPLIER_FILING',
    filingPeriod: 'Oct 2026',
    supplierFilingDate: '2026-11-09',
  },
  {
    id: 'recon-5',
    invoiceNo: 'INV-PNEU-5521',
    invoiceDate: '2026-11-14',
    supplierGstin: '33AABCF5510J1ZP',
    supplierName: 'Festo Pneumatics India Pvt Ltd',
    booksTaxable: 0,
    booksCgst: 0,
    booksSgst: 0,
    booksIgst: 0,
    booksTotalTax: 0,
    portalTaxable: 95000,
    portalCgst: 8550,
    portalSgst: 8550,
    portalIgst: 0,
    portalTotalTax: 17100,
    taxVariance: 17100,
    reconStatus: 'MISSING_IN_BOOKS',
    eligibility: 'ELIGIBLE',
    filingPeriod: 'Oct 2026',
    supplierFilingDate: '2026-11-12',
  },
  {
    id: 'recon-6',
    invoiceNo: 'INV-AUTO-7712',
    invoiceDate: '2026-11-15',
    supplierGstin: '33AABCM3301L1Z8',
    supplierName: 'Murugappa Enterprise Vehicles Ltd',
    booksTaxable: 340000,
    booksCgst: 47600,
    booksSgst: 47600,
    booksIgst: 0,
    booksTotalTax: 95200,
    portalTaxable: 340000,
    portalCgst: 47600,
    portalSgst: 47600,
    portalIgst: 0,
    portalTotalTax: 95200,
    taxVariance: 0,
    reconStatus: 'MATCHED',
    eligibility: 'INELIGIBLE_RULE_38_42',
    filingPeriod: 'Oct 2026',
    supplierFilingDate: '2026-11-11',
  },
];

export const ItcReconciliationPage: React.FC = () => {
  const [records, setRecords] = useState<ItcReconRecord[]>(INITIAL_RECORDS);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [eligibilityFilter, setEligibilityFilter] = useState<string>('ALL');
  const [selectedRecord, setSelectedRecord] = useState<ItcReconRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Summary Metrics
  const summary = useMemo(() => {
    const totalBooksItc = records.reduce((sum, r) => sum + r.booksTotalTax, 0);
    const totalPortalItc = records.reduce((sum, r) => sum + r.portalTotalTax, 0);
    const matchedItc = records
      .filter((r) => r.reconStatus === 'MATCHED' && r.eligibility === 'ELIGIBLE')
      .reduce((sum, r) => sum + r.portalTotalTax, 0);
    const atRiskItc = records
      .filter((r) => r.reconStatus === 'MISSING_IN_2B' || r.reconStatus === 'TAX_MISMATCH')
      .reduce((sum, r) => sum + Math.abs(r.booksTotalTax - r.portalTotalTax), 0);
    const ineligibleItc = records
      .filter((r) => r.eligibility === 'INELIGIBLE_RULE_38_42')
      .reduce((sum, r) => sum + r.booksTotalTax, 0);

    return {
      totalBooksItc,
      totalPortalItc,
      matchedItc,
      atRiskItc,
      ineligibleItc,
      totalRecords: records.length,
      matchedCount: records.filter((r) => r.reconStatus === 'MATCHED').length,
      missing2BCount: records.filter((r) => r.reconStatus === 'MISSING_IN_2B').length,
      taxMismatchCount: records.filter((r) => r.reconStatus === 'TAX_MISMATCH').length,
    };
  }, [records]);

  // Filtered Records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        searchText.trim() === '' ||
        r.invoiceNo.toLowerCase().includes(searchText.toLowerCase()) ||
        r.supplierName.toLowerCase().includes(searchText.toLowerCase()) ||
        r.supplierGstin.toLowerCase().includes(searchText.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || r.reconStatus === statusFilter;
      const matchEligibility = eligibilityFilter === 'ALL' || r.eligibility === eligibilityFilter;

      return matchSearch && matchStatus && matchEligibility;
    });
  }, [records, searchText, statusFilter, eligibilityFilter]);

  // Actions
  const handleSyncPortal = () => {
    setIsSyncing(true);
    message.loading({ content: 'Fetching latest auto-drafted GSTR-2B from GSTN Portal...', key: 'gst-sync' });
    setTimeout(() => {
      setIsSyncing(false);
      message.success({ content: 'GSTR-2B for period Oct 2026 successfully synchronized & reconciled!', key: 'gst-sync' });
    }, 1200);
  };

  const handleSendReminder = (record: ItcReconRecord) => {
    message.success(`Automated GSTR-1 filing reminder and invoice copy sent to ${record.supplierName} (${record.supplierGstin})`);
  };

  const handleClaimItc = (record: ItcReconRecord) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === record.id ? { ...r, actionTaken: 'Claimed in GSTR-3B Table 4(A)(5)' } : r
      )
    );
    message.success(`ITC of ₹${record.portalTotalTax.toLocaleString('en-IN')} approved for Table 4(A)(5) claiming.`);
  };

  const columns: ColumnsType<ItcReconRecord> = [
    {
      title: 'Invoice Details',
      key: 'invoice',
      width: 170,
      render: (_, r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 13, fontFamily: 'monospace' }}>{r.invoiceNo}</span>
          <span style={{ fontSize: 11.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={12} color="#7C3AED" />
            {r.invoiceDate}
          </span>
        </div>
      ),
    },
    {
      title: 'Supplier & GSTIN',
      key: 'supplier',
      width: 250,
      render: (_, r) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 240 }} title={r.supplierName}>
            {r.supplierName}
          </span>
          <div>
            <span style={{
              fontSize: 11,
              fontFamily: 'monospace',
              fontWeight: 600,
              color: '#6D28D9',
              background: '#F5F3FF',
              padding: '2px 7px',
              borderRadius: 4,
              border: '1px solid #DDD6FE',
              display: 'inline-block',
            }}>
              {r.supplierGstin}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: 'Books ITC (Register)',
      key: 'booksItc',
      align: 'right',
      width: 170,
      render: (_, r) => (
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontWeight: 800, color: '#0F172A', fontSize: 13 }}>
            {r.booksTotalTax > 0 ? `₹${r.booksTotalTax.toLocaleString('en-IN')}` : '—'}
          </span>
          <span style={{ fontSize: 11, color: '#64748B' }}>
            Base: {r.booksTaxable > 0 ? `₹${r.booksTaxable.toLocaleString('en-IN')}` : '—'}
          </span>
        </div>
      ),
    },
    {
      title: 'GSTR-2B Auto-Drafted',
      key: 'portalItc',
      align: 'right',
      width: 180,
      render: (_, r) => (
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontWeight: 800, color: r.portalTotalTax > 0 ? '#1E1B4B' : '#64748B', fontSize: 13 }}>
            {r.portalTotalTax > 0 ? `₹${r.portalTotalTax.toLocaleString('en-IN')}` : '—'}
          </span>
          <span style={{ fontSize: 11, color: r.supplierFilingDate ? '#059669' : '#DC2626' }}>
            {r.supplierFilingDate ? `Filed: ${r.supplierFilingDate}` : 'Not Filed in 2B'}
          </span>
        </div>
      ),
    },
    {
      title: 'Recon Match Status',
      key: 'reconStatus',
      width: 180,
      align: 'center',
      render: (_, r) => {
        if (r.reconStatus === 'MATCHED') {
          return (
            <Tag color="success" style={{ fontWeight: 700, fontSize: 11.5, padding: '3px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={13} color="#16A34A" />
              100% Matched
            </Tag>
          );
        }
        if (r.reconStatus === 'MISSING_IN_2B') {
          return (
            <Tag color="error" style={{ fontWeight: 700, fontSize: 11.5, padding: '3px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <XCircle size={13} color="#DC2626" />
              Missing in 2B
            </Tag>
          );
        }
        if (r.reconStatus === 'MISSING_IN_BOOKS') {
          return (
            <Tag color="processing" style={{ fontWeight: 700, fontSize: 11.5, padding: '3px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <AlertTriangle size={13} color="#2563EB" />
              Missing in Books
            </Tag>
          );
        }
        return (
          <Tag color="warning" style={{ fontWeight: 700, fontSize: 11.5, padding: '3px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <AlertTriangle size={13} color="#D97706" />
            Tax Diff (₹{Math.abs(r.taxVariance).toLocaleString('en-IN')})
          </Tag>
        );
      },
    },
    {
      title: 'ITC Eligibility',
      key: 'eligibility',
      width: 170,
      align: 'center',
      render: (_, r) => {
        if (r.eligibility === 'ELIGIBLE') {
          return (
            <Tag color="green" style={{ fontWeight: 700, fontSize: 11.5, borderRadius: 6, padding: '2px 8px' }}>
              Eligible Claim
            </Tag>
          );
        }
        if (r.eligibility === 'INELIGIBLE_RULE_38_42') {
          return (
            <Tag color="red" style={{ fontWeight: 700, fontSize: 11.5, borderRadius: 6, padding: '2px 8px' }}>
              Ineligible (Blocked)
            </Tag>
          );
        }
        return (
          <Tag color="orange" style={{ fontWeight: 700, fontSize: 11.5, borderRadius: 6, padding: '2px 8px' }}>
            Pending Filing
          </Tag>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'center',
      width: 120,
      render: (_, r) => (
        <Space size="small">
          <Tooltip title="View Recon Details">
            <Button
              size="small"
              type="text"
              icon={<ArrowRightLeft size={15} color="#6D28D9" />}
              onClick={() => {
                setSelectedRecord(r);
                setIsDetailModalOpen(true);
              }}
              style={{ borderRadius: 6 }}
            />
          </Tooltip>
          {r.reconStatus === 'MISSING_IN_2B' || r.reconStatus === 'TAX_MISMATCH' ? (
            <Tooltip title="Notify Supplier to file GSTR-1">
              <Button
                size="small"
                type="text"
                danger
                icon={<Mail size={15} color="#DC2626" />}
                onClick={() => handleSendReminder(r)}
                style={{ borderRadius: 6 }}
              />
            </Tooltip>
          ) : (
            <Tooltip title={r.actionTaken || 'Confirm ITC Claim'}>
              <Button
                size="small"
                type="text"
                icon={<CheckCircle2 size={15} color="#16A34A" />}
                onClick={() => handleClaimItc(r)}
                style={{ borderRadius: 6 }}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px 28px', background: '#F8FAFC', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Luxury Header Bar */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          padding: '20px 24px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              backgroundColor: '#4318FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 10px rgba(67, 24, 255, 0.2)',
            }}
          >
            <ArrowRightLeft size={22} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', letterSpacing: '-0.01em' }}>
              ITC Reconciliation & GSTR-2B Matching Portal
            </div>
            <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 2 }}>
              Reconcile Purchase Inward Register vs GSTN Portal auto-drafted GSTR-2B for eligible Table 4 claims.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            icon={<RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />}
            onClick={handleSyncPortal}
            loading={isSyncing}
            style={{
              borderRadius: 8,
              height: 38,
              fontWeight: 600,
              color: '#4318FF',
              borderColor: '#D4C9FF',
              backgroundColor: '#F7F5FF',
            }}
          >
            Sync with GSTN 2B
          </Button>
          <Upload showUploadList={false} beforeUpload={() => { message.success('GSTR-2B JSON statement imported successfully'); return false; }}>
            <Button icon={<UploadIcon size={14} />} style={{ borderRadius: 8, height: 38, fontWeight: 600 }}>
              Upload 2B JSON
            </Button>
          </Upload>
          <Button
            type="primary"
            icon={<FileSpreadsheet size={15} />}
            style={{
              backgroundColor: '#4318FF',
              borderColor: '#4318FF',
              borderRadius: 8,
              height: 38,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(67, 24, 255, 0.25)',
            }}
            onClick={() => message.success('ITC Reconciliation Excel exported successfully!')}
          >
            Export Recon Report
          </Button>
        </div>
      </div>

      {/* 2. Luxury 4-Card Responsive Grid */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '18px 20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: '#64748B' }}>Books ITC (Purchase Reg)</span>
              <div style={{ padding: 6, borderRadius: 8, background: '#F1F5F9', color: '#475569' }}>
                <FileSpreadsheet size={16} />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>
                ₹{summary.totalBooksItc.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                Across {summary.totalRecords} inward invoices recorded
              </div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
              borderRadius: 14,
              border: '1px solid #BBF7D0',
              padding: '18px 20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#166534' }}>Auto-Drafted in GSTR-2B</span>
              <div style={{ padding: 6, borderRadius: 8, background: '#DCFCE7', color: '#15803D' }}>
                <CheckCircle2 size={16} />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#15803D' }}>
                ₹{summary.totalPortalItc.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 11.5, color: '#166534', fontWeight: 600, marginTop: 4 }}>
                ₹{summary.matchedItc.toLocaleString('en-IN')} (100% matched & eligible)
              </div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)',
              borderRadius: 14,
              border: '1px solid #FECACA',
              padding: '18px 20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#991B1B' }}>At-Risk ITC (Missing in 2B)</span>
              <div style={{ padding: 6, borderRadius: 8, background: '#FEE2E2', color: '#B91C1C' }}>
                <ShieldAlert size={16} />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#B91C1C' }}>
                ₹{summary.atRiskItc.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 11.5, color: '#DC2626', fontWeight: 600, marginTop: 4 }}>
                {summary.missing2BCount} supplier invoice(s) not in 2B
              </div>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
              borderRadius: 14,
              border: '1px solid #FDE68A',
              padding: '18px 20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#92400E' }}>Ineligible / Blocked ITC</span>
              <div style={{ padding: 6, borderRadius: 8, background: '#FEF3C7', color: '#D97706' }}>
                <AlertTriangle size={16} />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#D97706' }}>
                ₹{summary.ineligibleItc.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 11.5, color: '#B45309', marginTop: 4 }}>
                Blocked under Section 17(5) / Rule 42
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Luxury Filter & Search Bar */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ minWidth: 280, flex: 1, maxWidth: 420 }}>
          <Input
            placeholder="Search invoice #, supplier name or GSTIN..."
            prefix={<Search size={15} color="#94A3B8" style={{ marginRight: 6 }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ borderRadius: 8, height: 38 }}
            allowClear
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 180, height: 38 }}
            options={[
              { value: 'ALL', label: 'All Match Statuses' },
              { value: 'MATCHED', label: '100% Matched' },
              { value: 'MISSING_IN_2B', label: 'Missing in GSTR-2B' },
              { value: 'MISSING_IN_BOOKS', label: 'Missing in Books' },
              { value: 'TAX_MISMATCH', label: 'Tax Difference' },
            ]}
          />
          <Select
            value={eligibilityFilter}
            onChange={setEligibilityFilter}
            style={{ width: 180, height: 38 }}
            options={[
              { value: 'ALL', label: 'All Eligibility' },
              { value: 'ELIGIBLE', label: 'Eligible ITC' },
              { value: 'INELIGIBLE_RULE_38_42', label: 'Ineligible (Sec 17(5))' },
              { value: 'PENDING_SUPPLIER_FILING', label: 'Pending Supplier Filing' },
            ]}
          />
        </div>
      </div>

      {/* 4. Main Reconciliation Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          overflow: 'hidden',
        }}
      >
        <Table
          columns={columns}
          dataSource={filteredRecords}
          rowKey="id"
          pagination={{ pageSize: 8, showSizeChanger: false }}
          size="middle"
          scroll={{ x: 1200 }}
        />
      </div>

      {/* 5. Detailed Reconciliation Comparison Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-purple-950 font-bold text-base">
            <ArrowRightLeft className="w-4 h-4 text-purple-800" />
            ITC Record Comparison Details
          </div>
        }
        open={isDetailModalOpen}
        onCancel={() => {
          setIsDetailModalOpen(false);
          setSelectedRecord(null);
        }}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalOpen(false)} className="text-xs">
            Close
          </Button>,
          selectedRecord && (selectedRecord.reconStatus === 'MISSING_IN_2B' || selectedRecord.reconStatus === 'TAX_MISMATCH') && (
            <Button
              key="remind"
              type="primary"
              danger
              icon={<Mail className="w-3.5 h-3.5" />}
              onClick={() => {
                if (selectedRecord) handleSendReminder(selectedRecord);
                setIsDetailModalOpen(false);
              }}
              className="text-xs font-medium"
            >
              Email Supplier Notice
            </Button>
          ),
          selectedRecord && selectedRecord.reconStatus === 'MATCHED' && (
            <Button
              key="claim"
              type="primary"
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
              onClick={() => {
                if (selectedRecord) handleClaimItc(selectedRecord);
                setIsDetailModalOpen(false);
              }}
              className="text-xs font-semibold"
            >
              Accept ITC Claim
            </Button>
          ),
        ]}
        width={680}
      >
        {selectedRecord && (
          <div className="py-2 text-xs space-y-4">
            {/* Header info */}
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-100 flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-purple-950 block">{selectedRecord.supplierName}</span>
                <span className="text-purple-700 font-mono text-xs">GSTIN: {selectedRecord.supplierGstin}</span>
              </div>
              <div className="text-right">
                <span className="text-gray-500 block">Invoice: {selectedRecord.invoiceNo}</span>
                <span className="text-gray-500 block">Date: {selectedRecord.invoiceDate}</span>
              </div>
            </div>

            {/* Comparison Columns */}
            <div className="grid grid-cols-2 gap-4">
              {/* Purchase Books */}
              <div className="border border-gray-200 rounded-lg p-3 bg-white">
                <div className="font-semibold text-gray-900 border-b pb-2 mb-2 flex items-center justify-between">
                  <span>Purchase Register (Books)</span>
                  <Tag color="purple">Recorded</Tag>
                </div>
                <div className="space-y-1.5 text-gray-600">
                  <div className="flex justify-between">
                    <span>Taxable Value:</span>
                    <span className="font-medium text-gray-900">₹{selectedRecord.booksTaxable.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CGST:</span>
                    <span>₹{selectedRecord.booksCgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SGST:</span>
                    <span>₹{selectedRecord.booksSgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IGST:</span>
                    <span>₹{selectedRecord.booksIgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t font-bold text-gray-900">
                    <span>Total Tax (ITC):</span>
                    <span className="text-purple-900">₹{selectedRecord.booksTotalTax.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Portal 2B */}
              <div className="border border-purple-200 rounded-lg p-3 bg-purple-50/30">
                <div className="font-semibold text-purple-950 border-b pb-2 mb-2 flex items-center justify-between">
                  <span>GSTR-2B Auto-Drafted</span>
                  <Tag color="cyan">Portal</Tag>
                </div>
                <div className="space-y-1.5 text-gray-600">
                  <div className="flex justify-between">
                    <span>Taxable Value:</span>
                    <span className="font-medium text-gray-900">₹{selectedRecord.portalTaxable.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CGST:</span>
                    <span>₹{selectedRecord.portalCgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>SGST:</span>
                    <span>₹{selectedRecord.portalSgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IGST:</span>
                    <span>₹{selectedRecord.portalIgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t font-bold text-purple-950">
                    <span>Total Tax in 2B:</span>
                    <span className="text-purple-900">₹{selectedRecord.portalTotalTax.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reconciliation Variance & Advice */}
            <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">Tax Discrepancy Variance:</span>
                <span className={`font-bold ${selectedRecord.taxVariance === 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {selectedRecord.taxVariance === 0
                    ? '₹0.00 (Perfect Match)'
                    : `₹${Math.abs(selectedRecord.taxVariance).toLocaleString('en-IN')} (${selectedRecord.taxVariance < 0 ? 'Short in 2B' : 'Excess in 2B'})`}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                {selectedRecord.reconStatus === 'MATCHED'
                  ? 'Eligible to be fully claimed in Table 4(A)(5) of GSTR-3B return.'
                  : selectedRecord.reconStatus === 'MISSING_IN_2B'
                  ? 'Invoice is not reported by supplier in their GSTR-1. As per GST Rule 36(4), ITC cannot be availed without GSTR-2B reflection.'
                  : 'Invoice amounts differ between Purchase Register and GSTR-2B. Contact supplier to amend credit note or issue debit note.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ItcReconciliationPage;
