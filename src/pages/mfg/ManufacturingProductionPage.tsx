import React, { useState } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, message, Tabs, Space, Progress } from 'antd';
import {
  Factory,
  Layers,
  FileSpreadsheet,
  CheckCircle,
  Clock,
  Plus,
  Play,
  Check,
  AlertTriangle,
  Boxes,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

// Seed BOMs
interface BomItem {
  id: string;
  bomCode: string;
  finishedProduct: string;
  category: string;
  batchYield: number;
  unit: string;
  rawMaterialsCount: number;
  estCost: number;
  status: 'Active' | 'Under Review' | 'Draft';
  version: string;
}

const SEED_BOMS: BomItem[] = [
  {
    id: 'bom-01',
    bomCode: 'BOM-2026-001',
    finishedProduct: 'Industrial Water Cooler 100L',
    category: 'Finished Appliances',
    batchYield: 10,
    unit: 'Units',
    rawMaterialsCount: 14,
    estCost: 145000,
    status: 'Active',
    version: 'v2.1',
  },
  {
    id: 'bom-02',
    bomCode: 'BOM-2026-002',
    finishedProduct: '5HP Heavy Duty Submersible Pump',
    category: 'Industrial Machinery',
    batchYield: 25,
    unit: 'Units',
    rawMaterialsCount: 18,
    estCost: 312500,
    status: 'Active',
    version: 'v3.0',
  },
  {
    id: 'bom-03',
    bomCode: 'BOM-2026-003',
    finishedProduct: 'Microcontroller Circuit Board v4',
    category: 'Electronics Assembly',
    batchYield: 100,
    unit: 'Pcs',
    rawMaterialsCount: 32,
    estCost: 85000,
    status: 'Active',
    version: 'v1.4',
  },
];

// Seed Work Orders
interface WorkOrderItem {
  id: string;
  woNumber: string;
  bomRef: string;
  productName: string;
  plannedQty: number;
  completedQty: number;
  rejectedQty: number;
  startDate: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'In Production' | 'Planned' | 'Completed' | 'Quality Check';
  supervisor: string;
}

const SEED_WORK_ORDERS: WorkOrderItem[] = [
  {
    id: 'wo-101',
    woNumber: 'WO-2026-881',
    bomRef: 'BOM-2026-001',
    productName: 'Industrial Water Cooler 100L',
    plannedQty: 20,
    completedQty: 14,
    rejectedQty: 0,
    startDate: '2026-11-20',
    dueDate: '2026-11-28',
    priority: 'High',
    status: 'In Production',
    supervisor: 'Vigneshwaran P.',
  },
  {
    id: 'wo-102',
    woNumber: 'WO-2026-882',
    bomRef: 'BOM-2026-002',
    productName: '5HP Heavy Duty Submersible Pump',
    plannedQty: 50,
    completedQty: 50,
    rejectedQty: 1,
    startDate: '2026-11-15',
    dueDate: '2026-11-24',
    priority: 'Medium',
    status: 'Quality Check',
    supervisor: 'Murugan K.',
  },
  {
    id: 'wo-103',
    woNumber: 'WO-2026-883',
    bomRef: 'BOM-2026-003',
    productName: 'Microcontroller Circuit Board v4',
    plannedQty: 200,
    completedQty: 0,
    rejectedQty: 0,
    startDate: '2026-11-26',
    dueDate: '2026-12-05',
    priority: 'Low',
    status: 'Planned',
    supervisor: 'Ramesh Sundaram',
  },
];

// Seed QC Inspections
interface QcInspection {
  id: string;
  inspectionNo: string;
  woRef: string;
  productName: string;
  sampleSize: number;
  passCount: number;
  defectCount: number;
  stage: 'Incoming Raw Material' | 'In-Process Line' | 'Final Outward Inspection';
  status: 'Passed' | 'Action Required' | 'Rejected';
  inspector: string;
  date: string;
}

const SEED_QC: QcInspection[] = [
  {
    id: 'qc-01',
    inspectionNo: 'QC-2026-441',
    woRef: 'WO-2026-882',
    productName: '5HP Heavy Duty Submersible Pump (Lot 50)',
    sampleSize: 10,
    passCount: 9,
    defectCount: 1,
    stage: 'Final Outward Inspection',
    status: 'Passed',
    inspector: 'Pooja Hegde (QA Lead)',
    date: '2026-11-24',
  },
  {
    id: 'qc-02',
    inspectionNo: 'QC-2026-442',
    woRef: 'WO-2026-881',
    productName: 'Stainless Steel Tank Grade 304',
    sampleSize: 20,
    passCount: 20,
    defectCount: 0,
    stage: 'Incoming Raw Material',
    status: 'Passed',
    inspector: 'Pooja Hegde (QA Lead)',
    date: '2026-11-22',
  },
];

export const ManufacturingProductionPage: React.FC = () => {
  const [boms, setBoms] = useState<BomItem[]>(SEED_BOMS);
  const [workOrders, setWorkOrders] = useState<WorkOrderItem[]>(SEED_WORK_ORDERS);
  const [qcInspections, setQcInspections] = useState<QcInspection[]>(SEED_QC);
  const [activeTab, setActiveTab] = useState('work-orders');

  // Modal States
  const [isBomModalOpen, setIsBomModalOpen] = useState(false);
  const [isWoModalOpen, setIsWoModalOpen] = useState(false);
  const [bomForm] = Form.useForm();
  const [woForm] = Form.useForm();

  const handleCreateBom = (values: any) => {
    const newBom: BomItem = {
      id: `bom-${Date.now()}`,
      bomCode: `BOM-2026-${String(boms.length + 1).padStart(3, '0')}`,
      finishedProduct: values.finishedProduct,
      category: values.category || 'General Assembly',
      batchYield: values.batchYield || 1,
      unit: values.unit || 'Units',
      rawMaterialsCount: values.rawMaterialsCount || 5,
      estCost: values.estCost || 50000,
      status: 'Active',
      version: 'v1.0',
    };
    setBoms([newBom, ...boms]);
    message.success(`Bill of Materials ${newBom.bomCode} created successfully!`);
    setIsBomModalOpen(false);
    bomForm.resetFields();
  };

  const handleCreateWo = (values: any) => {
    const selectedBom = boms.find((b) => b.bomCode === values.bomRef);
    const newWo: WorkOrderItem = {
      id: `wo-${Date.now()}`,
      woNumber: `WO-2026-${String(workOrders.length + 881)}`,
      bomRef: values.bomRef,
      productName: selectedBom ? selectedBom.finishedProduct : values.productName || 'Manufacturing Assembly',
      plannedQty: values.plannedQty,
      completedQty: 0,
      rejectedQty: 0,
      startDate: values.startDate || '2026-11-25',
      dueDate: values.dueDate || '2026-12-05',
      priority: values.priority || 'Medium',
      status: 'Planned',
      supervisor: values.supervisor || 'Plant Supervisor',
    };
    setWorkOrders([newWo, ...workOrders]);
    message.success(`Work Order ${newWo.woNumber} created and dispatched to shop-floor.`);
    setIsWoModalOpen(false);
    woForm.resetFields();
  };

  const advanceWorkOrder = (id: string) => {
    setWorkOrders((prev) =>
      prev.map((wo) => {
        if (wo.id === id) {
          if (wo.status === 'Planned') return { ...wo, status: 'In Production' };
          if (wo.status === 'In Production') return { ...wo, status: 'Quality Check', completedQty: wo.plannedQty };
          if (wo.status === 'Quality Check') return { ...wo, status: 'Completed' };
        }
        return wo;
      })
    );
    message.success('Work Order stage advanced successfully.');
  };

  // KPI Calculations
  const activeWos = workOrders.filter((w) => w.status === 'In Production').length;
  const totalPlannedUnits = workOrders.reduce((sum, w) => sum + w.plannedQty, 0);
  const totalProducedUnits = workOrders.reduce((sum, w) => sum + w.completedQty, 0);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
              <Factory size={20} />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#19153B] m-0">Manufacturing & Production Operations</h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0">
            Bill of Materials (BOM), production planning, shop-floor work orders, raw material requisitions, and quality control.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            icon={<FileSpreadsheet size={15} />}
            onClick={() => setIsBomModalOpen(true)}
            className="border-slate-300 font-semibold"
          >
            + Create BOM
          </Button>
          <Button
            type="primary"
            icon={<Plus size={15} />}
            onClick={() => setIsWoModalOpen(true)}
            className="bg-[#6E56CF] hover:bg-[#5b45b8] font-semibold"
          >
            + New Work Order
          </Button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider m-0">Active BOMs</p>
              <h3 className="text-2xl font-bold text-[#19153B] mt-1 m-0">{boms.length} Recipes</h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 m-0">✓ Verified for production</p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Layers size={22} />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider m-0">In Production</p>
              <h3 className="text-2xl font-bold text-[#19153B] mt-1 m-0">{activeWos} Work Orders</h3>
              <p className="text-xs text-amber-600 font-medium mt-1 m-0">Shop-floor lines active</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Play size={22} />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider m-0">Planned Output</p>
              <h3 className="text-2xl font-bold text-[#19153B] mt-1 m-0">{totalPlannedUnits} Units</h3>
              <p className="text-xs text-slate-500 font-medium mt-1 m-0">Produced: {totalProducedUnits} units</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Boxes size={22} />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider m-0">QC Pass Rate</p>
              <h3 className="text-2xl font-bold text-[#19153B] mt-1 m-0">98.4%</h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 m-0">Incoming & line inspections</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <ShieldCheck size={22} />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Card className="shadow-sm border-slate-200">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'work-orders',
              label: (
                <span className="flex items-center gap-2 font-semibold">
                  <Play size={15} /> Production Work Orders ({workOrders.length})
                </span>
              ),
              children: (
                <div className="space-y-4">
                  <Table
                    rowKey="id"
                    dataSource={workOrders}
                    pagination={{ pageSize: 8 }}
                    columns={[
                      {
                        title: 'Work Order #',
                        dataIndex: 'woNumber',
                        key: 'woNumber',
                        render: (text, r) => (
                          <div>
                            <span className="font-bold text-[#6E56CF]">{text}</span>
                            <div className="text-xs text-slate-400">BOM: {r.bomRef}</div>
                          </div>
                        ),
                      },
                      {
                        title: 'Product / Assembly',
                        dataIndex: 'productName',
                        key: 'productName',
                        render: (text) => <span className="font-semibold text-slate-800">{text}</span>,
                      },
                      {
                        title: 'Production Progress',
                        key: 'progress',
                        render: (_, r) => {
                          const pct = Math.round((r.completedQty / r.plannedQty) * 100);
                          return (
                            <div className="w-48">
                              <div className="flex justify-between text-xs text-slate-500 mb-1">
                                <span>{r.completedQty} / {r.plannedQty} units</span>
                                <span>{pct}%</span>
                              </div>
                              <Progress percent={pct} size="small" strokeColor="#6E56CF" />
                            </div>
                          );
                        },
                      },
                      {
                        title: 'Dates',
                        key: 'dates',
                        render: (_, r) => (
                          <div className="text-xs">
                            <span className="text-slate-500">Start:</span> {r.startDate}
                            <div className="text-slate-700 font-medium">Due: {r.dueDate}</div>
                          </div>
                        ),
                      },
                      {
                        title: 'Supervisor',
                        dataIndex: 'supervisor',
                        key: 'supervisor',
                        render: (text) => <span className="text-xs font-medium text-slate-700">{text}</span>,
                      },
                      {
                        title: 'Status',
                        dataIndex: 'status',
                        key: 'status',
                        render: (st) => {
                          const color =
                            st === 'Completed'
                              ? 'green'
                              : st === 'In Production'
                              ? 'processing'
                              : st === 'Quality Check'
                              ? 'orange'
                              : 'default';
                          return <Tag color={color} className="font-semibold">{st}</Tag>;
                        },
                      },
                      {
                        title: 'Actions',
                        key: 'actions',
                        render: (_, r) => (
                          <Button
                            size="small"
                            type={r.status === 'Completed' ? 'default' : 'primary'}
                            disabled={r.status === 'Completed'}
                            className="text-xs font-medium"
                            onClick={() => advanceWorkOrder(r.id)}
                          >
                            {r.status === 'Planned' ? 'Start Production' : r.status === 'In Production' ? 'Send to QC' : r.status === 'Quality Check' ? 'Mark Completed' : 'Completed'}
                          </Button>
                        ),
                      },
                    ]}
                  />
                </div>
              ),
            },
            {
              key: 'boms',
              label: (
                <span className="flex items-center gap-2 font-semibold">
                  <Layers size={15} /> Bill of Materials (BOM) ({boms.length})
                </span>
              ),
              children: (
                <div className="space-y-4">
                  <Table
                    rowKey="id"
                    dataSource={boms}
                    pagination={{ pageSize: 8 }}
                    columns={[
                      {
                        title: 'BOM Code',
                        dataIndex: 'bomCode',
                        key: 'bomCode',
                        render: (text, r) => (
                          <div>
                            <span className="font-bold text-[#6E56CF]">{text}</span>
                            <span className="ml-2 text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">{r.version}</span>
                          </div>
                        ),
                      },
                      {
                        title: 'Finished Product',
                        dataIndex: 'finishedProduct',
                        key: 'finishedProduct',
                        render: (text, r) => (
                          <div>
                            <span className="font-semibold text-slate-800">{text}</span>
                            <div className="text-xs text-slate-400">{r.category}</div>
                          </div>
                        ),
                      },
                      {
                        title: 'Batch Yield',
                        key: 'yield',
                        render: (_, r) => (
                          <span className="font-medium text-slate-700">
                            {r.batchYield} {r.unit}
                          </span>
                        ),
                      },
                      {
                        title: 'Raw Materials Required',
                        dataIndex: 'rawMaterialsCount',
                        key: 'rawMaterialsCount',
                        render: (count) => <Tag color="purple">{count} Part Components</Tag>,
                      },
                      {
                        title: 'Estimated Batch Cost',
                        dataIndex: 'estCost',
                        key: 'estCost',
                        render: (cost) => <span className="font-bold text-slate-800">₹{cost.toLocaleString()}</span>,
                      },
                      {
                        title: 'Status',
                        dataIndex: 'status',
                        key: 'status',
                        render: (st) => <Tag color="green">{st}</Tag>,
                      },
                    ]}
                  />
                </div>
              ),
            },
            {
              key: 'qc',
              label: (
                <span className="flex items-center gap-2 font-semibold">
                  <ShieldCheck size={15} /> Quality Control Inspections ({qcInspections.length})
                </span>
              ),
              children: (
                <div className="space-y-4">
                  <Table
                    rowKey="id"
                    dataSource={qcInspections}
                    pagination={{ pageSize: 8 }}
                    columns={[
                      {
                        title: 'Inspection #',
                        dataIndex: 'inspectionNo',
                        key: 'inspectionNo',
                        render: (text, r) => (
                          <div>
                            <span className="font-bold text-[#6E56CF]">{text}</span>
                            <div className="text-xs text-slate-400">Ref: {r.woRef}</div>
                          </div>
                        ),
                      },
                      {
                        title: 'Batch Sample / Item',
                        dataIndex: 'productName',
                        key: 'productName',
                        render: (text) => <span className="font-semibold text-slate-800">{text}</span>,
                      },
                      {
                        title: 'Inspection Stage',
                        dataIndex: 'stage',
                        key: 'stage',
                        render: (st) => <Tag color="blue">{st}</Tag>,
                      },
                      {
                        title: 'Results',
                        key: 'results',
                        render: (_, r) => (
                          <div className="text-xs">
                            <span className="text-emerald-600 font-semibold">{r.passCount} Passed</span>
                            {r.defectCount > 0 && <span className="text-rose-500 font-semibold ml-2">({r.defectCount} Defective)</span>}
                          </div>
                        ),
                      },
                      {
                        title: 'Inspector & Date',
                        key: 'inspector',
                        render: (_, r) => (
                          <div className="text-xs">
                            <span className="font-medium text-slate-700">{r.inspector}</span>
                            <div className="text-slate-400">{r.date}</div>
                          </div>
                        ),
                      },
                      {
                        title: 'QC Status',
                        dataIndex: 'status',
                        key: 'status',
                        render: (st) => <Tag color={st === 'Passed' ? 'green' : 'red'}>{st}</Tag>,
                      },
                    ]}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Create BOM Modal */}
      <Modal
        title="Create Bill of Materials (BOM)"
        open={isBomModalOpen}
        onCancel={() => setIsBomModalOpen(false)}
        footer={null}
      >
        <Form form={bomForm} layout="vertical" onFinish={handleCreateBom}>
          <Form.Item name="finishedProduct" label="Finished Product Name" rules={[{ required: true, message: 'Please enter product name' }]}>
            <Input placeholder="e.g. 5HP Heavy Duty Submersible Pump" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="batchYield" label="Batch Output Yield" initialValue={10} rules={[{ required: true }]}>
              <InputNumber min={1} className="w-full" />
            </Form.Item>
            <Form.Item name="unit" label="Unit of Measure" initialValue="Units">
              <Select options={[{ value: 'Units', label: 'Units' }, { value: 'Pcs', label: 'Pcs' }, { value: 'Sets', label: 'Sets' }]} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="rawMaterialsCount" label="Number of Raw Components" initialValue={8}>
              <InputNumber min={1} className="w-full" />
            </Form.Item>
            <Form.Item name="estCost" label="Estimated Cost (₹)" initialValue={75000}>
              <InputNumber min={100} className="w-full" />
            </Form.Item>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => setIsBomModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" className="bg-[#6E56CF]">Save BOM</Button>
          </div>
        </Form>
      </Modal>

      {/* Create Work Order Modal */}
      <Modal
        title="Create Production Work Order"
        open={isWoModalOpen}
        onCancel={() => setIsWoModalOpen(false)}
        footer={null}
      >
        <Form form={woForm} layout="vertical" onFinish={handleCreateWo}>
          <Form.Item name="bomRef" label="Select Bill of Materials (BOM)" rules={[{ required: true, message: 'Select BOM' }]}>
            <Select
              placeholder="Select BOM"
              options={boms.map((b) => ({
                value: b.bomCode,
                label: `${b.bomCode} - ${b.finishedProduct} (Yield: ${b.batchYield} ${b.unit})`,
              }))}
            />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="plannedQty" label="Planned Production Quantity" initialValue={25} rules={[{ required: true }]}>
              <InputNumber min={1} className="w-full" />
            </Form.Item>
            <Form.Item name="priority" label="Priority" initialValue="High">
              <Select options={[{ value: 'High', label: 'High' }, { value: 'Medium', label: 'Medium' }, { value: 'Low', label: 'Low' }]} />
            </Form.Item>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="startDate" label="Start Date" initialValue="2026-11-25">
              <Input type="date" />
            </Form.Item>
            <Form.Item name="dueDate" label="Target Due Date" initialValue="2026-12-05">
              <Input type="date" />
            </Form.Item>
          </div>
          <Form.Item name="supervisor" label="Production Supervisor" initialValue="Vigneshwaran P.">
            <Input placeholder="Supervisor Name" />
          </Form.Item>
          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => setIsWoModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" className="bg-[#6E56CF]">Dispatch to Production</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
