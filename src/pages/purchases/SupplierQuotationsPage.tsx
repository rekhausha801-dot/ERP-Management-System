import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Row,
  Col,
  message,
  Card,
  Tooltip,
  Divider,
  DatePicker,
  Popconfirm,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Award,
  Plus,
  Scale,
  CheckCircle,
  FileText,
  TrendingDown,
  ShoppingBag,
  Clock,
  ShieldCheck,
  Building,
  DollarSign,
  FileSpreadsheet,
  Check,
  X,
  Send,
  Eye,
  Calendar,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { SalesModuleHeader } from '../sales/SalesPages';
import { SalesKpiCardsRow } from '../../components/dashboard/SalesKpiCardsRow';
import {
  useProcurementWorkflow,
  RequestForQuotation,
  RfqSupplierQuote,
} from '../../mock/procurementWorkflowStore';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';

const BRAND_PURPLE = '#5421A8';

export const SupplierQuotationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { rfqs, addQuoteToRfq, awardQuoteAndGeneratePo } = useProcurementWorkflow();
  const { suppliers } = useSupplierPurchase();

  const [selectedRfqId, setSelectedRfqId] = useState<string>(rfqs[0]?.id || '');
  const [search, setSearch] = useState('');
  const [isSubmitQuoteModalOpen, setIsSubmitQuoteModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [quoteForm] = Form.useForm();

  // Active RFQ
  const currentRfq = useMemo(() => {
    return rfqs.find((r) => r.id === selectedRfqId) || rfqs[0] || null;
  }, [rfqs, selectedRfqId]);

  // All Quotes flattened for table
  const allQuotesWithRfq = useMemo(() => {
    const list: { quote: RfqSupplierQuote; rfq: RequestForQuotation }[] = [];
    rfqs.forEach((rfq) => {
      rfq.quotes?.forEach((q) => {
        list.push({ quote: q, rfq });
      });
    });
    return list.filter((item) => {
      if (search) {
        const q = search.toLowerCase();
        const matchQuote = item.quote.quotationNumber.toLowerCase().includes(q);
        const matchSupplier = item.quote.supplierName.toLowerCase().includes(q);
        const matchRfq = item.rfq.rfqNumber.toLowerCase().includes(q);
        if (!matchQuote && !matchSupplier && !matchRfq) return false;
      }
      return true;
    });
  }, [rfqs, search]);

  // Handle Add Quote Submit
  const handleAddQuoteSubmit = async () => {
    try {
      const values = await quoteForm.validateFields();
      const sup = suppliers.find((s) => s.id === values.supplierId);
      const targetRfq = rfqs.find((r) => r.id === values.rfqId);
      if (!targetRfq) {
        message.error('Please select a valid RFQ');
        return;
      }

      const qty = targetRfq.items[0]?.orderedQty || 1;
      const unitPrice = Number(values.unitPrice);
      const subtotal = unitPrice * qty;
      const taxPercent = 18;
      const taxAmount = (subtotal * taxPercent) / 100;
      const totalAmount = subtotal + taxAmount;

      const quotationNumber = `QTN-${(sup?.name.slice(0, 3) || 'VEN').toUpperCase()}-2026-${Math.floor(100 + Math.random() * 900)}`;

      addQuoteToRfq(values.rfqId, {
        supplierId: values.supplierId,
        supplierName: sup?.name || 'Selected Supplier',
        contactPerson: sup?.contactPerson || 'Vendor Rep',
        phone: sup?.mobile || '+91 90000 00000',
        email: sup?.email || 'vendor@example.com',
        quotationNumber,
        quotationDate: new Date().toISOString().slice(0, 10),
        validUntil: values.validUntil ? values.validUntil.format('YYYY-MM-DD') : '2026-12-31',
        unitPrice,
        quantity: qty,
        subtotal,
        taxPercent,
        taxAmount,
        totalAmount,
        deliveryDays: Number(values.deliveryDays) || 7,
        deliveryDate: dayjs().add(Number(values.deliveryDays) || 7, 'day').format('YYYY-MM-DD'),
        paymentTerms: values.paymentTerms || '30 Days Net',
        warranty: values.warranty || '12 Months Replacement Warranty',
        specificationsMatched: true,
        score: Math.floor(82 + Math.random() * 16),
        evaluationComments: values.comments,
      });

      message.success(`Quotation ${quotationNumber} added successfully to RFQ ${targetRfq.rfqNumber}! L1/L2 ranks recomputed.`);
      setIsSubmitQuoteModalOpen(false);
      quoteForm.resetFields();
    } catch (e) {
      // validation error
    }
  };

  // Handle Award PO
  const handleAwardPo = (rfqId: string, quoteId: string) => {
    const result = awardQuoteAndGeneratePo(rfqId, quoteId, 'Sri Thillai Purchasing Authority');
    if (result) {
      message.success(`🎉 Purchase Order ${result.poNumber} successfully awarded and generated! RFQ status updated to Awarded.`);
    } else {
      message.error('Failed to award Purchase Order.');
    }
  };

  // Columns for Quotations Table
  const columns: ColumnsType<{ quote: RfqSupplierQuote; rfq: RequestForQuotation }> = [
    {
      title: 'Quotation # & Date',
      key: 'quoteNumber',
      width: 170,
      render: (_, item) => (
        <div>
          <div className="font-bold text-slate-900 text-sm">{item.quote.quotationNumber}</div>
          <div className="text-[11.5px] text-slate-500 mt-0.5 flex items-center gap-1">
            <Calendar size={12} /> {item.quote.quotationDate}
          </div>
        </div>
      ),
    },
    {
      title: 'Linked RFQ & PR',
      key: 'rfqRef',
      width: 160,
      render: (_, item) => (
        <div>
          <span className="font-bold text-purple-700 text-xs">{item.rfq.rfqNumber}</span>
          <div className="text-[11px] text-slate-500 mt-0.5">PR: {item.rfq.prNumber}</div>
        </div>
      ),
    },
    {
      title: 'Supplier Name',
      key: 'supplier',
      width: 230,
      render: (_, item) => (
        <div>
          <strong className="text-slate-900 text-xs">{item.quote.supplierName}</strong>
          <div className="text-[11px] text-slate-500 mt-0.5">{item.quote.contactPerson} • {item.quote.phone}</div>
        </div>
      ),
    },
    {
      title: 'Unit Price',
      key: 'unitPrice',
      width: 130,
      align: 'right',
      render: (_, item) => (
        <div className="text-right">
          <div className="font-semibold text-slate-800 text-xs">₹{item.quote.unitPrice.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-400">Qty: {item.quote.quantity}</div>
        </div>
      ),
    },
    {
      title: 'Total Amount (Incl. GST)',
      key: 'total',
      width: 160,
      align: 'right',
      render: (_, item) => (
        <div className="text-right">
          <div className="font-bold text-slate-900 text-sm">₹{item.quote.totalAmount.toLocaleString('en-IN')}</div>
          <span className="text-[10.5px] text-slate-400">18% GST (₹{item.quote.taxAmount.toLocaleString('en-IN')})</span>
        </div>
      ),
    },
    {
      title: 'Lead Time & Terms',
      key: 'terms',
      width: 180,
      render: (_, item) => (
        <div className="text-xs">
          <div><strong className="text-slate-800">{item.quote.deliveryDays} Days</strong> Delivery</div>
          <div className="text-slate-500 text-[11px]">{item.quote.paymentTerms}</div>
        </div>
      ),
    },
    {
      title: 'Bidder Rank',
      key: 'rank',
      width: 110,
      align: 'center',
      render: (_, item) => {
        const rank = item.quote.rank || 'L1';
        let color = 'default';
        if (rank === 'L1') color = 'green';
        else if (rank === 'L2') color = 'blue';
        else if (rank === 'L3') color = 'orange';
        return (
          <Tag color={color} className="font-black text-xs px-2.5 py-0.5 rounded-full m-0">
            {rank} Bidder
          </Tag>
        );
      },
    },
    {
      title: 'Status',
      key: 'status',
      width: 150,
      align: 'center',
      render: (_, item) => {
        const s = item.quote.status;
        if (s === 'Selected / Approved') {
          return <Tag color="purple" className="font-bold text-xs">✓ PO Awarded</Tag>;
        }
        if (s === 'Rejected') {
          return <Tag color="default">Outbid</Tag>;
        }
        return <Tag color="gold">Under Review</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 170,
      fixed: 'right',
      align: 'center',
      render: (_, item) => {
        const isRfqAwarded = item.rfq.status === 'Awarded';
        return (
          <div className="flex items-center justify-center gap-1.5">
            {!isRfqAwarded ? (
              <Popconfirm
                title="Award Purchase Order?"
                description={`Generate PO to ${item.quote.supplierName} for ₹${item.quote.totalAmount.toLocaleString('en-IN')}?`}
                onConfirm={() => handleAwardPo(item.rfq.id, item.quote.id)}
                okText="Award PO"
                cancelText="Cancel"
              >
                <Button
                  size="small"
                  type="primary"
                  className="bg-emerald-600 hover:bg-emerald-500 border-none font-bold text-xs flex items-center gap-1 shadow-sm"
                >
                  <Award size={13} /> Award PO
                </Button>
              </Popconfirm>
            ) : item.quote.status === 'Selected / Approved' ? (
              <Button
                size="small"
                onClick={() => navigate('/app/sales/purchase-orders')}
                className="text-xs font-semibold text-purple-700 hover:text-purple-900 border-purple-200"
              >
                View PO ({item.rfq.awardedPoNumber})
              </Button>
            ) : (
              <span className="text-[11px] text-slate-400">Awarded to {item.rfq.awardedSupplierName}</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4 bg-slate-50/50 min-h-screen p-1 sm:p-2">
      {/* 1. Header Bar */}
      <SalesModuleHeader
        title="Supplier Quotations & L1/L2 Comparison Matrix"
        subtitle="Evaluate vendor price proposals, perform technical commercial bid evaluations, identify L1 lowest price bidders, and award Purchase Orders."
        icon={<Award size={20} />}
        searchPlaceholder="Search quotation #, supplier name, RFQ #..."
        searchValue={search}
        onSearchChange={setSearch}
        primaryActionLabel="Record Supplier Quotation"
        onPrimaryAction={() => setIsSubmitQuoteModalOpen(true)}
        extraActions={
          <Button
            icon={<Scale size={14} className="text-purple-700" />}
            onClick={() => setIsCompareModalOpen(true)}
            style={{ borderRadius: 20, height: 36 }}
            className="font-semibold text-xs border-purple-200 hover:border-purple-500"
          >
            Quotation Comparison Matrix
          </Button>
        }
      />

      {/* 2. Top 4 KPI Summary Cards */}
      <SalesKpiCardsRow
        cards={[
          {
            title: 'Quotations Received',
            value: `${allQuotesWithRfq.length} Quotes`,
            growth: 'From OEM & Verified Vendors',
            isDark: true,
            icon: <FileText size={20} color="#7544D6" />,
          },
          {
            title: 'L1 Lowest Bids Identified',
            value: `${allQuotesWithRfq.filter((q) => q.quote.rank === 'L1').length} L1 Bidders`,
            growth: 'Maximum Cost Savings',
            isPositive: true,
            isDark: false,
            icon: <TrendingDown size={20} color="#10B981" />,
          },
          {
            title: 'Ready for PO Award',
            value: `${rfqs.filter((r) => r.status === 'Responses Received').length} RFQs`,
            growth: 'Evaluation Completed',
            isPositive: true,
            isDark: true,
            icon: <Award size={20} color="#F59E0B" />,
          },
          {
            title: 'Purchase Orders Awarded',
            value: `${rfqs.filter((r) => r.status === 'Awarded').length} Orders`,
            growth: 'Linked to PR & RFQ',
            isPositive: true,
            isDark: false,
            icon: <ShoppingBag size={20} color="#0284C7" />,
          },
        ]}
      />

      {/* 3. Filter & Active RFQ Switcher */}
      <div className="bg-white rounded-xl p-3.5 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Filter by RFQ Package:</span>
          <Select
            value={selectedRfqId}
            onChange={setSelectedRfqId}
            style={{ width: 340, height: 32 }}
            options={rfqs.map((r) => ({
              value: r.id,
              label: `${r.rfqNumber} - ${r.title} (${r.quotes?.length || 0} Quotes)`,
            }))}
          />
        </div>

        <Button
          type="primary"
          style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
          icon={<Scale size={14} />}
          onClick={() => setIsCompareModalOpen(true)}
          className="text-xs font-semibold shadow-sm"
        >
          Open Bid Comparison Matrix
        </Button>
      </div>

      {/* 4. Quotations Table */}
      <div className="bg-white rounded-xl border border-purple-100 shadow-sm overflow-hidden">
        <Table
          rowKey={(item) => item.quote.id}
          columns={columns}
          dataSource={allQuotesWithRfq}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} quotations`,
            className: 'px-4 py-2',
          }}
          scroll={{ x: 'max-content' }}
        />
      </div>

      {/* BID COMPARISON MATRIX MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-slate-900">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
              <Scale size={18} />
            </div>
            <div>
              <div className="font-bold text-base">Commercial & Technical Bid Comparison Matrix</div>
              <div className="text-xs text-slate-500 font-normal">
                RFQ: {currentRfq?.rfqNumber} • Linked PR: {currentRfq?.prNumber} ({currentRfq?.department})
              </div>
            </div>
          </div>
        }
        open={isCompareModalOpen}
        onCancel={() => setIsCompareModalOpen(false)}
        width={950}
        footer={[
          <Button key="close" onClick={() => setIsCompareModalOpen(false)}>
            Close Matrix
          </Button>,
        ]}
      >
        {currentRfq && (
          <div className="space-y-4 mt-3">
            <div className="bg-purple-50/70 p-3 rounded-xl border border-purple-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Procurement Scope:</span>{' '}
                <strong className="text-purple-900">{currentRfq.title}</strong>
              </div>
              <div>
                <span className="text-slate-500">Required Quantity:</span>{' '}
                <strong className="text-slate-800">{currentRfq.items[0]?.orderedQty} {currentRfq.items[0]?.unit}</strong>
              </div>
            </div>

            {/* Matrix Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200 border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 text-left">Evaluation Criteria</th>
                    {currentRfq.quotes.map((q) => (
                      <th key={q.id} className="p-3 text-center border-l border-slate-200">
                        <div className="font-extrabold text-slate-900 text-sm">{q.supplierName}</div>
                        <div className="mt-1">
                          <Tag color={q.rank === 'L1' ? 'green' : q.rank === 'L2' ? 'blue' : 'orange'} className="font-black text-xs m-0">
                            {q.rank} Bidder
                          </Tag>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">Unit Quoted Price</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200 font-bold">
                        ₹{q.unitPrice.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">GST Amount (18%)</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        ₹{q.taxAmount.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-emerald-50/40">
                    <td className="p-3 font-bold text-slate-900">Total Net Value (Incl. Taxes)</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200 font-extrabold text-sm text-slate-900">
                        ₹{q.totalAmount.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">Delivery Lead Time</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        {q.deliveryDays} Days (By {q.deliveryDate})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">Payment Terms</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        {q.paymentTerms}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">Warranty Terms</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        {q.warranty}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold bg-slate-50">Vendor Benchmark Score</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        <strong className="text-purple-700">{q.score} / 100</strong>
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">Action / Award Decision</td>
                    {currentRfq.quotes.map((q) => (
                      <td key={q.id} className="p-3 text-center border-l border-slate-200">
                        {currentRfq.status === 'Awarded' ? (
                          q.status === 'Selected / Approved' ? (
                            <Tag color="purple" className="font-bold">✓ Awarded ({currentRfq.awardedPoNumber})</Tag>
                          ) : (
                            <Tag color="default">Outbid</Tag>
                          )
                        ) : (
                          <Popconfirm
                            title="Award Purchase Order?"
                            description={`Award PO to ${q.supplierName} (${q.rank}) for ₹${q.totalAmount.toLocaleString('en-IN')}?`}
                            onConfirm={() => {
                              handleAwardPo(currentRfq.id, q.id);
                              setIsCompareModalOpen(false);
                            }}
                            okText="Award PO"
                            cancelText="Cancel"
                          >
                            <Button
                              type="primary"
                              size="small"
                              className="bg-emerald-600 hover:bg-emerald-500 border-none font-bold text-xs"
                            >
                              Award PO
                            </Button>
                          </Popconfirm>
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      {/* RECORD SUPPLIER QUOTATION MODAL */}
      <Modal
        title={
          <div className="flex items-center gap-2 text-slate-900">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
              <Plus size={18} />
            </div>
            <div>
              <div className="font-bold text-base">Record Supplier Quotation Bid</div>
              <div className="text-xs text-slate-500 font-normal">
                Log vendor submission against an active RFQ for automated L1/L2 rank computation
              </div>
            </div>
          </div>
        }
        open={isSubmitQuoteModalOpen}
        onOk={handleAddQuoteSubmit}
        onCancel={() => setIsSubmitQuoteModalOpen(false)}
        width={720}
        okText="Submit Quotation"
        okButtonProps={{ style: { backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE } }}
        destroyOnClose
      >
        <Form form={quoteForm} layout="vertical" className="mt-4">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Target RFQ Package"
                name="rfqId"
                rules={[{ required: true, message: 'Select RFQ' }]}
              >
                <Select
                  placeholder="Select RFQ"
                  options={rfqs.map((r) => ({
                    value: r.id,
                    label: `${r.rfqNumber} - ${r.title} (Qty: ${r.items[0]?.orderedQty || 1})`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Bidding Supplier"
                name="supplierId"
                rules={[{ required: true, message: 'Select supplier' }]}
              >
                <Select
                  placeholder="Select Supplier"
                  options={suppliers.map((s) => ({
                    value: s.id,
                    label: `${s.name} (${s.supplierType})`,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Unit Quoted Price (Excl. Tax) (₹)"
                name="unitPrice"
                rules={[{ required: true, message: 'Enter unit price' }]}
              >
                <InputNumber min={1} className="w-full" placeholder="e.g. 17500" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Delivery Lead Time (Days)" name="deliveryDays" initialValue={7} rules={[{ required: true }]}>
                <InputNumber min={1} className="w-full" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Payment Terms" name="paymentTerms" initialValue="30 Days Net">
                <Select
                  options={[
                    { value: 'Immediate', label: 'Immediate on Delivery' },
                    { value: '15 Days Net', label: '15 Days Net' },
                    { value: '30 Days Net', label: '30 Days Net' },
                    { value: '45 Days Net', label: '45 Days Net' },
                    { value: '60 Days Net', label: '60 Days Net' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Warranty Terms" name="warranty" initialValue="12 Months Standard Replacement">
                <Input placeholder="e.g. 24 Months OEM Comprehensive Warranty" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Commercial Remarks / Vendor Note" name="comments">
            <Input.TextArea rows={2} placeholder="e.g. Quoted price valid for 30 days. Includes transit insurance." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
