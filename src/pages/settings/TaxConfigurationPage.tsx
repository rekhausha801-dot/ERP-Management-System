import React, { useState, useMemo } from 'react';
import {
  App,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  message,
  Tooltip,
  Divider,
  Row,
  Col,
  Table,
  Tabs,
  Badge,
  Popconfirm,
  Card,
  DatePicker,
} from 'antd';
import {
  Receipt,
  Plus,
  Search,
  FileSpreadsheet,
  Download,
  Percent,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Edit2,
  Trash2,
  Shield,
  Layers,
  Sparkles,
  ArrowUpRight,
  Info,
  Check,
  Building2,
  Calendar,
  FileText,
  Scale,
  RefreshCw,
  Printer,
  History,
  FileCheck,
  TrendingUp,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import { useTax, TaxSlab, HsnSacMapping, RcmConfig, TdsTcsConfig } from '../../context/TaxContext';

type TabKey = 'config' | 'rates' | 'hsn' | 'exemptions' | 'calculator' | 'reports';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'config', label: 'Tax Configuration' },
  { key: 'rates', label: 'GST Tax Rates' },
  { key: 'hsn', label: 'HSN / SAC Codes' },
  { key: 'exemptions', label: 'Tax Exemptions' },
  { key: 'calculator', label: 'Tax Calculator' },
  { key: 'reports', label: 'Tax Reports' },
];

