import React, { useMemo, useState } from 'react';
import {
  App,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'antd';
import {
  Calculator,
  CheckCircle2,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  FileText,
  Percent,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Tag as TagIcon,
} from 'lucide-react';

interface TaxRateItem {
  id: string;
  taxId: string;
  taxName: string;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  taxType: 'Exempt' | 'Standard' | 'Intra-State (CGST+SGST)' | 'Inter-State (IGST)';
  status: 'Active' | 'Inactive';
}

interface HsnSacItem {
  id: string;
  code: string;
  description: string;
  codeType: 'HSN' | 'SAC';
  gstRate: number;
  status: 'Active' | 'Inactive';
}

interface TaxExemptionItem {
  id: string;
  name: string;
  target: string;
  exemptionType: 'Full Exemption' | 'Partial Exemption';
  gstPercent: number;
  validFrom: string;
  validTo: string;
  reason: string;
  status: 'Active' | 'Inactive';
}

const INITIAL_TAX_RATES: TaxRateItem[] = [
  { id: '1', taxId: 'TAX-001', taxName: 'GST 0%', gstRate: 0, cgst: 0, sgst: 0, igst: 0, taxType: 'Exempt', status: 'Active' },
  { id: '2', taxId: 'TAX-002', taxName: 'GST 5%', gstRate: 5, cgst: 2.5, sgst: 2.5, igst: 5, taxType: 'Standard', status: 'Active' },
  { id: '3', taxId: 'TAX-003', taxName: 'GST 12%', gstRate: 12, cgst: 6, sgst: 6, igst: 12, taxType: 'Standard', status: 'Active' },
  { id: '4', taxId: 'TAX-004', taxName: 'GST 18%', gstRate: 18, cgst: 9, sgst: 9, igst: 18, taxType: 'Standard', status: 'Active' },
  { id: '5', taxId: 'TAX-005', taxName: 'GST 28%', gstRate: 28, cgst: 14, sgst: 14, igst: 28, taxType: 'Standard', status: 'Active' },
];

const INITIAL_HSN_SAC: HsnSacItem[] = [
  { id: '1', code: '998717', description: 'Maintenance & repair services of industrial machinery', codeType: 'SAC', gstRate: 18, status: 'Active' },
  { id: '2', code: '841430', description: 'Compressors of a kind used in refrigerating equipment', codeType: 'HSN', gstRate: 18, status: 'Active' },
  { id: '3', code: '853650', description: 'Electrical switches, relays, and contactors', codeType: 'HSN', gstRate: 18, status: 'Active' },
  { id: '4', code: '998729', description: 'Annual Maintenance Contract (AMC) & installation', codeType: 'SAC', gstRate: 18, status: 'Active' },
];

const INITIAL_EXEMPTIONS: TaxExemptionItem[] = [
  {
    id: '1',
    name: 'SEZ Export Service',
    target: 'SEZ Registered Units',
    exemptionType: 'Full Exemption',
    gstPercent: 0,
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
    reason: 'Zero-rated supply under Section 16 of IGST Act',
    status: 'Active',
  },
  {
    id: '2',
    name: 'Government & Defence AMC',
    target: 'Public Sector Undertakings',
    exemptionType: 'Partial Exemption',
    gstPercent: 5,
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
    reason: 'Concessional GST rate for defence & PSU maintenance',
    status: 'Active',
  },
  {
    id: '3',
    name: 'Educational Institution Support',
    target: 'Registered Universities',
    exemptionType: 'Full Exemption',
    gstPercent: 0,
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
    reason: 'Exempted under Notification No. 12/2017-Central Tax',
    status: 'Active',
  },
];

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
  const { message } = App.useApp();

  const [activeTab, setActiveTab] = useState<TabKey>('config');

  // Tax Configuration
  const [configEditing, setConfigEditing] = useState(false);
  const [taxInclusiveToggle, setTaxInclusiveToggle] = useState(false);
  const [configForm] = Form.useForm();

  // Tax Rates
  const [taxRates, setTaxRates] = useState<TaxRateItem[]>(INITIAL_TAX_RATES);
  const [rateSearch, setRateSearch] = useState('');
  const [rateStatusFilter, setRateStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [rateModalMode, setRateModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedRate, setSelectedRate] = useState<TaxRateItem | null>(null);
  const [rateForm] = Form.useForm();

  // HSN / SAC
  const [hsnList, setHsnList] = useState<HsnSacItem[]>(INITIAL_HSN_SAC);
  const [hsnSearch, setHsnSearch] = useState('');
  const [hsnModalOpen, setHsnModalOpen] = useState(false);
  const [hsnModalMode, setHsnModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [selectedHsn, setSelectedHsn] = useState<HsnSacItem | null>(null);
  const [hsnForm] = Form.useForm();

  // Exemptions
  const [exemptions, setExemptions] = useState<TaxExemptionItem[]>(INITIAL_EXEMPTIONS);
  const [exemptionModalOpen, setExemptionModalOpen] = useState(false);
  const [exemptionForm] = Form.useForm();

  // Calculator
  const [calcAmount, setCalcAmount] = useState<number>(10000);
  const [calcRate, setCalcRate] = useState<number>(18);
  const [calcType, setCalcType] = useState<'Intra-State' | 'Inter-State'>('Intra-State');
  const [calcMethod, setCalcMethod] = useState<'Exclusive' | 'Inclusive'>('Exclusive');

  const calcResult = useMemo(() => {
    const amount = Number(calcAmount) || 0;
    const rate = Number(calcRate) || 0;
    let baseAmount = amount;
    let totalGst = 0;
    let finalAmount = amount;

    if (calcMethod === 'Exclusive') {
      totalGst = (amount * rate) / 100;
      finalAmount = amount + totalGst;
    } else {
      baseAmount = amount / (1 + rate / 100);
      totalGst = amount - baseAmount;
      finalAmount = amount;
    }

    const cgst = calcType === 'Intra-State' ? totalGst / 2 : 0;
    const sgst = calcType === 'Intra-State' ? totalGst / 2 : 0;
    const igst = calcType === 'Inter-State' ? totalGst : 0;

    return { baseAmount, cgst, sgst, igst, totalGst, finalAmount };
  }, [calcAmount, calcRate, calcType, calcMethod]);

  const filteredRates = useMemo(() => {
    return taxRates.filter((item) => {
      const matchesSearch =
        !rateSearch.trim() ||
        item.taxName.toLowerCase().includes(rateSearch.toLowerCase()) ||
        item.taxId.toLowerCase().includes(rateSearch.toLowerCase());
      const matchesStatus = rateStatusFilter === 'ALL' || item.status === rateStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [taxRates, rateSearch, rateStatusFilter]);

  const filteredHsn = useMemo(() => {
    return hsnList.filter(
      (item) =>
        !hsnSearch.trim() ||
        item.code.toLowerCase().includes(hsnSearch.toLowerCase()) ||
        item.description.toLowerCase().includes(hsnSearch.toLowerCase())
    );
  }, [hsnList, hsnSearch]);

  const handleSaveConfig = async () => {
    try {
      await configForm.validateFields();
      setConfigEditing(false);
      message.success('Tax configuration saved successfully');
    } catch {
      // validation handled by Form
    }
  };

  const openRateModal = (mode: 'add' | 'edit' | 'view', record?: TaxRateItem) => {
    setRateModalMode(mode);
    setSelectedRate(record || null);
    if (record) {
      rateForm.setFieldsValue(record);
    } else {
      rateForm.resetFields();
      rateForm.setFieldsValue({
        gstRate: 18,
        cgst: 9,
        sgst: 9,
        igst: 18,
        taxType: 'Standard',
        status: 'Active',
      });
    }
    setRateModalOpen(true);
  };

  const handleSaveRate = async () => {
    try {
      const values = await rateForm.validateFields();
      if (rateModalMode === 'add') {
        const nextNum = taxRates.length + 1;
        const newItem: TaxRateItem = {
          id: String(Date.now()),
          taxId: `TAX-${String(nextNum).padStart(3, '0')}`,
          ...values,
        };
        setTaxRates((prev) => [...prev, newItem]);
        message.success('Tax rate added');
      } else if (rateModalMode === 'edit' && selectedRate) {
        setTaxRates((prev) =>
          prev.map((item) => (item.id === selectedRate.id ? { ...item, ...values } : item))
        );
        message.success('Tax rate updated');
      }
      setRateModalOpen(false);
    } catch {
      // validation handled by Form
    }
  };

  const openHsnModal = (mode: 'add' | 'edit' | 'view', record?: HsnSacItem) => {
    setHsnModalMode(mode);
    setSelectedHsn(record || null);
    if (record) {
      hsnForm.setFieldsValue(record);
    } else {
      hsnForm.resetFields();
      hsnForm.setFieldsValue({ codeType: 'SAC', gstRate: 18, status: 'Active' });
    }
    setHsnModalOpen(true);
  };

  const handleSaveHsn = async () => {
    try {
      const values = await hsnForm.validateFields();
      if (hsnModalMode === 'add') {
        setHsnList((prev) => [...prev, { id: String(Date.now()), ...values }]);
        message.success('HSN / SAC code added');
      } else if (hsnModalMode === 'edit' && selectedHsn) {
        setHsnList((prev) =>
          prev.map((item) => (item.id === selectedHsn.id ? { ...item, ...values } : item))
        );
        message.success('HSN / SAC code updated');
      }
      setHsnModalOpen(false);
    } catch {
      // validation handled by Form
    }
  };

  const handleAddExemption = async () => {
    try {
      const values = await exemptionForm.validateFields();
      const newItem: TaxExemptionItem = {
        id: String(Date.now()),
        name: values.name,
        target: values.target,
        exemptionType: values.exemptionType,
        gstPercent: values.gstPercent,
        validFrom: values.validRange?.[0]?.format('YYYY-MM-DD') || '2026-01-01',
        validTo: values.validRange?.[1]?.format('YYYY-MM-DD') || '2026-12-31',
        reason: values.reason,
        status: 'Active',
      };
      setExemptions((prev) => [...prev, newItem]);
      setExemptionModalOpen(false);
      exemptionForm.resetFields();
      message.success('Tax exemption added');
    } catch {
      // validation handled by Form
    }
  };

  const renderGstRatesSection = () => (
    <Card
      className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white"
      styles={{ body: { padding: '24px' } }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f3e8ff] text-[#6d28d9] flex items-center justify-center border border-[#e9d5ff]">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1f2937] m-0">GST Tax Rates</h2>
            <p className="text-xs text-[#6b7280] m-0">
              Manage GST rates applicable to your services and products.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Input
            prefix={<Search className="w-4 h-4 text-[#9ca3af]" />}
            placeholder="Search tax rate..."
            value={rateSearch}
            onChange={(e) => setRateSearch(e.target.value)}
            className="w-52 rounded-xl"
            allowClear
          />
          <Select
            value={rateStatusFilter}
            onChange={(val) => setRateStatusFilter(val)}
            className="w-32"
            options={[
              { label: 'All Status', value: 'ALL' },
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ]}
          />
          <Button
            type="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => openRateModal('add')}
            className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none rounded-xl font-medium"
          >
            Add Tax Rate
          </Button>
        </div>
      </div>

      <Table<TaxRateItem>
        rowKey="id"
        dataSource={filteredRates}
        pagination={false}
        scroll={{ x: 820 }}
        className="tax-purple-table"
        columns={[
          {
            title: 'Tax ID',
            dataIndex: 'taxId',
            key: 'taxId',
            render: (val) => <span className="font-semibold text-[#5b21b6]">{val}</span>,
          },
          {
            title: 'Tax Name',
            dataIndex: 'taxName',
            key: 'taxName',
            render: (val) => <span className="font-medium text-[#111827]">{val}</span>,
          },
          { title: 'GST Rate', dataIndex: 'gstRate', key: 'gstRate', render: (v) => `${v}%` },
          { title: 'CGST', dataIndex: 'cgst', key: 'cgst', render: (v) => `${v}%` },
          { title: 'SGST', dataIndex: 'sgst', key: 'sgst', render: (v) => `${v}%` },
          { title: 'IGST', dataIndex: 'igst', key: 'igst', render: (v) => `${v}%` },
          {
            title: 'Tax Type',
            dataIndex: 'taxType',
            key: 'taxType',
            render: (val) => (
              <Tag className="rounded-full px-3 py-0.5 border-[#e9d5ff] bg-[#faf5ff] text-[#6d28d9] font-medium">
                {val}
              </Tag>
            ),
          },
          {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
              <Tag
                color={status === 'Active' ? 'green' : 'default'}
                className="rounded-full px-3 py-0.5 font-medium"
              >
                {status}
              </Tag>
            ),
          },
          {
            title: 'Actions',
            key: 'actions',
            align: 'center',
            render: (_, record) => (
              <Space size="small">
                <Button
                  type="text"
                  icon={<Eye className="w-4 h-4 text-[#6d28d9]" />}
                  onClick={() => openRateModal('view', record)}
                  title="View"
                />
                <Button
                  type="text"
                  icon={<Edit className="w-4 h-4 text-[#6d28d9]" />}
                  onClick={() => openRateModal('edit', record)}
                  title="Edit"
                />
              </Space>
            ),
          },
        ]}
      />
    </Card>
  );

  return (
    <div className="space-y-6">
      <style>{`
        .tax-purple-table .ant-table-thead > tr > th {
          background: #5b21b6 !important;
          color: #ffffff !important;
          font-weight: 600 !important;
          border-bottom: none !important;
        }
        .tax-purple-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
      `}</style>

      {/* Lavender Header Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#f5f3ff] via-[#ede9fe] to-[#f5f3ff] border border-[#ddd6fe] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#6d28d9] text-white flex items-center justify-center shadow-md shrink-0">
            <Percent className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1f2937] m-0">Tax Settings</h1>
            <p className="text-sm text-[#4b5563] mt-1 mb-0">
              Manage GST rates, tax configurations, HSN/SAC codes and tax compliance for your company.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280] m-0">
                Total Tax Rates
              </p>
              <p className="text-3xl font-bold text-[#1f2937] mt-1 mb-1">5</p>
              <p className="text-xs font-medium text-[#7c3aed] m-0">+1 from last month</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#f3e8ff] text-[#7c3aed] flex items-center justify-center">
              <Percent className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280] m-0">
                Active Tax Rates
              </p>
              <p className="text-3xl font-bold text-[#1f2937] mt-1 mb-1">5</p>
              <p className="text-xs font-medium text-[#16a34a] m-0">100% Active</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#dcfce7] text-[#16a34a] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280] m-0">
                GST Categories
              </p>
              <p className="text-3xl font-bold text-[#1f2937] mt-1 mb-1">4</p>
              <p className="text-xs font-medium text-[#ea580c] m-0">Categories</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#ffedd5] text-[#ea580c] flex items-center justify-center">
              <TagIcon className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280] m-0">
                Tax Exemptions
              </p>
              <p className="text-3xl font-bold text-[#1f2937] mt-1 mb-1">3</p>
              <p className="text-xs font-medium text-[#2563eb] m-0">Active Exemptions</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#dbeafe] text-[#2563eb] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Six Horizontal Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-[#e9d5ff] shadow-sm">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border ${
                isActive
                  ? 'bg-[#5b21b6] text-white border-[#5b21b6] shadow-sm'
                  : 'bg-[#f5f3ff] text-[#4b5563] border-transparent hover:bg-[#ede9fe] hover:text-[#5b21b6]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Tax Configuration (+ GST Tax Rates below it) */}
      {activeTab === 'config' && (
        <div className="space-y-6">
          <Card
            className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#f3e8ff] text-[#6d28d9] flex items-center justify-center border border-[#e9d5ff]">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1f2937] m-0">Tax Configuration</h2>
                  <p className="text-xs text-[#6b7280] m-0">
                    Configure your company GST details and tax settings.
                  </p>
                </div>
              </div>
              <Space>
                {!configEditing ? (
                  <Button
                    icon={<Edit className="w-4 h-4" />}
                    onClick={() => setConfigEditing(true)}
                    className="rounded-xl border-[#d8b4fe] text-[#6d28d9] font-medium"
                  >
                    Edit
                  </Button>
                ) : (
                  <Button
                    onClick={() => setConfigEditing(false)}
                    className="rounded-xl"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="primary"
                  onClick={handleSaveConfig}
                  disabled={!configEditing}
                  className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none rounded-xl font-medium"
                >
                  Save Changes
                </Button>
              </Space>
            </div>

            <Form
              form={configForm}
              layout="vertical"
              disabled={!configEditing}
              initialValues={{
                companyName: 'PQR Solutions & Services Pvt Ltd',
                gstin: '33AABCP1234F1Z5',
                pan: 'AABCP1234F',
                defaultTaxType: 'GST',
                gstRegType: 'Regular',
                state: 'Tamil Nadu',
                stateCode: '33',
                calcMethod: 'Exclusive',
              }}
            >
              {/* First Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Form.Item
                  label="Company Name"
                  name="companyName"
                  rules={[{ required: true, message: 'Company Name is required' }]}
                >
                  <Input className="rounded-xl" />
                </Form.Item>
                <Form.Item
                  label="GST Registration Number"
                  name="gstin"
                  rules={[{ required: true, message: 'GSTIN is required' }]}
                >
                  <Input className="rounded-xl" />
                </Form.Item>
                <Form.Item
                  label="PAN Number"
                  name="pan"
                  rules={[{ required: true, message: 'PAN is required' }]}
                >
                  <Input className="rounded-xl" />
                </Form.Item>
                <Form.Item label="Default Tax Type" name="defaultTaxType">
                  <Select
                    className="rounded-xl"
                    options={[
                      { label: 'GST', value: 'GST' },
                      { label: 'IGST', value: 'IGST' },
                    ]}
                  />
                </Form.Item>
              </div>

              {/* Second Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                <Form.Item label="GST Registration Type" name="gstRegType">
                  <Select
                    options={[
                      { label: 'Regular', value: 'Regular' },
                      { label: 'Composition', value: 'Composition' },
                      { label: 'Unregistered', value: 'Unregistered' },
                      { label: 'SEZ', value: 'SEZ' },
                    ]}
                  />
                </Form.Item>
                <Form.Item label="State" name="state">
                  <Input className="rounded-xl" />
                </Form.Item>
                <Form.Item label="State Code" name="stateCode">
                  <Input className="rounded-xl" />
                </Form.Item>
                <Form.Item label="Tax Calculation Method" name="calcMethod">
                  <Select
                    options={[
                      { label: 'Exclusive', value: 'Exclusive' },
                      { label: 'Inclusive', value: 'Inclusive' },
                    ]}
                  />
                </Form.Item>
                <Form.Item label="Tax Inclusive / Exclusive">
                  <div className="flex items-center gap-2 h-8">
                    <Switch
                      checked={taxInclusiveToggle}
                      onChange={setTaxInclusiveToggle}
                      disabled={!configEditing}
                    />
                    <span className="text-xs font-medium text-[#4b5563]">
                      {taxInclusiveToggle ? 'Inclusive' : 'Exclusive'}
                    </span>
                  </div>
                </Form.Item>
              </div>
            </Form>
          </Card>

          {renderGstRatesSection()}
        </div>
      )}

      {/* Tab 2: GST Tax Rates */}
      {activeTab === 'rates' && renderGstRatesSection()}

      {/* Tab 3: HSN / SAC Codes */}
      {activeTab === 'hsn' && (
        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#1f2937] m-0">HSN / SAC Codes</h2>
              <p className="text-xs text-[#6b7280] m-0">
                Manage Harmonized System of Nomenclature & Service Accounting Codes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Input
                prefix={<Search className="w-4 h-4 text-[#9ca3af]" />}
                placeholder="Search code or description..."
                value={hsnSearch}
                onChange={(e) => setHsnSearch(e.target.value)}
                className="w-60 rounded-xl"
                allowClear
              />
              <Button
                type="primary"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => openHsnModal('add')}
                className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none rounded-xl font-medium"
              >
                Add HSN / SAC
              </Button>
            </div>
          </div>

          <Table<HsnSacItem>
            rowKey="id"
            dataSource={filteredHsn}
            pagination={false}
            scroll={{ x: 700 }}
            className="tax-purple-table"
            columns={[
              {
                title: 'Code',
                dataIndex: 'code',
                key: 'code',
                render: (val) => <span className="font-semibold text-[#5b21b6]">{val}</span>,
              },
              { title: 'Description', dataIndex: 'description', key: 'description' },
              {
                title: 'Code Type',
                dataIndex: 'codeType',
                key: 'codeType',
                render: (val) => (
                  <Tag color={val === 'SAC' ? 'purple' : 'blue'} className="rounded-full px-3">
                    {val}
                  </Tag>
                ),
              },
              { title: 'GST Rate', dataIndex: 'gstRate', key: 'gstRate', render: (v) => `${v}%` },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (s) => (
                  <Tag color={s === 'Active' ? 'green' : 'default'} className="rounded-full px-3">
                    {s}
                  </Tag>
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                align: 'center',
                render: (_, record) => (
                  <Space size="small">
                    <Button
                      type="text"
                      icon={<Eye className="w-4 h-4 text-[#6d28d9]" />}
                      onClick={() => openHsnModal('view', record)}
                    />
                    <Button
                      type="text"
                      icon={<Edit className="w-4 h-4 text-[#6d28d9]" />}
                      onClick={() => openHsnModal('edit', record)}
                    />
                  </Space>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Tab 4: Tax Exemptions */}
      {activeTab === 'exemptions' && (
        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[#1f2937] m-0">Tax Exemptions</h2>
              <p className="text-xs text-[#6b7280] m-0">
                Configure customer or category-level GST exemptions.
              </p>
            </div>
            <Button
              type="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setExemptionModalOpen(true)}
              className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none rounded-xl font-medium"
            >
              Add Exemption
            </Button>
          </div>

          <Table<TaxExemptionItem>
            rowKey="id"
            dataSource={exemptions}
            pagination={false}
            scroll={{ x: 850 }}
            className="tax-purple-table"
            columns={[
              { title: 'Exemption Name', dataIndex: 'name', key: 'name', render: (v) => <span className="font-semibold">{v}</span> },
              { title: 'Customer / Category', dataIndex: 'target', key: 'target' },
              { title: 'Exemption Type', dataIndex: 'exemptionType', key: 'exemptionType' },
              { title: 'GST %', dataIndex: 'gstPercent', key: 'gstPercent', render: (v) => `${v}%` },
              { title: 'Valid From', dataIndex: 'validFrom', key: 'validFrom' },
              { title: 'Valid To', dataIndex: 'validTo', key: 'validTo' },
              { title: 'Reason', dataIndex: 'reason', key: 'reason' },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (s) => (
                  <Tag color={s === 'Active' ? 'green' : 'default'} className="rounded-full px-3">
                    {s}
                  </Tag>
                ),
              },
            ]}
          />
        </Card>
      )}

      {/* Tab 5: Tax Calculator */}
      {activeTab === 'calculator' && (
        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#f3e8ff] text-[#6d28d9] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1f2937] m-0">Interactive GST Calculator</h2>
              <p className="text-xs text-[#6b7280] m-0">
                Compute CGST, SGST, IGST, and final invoice totals in real time.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4b5563] mb-1">
                  Taxable Amount (₹)
                </label>
                <InputNumber
                  value={calcAmount}
                  onChange={(v) => setCalcAmount(Number(v) || 0)}
                  min={0}
                  className="w-full rounded-xl"
                  size="large"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4b5563] mb-1">
                    GST Rate
                  </label>
                  <Select
                    value={calcRate}
                    onChange={setCalcRate}
                    className="w-full"
                    size="large"
                    options={[0, 5, 12, 18, 28].map((r) => ({ label: `${r}%`, value: r }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4b5563] mb-1">
                    Tax Type
                  </label>
                  <Select
                    value={calcType}
                    onChange={setCalcType}
                    className="w-full"
                    size="large"
                    options={[
                      { label: 'Intra-State (CGST+SGST)', value: 'Intra-State' },
                      { label: 'Inter-State (IGST)', value: 'Inter-State' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4b5563] mb-1">
                    Calculation Method
                  </label>
                  <Select
                    value={calcMethod}
                    onChange={setCalcMethod}
                    className="w-full"
                    size="large"
                    options={[
                      { label: 'Exclusive', value: 'Exclusive' },
                      { label: 'Inclusive', value: 'Inclusive' },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#faf5ff] border border-[#e9d5ff] p-5 space-y-3">
              <div className="flex justify-between text-sm text-[#4b5563]">
                <span>Base Taxable Value</span>
                <span className="font-semibold text-[#111827]">₹{calcResult.baseAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-[#4b5563]">
                <span>CGST</span>
                <span className="font-semibold text-[#111827]">₹{calcResult.cgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-[#4b5563]">
                <span>SGST</span>
                <span className="font-semibold text-[#111827]">₹{calcResult.sgst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-[#4b5563]">
                <span>IGST</span>
                <span className="font-semibold text-[#111827]">₹{calcResult.igst.toFixed(2)}</span>
              </div>
              <div className="border-t border-[#e9d5ff] pt-3 flex justify-between text-sm font-semibold text-[#6d28d9]">
                <span>Total GST</span>
                <span>₹{calcResult.totalGst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#1f2937]">
                <span>Final Amount</span>
                <span>₹{calcResult.finalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 6: Tax Reports */}
      {activeTab === 'reports' && (
        <Card className="rounded-2xl border border-[#e9d5ff] shadow-sm bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f3e8ff] text-[#6d28d9] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1f2937] m-0">Tax Summary & Reports</h2>
                <p className="text-xs text-[#6b7280] m-0">
                  GST, CGST, SGST, and IGST breakdown for compliance filing.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <DatePicker.RangePicker className="rounded-xl" />
              <Button
                type="primary"
                icon={<Download className="w-4 h-4" />}
                onClick={() => message.success('Tax summary report exported')}
                className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none rounded-xl font-medium"
              >
                Export Report
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'GST Summary', value: '₹2,48,500.00' },
              { label: 'CGST Summary', value: '₹94,250.00' },
              { label: 'SGST Summary', value: '₹94,250.00' },
              { label: 'IGST Summary', value: '₹60,000.00' },
              { label: 'Taxable Sales', value: '₹14,50,000.00' },
              { label: 'Taxable Purchases', value: '₹6,20,000.00' },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl border border-[#e9d5ff] bg-[#faf5ff] flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#6b7280] m-0">{item.label}</p>
                  <p className="text-lg font-bold text-[#1f2937] mt-1 mb-0">{item.value}</p>
                </div>
                <FileText className="w-5 h-5 text-[#7c3aed]" />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Tax Rate Modal */}
      <Modal
        open={rateModalOpen}
        title={
          rateModalMode === 'add'
            ? 'Add GST Tax Rate'
            : rateModalMode === 'edit'
            ? 'Edit GST Tax Rate'
            : 'View GST Tax Rate'
        }
        onCancel={() => setRateModalOpen(false)}
        footer={
          rateModalMode === 'view'
            ? [
                <Button key="close" onClick={() => setRateModalOpen(false)}>
                  Close
                </Button>,
              ]
            : [
                <Button key="cancel" onClick={() => setRateModalOpen(false)}>
                  Cancel
                </Button>,
                <Button
                  key="save"
                  type="primary"
                  onClick={handleSaveRate}
                  className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none"
                >
                  Save
                </Button>,
              ]
        }
      >
        <Form form={rateForm} layout="vertical" disabled={rateModalMode === 'view'}>
          <Form.Item name="taxName" label="Tax Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="gstRate" label="GST Rate (%)" rules={[{ required: true }]}>
              <Select options={[0, 5, 12, 18, 28].map((r) => ({ label: `${r}%`, value: r }))} />
            </Form.Item>
            <Form.Item name="igst" label="IGST (%)" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} max={100} />
            </Form.Item>
            <Form.Item name="cgst" label="CGST (%)" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} max={50} />
            </Form.Item>
            <Form.Item name="sgst" label="SGST (%)" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} max={50} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="taxType" label="Tax Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Standard', value: 'Standard' },
                  { label: 'Exempt', value: 'Exempt' },
                  { label: 'Intra-State (CGST+SGST)', value: 'Intra-State (CGST+SGST)' },
                  { label: 'Inter-State (IGST)', value: 'Inter-State (IGST)' },
                ]}
              />
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* HSN/SAC Modal */}
      <Modal
        open={hsnModalOpen}
        title={
          hsnModalMode === 'add'
            ? 'Add HSN / SAC Code'
            : hsnModalMode === 'edit'
            ? 'Edit HSN / SAC Code'
            : 'View HSN / SAC Code'
        }
        onCancel={() => setHsnModalOpen(false)}
        footer={
          hsnModalMode === 'view'
            ? [
                <Button key="close" onClick={() => setHsnModalOpen(false)}>
                  Close
                </Button>,
              ]
            : [
                <Button key="cancel" onClick={() => setHsnModalOpen(false)}>
                  Cancel
                </Button>,
                <Button
                  key="save"
                  type="primary"
                  onClick={handleSaveHsn}
                  className="bg-[#6d28d9] hover:bg-[#5b21b6] border-none"
                >
                  Save
                </Button>,
              ]
        }
      >
        <Form form={hsnForm} layout="vertical" disabled={hsnModalMode === 'view'}>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="code" label="HSN / SAC Code" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="codeType" label="Code Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'SAC', value: 'SAC' },
                  { label: 'HSN', value: 'HSN' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Description" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="gstRate" label="GST Rate (%)" rules={[{ required: true }]}>
              <Select options={[0, 5, 12, 18, 28].map((r) => ({ label: `${r}%`, value: r }))} />
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* Exemption Modal */}
      <Modal
        open={exemptionModalOpen}
        title="Add Tax Exemption"
        onCancel={() => setExemptionModalOpen(false)}
        onOk={handleAddExemption}
        okButtonProps={{ className: 'bg-[#6d28d9] hover:bg-[#5b21b6] border-none' }}
      >
        <Form form={exemptionForm} layout="vertical">
          <Form.Item name="name" label="Exemption Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="target" label="Customer / Category" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="exemptionType" label="Exemption Type" rules={[{ required: true }]}>
              <Select
                options={[
                  { label: 'Full Exemption', value: 'Full Exemption' },
                  { label: 'Partial Exemption', value: 'Partial Exemption' },
                ]}
              />
            </Form.Item>
            <Form.Item name="gstPercent" label="GST Percentage (%)" rules={[{ required: true }]}>
              <InputNumber className="w-full" min={0} max={28} />
            </Form.Item>
          </div>
          <Form.Item name="validRange" label="Valid From - Valid To">
            <DatePicker.RangePicker className="w-full" />
          </Form.Item>
          <Form.Item name="reason" label="Reason" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TaxConfigurationPage;
