import React, { useState, useMemo, useEffect } from 'react';
import {
  Table,
  Button,
  Tag,
  Select,
  Tabs,
  Space,
  Tooltip,
  message,
  Card,
  Row,
  Col,
  Statistic,
  Badge,
  Modal,
  Divider,
} from 'antd';
import {
  FileText,
  Download,
  Printer,
  CheckCircle,
  FileCheck,
  TrendingUp,
  Percent,
  Calendar,
  Layers,
  ArrowRightLeft,
  FileSpreadsheet,
  AlertCircle,
  Clock,
  ShieldCheck,
  Sparkles,
  ArrowUp,
  CreditCard,
  Building2,
  ExternalLink,
  ChevronRight,
  Info,
  DollarSign,
  Search,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { HsnSummaryPage } from './HsnSummaryPage';

export const GstReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [activeReportTab, setActiveReportTab] = useState<'gstr1' | 'gstr3b' | 'gstr2b' | 'hsn' | 'gstr9' | 'sales' | 'purchase' | 'liability'>(() => {
    if (paramTab === 'gstr9') return 'gstr9';
    if (paramTab === 'hsn' || paramTab === 'hsn-summary') return 'hsn';
    if (paramTab === 'gstr2b' || paramTab === 'gstr-2b') return 'gstr2b';
    if (paramTab === 'gstr3b' || paramTab === 'gstr-3b') return 'gstr3b';
    return 'gstr1';
  });

  // Sync tab with URL search parameter if changed externally
  useEffect(() => {
    if (paramTab === 'gstr9' && activeReportTab !== 'gstr9') setActiveReportTab('gstr9');
    else if ((paramTab === 'hsn' || paramTab === 'hsn-summary') && activeReportTab !== 'hsn') setActiveReportTab('hsn');
    else if ((paramTab === 'gstr2b' || paramTab === 'gstr-2b') && activeReportTab !== 'gstr2b') setActiveReportTab('gstr2b');
    else if ((paramTab === 'gstr3b' || paramTab === 'gstr-3b') && activeReportTab !== 'gstr3b') setActiveReportTab('gstr3b');
    else if (paramTab === 'gstr1' && activeReportTab !== 'gstr1') setActiveReportTab('gstr1');
  }, [paramTab]);

  const handleTabChange = (k: string) => {
    setActiveReportTab(k as any);
    setSearchParams({ tab: k });
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedTableDetails, setSelectedTableDetails] = useState<any>(null);

  // Month Display Name
  const monthLabels: Record<string, string> = {
    '2026-11': 'November 2026',
    '2026-10': 'October 2026',
    '2026-09': 'September 2026',
    '2026-08': 'August 2026',
  };

  // GSTR-1 Outward Supplies Table Master
  const gstr1Data = [
    {
      key: 'b2b',
      tableNo: '4A, 4B, 6B, 6C',
      description: 'B2B Invoices (Taxable Outward Supplies to Registered Persons)',
      category: 'Registered Sales',
      count: 42,
      taxableValue: 4520000,
      igst: 420000,
      cgst: 196800,
      sgst: 196800,
      cess: 0,
      totalTax: 813600,
      status: 'Ready to File',
    },
    {
      key: 'b2cl',
      tableNo: '5A, 5B',
      description: 'B2C (Large) Invoices (Inter-State Supplies > ₹2.5 Lakhs)',
      category: 'Consumer High-Value',
      count: 6,
      taxableValue: 1850000,
      igst: 333000,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 333000,
      status: 'Ready to File',
    },
    {
      key: 'b2cs',
      tableNo: '7',
      description: 'B2C (Small) Invoices (Intra-State / Net of Credit & Debit Notes)',
      category: 'Retail / General B2C',
      count: 128,
      taxableValue: 980000,
      igst: 0,
      cgst: 88200,
      sgst: 88200,
      cess: 0,
      totalTax: 176400,
      status: 'Ready to File',
    },
    {
      key: 'cdnr',
      tableNo: '9B',
      description: 'Credit / Debit Notes (Registered Persons)',
      category: 'Adjustments & Returns',
      count: 5,
      taxableValue: -150000,
      igst: -12000,
      cgst: -7500,
      sgst: -7500,
      cess: 0,
      totalTax: -27000,
      status: 'Reconciled',
    },
    {
      key: 'exp',
      tableNo: '6A',
      description: 'Exports (Zero Rated Supplies With / Without Payment of Tax)',
      category: 'Zero-Rated / Foreign',
      count: 2,
      taxableValue: 850000,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      status: 'LUT Furnished',
    },
    {
      key: 'nil',
      tableNo: '8',
      description: 'Nil Rated, Exempted and Non-GST Outward Supplies',
      category: 'Exempted Schedule',
      count: 0,
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      status: 'Nil Return',
    },
    {
      key: 'hsn',
      tableNo: '12',
      description: 'HSN-wise Summary of Outward Supplies (Mandatory 4/6 Digits)',
      category: 'Statutory Tariff',
      count: 176,
      taxableValue: 8050000,
      igst: 741000,
      cgst: 277500,
      sgst: 277500,
      cess: 0,
      totalTax: 1296000,
      status: 'Validated',
    },
    {
      key: 'docs',
      tableNo: '13',
      description: 'Documents Issued Summary (Invoices, Credit/Debit Notes, Delivery Challans)',
      category: 'Audit Register',
      count: 181,
      taxableValue: 8050000,
      igst: 741000,
      cgst: 277500,
      sgst: 277500,
      cess: 0,
      totalTax: 1296000,
      status: 'Validated',
    },
  ];

  // GSTR-3B Summary Data
  const gstr3bData = [
    {
      key: '3.1.a',
      sectionCode: 'Table 3.1(a)',
      natureOfSupply: 'Outward taxable supplies (other than zero rated, nil and exempted)',
      taxableValue: 7200000,
      igst: 741000,
      cgst: 277500,
      sgst: 277500,
      cess: 0,
      totalTax: 1296000,
      taxType: 'Output Liability',
    },
    {
      key: '3.1.b',
      sectionCode: 'Table 3.1(b)',
      natureOfSupply: 'Outward taxable supplies (zero rated exports / SEZ)',
      taxableValue: 850000,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      taxType: 'Zero-Rated',
    },
    {
      key: '3.1.d',
      sectionCode: 'Table 3.1(d)',
      natureOfSupply: 'Inward supplies liable to reverse charge (RCM Under 9(3) / 9(4))',
      taxableValue: 120000,
      igst: 0,
      cgst: 10800,
      sgst: 10800,
      cess: 0,
      totalTax: 21600,
      taxType: 'RCM Inward Liability',
    },
    {
      key: '4.a.1',
      sectionCode: 'Table 4(A)(1)',
      natureOfSupply: 'ITC Available: Import of Goods (Bill of Entry Customs Port)',
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      taxType: 'ITC Import',
    },
    {
      key: '4.a.3',
      sectionCode: 'Table 4(A)(3)',
      natureOfSupply: 'ITC Available: Inward supplies liable to reverse charge (GTA / Legal)',
      taxableValue: 120000,
      igst: 0,
      cgst: 10800,
      sgst: 10800,
      cess: 0,
      totalTax: 21600,
      taxType: 'RCM ITC Claimed',
    },
    {
      key: '4.a.5',
      sectionCode: 'Table 4(A)(5)',
      natureOfSupply: 'All Other Eligible ITC (Inward supplies from registered domestic suppliers)',
      taxableValue: 4890000,
      igst: 520000,
      cgst: 180000,
      sgst: 180000,
      cess: 0,
      totalTax: 880000,
      taxType: 'Input Tax Credit',
    },
    {
      key: '4.b.2',
      sectionCode: 'Table 4(B)(2)',
      natureOfSupply: 'ITC Reversal as per Rule 38, 42, 43 and Section 17(5) Blocked Credits',
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      taxType: 'Blocked ITC Reversal',
    },
    {
      key: '5',
      sectionCode: 'Table 5',
      natureOfSupply: 'Values of Exempt, Nil-rated and Non-GST Inward Supplies',
      taxableValue: 340000,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      totalTax: 0,
      taxType: 'Exempt Inward',
    },
  ];

  // ITC Summary Breakdown (GSTR-2B vs 3B)
  const itcLedgerData = [
    {
      key: 'itc-cgst',
      head: 'CGST (Central Tax)',
      openingBalance: 42000,
      itcAutoPopulatedGstr2B: 180000,
      itcEligibleClaimed: 180000,
      ineligibleItc: 0,
      outputLiability: 277500,
      settledViaItc: 222000,
      balanceCashPayable: 55500,
    },
    {
      key: 'itc-sgst',
      head: 'SGST / UTGST (State Tax)',
      openingBalance: 42000,
      itcAutoPopulatedGstr2B: 180000,
      itcEligibleClaimed: 180000,
      ineligibleItc: 0,
      outputLiability: 277500,
      settledViaItc: 222000,
      balanceCashPayable: 55500,
    },
    {
      key: 'itc-igst',
      head: 'IGST (Integrated Tax)',
      openingBalance: 95000,
      itcAutoPopulatedGstr2B: 520000,
      itcEligibleClaimed: 520000,
      ineligibleItc: 0,
      outputLiability: 741000,
      settledViaItc: 615000,
      balanceCashPayable: 126000,
    },
    {
      key: 'itc-rcm',
      head: 'RCM Cash Liability (9(3)/9(4))',
      openingBalance: 0,
      itcAutoPopulatedGstr2B: 21600,
      itcEligibleClaimed: 21600,
      ineligibleItc: 0,
      outputLiability: 21600,
      settledViaItc: 0, // Mandatory cash payment under GST law
      balanceCashPayable: 21600,
    },
  ];

  // GSTR-9 Annual Return Mock Data
  const gstr9Data = [
    {
      key: 'part2',
      part: 'Part II',
      description: 'Details of Outward and Inward Supplies made during the Financial Year',
      taxableValue: 86400000,
      centralTax: 3888000,
      stateTax: 3888000,
      integratedTax: 7776000,
      totalTax: 15552000,
      auditVerdict: 'Fully Reconciled with Audited Financials',
    },
    {
      key: 'part3',
      part: 'Part III',
      description: 'Details of ITC availed as declared in returns filed during the Financial Year',
      taxableValue: 58680000,
      centralTax: 2640600,
      stateTax: 2640600,
      integratedTax: 5281200,
      totalTax: 10562400,
      auditVerdict: 'GSTR-2B vs 3B Variance Within 0.05%',
    },
    {
      key: 'part4',
      part: 'Part IV',
      description: 'Details of actual tax paid as declared in returns filed during the Financial Year',
      taxableValue: 86400000,
      centralTax: 1247400,
      stateTax: 1247400,
      integratedTax: 2494800,
      totalTax: 4989600,
      auditVerdict: '100% Challans Reconciled with GST PMT-06',
    },
    {
      key: 'part5',
      part: 'Part V',
      description: 'Particulars of transactions for previous FY declared in returns of April-October',
      taxableValue: 1240000,
      centralTax: 55800,
      stateTax: 55800,
      integratedTax: 111600,
      totalTax: 223200,
      auditVerdict: 'Spillover Invoices Adjusted in Oct 2026',
    },
  ];

  // Sales GST Inward / Outward Report Mock Data
  const salesGstData = [
    {
      key: 'inv-001',
      invoiceNo: 'INV-2026-0891',
      date: '2026-11-02',
      customerName: 'Tata Motors Precision Components Ltd',
      gstin: '27AAACT2727Q1ZW',
      state: 'Maharashtra (27)',
      taxableValue: 1250000,
      gstRate: '18%',
      igst: 225000,
      cgst: 0,
      sgst: 0,
      totalTax: 225000,
      invoiceTotal: 1475000,
      status: 'Filed GSTR-1',
    },
    {
      key: 'inv-002',
      invoiceNo: 'INV-2026-0892',
      date: '2026-11-05',
      customerName: 'Larsen & Toubro Heavy Engineering',
      gstin: '33AABCL3391M1ZD',
      state: 'Tamil Nadu (33)',
      taxableValue: 840000,
      gstRate: '18%',
      igst: 0,
      cgst: 75600,
      sgst: 75600,
      totalTax: 151200,
      invoiceTotal: 991200,
      status: 'Filed GSTR-1',
    },
    {
      key: 'inv-003',
      invoiceNo: 'INV-2026-0893',
      date: '2026-11-10',
      customerName: 'Bharat Electronics Systems',
      gstin: '29AABCB2901K1ZS',
      state: 'Karnataka (29)',
      taxableValue: 1650000,
      gstRate: '18%',
      igst: 297000,
      cgst: 0,
      sgst: 0,
      totalTax: 297000,
      invoiceTotal: 1947000,
      status: 'Filed GSTR-1',
    },
    {
      key: 'inv-004',
      invoiceNo: 'INV-2026-0894',
      date: '2026-11-14',
      customerName: 'Chennai Retail Distributors Network',
      gstin: '33AAACR4412P1ZM',
      state: 'Tamil Nadu (33)',
      taxableValue: 420000,
      gstRate: '12%',
      igst: 0,
      cgst: 25200,
      sgst: 25200,
      totalTax: 50400,
      invoiceTotal: 470400,
      status: 'Ready to File',
    },
    {
      key: 'inv-005',
      invoiceNo: 'INV-2026-0895',
      date: '2026-11-18',
      customerName: 'Sundaram Auto Components',
      gstin: '33AAACS5501B1ZN',
      state: 'Tamil Nadu (33)',
      taxableValue: 980000,
      gstRate: '18%',
      igst: 0,
      cgst: 88200,
      sgst: 88200,
      totalTax: 176400,
      invoiceTotal: 1156400,
      status: 'Ready to File',
    },
  ];

  // Purchase GST Report Mock Data
  const purchaseGstData = [
    {
      key: 'bill-001',
      billNo: 'PB-2026-4410',
      supplierBillNo: 'SUP/INV/9821',
      date: '2026-11-03',
      supplierName: 'Hindalco Industries Raw Materials',
      gstin: '27AAACH2201R1ZG',
      state: 'Maharashtra (27)',
      taxableValue: 1420000,
      gstRate: '18%',
      igst: 255600,
      cgst: 0,
      sgst: 0,
      totalTax: 255600,
      billTotal: 1675600,
      itcEligibility: 'Eligible ITC',
      gstr2bStatus: 'Matched in 2B',
    },
    {
      key: 'bill-002',
      billNo: 'PB-2026-4411',
      supplierBillNo: 'VND/TN/772',
      date: '2026-11-07',
      supplierName: 'Sri Balaji Fasteners & Hardware',
      gstin: '33AAAFB1123K1ZT',
      state: 'Tamil Nadu (33)',
      taxableValue: 350000,
      gstRate: '18%',
      igst: 0,
      cgst: 31500,
      sgst: 31500,
      totalTax: 63000,
      billTotal: 413000,
      itcEligibility: 'Eligible ITC',
      gstr2bStatus: 'Matched in 2B',
    },
    {
      key: 'bill-003',
      billNo: 'PB-2026-4412',
      supplierBillNo: 'ABB/IND/5519',
      date: '2026-11-12',
      supplierName: 'ABB Power Automation Gears',
      gstin: '29AABCA2291Q1ZD',
      state: 'Karnataka (29)',
      taxableValue: 1850000,
      gstRate: '18%',
      igst: 333000,
      cgst: 0,
      sgst: 0,
      totalTax: 333000,
      billTotal: 2183000,
      itcEligibility: 'Eligible ITC',
      gstr2bStatus: 'Matched in 2B',
    },
    {
      key: 'bill-004',
      billNo: 'PB-2026-4413',
      supplierBillNo: 'EXP/TRV/002',
      date: '2026-11-15',
      supplierName: 'Executive Business Travel Lounge',
      gstin: '33AAAET9910C1ZL',
      state: 'Tamil Nadu (33)',
      taxableValue: 45000,
      gstRate: '18%',
      igst: 0,
      cgst: 4050,
      sgst: 4050,
      totalTax: 8100,
      billTotal: 53100,
      itcEligibility: 'Blocked Sec 17(5)',
      gstr2bStatus: 'Ineligible ITC',
    },
  ];

  // Tax Liability Report Mock Data
  const taxLiabilityData = [
    {
      key: 'tax-cgst',
      taxHead: 'CGST (Central Goods & Services Tax)',
      grossOutputLiability: 277500,
      rcmOutputLiability: 10800,
      totalGrossLiability: 288300,
      itcAdjusted: 222000,
      netCashPayable: 66300,
      challanPaid: 66300,
      status: 'Settled via PMT-06',
    },
    {
      key: 'tax-sgst',
      taxHead: 'SGST (State Goods & Services Tax)',
      grossOutputLiability: 277500,
      rcmOutputLiability: 10800,
      totalGrossLiability: 288300,
      itcAdjusted: 222000,
      netCashPayable: 66300,
      challanPaid: 66300,
      status: 'Settled via PMT-06',
    },
    {
      key: 'tax-igst',
      taxHead: 'IGST (Integrated Goods & Services Tax)',
      grossOutputLiability: 741000,
      rcmOutputLiability: 0,
      totalGrossLiability: 741000,
      itcAdjusted: 615000,
      netCashPayable: 126000,
      challanPaid: 126000,
      status: 'Settled via PMT-06',
    },
    {
      key: 'tax-cess',
      taxHead: 'GST Compensation Cess',
      grossOutputLiability: 0,
      rcmOutputLiability: 0,
      totalGrossLiability: 0,
      itcAdjusted: 0,
      netCashPayable: 0,
      challanPaid: 0,
      status: 'Nil Return',
    },
  ];

  // Filtered GSTR-1 Data based on Search
  const filteredGstr1 = useMemo(() => {
    if (!searchQuery) return gstr1Data;
    const q = searchQuery.toLowerCase();
    return gstr1Data.filter(
      (item) =>
        item.tableNo.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [searchQuery, gstr1Data]);

  // Aggregate Metrics for Display
  const turnoverTotal = 8050000;
  const outwardTaxTotal = 1296000;
  const eligibleItcTotal = 880000;
  const netCashPayable = 416000 + 21600; // Output shortfall + RCM cash

  return (
    <div style={{ padding: '24px', background: '#F8FAFC', minHeight: '100vh', boxSizing: 'border-box' }}>
      {/* 1. Top Enterprise Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'nowrap',
          gap: 16,
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          boxSizing: 'border-box',
          width: '100%',
          marginBottom: 16,
        }}
      >
        {/* Left: Icon + Title & Subtitle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0, flex: 1 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)',
              flexShrink: 0,
            }}
          >
            <FileSpreadsheet size={22} />
          </div>
          <div style={{ minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: '#0F172A',
                  margin: 0,
                  lineHeight: 1.25,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                GST Compliance & Statutory Return Reports
              </h1>
              <Tag color="blue" style={{ fontSize: 11, fontWeight: 700, borderRadius: 6, margin: 0 }}>
                GSTIN: 33AABCB5512L1Z9
              </Tag>
            </div>
            <p
              style={{
                fontSize: 12,
                color: '#64748B',
                margin: '2px 0 0 0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Statutory filing readiness, GSTR-1 outward tables, GSTR-3B tax computation, ITC reconciliation & electronic cash ledger.
            </p>
          </div>
        </div>

        {/* Right: Period Selector + Quick Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={15} color="#2563EB" />
            <Select
              value={selectedMonth}
              onChange={setSelectedMonth}
              style={{ width: 165, height: 38 }}
              options={[
                { value: '2026-11', label: 'November 2026 (Active)' },
                { value: '2026-10', label: 'October 2026' },
                { value: '2026-09', label: 'September 2026' },
                { value: '2026-08', label: 'August 2026' },
              ]}
            />
          </div>

          <Button
            icon={<ArrowRightLeft size={14} color="#2563EB" />}
            onClick={() => navigate('/app/finance/gst/itc-reconciliation')}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 12.5,
              borderColor: '#E2E8F0',
              color: '#0F172A',
              backgroundColor: '#FFFFFF',
              height: 38,
              padding: '0 12px',
              whiteSpace: 'nowrap',
            }}
          >
            ITC Reconciliation
          </Button>

          <Button
            type="primary"
            icon={<Download size={14} />}
            onClick={() => setIsExportModalOpen(true)}
            style={{
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 12.5,
              background: '#2563EB',
              borderColor: '#2563EB',
              height: 38,
              padding: '0 14px',
              boxShadow: '0 2px 6px rgba(37,99,235,0.25)',
              whiteSpace: 'nowrap',
            }}
          >
            Export GSTR Package
          </Button>
        </div>
      </div>

      {/* 2. Top Metric KPI Row - 4 Cards Single Responsive Line */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 14,
          width: '100%',
          marginBottom: 16,
        }}
      >
        {/* Card 1: Total Taxable Turnover */}
        <div
          style={{
            background: '#F0F9FF',
            border: '1px solid #BAE6FD',
            borderRadius: 14,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: '#0284C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Taxable Outward Supplies
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                ₹{(turnoverTotal / 100000).toFixed(2)} L
              </span>
              <span style={{ fontSize: 10.5, fontWeight: 700, color: '#0284C7', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                <ArrowUp size={10} /> +14.2%
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: '#0369A1', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              181 Outward Documents
            </div>
          </div>
        </div>

        {/* Card 2: Outward Tax Liability */}
        <div
          style={{
            background: '#FFF5F5',
            border: '1px solid #FED7D7',
            borderRadius: 14,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: '#E53E3E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Percent size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Gross GST Output Liability
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: '#C53030', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                ₹{(outwardTaxTotal / 100000).toFixed(2)} L
              </span>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#C53030', background: '#FEE2E2', padding: '1px 5px', borderRadius: 4 }}>
                GSTR-1
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: '#C53030', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              IGST: ₹7.41L | CGST/SGST: ₹5.55L
            </div>
          </div>
        </div>

        {/* Card 3: Eligible Input Tax Credit */}
        <div
          style={{
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: 14,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <CheckCircle size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Eligible Input Tax Credit (ITC)
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: '#15803D', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                ₹{(eligibleItcTotal / 100000).toFixed(2)} L
              </span>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#15803D', background: '#DCFCE7', padding: '1px 5px', borderRadius: 4 }}>
                GSTR-2B
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: '#15803D', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              100% Matched With Inward Bills
            </div>
          </div>
        </div>

        {/* Card 4: Net Tax Payable via Cash */}
        <div
          style={{
            background: '#FAF5FF',
            border: '1px solid #E9D5FF',
            borderRadius: 14,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: '#9333EA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <CreditCard size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Net Electronic Cash Ledger
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: '#7E22CE', lineHeight: 1.1, whiteSpace: 'nowrap' }}>
                ₹{(netCashPayable / 100000).toFixed(2)} L
              </span>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#7E22CE', background: '#F3E8FF', padding: '1px 5px', borderRadius: 4 }}>
                Challan PMT-06
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: '#7E22CE', fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Includes RCM Cash ₹21,600
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Card with Premium Tab Navigation */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          padding: '16px 20px',
        }}
      >
        <Tabs
          activeKey={activeReportTab}
          onChange={handleTabChange}
          tabBarStyle={{ marginBottom: 16 }}
          items={[
            {
              key: 'gstr1',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <FileText size={15} color={activeReportTab === 'gstr1' ? '#2563EB' : '#64748B'} />
                  GSTR-1
                </span>
              ),
            },
            {
              key: 'gstr3b',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <FileCheck size={15} color={activeReportTab === 'gstr3b' ? '#2563EB' : '#64748B'} />
                  GSTR-3B
                </span>
              ),
            },
            {
              key: 'gstr2b',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <CheckCircle size={15} color={activeReportTab === 'gstr2b' ? '#2563EB' : '#64748B'} />
                  GSTR-2B
                </span>
              ),
            },
            {
              key: 'hsn',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Percent size={15} color={activeReportTab === 'hsn' ? '#2563EB' : '#64748B'} />
                  HSN Summary
                </span>
              ),
            },
            {
              key: 'gstr9',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Layers size={15} color={activeReportTab === 'gstr9' ? '#2563EB' : '#64748B'} />
                  GSTR-9 Annual Return
                </span>
              ),
            },
            {
              key: 'sales',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <TrendingUp size={15} color={activeReportTab === 'sales' ? '#2563EB' : '#64748B'} />
                  Sales GST
                </span>
              ),
            },
            {
              key: 'purchase',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <CreditCard size={15} color={activeReportTab === 'purchase' ? '#2563EB' : '#64748B'} />
                  Purchase GST
                </span>
              ),
            },
            {
              key: 'liability',
              label: (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Percent size={15} color={activeReportTab === 'liability' ? '#2563EB' : '#64748B'} />
                  Tax Liability
                </span>
              ),
            },
          ]}
        />

        {/* Tab 1: GSTR-1 Outward Supplies */}
        {activeReportTab === 'gstr1' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
                gap: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  padding: '0 12px',
                  height: 38,
                  width: 320,
                }}
              >
                <Search size={14} color="#64748B" style={{ marginRight: 8, flexShrink: 0 }} />
                <input
                  placeholder="Filter GSTR-1 tables (e.g. B2B, HSN, Credit Notes)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: 12.5,
                    color: '#0F172A',
                    width: '100%',
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Button
                  icon={<FileSpreadsheet size={14} color="#16A34A" />}
                  onClick={() => message.success('Exporting GSTR-1 table-wise outward schedule to Excel...')}
                  style={{
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 12.5,
                    borderColor: '#E2E8F0',
                  }}
                >
                  Export Excel (.xlsx)
                </Button>
                <Button
                  type="primary"
                  icon={<Download size={14} />}
                  onClick={() => message.success(`Generating GSTR-1 official government JSON schema for ${monthLabels[selectedMonth]}`)}
                  style={{
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 12.5,
                    background: '#2563EB',
                    borderColor: '#2563EB',
                  }}
                >
                  Download GSTR-1 JSON
                </Button>
              </div>
            </div>

            <Table
              dataSource={filteredGstr1}
              rowKey="key"
              pagination={false}
              size="middle"
              scroll={{ x: 1100 }}
              columns={[
                {
                  title: 'Table #',
                  dataIndex: 'tableNo',
                  key: 'tableNo',
                  width: 130,
                  render: (t) => (
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        fontSize: 11.5,
                        color: '#1D4ED8',
                        background: '#EFF6FF',
                        padding: '3px 8px',
                        borderRadius: 6,
                        border: '1px solid #BFDBFE',
                        display: 'inline-block',
                      }}
                    >
                      Table {t}
                    </span>
                  ),
                },
                {
                  title: 'Table Description & Classification',
                  key: 'desc',
                  render: (_, r) => (
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.description}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <Tag color="cyan" style={{ fontSize: 10.5, borderRadius: 4, margin: 0 }}>
                          {r.category}
                        </Tag>
                        <span>• Status: {r.status}</span>
                      </div>
                    </div>
                  ),
                },
                {
                  title: 'Count',
                  dataIndex: 'count',
                  key: 'count',
                  align: 'center',
                  width: 90,
                  render: (c) => (
                    <Tag color="blue" style={{ fontWeight: 700, fontSize: 12, borderRadius: 6 }}>
                      {c}
                    </Tag>
                  ),
                },
                {
                  title: 'Taxable Turnover',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  width: 140,
                  render: (v) => (
                    <span style={{ fontWeight: 700, color: v < 0 ? '#DC2626' : '#0F172A', fontSize: 13 }}>
                      ₹{v.toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  title: 'IGST',
                  dataIndex: 'igst',
                  key: 'igst',
                  align: 'right',
                  width: 120,
                  render: (v) => (
                    <span style={{ color: v < 0 ? '#DC2626' : '#334155', fontWeight: 600, fontSize: 12.5 }}>
                      {v !== 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'CGST',
                  dataIndex: 'cgst',
                  key: 'cgst',
                  align: 'right',
                  width: 110,
                  render: (v) => (
                    <span style={{ color: v < 0 ? '#DC2626' : '#334155', fontWeight: 600, fontSize: 12.5 }}>
                      {v !== 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'SGST',
                  dataIndex: 'sgst',
                  key: 'sgst',
                  align: 'right',
                  width: 110,
                  render: (v) => (
                    <span style={{ color: v < 0 ? '#DC2626' : '#334155', fontWeight: 600, fontSize: 12.5 }}>
                      {v !== 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'Total Tax',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  width: 130,
                  render: (v) => (
                    <span style={{ fontWeight: 800, color: v < 0 ? '#DC2626' : '#1D4ED8', fontSize: 13 }}>
                      ₹{v.toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  title: 'Action',
                  key: 'action',
                  width: 90,
                  align: 'center',
                  render: (_, r) => (
                    <Button
                      size="small"
                      type="link"
                      onClick={() => setSelectedTableDetails(r)}
                      style={{ fontWeight: 600, fontSize: 12, color: '#2563EB' }}
                    >
                      View Details
                    </Button>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* Tab 2: GSTR-3B Tax Computation */}
        {activeReportTab === 'gstr3b' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  GSTR-3B Monthly Self-Assessed Tax Liability & Input Tax Credit
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Statutory Form under Section 39 of CGST Act)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  icon={<Printer size={14} />}
                  onClick={() => window.print()}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5 }}
                >
                  Print Summary
                </Button>
                <Button
                  type="primary"
                  icon={<Download size={14} />}
                  onClick={() => message.success('Exporting GSTR-3B official PDF report...')}
                  style={{
                    borderRadius: 8,
                    fontWeight: 600,
                    fontSize: 12.5,
                    background: '#2563EB',
                    borderColor: '#2563EB',
                  }}
                >
                  Export GSTR-3B PDF
                </Button>
              </div>
            </div>

            <Table
              dataSource={gstr3bData}
              rowKey="key"
              pagination={false}
              size="middle"
              scroll={{ x: 1050 }}
              columns={[
                {
                  title: 'Section Code',
                  dataIndex: 'sectionCode',
                  key: 'sectionCode',
                  width: 140,
                  render: (s) => (
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        fontSize: 11.5,
                        color: '#1D4ED8',
                        background: '#EFF6FF',
                        padding: '3px 8px',
                        borderRadius: 6,
                        border: '1px solid #BFDBFE',
                      }}
                    >
                      {s}
                    </span>
                  ),
                },
                {
                  title: 'Nature of Supplies',
                  key: 'nature',
                  render: (_, r) => (
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>{r.natureOfSupply}</div>
                      <Tag color={r.taxType.includes('Liability') ? 'red' : 'green'} style={{ fontSize: 10, borderRadius: 4, marginTop: 2 }}>
                        {r.taxType}
                      </Tag>
                    </div>
                  ),
                },
                {
                  title: 'Taxable Value',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  width: 140,
                  render: (v) => (
                    <span style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>
                      {v > 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'Integrated Tax (IGST)',
                  dataIndex: 'igst',
                  key: 'igst',
                  align: 'right',
                  width: 130,
                  render: (v) => (
                    <span style={{ color: '#334155', fontWeight: 500, fontSize: 12.5 }}>
                      {v > 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'Central Tax (CGST)',
                  dataIndex: 'cgst',
                  key: 'cgst',
                  align: 'right',
                  width: 120,
                  render: (v) => (
                    <span style={{ color: '#334155', fontWeight: 500, fontSize: 12.5 }}>
                      {v > 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'State Tax (SGST)',
                  dataIndex: 'sgst',
                  key: 'sgst',
                  align: 'right',
                  width: 120,
                  render: (v) => (
                    <span style={{ color: '#334155', fontWeight: 500, fontSize: 12.5 }}>
                      {v > 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
                {
                  title: 'Total Tax',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  width: 140,
                  render: (v) => (
                    <span style={{ fontWeight: 800, color: v > 0 ? '#1D4ED8' : '#64748B', fontSize: 13 }}>
                      {v > 0 ? `₹${v.toLocaleString('en-IN')}` : '—'}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* Tab 3: GSTR-9 Annual Return */}
        {activeReportTab === 'gstr2b' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  GSTR-2B Auto-Drafted ITC Statement
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Inward supplies auto-populated from suppliers' filed GSTR-1 returns)
                </span>
              </div>
              <Button
                type="primary"
                icon={<Download size={14} />}
                onClick={() => message.success('Exporting GSTR-2B Statement...')}
                style={{
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 12.5,
                  background: '#2563EB',
                  borderColor: '#2563EB',
                }}
              >
                Export GSTR-2B
              </Button>
            </div>

            <Table
              dataSource={purchaseGstData}
              rowKey="key"
              pagination={{ pageSize: 8 }}
              className="gst-interactive-table"
              columns={[
                {
                  title: 'Supplier & GSTIN',
                  dataIndex: 'supplierName',
                  key: 'supplierName',
                  render: (name, r) => (
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 12.5 }}>{name}</div>
                      <span style={{ fontFamily: 'monospace', fontSize: 11, color: '#2563EB' }}>{r.gstin}</span>
                    </div>
                  ),
                },
                {
                  title: 'Supplier Bill No',
                  dataIndex: 'supplierBillNo',
                  key: 'supplierBillNo',
                  render: (b) => <span style={{ fontFamily: 'monospace', fontWeight: 600, fontSize: 12 }}>{b}</span>,
                },
                {
                  title: 'Date',
                  dataIndex: 'date',
                  key: 'date',
                  render: (d) => <span style={{ color: '#64748B', fontSize: 12 }}>{d}</span>,
                },
                {
                  title: 'Taxable Value',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  render: (v) => <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Eligible ITC',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  render: (v) => <span style={{ fontWeight: 700, color: '#16A34A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'GSTR-2B Status',
                  dataIndex: 'gstr2bStatus',
                  key: 'gstr2bStatus',
                  align: 'center',
                  render: (st) => (
                    <Tag color={st === 'Matched in 2B' ? 'green' : 'red'} style={{ borderRadius: 6, fontWeight: 700 }}>
                      {st}
                    </Tag>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* Tab HSN Summary */}
        {activeReportTab === 'hsn' && (
          <div style={{ marginTop: 4 }}>
            <HsnSummaryPage />
          </div>
        )}

        {/* Tab 3: GSTR-9 Annual Return */}
        {activeReportTab === 'gstr9' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  GSTR-9 Annual Return Reconciliation (Consolidated FY 2025-26)
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Statutory Annual Return for Turnover &gt; ₹2 Crores)
                </span>
              </div>
              <Button
                type="primary"
                icon={<Download size={14} />}
                onClick={() => message.success('Exporting GSTR-9 Annual Package...')}
                style={{
                  borderRadius: 8,
                  fontWeight: 600,
                  fontSize: 12.5,
                  background: '#2563EB',
                  borderColor: '#2563EB',
                }}
              >
                Export GSTR-9 Packet
              </Button>
            </div>

            <Table
              dataSource={gstr9Data}
              rowKey="key"
              pagination={false}
              size="middle"
              scroll={{ x: 1100 }}
              columns={[
                {
                  title: 'Part',
                  dataIndex: 'part',
                  key: 'part',
                  width: 100,
                  render: (p) => (
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        fontSize: 11.5,
                        color: '#1D4ED8',
                        background: '#EFF6FF',
                        padding: '3px 8px',
                        borderRadius: 6,
                        border: '1px solid #BFDBFE',
                      }}
                    >
                      {p}
                    </span>
                  ),
                },
                {
                  title: 'Description of Annual Consolidation',
                  key: 'desc',
                  render: (_, r) => (
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>{r.description}</div>
                      <Tag color="cyan" style={{ fontSize: 10.5, borderRadius: 4, marginTop: 2 }}>
                        {r.auditVerdict}
                      </Tag>
                    </div>
                  ),
                },
                {
                  title: 'Taxable Turnover',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  width: 140,
                  render: (v) => (
                    <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 12.5 }}>
                      ₹{v.toLocaleString('en-IN')}
                    </span>
                  ),
                },
                {
                  title: 'CGST',
                  dataIndex: 'centralTax',
                  key: 'centralTax',
                  align: 'right',
                  width: 120,
                  render: (v) => <span style={{ color: '#334155', fontWeight: 500 }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'SGST',
                  dataIndex: 'stateTax',
                  key: 'stateTax',
                  align: 'right',
                  width: 120,
                  render: (v) => <span style={{ color: '#334155', fontWeight: 500 }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'IGST',
                  dataIndex: 'integratedTax',
                  key: 'integratedTax',
                  align: 'right',
                  width: 120,
                  render: (v) => <span style={{ color: '#334155', fontWeight: 500 }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Total Tax',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  width: 130,
                  render: (v) => (
                    <span style={{ fontWeight: 800, color: '#1D4ED8', fontSize: 13 }}>
                      ₹{v.toLocaleString('en-IN')}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* Tab 4: Sales GST Report */}
        {activeReportTab === 'sales' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  Sales GST Outward Register ({monthLabels[selectedMonth]})
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Invoice-level tax breakup for B2B &amp; B2C transactions)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  icon={<FileSpreadsheet size={14} color="#16A34A" />}
                  onClick={() => message.success('Exporting Sales GST Report to Excel...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5 }}
                >
                  Export Excel
                </Button>
                <Button
                  type="primary"
                  icon={<Download size={14} />}
                  onClick={() => message.success('Exporting full sales tax register PDF...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5, background: '#2563EB', borderColor: '#2563EB' }}
                >
                  Print Report
                </Button>
              </div>
            </div>

            <Table
              dataSource={salesGstData}
              rowKey="key"
              pagination={{ pageSize: 10 }}
              size="middle"
              scroll={{ x: 1200 }}
              columns={[
                {
                  title: 'Invoice No',
                  dataIndex: 'invoiceNo',
                  key: 'invoiceNo',
                  width: 140,
                  render: (t) => <span style={{ fontWeight: 700, color: '#2563EB', fontFamily: 'monospace' }}>{t}</span>,
                },
                {
                  title: 'Date',
                  dataIndex: 'date',
                  key: 'date',
                  width: 110,
                  render: (d) => <span style={{ color: '#64748B', fontSize: 12 }}>{d}</span>,
                },
                {
                  title: 'Customer Name & GSTIN',
                  key: 'cust',
                  render: (_, r) => (
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>{r.customerName}</div>
                      <div style={{ fontSize: 11, color: '#64748B', fontFamily: 'monospace' }}>{r.gstin} ({r.state})</div>
                    </div>
                  ),
                },
                {
                  title: 'Taxable Amt',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  width: 130,
                  render: (v) => <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Rate',
                  dataIndex: 'gstRate',
                  key: 'gstRate',
                  align: 'center',
                  width: 80,
                  render: (r) => <Tag color="blue">{r}</Tag>,
                },
                {
                  title: 'IGST',
                  dataIndex: 'igst',
                  key: 'igst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'CGST',
                  dataIndex: 'cgst',
                  key: 'cgst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'SGST',
                  dataIndex: 'sgst',
                  key: 'sgst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'Total Tax',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  width: 120,
                  render: (v) => <span style={{ fontWeight: 700, color: '#2563EB' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Invoice Total',
                  dataIndex: 'invoiceTotal',
                  key: 'invoiceTotal',
                  align: 'right',
                  width: 130,
                  render: (v) => <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  width: 120,
                  render: (s) => <Tag color={s.includes('Filed') ? 'success' : 'processing'}>{s}</Tag>,
                },
              ]}
            />
          </div>
        )}

        {/* Tab 5: Purchase GST Report */}
        {activeReportTab === 'purchase' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  Purchase GST Inward Register ({monthLabels[selectedMonth]})
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Supplier bills, ITC eligibility, GSTR-2B match status)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  icon={<FileSpreadsheet size={14} color="#16A34A" />}
                  onClick={() => message.success('Exporting Purchase GST Register to Excel...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5 }}
                >
                  Export Excel
                </Button>
                <Button
                  type="primary"
                  icon={<Download size={14} />}
                  onClick={() => message.success('Downloading ITC Inward Purchase schedule...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5, background: '#2563EB', borderColor: '#2563EB' }}
                >
                  Download Register
                </Button>
              </div>
            </div>

            <Table
              dataSource={purchaseGstData}
              rowKey="key"
              pagination={{ pageSize: 10 }}
              size="middle"
              scroll={{ x: 1200 }}
              columns={[
                {
                  title: 'Bill No & Ref',
                  key: 'billNo',
                  width: 150,
                  render: (_, r) => (
                    <div>
                      <span style={{ fontWeight: 700, color: '#2563EB', fontFamily: 'monospace' }}>{r.billNo}</span>
                      <div style={{ fontSize: 11, color: '#64748B' }}>Ref: {r.supplierBillNo}</div>
                    </div>
                  ),
                },
                {
                  title: 'Date',
                  dataIndex: 'date',
                  key: 'date',
                  width: 105,
                  render: (d) => <span style={{ color: '#64748B', fontSize: 12 }}>{d}</span>,
                },
                {
                  title: 'Supplier & GSTIN',
                  key: 'sup',
                  render: (_, r) => (
                    <div>
                      <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>{r.supplierName}</div>
                      <div style={{ fontSize: 11, color: '#64748B', fontFamily: 'monospace' }}>{r.gstin} ({r.state})</div>
                    </div>
                  ),
                },
                {
                  title: 'Taxable Amt',
                  dataIndex: 'taxableValue',
                  key: 'taxableValue',
                  align: 'right',
                  width: 130,
                  render: (v) => <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'IGST',
                  dataIndex: 'igst',
                  key: 'igst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'CGST',
                  dataIndex: 'cgst',
                  key: 'cgst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'SGST',
                  dataIndex: 'sgst',
                  key: 'sgst',
                  align: 'right',
                  width: 110,
                  render: (v) => <span>{v > 0 ? `₹${v.toLocaleString('en-IN')}` : '-'}</span>,
                },
                {
                  title: 'Total Tax (ITC)',
                  dataIndex: 'totalTax',
                  key: 'totalTax',
                  align: 'right',
                  width: 120,
                  render: (v) => <span style={{ fontWeight: 700, color: '#16A34A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Bill Total',
                  dataIndex: 'billTotal',
                  key: 'billTotal',
                  align: 'right',
                  width: 130,
                  render: (v) => <span style={{ fontWeight: 800, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'ITC & 2B Status',
                  key: 'itcStat',
                  width: 160,
                  render: (_, r) => (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <Tag color={r.itcEligibility.includes('Eligible') ? 'green' : 'error'} style={{ margin: 0, fontSize: 11 }}>
                        {r.itcEligibility}
                      </Tag>
                      <Tag color="cyan" style={{ margin: 0, fontSize: 10.5 }}>
                        {r.gstr2bStatus}
                      </Tag>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}

        {/* Tab 6: Tax Liability Report */}
        {activeReportTab === 'liability' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  Statutory Tax Liability &amp; Cash Settlement Report ({monthLabels[selectedMonth]})
                </span>
                <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>
                  (Net Output Tax, Inward RCM Liability, Electronic Credit Ledger Offset &amp; Net Cash Paid)
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  icon={<FileSpreadsheet size={14} color="#16A34A" />}
                  onClick={() => message.success('Exporting Tax Liability Summary...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5 }}
                >
                  Export Summary
                </Button>
                <Button
                  type="primary"
                  icon={<Download size={14} />}
                  onClick={() => message.success('Downloading PMT-06 challan records...')}
                  style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5, background: '#2563EB', borderColor: '#2563EB' }}
                >
                  Download PMT-06 Summary
                </Button>
              </div>
            </div>

            <Table
              dataSource={taxLiabilityData}
              rowKey="key"
              pagination={false}
              size="middle"
              scroll={{ x: 1100 }}
              columns={[
                {
                  title: 'Tax Head',
                  dataIndex: 'taxHead',
                  key: 'taxHead',
                  render: (th) => <span style={{ fontWeight: 700, color: '#0F172A', fontSize: 12.5 }}>{th}</span>,
                },
                {
                  title: 'Forward Charge Liability',
                  dataIndex: 'grossOutputLiability',
                  key: 'grossOutputLiability',
                  align: 'right',
                  width: 160,
                  render: (v) => <span>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'RCM Cash Liability',
                  dataIndex: 'rcmOutputLiability',
                  key: 'rcmOutputLiability',
                  align: 'right',
                  width: 140,
                  render: (v) => <span style={{ color: v > 0 ? '#DC2626' : '#64748B' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Total Gross Liability',
                  dataIndex: 'totalGrossLiability',
                  key: 'totalGrossLiability',
                  align: 'right',
                  width: 150,
                  render: (v) => <span style={{ fontWeight: 700, color: '#0F172A' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'ITC Offset (Rule 88A)',
                  dataIndex: 'itcAdjusted',
                  key: 'itcAdjusted',
                  align: 'right',
                  width: 160,
                  render: (v) => <span style={{ color: '#16A34A', fontWeight: 600 }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Net Cash Liability',
                  dataIndex: 'netCashPayable',
                  key: 'netCashPayable',
                  align: 'right',
                  width: 150,
                  render: (v) => <span style={{ fontWeight: 800, color: '#2563EB' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Challan Paid',
                  dataIndex: 'challanPaid',
                  key: 'challanPaid',
                  align: 'right',
                  width: 140,
                  render: (v) => <span style={{ fontWeight: 700, color: '#059669' }}>₹{v.toLocaleString('en-IN')}</span>,
                },
                {
                  title: 'Statutory Status',
                  dataIndex: 'status',
                  key: 'status',
                  width: 160,
                  render: (s) => (
                    <Tag color={s.includes('Settled') ? 'success' : 'default'} style={{ fontWeight: 600 }}>
                      {s}
                    </Tag>
                  ),
                },
              ]}
            />
          </div>
        )}
      </div>

      {/* View Table Details Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
            <FileText size={18} color="#2563EB" />
            GSTR-1 Table {selectedTableDetails?.tableNo} Details Breakdown
          </div>
        }
        open={Boolean(selectedTableDetails)}
        onCancel={() => setSelectedTableDetails(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedTableDetails(null)}>
            Close
          </Button>,
          <Button
            key="export"
            type="primary"
            icon={<Download size={14} />}
            style={{ background: '#2563EB', borderColor: '#2563EB' }}
            onClick={() => {
              message.success(`Exporting breakdown for Table ${selectedTableDetails?.tableNo}...`);
              setSelectedTableDetails(null);
            }}
          >
            Export Table Invoices
          </Button>,
        ]}
        width={650}
      >
        {selectedTableDetails && (
          <div style={{ padding: '8px 0' }}>
            <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 10, border: '1px solid #E2E8F0', marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{selectedTableDetails.description}</div>
              <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4 }}>
                Category: <b>{selectedTableDetails.category}</b> | Statutory Code: <b>Table {selectedTableDetails.tableNo}</b>
              </div>
            </div>

            <Row gutter={[12, 12]}>
              <Col span={12}>
                <div style={{ background: '#FFFFFF', padding: 10, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Total Document Count</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                    {selectedTableDetails.count} Invoices
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ background: '#FFFFFF', padding: 10, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Taxable Aggregate Turnover</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                    ₹{selectedTableDetails.taxableValue.toLocaleString('en-IN')}
                  </div>
                </div>
              </Col>
            </Row>

            <Divider style={{ margin: '14px 0' }} />

            <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 8 }}>
              Statutory Tax Component Split:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              <div style={{ background: '#EFF6FF', padding: 10, borderRadius: 8, border: '1px solid #BFDBFE' }}>
                <div style={{ fontSize: 11, color: '#1E40AF', fontWeight: 600 }}>Integrated Tax (IGST)</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#1E3A8A', marginTop: 2 }}>
                  ₹{selectedTableDetails.igst.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#EFF6FF', padding: 10, borderRadius: 8, border: '1px solid #BFDBFE' }}>
                <div style={{ fontSize: 11, color: '#1E40AF', fontWeight: 600 }}>Central Tax (CGST)</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#1E3A8A', marginTop: 2 }}>
                  ₹{selectedTableDetails.cgst.toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ background: '#EFF6FF', padding: 10, borderRadius: 8, border: '1px solid #BFDBFE' }}>
                <div style={{ fontSize: 11, color: '#1E40AF', fontWeight: 600 }}>State Tax (SGST)</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#1E3A8A', marginTop: 2 }}>
                  ₹{selectedTableDetails.sgst.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 14,
                padding: '10px 14px',
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: '#166534' }}>Total Government Tax Liability:</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#15803D' }}>
                ₹{selectedTableDetails.totalTax.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Export GSTR Package Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
            <Download size={18} color="#2563EB" />
            Generate Statutory GST Return Filing Package
          </div>
        }
        open={isExportModalOpen}
        onCancel={() => setIsExportModalOpen(false)}
        footer={null}
        width={560}
      >
        <div style={{ padding: '10px 0' }}>
          <p style={{ fontSize: 12.5, color: '#64748B', margin: '0 0 16px 0' }}>
            Download complete filing packages formatted to Government GSTN specifications for <b>{monthLabels[selectedMonth]}</b>.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>GSTR-1 Portal JSON Payload</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Direct upload to GST Common Portal (B2B, B2CL, B2CS, CDNR, HSN)</div>
              </div>
              <Button
                type="primary"
                size="small"
                icon={<Download size={13} />}
                style={{ background: '#2563EB', borderColor: '#2563EB', fontWeight: 600, borderRadius: 6 }}
                onClick={() => {
                  message.success('Downloaded GSTR-1 government JSON successfully.');
                  setIsExportModalOpen(false);
                }}
              >
                JSON
              </Button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>GSTR-3B Computation Excel Workbook</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Complete tax computation sheet with ITC set-off under Rule 88A</div>
              </div>
              <Button
                size="small"
                icon={<FileSpreadsheet size={13} color="#16A34A" />}
                style={{ borderColor: '#E2E8F0', fontWeight: 600, borderRadius: 6 }}
                onClick={() => {
                  message.success('Downloaded GSTR-3B Excel workbook.');
                  setIsExportModalOpen(false);
                }}
              >
                Excel
              </Button>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: 10,
                border: '1px solid #E2E8F0',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>Full Compliance Summary Report (PDF)</div>
                <div style={{ fontSize: 11.5, color: '#64748B' }}>Auditor & CA sign-off printable report with electronic signature block</div>
              </div>
              <Button
                size="small"
                icon={<Printer size={13} />}
                style={{ borderColor: '#E2E8F0', fontWeight: 600, borderRadius: 6 }}
                onClick={() => {
                  message.success('Downloaded Full GST Compliance PDF Report.');
                  setIsExportModalOpen(false);
                }}
              >
                PDF
              </Button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Button onClick={() => setIsExportModalOpen(false)} style={{ borderRadius: 8 }}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GstReportsPage;