export const TaxConfigurationPage: React.FC = () => {
  const {
    taxSlabs,
    hsnSacMappings,
    rcmConfigs,
    tdsTcsConfigs,
    auditLogs,
    addTaxSlab,
    updateTaxSlab,
    toggleTaxSlabStatus,
    addHsnSacMapping,
    updateHsnSacMapping,
    toggleHsnSacStatus,
    addRcmConfig,
    updateRcmConfig,
    toggleRcmStatus,
    addTdsTcsConfig,
    updateTdsTcsConfig,
    toggleTdsTcsStatus,
    isEInvoiceApplicable,
    isEWayBillApplicable,
    setIsEInvoiceApplicable,
    setIsEWayBillApplicable,
  } = useTax();

  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'slabs' | 'hsn' | 'rcm' | 'tds_tcs' | 'compliance'>(() => {
    if (tabParam === 'tds_tcs' || tabParam === 'tds') return 'tds_tcs';
    if (tabParam === 'hsn') return 'hsn';
    if (tabParam === 'rcm') return 'rcm';
    if (tabParam === 'slabs') return 'slabs';
    if (tabParam === 'compliance') return 'compliance';
    return 'overview';
  });

  React.useEffect(() => {
    if ((tabParam === 'tds_tcs' || tabParam === 'tds') && activeTab !== 'tds_tcs') setActiveTab('tds_tcs');
    else if (tabParam === 'hsn' && activeTab !== 'hsn') setActiveTab('hsn');
    else if (tabParam === 'rcm' && activeTab !== 'rcm') setActiveTab('rcm');
    else if (tabParam === 'slabs' && activeTab !== 'slabs') setActiveTab('slabs');
    else if (tabParam === 'compliance' && activeTab !== 'compliance') setActiveTab('compliance');
    else if (tabParam === 'overview' && activeTab !== 'overview') setActiveTab('overview');
  }, [tabParam]);

  // Search & Filter States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [isSlabModalOpen, setIsSlabModalOpen] = useState(false);
  const [editingSlab, setEditingSlab] = useState<TaxSlab | null>(null);
  const [slabForm] = Form.useForm();

  const [isHsnModalOpen, setIsHsnModalOpen] = useState(false);
  const [editingHsn, setEditingHsn] = useState<HsnSacMapping | null>(null);
  const [hsnForm] = Form.useForm();

  const [isRcmModalOpen, setIsRcmModalOpen] = useState(false);
  const [editingRcm, setEditingRcm] = useState<RcmConfig | null>(null);
  const [rcmForm] = Form.useForm();

  const [isTdsModalOpen, setIsTdsModalOpen] = useState(false);
  const [editingTds, setEditingTds] = useState<TdsTcsConfig | null>(null);
  const [tdsForm] = Form.useForm();

  // 1. Filtered Tax Slabs
  const filteredSlabs = useMemo(() => {
    return taxSlabs.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.taxName.toLowerCase().includes(search.toLowerCase()) ||
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(search.toLowerCase()));

      const matchesCat = categoryFilter === 'ALL' || item.category === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [taxSlabs, search, categoryFilter, statusFilter]);

  // 2. Filtered HSN / SAC Mappings
  const filteredHsnSac = useMemo(() => {
    return hsnSacMappings.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.classification.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [hsnSacMappings, search, statusFilter]);

  // 3. Filtered RCM
  const filteredRcm = useMemo(() => {
    return rcmConfigs.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.categoryName.toLowerCase().includes(search.toLowerCase()) ||
        item.supplierCategory.toLowerCase().includes(search.toLowerCase()) ||
        item.applicableSection.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rcmConfigs, search, statusFilter]);

  // 4. Filtered TDS / TCS
  const filteredTdsTcs = useMemo(() => {
    return tdsTcsConfigs.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.section.toLowerCase().includes(search.toLowerCase()) ||
        item.sectionDescription.toLowerCase().includes(search.toLowerCase()) ||
        item.applicableTransactionType.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tdsTcsConfigs, search, statusFilter]);

  // Slabs Form Handlers
  const handleOpenAddSlab = () => {
    setEditingSlab(null);
    slabForm.resetFields();
    slabForm.setFieldsValue({
      category: 'GST',
      rate: 18,
      applicableGoodsServices: 'Products & Services',
      effectiveFrom: dayjs(),
      status: 'Active',
    });
    setIsSlabModalOpen(true);
  };

  const handleOpenEditSlab = (slab: TaxSlab) => {
    setEditingSlab(slab);
    slabForm.setFieldsValue({
      ...slab,
      effectiveFrom: dayjs(slab.effectiveFrom),
    });
    setIsSlabModalOpen(true);
  };

  const handleSaveSlab = (values: any) => {
    const rateVal = Number(values.rate || 0);
    const isGst = values.category === 'GST';
    const halfRate = isGst ? rateVal / 2 : 0;

    const slabData = {
      code: values.code.toUpperCase(),
      taxName: values.taxName,
      category: values.category,
      rate: rateVal,
      cgstRate: halfRate,
      sgstRate: halfRate,
      igstRate: rateVal,
      cessRate: Number(values.cessRate || 0),
      applicableGoodsServices: values.applicableGoodsServices,
      effectiveFrom: values.effectiveFrom?.format ? values.effectiveFrom.format('YYYY-MM-DD') : values.effectiveFrom,
      status: values.status || 'Active',
      description: values.description || '',
    };

    if (editingSlab) {
      updateTaxSlab(editingSlab.id, slabData);
      message.success(`Updated tax slab ${slabData.code}`);
    } else {
      addTaxSlab(slabData);
      message.success(`Created statutory tax slab ${slabData.code}`);
    }
    setIsSlabModalOpen(false);
  };

  // HSN Form Handlers
  const handleSaveHsn = (values: any) => {
    const hsnData = {
      type: values.type,
      code: values.code.trim(),
      description: values.description,
      taxSlabId: values.taxSlabId || 'ts-18',
      taxRate: Number(values.taxRate || 18),
      classification: values.classification || 'Standard',
      mappedProductsCount: editingHsn ? editingHsn.mappedProductsCount : 0,
      status: values.status || 'Active',
    };

    if (editingHsn) {
      updateHsnSacMapping(editingHsn.id, hsnData);
      message.success(`Updated ${hsnData.type} mapping ${hsnData.code}`);
    } else {
      addHsnSacMapping(hsnData);
      message.success(`Registered new ${hsnData.type} ${hsnData.code}`);
    }
    setIsHsnModalOpen(false);
  };

  // RCM Form Handlers
  const handleSaveRcm = (values: any) => {
    const rcmData = {
      categoryName: values.categoryName,
      applicableSection: values.applicableSection || 'Section 9(3)',
      applicableGoodsServices: values.applicableGoodsServices,
      supplierCategory: values.supplierCategory,
      recipientLiability: values.recipientLiability || '100% Recipient Liability',
      applicableTaxRate: Number(values.applicableTaxRate || 5),
      effectiveDate: values.effectiveDate?.format ? values.effectiveDate.format('YYYY-MM-DD') : '2017-07-01',
      status: values.status || 'Active',
    };

    if (editingRcm) {
      updateRcmConfig(editingRcm.id, rcmData);
      message.success(`Updated RCM configuration`);
    } else {
      addRcmConfig(rcmData);
      message.success(`Configured Reverse Charge entry`);
    }
    setIsRcmModalOpen(false);
  };

  // TDS / TCS Form Handlers
  const handleSaveTds = (values: any) => {
    const tdsData = {
      type: values.type,
      section: values.section,
      sectionDescription: values.sectionDescription,
      applicableRate: Number(values.applicableRate || 0.1),
      thresholdLimit: Number(values.thresholdLimit || 0),
      applicableTransactionType: values.applicableTransactionType,
      effectiveFrom: values.effectiveFrom?.format ? values.effectiveFrom.format('YYYY-MM-DD') : '2020-04-01',
      status: values.status || 'Active',
    };

    if (editingTds) {
      updateTdsTcsConfig(editingTds.id, tdsData);
      message.success(`Updated ${tdsData.type} rule ${tdsData.section}`);
    } else {
      addTdsTcsConfig(tdsData);
      message.success(`Created statutory ${tdsData.type} rule`);
    }
    setIsTdsModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 1. Header Bar - Single Clean Line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'nowrap',
          gap: 20,
          background: '#FFFFFF',
          padding: '16px 20px',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 'max-content', flexShrink: 0 }}>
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
            <Receipt size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A', margin: 0, lineHeight: 1.25, whiteSpace: 'nowrap' }}>
              Tax Configuration & Statutory Slabs
            </h1>
            <p style={{ fontSize: 12, color: '#64748B', margin: '2px 0 0 0', whiteSpace: 'nowrap' }}>
              GST tax slabs, HSN/SAC classification, Reverse Charge (RCM), TDS/TCS withholdings, and statutory audit presets.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 8,
              padding: '0 10px',
              height: 38,
              width: 210,
            }}
          >
            <Search size={14} color="#64748B" style={{ marginRight: 6, flexShrink: 0 }} />
            <input
              placeholder="Search code, rate, HSN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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

          <Button
            icon={<FileSpreadsheet size={14} />}
            onClick={() => message.success('Exporting Statutory Tax Schedule to Excel...')}
            style={{ borderRadius: 8, fontWeight: 600, fontSize: 12.5, height: 38, borderColor: '#CBD5E1' }}
          >
            Export Tariff Sheet
          </Button>

          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => {
              if (activeTab === 'slabs' || activeTab === 'overview') handleOpenAddSlab();
              else if (activeTab === 'hsn') {
                setEditingHsn(null);
                hsnForm.resetFields();
                hsnForm.setFieldsValue({ type: 'HSN', taxRate: 18, classification: 'Standard', status: 'Active' });
                setIsHsnModalOpen(true);
              } else if (activeTab === 'rcm') {
                setEditingRcm(null);
                rcmForm.resetFields();
                rcmForm.setFieldsValue({ applicableTaxRate: 5, recipientLiability: '100% Recipient Liability', status: 'Active' });
                setIsRcmModalOpen(true);
              } else if (activeTab === 'tds_tcs') {
                setEditingTds(null);
                tdsForm.resetFields();
                tdsForm.setFieldsValue({ type: 'TDS', applicableRate: 2, status: 'Active' });
                setIsTdsModalOpen(true);
              }
            }}
            style={{
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 12.5,
              height: 38,
              backgroundColor: '#2563EB',
              borderColor: '#2563EB',
              whiteSpace: 'nowrap',
            }}
          >
            {activeTab === 'hsn'
              ? 'New HSN / SAC'
              : activeTab === 'rcm'
              ? 'New RCM Rule'
              : activeTab === 'tds_tcs'
              ? 'New TDS / TCS'
              : 'New Tax Slab'}
          </Button>
        </div>
      </div>

      {/* 2. Top Metric KPI Row - Enterprise Premium (Always Single Line) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 12,
          width: '100%',
        }}
      >
        {/* Card 1: Total Active Tax Slabs */}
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
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Receipt size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Active Tax Slabs
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
              {taxSlabs.filter((s) => s.status === 'Active').length} Slabs
            </div>
            <div style={{ fontSize: 10.5, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
              GST Compliant
            </div>
          </div>
        </div>

        {/* Card 2: GST Tax Categories */}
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
            <Percent size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              GST Tax Categories
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
              4 Statutory
            </div>
            <div style={{ fontSize: 10.5, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
              GST, Nil, Exempt, Zero
            </div>
          </div>
        </div>

        {/* Card 3: Mapped HSN/SAC Codes */}
        <div
          style={{
            background: '#FFFBEB',
            border: '1px solid #FDE68A',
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
              background: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Layers size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Mapped HSN/SAC
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
              {hsnSacMappings.length} Codes
            </div>
            <div style={{ fontSize: 10.5, color: '#D97706', fontWeight: 600, marginTop: 2 }}>
              NIC Mapped Rates
            </div>
          </div>
        </div>

        {/* Card 4: RCM Configurations */}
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
            <Shield size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              RCM Configurations
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
              {rcmConfigs.filter((c) => c.status === 'Active').length} Active
            </div>
            <div style={{ fontSize: 10.5, color: '#9333EA', fontWeight: 600, marginTop: 2 }}>
              Sec 9(3) / 9(4) Ready
            </div>
          </div>
        </div>

        {/* Card 5: Pending Tax Updates */}
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #CBD5E1',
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
              background: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Pending Tax Updates
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
              0 Pending
            </div>
            <div style={{ fontSize: 10.5, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
              Statute Up to Date
            </div>
          </div>
        </div>
      </div>

      {/* 3. Section Navigation Tabs - Locked Luxury Glassmorphic Pill Bar */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 100%)',
          borderRadius: 16,
          padding: '10px 18px',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 16px rgba(110, 86, 207, 0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 2,
            scrollbarWidth: 'none',
            flex: 1,
          }}
        >
          {[
            { key: 'overview', label: 'Tax Overview', icon: <Building2 size={15} /> },
            { key: 'slabs', label: 'GST Tax Slabs', icon: <Receipt size={15} /> },
            { key: 'hsn', label: 'HSN / SAC Mapping', icon: <Layers size={15} /> },
            { key: 'rcm', label: 'Reverse Charge (RCM)', icon: <Shield size={15} /> },
            { key: 'tds_tcs', label: 'TDS / TCS Configuration', icon: <Scale size={15} /> },
            { key: 'compliance', label: 'GST Compliance & Reports', icon: <FileText size={15} /> },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as any)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 12.5,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: isActive ? '1px solid #583EC7' : '1px solid #E2E8F0',
                  background: isActive
                    ? 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)'
                    : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : '#475569',
                  boxShadow: isActive ? '0 4px 14px rgba(88, 62, 199, 0.25)' : '0 1px 3px rgba(0,0,0,0.02)',
                }}
              >
                <span style={{ color: isActive ? '#FFFFFF' : '#6E56CF', display: 'flex', alignItems: 'center' }}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 10,
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Statute:</span>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 800,
              color: '#19153B',
              letterSpacing: '-0.01em',
            }}
          >
            CGST / SGST / IGST Act 2017
          </span>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#10B981',
              display: 'inline-block',
            }}
          />
        </div>
      </div>

      {/* 4. Tab 1: TAX OVERVIEW */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Statutory Applicability Toggles (E-Invoice & E-Way Bill) */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                GST Statutory Modules Applicability & Features
              </h3>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                Configure whether E-Invoice and E-Way Bill modules appear in the navigation sidebar based on enterprise turnover thresholds and goods transit rules.
              </div>
            </div>

            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <div
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '16px',
                    background: isEInvoiceApplicable ? '#F5F3FF' : '#F8FAFC',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 14 }}>E-Invoice applicable</span>
                      <Tag color={isEInvoiceApplicable ? 'purple' : 'default'} style={{ marginLeft: 8, borderRadius: 6, fontWeight: 700 }}>
                        {isEInvoiceApplicable ? 'Enabled' : 'Disabled'}
                      </Tag>
                    </div>
                    <Switch
                      checked={isEInvoiceApplicable}
                      onChange={(checked) => {
                        setIsEInvoiceApplicable(checked);
                        message.success(`E-Invoice module ${checked ? 'enabled' : 'hidden from'} sidebar.`);
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 1.5 }}>
                    Applicability depends on the business's turnover and goods movement, and the accountant should confirm. (Rule 48(4) mandatory for B2B supplies exceeding statutory threshold).
                  </div>
                </div>
              </Col>

              <Col xs={24} md={12}>
                <div
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 12,
                    padding: '16px',
                    background: isEWayBillApplicable ? '#EFF6FF' : '#F8FAFC',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 800, color: '#1E1B4B', fontSize: 14 }}>E-Way Bill applicable</span>
                      <Tag color={isEWayBillApplicable ? 'blue' : 'default'} style={{ marginLeft: 8, borderRadius: 6, fontWeight: 700 }}>
                        {isEWayBillApplicable ? 'Enabled' : 'Disabled'}
                      </Tag>
                    </div>
                    <Switch
                      checked={isEWayBillApplicable}
                      onChange={(checked) => {
                        setIsEWayBillApplicable(checked);
                        message.success(`E-Way Bill module ${checked ? 'enabled' : 'hidden from'} sidebar.`);
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 1.5 }}>
                    Applicability depends on the business's turnover and goods movement, and the accountant should confirm. (Rule 138 mandatory for consignment value exceeding ₹50,000).
                  </div>
                </div>
              </Col>
            </Row>
          </div>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                  Statutory Tax Framework & Rate Schedule
                </h3>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Central GST, State GST, Integrated IGST, and Withholding Tax Slabs
                </div>
              </div>
              <Button type="primary" icon={<Plus size={14} />} onClick={handleOpenAddSlab} style={{ borderRadius: 8, backgroundColor: '#2563EB' }}>
                Add Statutory Tax Slab
              </Button>
            </div>

            <Table
              dataSource={taxSlabs}
              rowKey="id"
              pagination={false}
              className="tax-config-table"
              columns={[
                {
                  title: 'Tax Code & Category',
                  key: 'code',
                  width: 170,
                  align: 'left',
                  render: (_, r) => (
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <div style={{ fontWeight: 800, color: '#2563EB', fontSize: 13, lineHeight: '18px' }}>{r.code}</div>
                      <div>
                        <Tag color="blue" style={{ fontSize: 10.5, borderRadius: 4, marginTop: 4 }}>{r.category}</Tag>
                      </div>
                    </div>
                  ),
                },
                {
                  title: 'Tax Nomenclature',
                  dataIndex: 'taxName',
                  key: 'taxName',
                  width: 320,
                  align: 'left',
                  render: (txt, r) => (
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13, lineHeight: 1.35 }}>{txt}</div>
                      <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 4, lineHeight: 1.4 }}>{r.description}</div>
                    </div>
                  ),
                },
                {
                  title: 'Tax Rate',
                  dataIndex: 'rate',
                  key: 'rate',
                  align: 'center',
                  width: 110,
                  render: (rate) => (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <span style={{ fontSize: 15, fontWeight: 900, color: '#0F172A' }}>{rate}%</span>
                    </div>
                  ),
                },
                {
                  title: 'CGST / SGST / IGST Breakdown',
                  key: 'breakdown',
                  width: 280,
                  align: 'center',
                  render: (_, r) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                      <Tag style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 8px', fontSize: 11.5, margin: 0 }}>
                        CGST: <strong>{r.cgstRate}%</strong>
                      </Tag>
                      <Tag style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '2px 8px', fontSize: 11.5, margin: 0 }}>
                        SGST: <strong>{r.sgstRate}%</strong>
                      </Tag>
                      <Tag color="purple" style={{ padding: '2px 8px', fontSize: 11.5, margin: 0 }}>
                        IGST: <strong>{r.igstRate}%</strong>
                      </Tag>
                    </div>
                  ),
                },
                {
                  title: 'Applicability',
                  dataIndex: 'applicableGoodsServices',
                  key: 'applicableGoodsServices',
                  width: 160,
                  align: 'left',
                  render: (app) => (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: 12.5, fontWeight: 500, color: '#475569' }}>
                        {app}
                      </span>
                    </div>
                  ),
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  width: 120,
                  align: 'center',
                  render: (st, r) => (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Switch
                        checked={st === 'Active'}
                        onChange={() => toggleTaxSlabStatus(r.id)}
                        checkedChildren="Active"
                        unCheckedChildren="Inactive"
                      />
                    </div>
                  ),
                },
                {
                  title: 'Actions',
                  key: 'actions',
                  width: 90,
                  align: 'center',
                  render: (_, r) => (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Button size="small" type="text" icon={<Edit2 size={14} color="#2563EB" />} onClick={() => handleOpenEditSlab(r)} />
                    </div>
                  ),
                },
              ]}
            />
          </div>

          {/* Audit Logs */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '16px 20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>
              <History size={16} color="#2563EB" />
              Statutory Tax Configuration Audit Trail
            </div>
            <Table
              size="small"
              dataSource={auditLogs.slice(0, 5)}
              rowKey="id"
              pagination={false}
              columns={[
                { title: 'Timestamp', dataIndex: 'timestamp', width: 150 },
                {
                  title: 'Action',
                  dataIndex: 'action',
                  width: 100,
                  render: (act) => (
                    <Tag color={act === 'CREATE' ? 'green' : act === 'UPDATE' ? 'blue' : 'orange'}>
                      {act}
                    </Tag>
                  ),
                },
                { title: 'Target', dataIndex: 'targetIdentifier', width: 140, render: (t) => <strong>{t}</strong> },
                { title: 'Audit Details', dataIndex: 'details' },
                { title: 'Authorized By', dataIndex: 'performedBy', width: 200 },
              ]}
            />
          </div>
        </div>
      )}

      {/* 5. Tab 2: GST TAX SLABS */}
      {activeTab === 'slabs' && (
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Configurable Statutory GST Slabs
              </h3>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                Support configurable GST rates based on statutory rules. Standard, Nil-rated, Exempt and Zero-rated schedules.
              </div>
            </div>
            <Button type="primary" icon={<Plus size={14} />} onClick={handleOpenAddSlab} style={{ borderRadius: 8, backgroundColor: '#2563EB' }}>
              Create Tax Slab
            </Button>
          </div>

          <Table
            dataSource={filteredSlabs}
            rowKey="id"
            columns={[
              {
                title: 'Tax Code',
                dataIndex: 'code',
                key: 'code',
                width: 130,
                render: (code) => <strong style={{ color: '#2563EB', fontSize: 13 }}>{code}</strong>,
              },
              {
                title: 'Tax Name & Description',
                key: 'name',
                render: (_, r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{r.taxName}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{r.description}</div>
                  </div>
                ),
              },
              {
                title: 'Category',
                dataIndex: 'category',
                key: 'category',
                width: 130,
                render: (cat) => <Tag color={cat === 'GST' ? 'blue' : 'green'}>{cat}</Tag>,
              },
              {
                title: 'Total Rate',
                dataIndex: 'rate',
                key: 'rate',
                width: 110,
                align: 'right',
                render: (rate) => <span style={{ fontWeight: 800, fontSize: 14 }}>{rate}%</span>,
              },
              {
                title: 'CGST',
                dataIndex: 'cgstRate',
                key: 'cgstRate',
                width: 90,
                align: 'right',
                render: (r) => `${r}%`,
              },
              {
                title: 'SGST',
                dataIndex: 'sgstRate',
                key: 'sgstRate',
                width: 90,
                align: 'right',
                render: (r) => `${r}%`,
              },
              {
                title: 'IGST',
                dataIndex: 'igstRate',
                key: 'igstRate',
                width: 90,
                align: 'right',
                render: (r) => `${r}%`,
              },
              {
                title: 'Effective From',
                dataIndex: 'effectiveFrom',
                key: 'effectiveFrom',
                width: 130,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                width: 110,
                render: (st, r) => (
                  <Switch
                    checked={st === 'Active'}
                    onChange={() => toggleTaxSlabStatus(r.id)}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                  />
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 90,
                align: 'right',
                render: (_, r) => (
                  <Button size="small" type="text" icon={<Edit2 size={14} color="#2563EB" />} onClick={() => handleOpenEditSlab(r)} />
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 6. Tab 3: HSN / SAC MAPPING */}
      {activeTab === 'hsn' && (
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                HSN & SAC Code Master Registry
              </h3>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                HSN code for Goods and SAC code for Services mapped with statutory GST tariff schedules.
              </div>
            </div>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={() => {
                setEditingHsn(null);
                hsnForm.resetFields();
                hsnForm.setFieldsValue({ type: 'HSN', taxRate: 18, classification: 'Standard', status: 'Active' });
                setIsHsnModalOpen(true);
              }}
              style={{ borderRadius: 8, backgroundColor: '#2563EB' }}
            >
              Add HSN / SAC Code
            </Button>
          </div>

          <Table
            dataSource={filteredHsnSac}
            rowKey="id"
            columns={[
              {
                title: 'Type',
                dataIndex: 'type',
                key: 'type',
                width: 90,
                render: (t) => <Tag color={t === 'HSN' ? 'geekblue' : 'purple'}>{t}</Tag>,
              },
              {
                title: 'HSN / SAC Code',
                dataIndex: 'code',
                key: 'code',
                width: 140,
                render: (code) => <strong style={{ fontFamily: 'monospace', fontSize: 14, color: '#0F172A' }}>{code}</strong>,
              },
              {
                title: 'Statutory Nomenclature / Description',
                dataIndex: 'description',
                key: 'description',
                render: (desc) => <span style={{ fontWeight: 600, color: '#334155' }}>{desc}</span>,
              },
              {
                title: 'Mapped GST Rate',
                dataIndex: 'taxRate',
                key: 'taxRate',
                width: 130,
                align: 'right',
                render: (rate) => <strong style={{ color: '#2563EB', fontSize: 13.5 }}>{rate}% GST</strong>,
              },
              {
                title: 'Classification',
                dataIndex: 'classification',
                key: 'classification',
                width: 140,
                render: (cls) => <Tag color="blue">{cls}</Tag>,
              },
              {
                title: 'Mapped Items',
                dataIndex: 'mappedProductsCount',
                key: 'mappedProductsCount',
                width: 120,
                align: 'right',
                render: (count) => <span>{count} Products</span>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                width: 100,
                render: (st, r) => (
                  <Switch
                    checked={st === 'Active'}
                    onChange={() => toggleHsnSacStatus(r.id)}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                  />
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 90,
                align: 'right',
                render: (_, r) => (
                  <Button
                    size="small"
                    type="text"
                    icon={<Edit2 size={14} color="#2563EB" />}
                    onClick={() => {
                      setEditingHsn(r);
                      hsnForm.setFieldsValue(r);
                      setIsHsnModalOpen(true);
                    }}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 7. Tab 4: REVERSE CHARGE MECHANISM (RCM) */}
      {activeTab === 'rcm' && (
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Reverse Charge Mechanism (RCM) Configuration
              </h3>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                Section 9(3) & 9(4) notifications where recipient is liable to pay tax directly to Government.
              </div>
            </div>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={() => {
                setEditingRcm(null);
                rcmForm.resetFields();
                rcmForm.setFieldsValue({ applicableTaxRate: 5, recipientLiability: '100% Recipient Liability', status: 'Active' });
                setIsRcmModalOpen(true);
              }}
              style={{ borderRadius: 8, backgroundColor: '#2563EB' }}
            >
              Add RCM Configuration
            </Button>
          </div>

          <Table
            dataSource={filteredRcm}
            rowKey="id"
            columns={[
              {
                title: 'Category & Section',
                key: 'cat',
                width: 220,
                render: (_, r) => (
                  <div>
                    <strong style={{ color: '#0F172A', fontSize: 13 }}>{r.categoryName}</strong>
                    <div style={{ fontSize: 11, color: '#2563EB' }}>{r.applicableSection}</div>
                  </div>
                ),
              },
              {
                title: 'Supplier Category',
                dataIndex: 'supplierCategory',
                key: 'supplierCategory',
                render: (sup) => <Tag color="gold">{sup}</Tag>,
              },
              {
                title: 'Applicable Goods / Services',
                dataIndex: 'applicableGoodsServices',
                key: 'applicableGoodsServices',
              },
              {
                title: 'Recipient Tax Liability',
                dataIndex: 'recipientLiability',
                key: 'recipientLiability',
                render: (l) => <Tag color="green">{l}</Tag>,
              },
              {
                title: 'RCM Tax Rate',
                dataIndex: 'applicableTaxRate',
                key: 'applicableTaxRate',
                align: 'right',
                width: 120,
                render: (rate) => <strong style={{ color: '#DC2626', fontSize: 14 }}>{rate}% RCM</strong>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                width: 100,
                render: (st, r) => (
                  <Switch
                    checked={st === 'Active'}
                    onChange={() => toggleRcmStatus(r.id)}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                  />
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 90,
                align: 'right',
                render: (_, r) => (
                  <Button
                    size="small"
                    type="text"
                    icon={<Edit2 size={14} color="#2563EB" />}
                    onClick={() => {
                      setEditingRcm(r);
                      rcmForm.setFieldsValue(r);
                      setIsRcmModalOpen(true);
                    }}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 8. Tab 5: TDS / TCS CONFIGURATION */}
      {activeTab === 'tds_tcs' && (
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            padding: '18px 20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Withholding Tax (TDS) & Tax Collection (TCS) Registry
              </h3>
              <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                Income Tax withholding sections (194C, 194J, 194Q) and TCS collection rules (206C 1H). No GST breakdown is displayed for direct taxes.
              </div>
            </div>
            <Button
              type="primary"
              icon={<Plus size={14} />}
              onClick={() => {
                setEditingTds(null);
                tdsForm.resetFields();
                tdsForm.setFieldsValue({ type: 'TDS', applicableRate: 2, status: 'Active' });
                setIsTdsModalOpen(true);
              }}
              style={{ borderRadius: 8, backgroundColor: '#2563EB' }}
            >
              Add TDS / TCS Rule
            </Button>
          </div>
        </Card>
      )}

          <Table
            dataSource={filteredTdsTcs}
            rowKey="id"
            columns={[
              {
                title: 'Type',
                dataIndex: 'type',
                key: 'type',
                width: 90,
                render: (t) => <Tag color={t === 'TDS' ? 'geekblue' : 'volcano'}>{t}</Tag>,
              },
              {
                title: 'Section Code',
                dataIndex: 'section',
                key: 'section',
                width: 140,
                render: (s) => <strong style={{ color: '#0F172A', fontSize: 13.5 }}>{s}</strong>,
              },
              {
                title: 'Statutory Section Nomenclature',
                dataIndex: 'sectionDescription',
                key: 'sectionDescription',
                render: (d) => <span style={{ fontWeight: 600, color: '#334155' }}>{d}</span>,
              },
              {
                title: 'Withholding Rate',
                dataIndex: 'applicableRate',
                key: 'applicableRate',
                width: 130,
                align: 'right',
                render: (r) => <strong style={{ color: '#2563EB', fontSize: 14 }}>{r}%</strong>,
              },
              {
                title: 'Threshold Exemption Limit',
                dataIndex: 'thresholdLimit',
                key: 'thresholdLimit',
                width: 160,
                align: 'right',
                render: (limit) => <span>₹{limit.toLocaleString()}</span>,
              },
              {
                title: 'Transaction Type',
                dataIndex: 'applicableTransactionType',
                key: 'applicableTransactionType',
                render: (t) => <Tag color="blue">{t}</Tag>,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                width: 100,
                render: (st, r) => (
                  <Switch
                    checked={st === 'Active'}
                    onChange={() => toggleTdsTcsStatus(r.id)}
                    checkedChildren="Active"
                    unCheckedChildren="Inactive"
                  />
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                width: 90,
                align: 'right',
                render: (_, r) => (
                  <Button
                    size="small"
                    type="text"
                    icon={<Edit2 size={14} color="#2563EB" />}
                    onClick={() => {
                      setEditingTds(r);
                      tdsForm.setFieldsValue(r);
                      setIsTdsModalOpen(true);
                    }}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 9. Tab 6: GST COMPLIANCE & REPORTS */}
      {activeTab === 'compliance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              padding: '18px 20px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                  GST Statutory Compliance Returns (GSTR-1, GSTR-3B & ITC Reconciliation)
                </h3>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Automated output tax liability, Input Tax Credit (ITC) ledger claims, and electronic tax payment records.
                </div>
              </div>
              <Space>
                <Button icon={<Printer size={14} />} onClick={() => window.print()} style={{ borderRadius: 8 }}>
                  Print GST Return
                </Button>
                <Button type="primary" icon={<Download size={14} />} onClick={() => message.success('Exporting GSTR-1 and 3B JSON & Excel...')} style={{ borderRadius: 8, backgroundColor: '#2563EB' }}>
                  Export GSTN JSON
                </Button>
              </Space>
            </div>

            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card title="GSTR-1 Outward Supplies Summary" size="small" style={{ borderRadius: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>4A, 4B B2B Invoices:</span>
                      <strong>₹45,20,000 (Tax: ₹8,13,600)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>5A B2C Large Inter-State:</span>
                      <strong>₹18,50,000 (Tax: ₹3,33,000)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>7 B2C Small Intra-State:</span>
                      <strong>₹9,80,000 (Tax: ₹1,76,400)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>8 Nil Rated / Exempt Supplies:</span>
                      <strong>₹2,40,000 (Tax: ₹0)</strong>
                    </div>
                    <Divider style={{ margin: '6px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#2563EB' }}>
                      <span>Total Outward Tax Liability:</span>
                      <span>₹13,23,000</span>
                    </div>
                  </div>
                </Card>
              </Col>

              <Col span={12}>
                <Card title="GSTR-3B Input Tax Credit (ITC) Summary" size="small" style={{ borderRadius: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Table 4(A)(1) Import of Goods:</span>
                      <strong>₹1,20,000 (IGST Credit)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Table 4(A)(3) Inward Reverse Charge (RCM):</span>
                      <strong>₹45,000 (Paid & Credited)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Table 4(A)(5) All Other Inward Supplies:</span>
                      <strong>₹8,90,000 (Matched 2B)</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#DC2626' }}>
                      <span>Table 4(B) Ineligible ITC Reversals:</span>
                      <strong>-₹25,000</strong>
                    </div>
                    <Divider style={{ margin: '6px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#16A34A' }}>
                      <span>Net Eligible ITC Available:</span>
                      <span>₹10,30,000</span>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>

            <div style={{ marginTop: 16, background: '#F8FAFC', padding: '14px 18px', borderRadius: 10, border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: 14, color: '#0F172A' }}>Net Cash Tax Payable (Electronic Cash Ledger Payment):</strong>
                <div style={{ fontSize: 12, color: '#64748B' }}>Output Tax ₹13,23,000 minus Net Input Tax Credit ₹10,30,000</div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#DC2626' }}>
                ₹2,93,000 Net Cash Liability
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10. MODAL: Create / Edit Tax Slab */}
      <Modal
        title={<div style={{ fontWeight: 700, fontSize: 16 }}>{editingSlab ? 'Edit Tax Slab' : 'Create Statutory Tax Slab'}</div>}
        open={isSlabModalOpen}
        onCancel={() => setIsSlabModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form form={slabForm} layout="vertical" onFinish={handleSaveSlab} style={{ marginTop: 14 }}>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="code" label="Tax Code" rules={[{ required: true }]}>
                <Input placeholder="e.g. GST-18" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="Tax Category" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'GST (Goods & Services Tax)', value: 'GST' },
                    { label: 'Nil-Rated (0% Statutory)', value: 'NIL_RATED' },
                    { label: 'Exempt Supplies', value: 'EXEMPT' },
                    { label: 'Zero-Rated (Export / SEZ)', value: 'ZERO_RATED' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="taxName" label="Official Tax Nomenclature" rules={[{ required: true }]}>
                <Input placeholder="e.g. Standard GST 18% (Machinery & Motors)" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="rate" label="Applicable Tax Rate (%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="cessRate" label="Statutory Cess Rate (%)" initialValue={0}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="applicableGoodsServices" label="Applicable Scope" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Products & Services', value: 'Products & Services' },
                    { label: 'Only Goods', value: 'Only Goods' },
                    { label: 'Only Services', value: 'Only Services' },
                    { label: 'Contracts', value: 'Contracts' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="effectiveFrom" label="Effective Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="description" label="Statutory Scope & Notes">
                <Input.TextArea rows={2} placeholder="Commodities covered, special notifications, etc." />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsSlabModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#2563EB', borderColor: '#2563EB' }}>
              Save Tax Slab
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 11. MODAL: Create / Edit HSN / SAC Mapping */}
      <Modal
        title={<div style={{ fontWeight: 700, fontSize: 16 }}>{editingHsn ? 'Edit HSN/SAC Code' : 'Add HSN / SAC Mapping'}</div>}
        open={isHsnModalOpen}
        onCancel={() => setIsHsnModalOpen(false)}
        footer={null}
        width={550}
      >
        <Form form={hsnForm} layout="vertical" onFinish={handleSaveHsn} style={{ marginTop: 14 }}>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="type" label="Code Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'HSN (Goods)', value: 'HSN' },
                    { label: 'SAC (Services)', value: 'SAC' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="code" label="HSN / SAC Code" rules={[{ required: true }]}>
                <Input placeholder="e.g. 8501, 8414, 9987" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="description" label="Statutory Description" rules={[{ required: true }]}>
                <Input placeholder="e.g. Electric Motors and Generators" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="taxRate" label="Mapped Tax Rate (%)" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: '18% GST', value: 18 },
                    { label: '12% GST', value: 12 },
                    { label: '5% GST', value: 5 },
                    { label: '28% GST', value: 28 },
                    { label: '0% Nil-Rated', value: 0 },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="classification" label="Classification">
                <Select
                  options={[
                    { label: 'Standard', value: 'Standard' },
                    { label: 'Concessional', value: 'Concessional' },
                    { label: 'Exempt', value: 'Exempt' },
                    { label: 'Nil Rated', value: 'Nil Rated' },
                    { label: 'Zero Rated', value: 'Zero Rated' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsHsnModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#2563EB', borderColor: '#2563EB' }}>
              Save Mapping
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 12. MODAL: Create / Edit RCM */}
      <Modal
        title={<div style={{ fontWeight: 700, fontSize: 16 }}>{editingRcm ? 'Edit RCM Configuration' : 'Add Reverse Charge Configuration'}</div>}
        open={isRcmModalOpen}
        onCancel={() => setIsRcmModalOpen(false)}
        footer={null}
        width={550}
      >
        <Form form={rcmForm} layout="vertical" onFinish={handleSaveRcm} style={{ marginTop: 14 }}>
          <Form.Item name="categoryName" label="RCM Category / Supply Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Goods Transport Agency (GTA) Freight" />
          </Form.Item>
          <Form.Item name="supplierCategory" label="Supplier Category" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'Goods Transport Agency (GTA)', value: 'Goods Transport Agency (GTA)' },
                { label: 'Legal Services Advocate', value: 'Legal Services Advocate' },
                { label: 'Security Services', value: 'Security Services' },
                { label: 'Director Remuneration', value: 'Director Remuneration' },
                { label: 'Unregistered Vendor', value: 'Unregistered Vendor' },
              ]}
            />
          </Form.Item>
          <Form.Item name="applicableGoodsServices" label="Applicable Inward Goods / Services" rules={[{ required: true }]}>
            <Input placeholder="e.g. Inward transport of raw materials and machinery" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="applicableTaxRate" label="Tax Rate (%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={28} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="recipientLiability" label="Recipient Liability" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: '100% Recipient Liability', value: '100% Recipient Liability' },
                    { label: '50% Joint Reverse Charge', value: '50% Joint Reverse Charge' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsRcmModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#2563EB', borderColor: '#2563EB' }}>
              Save RCM Rule
            </Button>
          </div>
        </Form>
      </Modal>

      {/* 13. MODAL: Create / Edit TDS / TCS */}
      <Modal
        title={<div style={{ fontWeight: 700, fontSize: 16 }}>{editingTds ? 'Edit TDS / TCS Rule' : 'Add TDS / TCS Configuration'}</div>}
        open={isTdsModalOpen}
        onCancel={() => setIsTdsModalOpen(false)}
        footer={null}
        width={550}
      >
        <Form form={tdsForm} layout="vertical" onFinish={handleSaveTds} style={{ marginTop: 14 }}>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="type" label="Tax Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'TDS (Deduction)', value: 'TDS' },
                    { label: 'TCS (Collection)', value: 'TCS' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="section" label="Income Tax Section" rules={[{ required: true }]}>
                <Input placeholder="e.g. Section 194C, Section 194Q" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="sectionDescription" label="Section Nomenclature" rules={[{ required: true }]}>
                <Input placeholder="e.g. TDS on Payments to Contractors & Fabricators" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="applicableRate" label="Statutory Rate (%)" rules={[{ required: true }]}>
                <InputNumber min={0.01} max={30} step={0.01} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="thresholdLimit" label="Threshold Limit (₹)" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} placeholder="e.g. 5000000" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="applicableTransactionType" label="Applicable Transaction" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Contractor Payments', value: 'Contractor Payments' },
                    { label: 'Professional & Technical Fees', value: 'Professional & Technical Fees' },
                    { label: 'Purchase of Goods', value: 'Purchase of Goods' },
                    { label: 'Sale of Goods', value: 'Sale of Goods' },
                    { label: 'Scrap Sale', value: 'Scrap Sale' },
                    { label: 'E-Commerce Marketplace', value: 'E-Commerce Marketplace' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
            <Button onClick={() => setIsTdsModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" style={{ backgroundColor: '#2563EB', borderColor: '#2563EB' }}>
              Save TDS / TCS Rule
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
