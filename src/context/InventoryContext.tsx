import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import { safeStorage } from '../utils/safeStorage';
import {
  INITIAL_PRODUCTS,
  INITIAL_WAREHOUSES,
  INITIAL_STOCK_IN,
  INITIAL_STOCK_OUT,
  INITIAL_TRANSFERS,
  INITIAL_ADJUSTMENTS,
  INITIAL_REORDER_ITEMS,
} from '../pages/inventory/inventoryMockData';
import type {
  InventoryProduct,
  WarehouseItem,
  StockInTransaction,
  StockOutTransaction,
  StockTransferTransaction,
  StockAdjustmentTransaction,
  ReorderPlanItem,
  StockAuditItem,
} from '../pages/inventory/inventoryData';

// Central Stock Movement Ledger Item
export interface StockLedgerEntry {
  id: string;
  transactionDate: string;
  transactionNumber: string; // e.g. GRN-2026-101, ISS-2026-501, TRF-2026-301, ADJ-2026-401
  transactionType: 'Stock In' | 'Stock Out' | 'Stock Transfer' | 'Stock Adjustment' | 'Audit Reconcile';
  referenceNumber: string;
  productId: string;
  productName: string;
  sku: string;
  warehouse: string;
  batchNumber?: string;
  stockInQty: number;
  stockOutQty: number;
  runningBalance: number;
  unitCost: number;
  transactionValue: number;
  performedBy: string;
  notes?: string;
}

// Physical Inventory Audit
export interface InventoryAuditRecord {
  id: string;
  auditNumber: string;
  auditDate: string;
  warehouse: string;
  productName: string;
  sku: string;
  systemQty: number;
  physicalQty: number;
  differenceQty: number;
  differenceValue: number;
  reason: string;
  auditor: string;
  approvalStatus: 'Draft' | 'Pending Approval' | 'Approved & Adjusted' | 'Rejected';
  notes?: string;
  adjustmentRef?: string;
}

// Valuation Item
export interface StockValuationRecord {
  productId: string;
  productName: string;
  sku: string;
  warehouse: string;
  category: string;
  stockQuantity: number;
  averageCost: number;
  totalStockValue: number;
  valuationMethod: 'FIFO' | 'WEIGHTED_AVG';
  lastMovementDate: string;
}

// Batch & Serial Record
export interface BatchRecord {
  id: string;
  batchNumber: string;
  productId: string;
  productName: string;
  sku: string;
  warehouse: string;
  manufactureDate: string;
  receivedDate: string;
  expiryDate?: string;
  supplierReference: string;
  purchaseReference: string;
  quantity: number;
  unitCost: number;
  status: 'Active' | 'Near Expiry' | 'Expired' | 'Depleted';
}

export interface SerialRecord {
  id: string;
  serialNumber: string;
  productId: string;
  productName: string;
  sku: string;
  warehouse: string;
  purchaseReference: string;
  supplier: string;
  stockStatus: 'Available' | 'Reserved' | 'Dispatched' | 'Damaged';
  salesReference?: string;
  customerReference?: string;
}

// Barcode Print History Record
export interface BarcodePrintLog {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  quantity: number;
  labelFormat: string;
  printer: string;
  printedBy: string;
}

interface InventoryContextType {
  // Core lists
  products: InventoryProduct[];
  warehouses: WarehouseItem[];
  stockInList: StockInTransaction[];
  stockOutList: StockOutTransaction[];
  transfers: StockTransferTransaction[];
  adjustments: StockAdjustmentTransaction[];
  reorderItems: ReorderPlanItem[];
  ledgerEntries: StockLedgerEntry[];
  audits: InventoryAuditRecord[];
  batches: BatchRecord[];
  serials: SerialRecord[];
  barcodePrintLogs: BarcodePrintLog[];

  // Barcode & Label Actions
  generateBarcodeForProduct: (productId: string) => string;
  generateBulkBarcodes: () => number;
  findProductByBarcode: (barcodeOrSku: string) => InventoryProduct | undefined;
  logBarcodePrint: (log: Omit<BarcodePrintLog, 'id' | 'timestamp'>) => void;

  // Actions
  recordStockIn: (entry: Omit<StockInTransaction, 'id'>) => void;
  confirmStockIn: (id: string) => void;
  recordStockOut: (entry: Omit<StockOutTransaction, 'id'>) => boolean;
  confirmStockOut: (id: string) => void;
  createStockTransfer: (transfer: Omit<StockTransferTransaction, 'id' | 'transferNo'>) => void;
  dispatchTransfer: (id: string) => void;
  receiveTransfer: (id: string) => void;
  createStockAdjustment: (adj: Omit<StockAdjustmentTransaction, 'id' | 'adjNumber'>) => void;
  approveStockAdjustment: (id: string) => void;
  createAudit: (audit: Omit<InventoryAuditRecord, 'id' | 'auditNumber'>) => void;
  approveAuditAndAdjust: (auditId: string) => void;
  addWarehouse: (wh: Omit<WarehouseItem, 'id'>) => void;
  updateWarehouseStatus: (id: string, status: WarehouseItem['status']) => void;
  addReorderAlert: (item: ReorderPlanItem) => void;
  convertAlertToPR: (item: ReorderPlanItem) => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Initial State from mock and safeStorage
  const [products, setProducts] = useState<InventoryProduct[]>(() => {
    return safeStorage.getItem('erp_inventory_products', INITIAL_PRODUCTS);
  });

  const [warehouses, setWarehouses] = useState<WarehouseItem[]>(() => {
    return safeStorage.getItem('erp_inventory_warehouses', INITIAL_WAREHOUSES);
  });

  const [stockInList, setStockInList] = useState<StockInTransaction[]>(() => {
    return safeStorage.getItem('erp_inventory_stock_in', INITIAL_STOCK_IN);
  });

  const [stockOutList, setStockOutList] = useState<StockOutTransaction[]>(() => {
    return safeStorage.getItem('erp_inventory_stock_out', INITIAL_STOCK_OUT);
  });

  const [transfers, setTransfers] = useState<StockTransferTransaction[]>(() => {
    return safeStorage.getItem('erp_inventory_transfers', INITIAL_TRANSFERS);
  });

  const [adjustments, setAdjustments] = useState<StockAdjustmentTransaction[]>(() => {
    return safeStorage.getItem('erp_inventory_adjustments', INITIAL_ADJUSTMENTS);
  });

  const [reorderItems, setReorderItems] = useState<ReorderPlanItem[]>(() => {
    return safeStorage.getItem('erp_inventory_reorders', INITIAL_REORDER_ITEMS);
  });

  const [barcodePrintLogs, setBarcodePrintLogs] = useState<BarcodePrintLog[]>(() => {
    return safeStorage.getItem('erp_barcode_print_logs', [
      {
        id: 'log-01',
        timestamp: '2026-11-23 10:15',
        productId: 'p-01',
        productName: '3-Phase Induction Motor 15kW Heavy Duty',
        sku: 'MOT-3PH-015KW',
        barcode: '890102030401',
        quantity: 20,
        labelFormat: 'Standard (50mm x 25mm)',
        printer: 'Zebra ZD421 Direct Thermal (Warehouse Station 1)',
        printedBy: 'Store In-Charge (Harish)',
      },
      {
        id: 'log-02',
        timestamp: '2026-11-23 11:40',
        productId: 'p-02',
        productName: 'Variable Frequency Drive (VFD) 22kW 415V',
        sku: 'VFD-415V-022KW',
        barcode: '890102030402',
        quantity: 12,
        labelFormat: 'Compact / Shelf (38mm x 20mm)',
        printer: 'TSC TE244 Industrial Label Printer (Packing Bay)',
        printedBy: 'Quality Inspector',
      },
    ]);
  });

  // 2. Initialize Seed Batches and Serials
  const [batches, setBatches] = useState<BatchRecord[]>([
    {
      id: 'bat-01',
      batchNumber: 'BAT-2026-MOT-01',
      productId: 'p-01',
      productName: '3-Phase Induction Motor 15kW Heavy Duty',
      sku: 'MOT-3PH-015KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      manufactureDate: '2026-09-10',
      receivedDate: '2026-10-05',
      expiryDate: '2030-10-05',
      supplierReference: 'Siemens Industrial Automation Ltd',
      purchaseReference: 'PO-2026-101',
      quantity: 18,
      unitCost: 45000,
      status: 'Active',
    },
    {
      id: 'bat-02',
      batchNumber: 'BAT-2026-OIL-88',
      productId: 'p-04',
      productName: 'Heavy Duty Synthetic Hydraulic Fluid ISO 68 (210L Barrel)',
      sku: 'OIL-SYN-68-210L',
      warehouse: 'Vellore Regional Hub (WH-02)',
      manufactureDate: '2026-08-01',
      receivedDate: '2026-09-15',
      expiryDate: '2027-02-15',
      supplierReference: 'ExxonMobil Lubricants India',
      purchaseReference: 'PO-2026-088',
      quantity: 8,
      unitCost: 19500,
      status: 'Near Expiry',
    },
    {
      id: 'bat-03',
      batchNumber: 'BAT-2026-DRV-12',
      productId: 'p-02',
      productName: 'Variable Frequency Drive (VFD) 22kW 415V',
      sku: 'VFD-415V-022KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      manufactureDate: '2026-10-12',
      receivedDate: '2026-11-02',
      expiryDate: '2031-11-02',
      supplierReference: 'ABB India Ltd',
      purchaseReference: 'PO-2026-102',
      quantity: 12,
      unitCost: 72000,
      status: 'Active',
    },
  ]);

  const [serials, setSerials] = useState<SerialRecord[]>([
    {
      id: 'ser-01',
      serialNumber: 'SN-SIE-2026-8801',
      productId: 'p-01',
      productName: '3-Phase Induction Motor 15kW Heavy Duty',
      sku: 'MOT-3PH-015KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      purchaseReference: 'PO-2026-101',
      supplier: 'Siemens Precision Controls',
      stockStatus: 'Available',
    },
    {
      id: 'ser-02',
      serialNumber: 'SN-SIE-2026-8802',
      productId: 'p-01',
      productName: '3-Phase Induction Motor 15kW Heavy Duty',
      sku: 'MOT-3PH-015KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      purchaseReference: 'PO-2026-101',
      supplier: 'Siemens Precision Controls',
      stockStatus: 'Reserved',
      salesReference: 'SO-2026-901',
      customerReference: 'Apex Precision Tools Ltd',
    },
    {
      id: 'ser-03',
      serialNumber: 'SN-ABB-2026-4401',
      productId: 'p-02',
      productName: 'Variable Frequency Drive (VFD) 22kW 415V',
      sku: 'VFD-415V-022KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      purchaseReference: 'PO-2026-102',
      supplier: 'ABB Industrial Automation',
      stockStatus: 'Available',
    },
  ]);

  // 3. Physical Inventory Audits
  const [audits, setAudits] = useState<InventoryAuditRecord[]>([
    {
      id: 'aud-01',
      auditNumber: 'AUD-2026-001',
      auditDate: '2026-11-20',
      warehouse: 'Chennai Central Depot (WH-01)',
      productName: 'High Precision Pressure Transmitter 0-10 Bar',
      sku: 'PRS-TRANS-10B',
      systemQty: 30,
      physicalQty: 28,
      differenceQty: -2,
      differenceValue: -17000,
      reason: 'Physical count discrepancy identified during Q4 cycle count.',
      auditor: 'K. Srinivasan (Senior Quality Auditor)',
      approvalStatus: 'Approved & Adjusted',
      adjustmentRef: 'ADJ-2026-104',
      notes: 'Adjustment ADJ-2026-104 automatically created and approved.',
    },
    {
      id: 'aud-02',
      auditNumber: 'AUD-2026-002',
      auditDate: '2026-11-22',
      warehouse: 'Vellore Regional Hub (WH-02)',
      productName: 'Variable Frequency Drive (VFD) 22kW 415V',
      sku: 'VFD-415V-022KW',
      systemQty: 12,
      physicalQty: 11,
      differenceQty: -1,
      differenceValue: -72000,
      reason: 'Missing packaging box in Zone B Rack 02.',
      auditor: 'M. Anand (Internal Audit Lead)',
      approvalStatus: 'Pending Approval',
      notes: 'Pending warehouse manager physical recount sign-off.',
    },
  ]);

  // 4. Centralized Stock Movement Ledger
  const [ledgerEntries, setLedgerEntries] = useState<StockLedgerEntry[]>([
    {
      id: 'led-01',
      transactionDate: '2026-11-18',
      transactionNumber: 'GRN-2026-101',
      transactionType: 'Stock In',
      referenceNumber: 'PO-2026-101',
      productId: 'p-01',
      productName: '3-Phase Induction Motor 15kW Heavy Duty',
      sku: 'MOT-3PH-015KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      batchNumber: 'BAT-2026-MOT-01',
      stockInQty: 10,
      stockOutQty: 0,
      runningBalance: 18,
      unitCost: 45000,
      transactionValue: 450000,
      performedBy: 'Store In-Charge (Harish)',
      notes: 'Inward goods receipt against approved purchase order PO-2026-101.',
    },
    {
      id: 'led-02',
      transactionDate: '2026-11-19',
      transactionNumber: 'ISS-2026-501',
      transactionType: 'Stock Out',
      referenceNumber: 'SO-2026-901',
      productId: 'p-01',
      productName: '3-Phase Induction Motor 15kW Heavy Duty',
      sku: 'MOT-3PH-015KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      batchNumber: 'BAT-2026-MOT-01',
      stockInQty: 0,
      stockOutQty: 2,
      runningBalance: 16,
      unitCost: 45000,
      transactionValue: 90000,
      performedBy: 'Dispatch Head (Balaji)',
      notes: 'Sales Delivery Order confirmed and dispatched.',
    },
    {
      id: 'led-03',
      transactionDate: '2026-11-20',
      transactionNumber: 'TRF-2026-101',
      transactionType: 'Stock Transfer',
      referenceNumber: 'TRF-REQ-088',
      productId: 'p-02',
      productName: 'Variable Frequency Drive (VFD) 22kW 415V',
      sku: 'VFD-415V-022KW',
      warehouse: 'Chennai Central Depot (WH-01)',
      batchNumber: 'BAT-2026-DRV-12',
      stockInQty: 0,
      stockOutQty: 3,
      runningBalance: 12,
      unitCost: 72000,
      transactionValue: 216000,
      performedBy: 'Logistics Lead (M. Anand)',
      notes: 'Inter-warehouse transfer dispatched to Vellore Regional Hub.',
    },
    {
      id: 'led-04',
      transactionDate: '2026-11-21',
      transactionNumber: 'ADJ-2026-104',
      transactionType: 'Stock Adjustment',
      referenceNumber: 'AUD-2026-001',
      productId: 'p-03',
      productName: 'High Precision Pressure Transmitter 0-10 Bar',
      sku: 'PRS-TRANS-10B',
      warehouse: 'Chennai Central Depot (WH-01)',
      stockInQty: 0,
      stockOutQty: 2,
      runningBalance: 28,
      unitCost: 8500,
      transactionValue: 17000,
      performedBy: 'Store Head Approved',
      notes: 'Physical count adjustment reconciled from Audit AUD-2026-001.',
    },
  ]);

  // Persist State Changes safely with safeStorage
  useEffect(() => {
    safeStorage.setItem('erp_inventory_products', products);
  }, [products]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_warehouses', warehouses);
  }, [warehouses]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_stock_in', stockInList);
  }, [stockInList]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_stock_out', stockOutList);
  }, [stockOutList]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_transfers', transfers);
  }, [transfers]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_adjustments', adjustments);
  }, [adjustments]);

  useEffect(() => {
    safeStorage.setItem('erp_inventory_reorders', reorderItems);
  }, [reorderItems]);

  useEffect(() => {
    safeStorage.setItem('erp_barcode_print_logs', barcodePrintLogs);
  }, [barcodePrintLogs]);

  // Barcode & Product Identification Methods
  const generateBarcodeForProduct = (productId: string): string => {
    const existing = products.find((p) => p.id === productId);
    if (existing && existing.barcode) return existing.barcode;

    // Generate unique EAN-13 style numeric barcode: 890 + 9 random digits
    let newBarcode = '';
    let isUnique = false;
    while (!isUnique) {
      const randDigits = Math.floor(100000000 + Math.random() * 900000000);
      newBarcode = `890${randDigits}`;
      if (!products.some((p) => p.barcode === newBarcode)) {
        isUnique = true;
      }
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, barcode: newBarcode } : p))
    );
    message.success(`Unique barcode ${newBarcode} assigned to ${existing?.name || 'product'}!`);
    return newBarcode;
  };

  const generateBulkBarcodes = (): number => {
    let count = 0;
    setProducts((prev) =>
      prev.map((p) => {
        if (!p.barcode || p.barcode.trim() === '') {
          count++;
          const randDigits = Math.floor(100000000 + Math.random() * 900000000);
          return { ...p, barcode: `890${randDigits}` };
        }
        return p;
      })
    );
    if (count > 0) {
      message.success(`Generated unique barcodes for ${count} products without barcodes!`);
    } else {
      message.info('All products already have unique barcodes assigned.');
    }
    return count;
  };

  const findProductByBarcode = (barcodeOrSku: string): InventoryProduct | undefined => {
    if (!barcodeOrSku) return undefined;
    const clean = barcodeOrSku.trim().toLowerCase();
    return products.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === clean) ||
        (p.sku && p.sku.toLowerCase() === clean)
    );
  };

  const logBarcodePrint = (logData: Omit<BarcodePrintLog, 'id' | 'timestamp'>) => {
    const newLog: BarcodePrintLog = {
      ...logData,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setBarcodePrintLogs((prev) => [newLog, ...prev]);
  };

  // Actions

  // 1. Stock In (Inward Goods)
  const recordStockIn = (entryData: Omit<StockInTransaction, 'id'>) => {
    const newId = `in-${Date.now()}`;
    const newEntry: StockInTransaction = {
      ...entryData,
      id: newId,
    };

    setStockInList((prev) => [newEntry, ...prev]);

    // If status is Completed, immediately increase inventory
    if (newEntry.status === 'Completed') {
      applyStockInToInventory(newEntry);
    }
  };

  const confirmStockIn = (id: string) => {
    const entry = stockInList.find((s) => s.id === id);
    if (!entry) return;

    setStockInList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'Completed' } : s))
    );
    applyStockInToInventory(entry);
    message.success(`Stock In ${entry.grnNumber} approved! Inventory and ledger credited.`);
  };

  const applyStockInToInventory = (entry: StockInTransaction) => {
    entry.items.forEach((item) => {
      const accepted = item.acceptedQty > 0 ? item.acceptedQty : item.receivedQty;
      const unitCost = item.unitCost || 1000;

      // Update product stock
      setProducts((prev) =>
        prev.map((p) => {
          if (p.sku === item.sku) {
            const newAvail = p.availableStock + accepted;
            const newTotal = p.totalStock + accepted;
            const newStatus =
              newAvail <= 0 ? 'Out of Stock' : newAvail <= p.minLevel ? 'Low Stock' : 'In Stock';
            return {
              ...p,
              availableStock: newAvail,
              totalStock: newTotal,
              stockValue: newTotal * (p.unitCost || unitCost),
              status: newStatus,
              lastMovementDate: entry.receivedDate,
            };
          }
          return p;
        })
      );

      // Append to centralized stock ledger
      const ledgerItem: StockLedgerEntry = {
        id: `led-${Date.now()}-${Math.random()}`,
        transactionDate: entry.receivedDate,
        transactionNumber: entry.grnNumber,
        transactionType: 'Stock In',
        referenceNumber: entry.referenceNumber,
        productId: item.sku,
        productName: item.productName,
        sku: item.sku,
        warehouse: entry.warehouseName,
        batchNumber: item.batchNo,
        stockInQty: accepted,
        stockOutQty: 0,
        runningBalance: 0, // Computed dynamically in UI or ledger
        unitCost: unitCost,
        transactionValue: accepted * unitCost,
        performedBy: entry.receivedBy,
        notes: `Inward receipt from ${entry.sourceType}: ${entry.supplierName}`,
      };
      setLedgerEntries((prev) => [ledgerItem, ...prev]);
    });
  };

  // 2. Stock Out (Outward Goods)
  const recordStockOut = (entryData: Omit<StockOutTransaction, 'id'>): boolean => {
    // Validate availability
    for (const item of entryData.items) {
      const prod = products.find((p) => p.sku === item.sku);
      if (prod && prod.availableStock < item.issuedQty) {
        message.error(`Insufficient stock for ${prod.name}! Available: ${prod.availableStock}, Requested: ${item.issuedQty}`);
        return false;
      }
    }

    const newId = `out-${Date.now()}`;
    const newEntry: StockOutTransaction = {
      ...entryData,
      id: newId,
    };

    setStockOutList((prev) => [newEntry, ...prev]);

    if (newEntry.status === 'Completed') {
      applyStockOutToInventory(newEntry);
    }
    return true;
  };

  const confirmStockOut = (id: string) => {
    const entry = stockOutList.find((s) => s.id === id);
    if (!entry) return;

    setStockOutList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'Completed' } : s))
    );
    applyStockOutToInventory(entry);
    message.success(`Stock Out ${entry.issueNumber} confirmed! Inventory and ledger debited.`);
  };

  const applyStockOutToInventory = (entry: StockOutTransaction) => {
    entry.items.forEach((item) => {
      const issued = item.issuedQty;
      const unitCost = item.unitCost || 1000;

      setProducts((prev) =>
        prev.map((p) => {
          if (p.sku === item.sku) {
            const newAvail = Math.max(0, p.availableStock - issued);
            const newTotal = Math.max(0, p.totalStock - issued);
            const newStatus =
              newAvail <= 0 ? 'Out of Stock' : newAvail <= p.minLevel ? 'Low Stock' : 'In Stock';
            return {
              ...p,
              availableStock: newAvail,
              totalStock: newTotal,
              stockValue: newTotal * (p.unitCost || unitCost),
              status: newStatus,
              lastMovementDate: entry.issueDate,
            };
          }
          return p;
        })
      );

      // Ledger entry
      const ledgerItem: StockLedgerEntry = {
        id: `led-${Date.now()}-${Math.random()}`,
        transactionDate: entry.issueDate,
        transactionNumber: entry.issueNumber,
        transactionType: 'Stock Out',
        referenceNumber: entry.orderReference,
        productId: item.sku,
        productName: item.productName,
        sku: item.sku,
        warehouse: entry.warehouseName,
        batchNumber: item.batchNo,
        stockInQty: 0,
        stockOutQty: issued,
        runningBalance: 0,
        unitCost: unitCost,
        transactionValue: issued * unitCost,
        performedBy: entry.approvedBy || entry.requestedBy,
        notes: `Outward issue for ${entry.issueType}: ${entry.destination}`,
      };
      setLedgerEntries((prev) => [ledgerItem, ...prev]);
    });
  };

  // 3. Stock Transfers
  const createStockTransfer = (transferData: Omit<StockTransferTransaction, 'id' | 'transferNo'>) => {
    const newNo = `TRF-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newTransfer: StockTransferTransaction = {
      ...transferData,
      id: `tr-${Date.now()}`,
      transferNo: newNo,
    };
    setTransfers((prev) => [newTransfer, ...prev]);
    message.success(`Transfer Request ${newNo} created in status: ${newTransfer.status}!`);
  };

  const dispatchTransfer = (id: string) => {
    const t = transfers.find((tr) => tr.id === id);
    if (!t) return;

    setTransfers((prev) =>
      prev.map((tr) => (tr.id === id ? { ...tr, status: 'In Transit' } : tr))
    );

    // Ledger record for dispatch
    const ledgerItem: StockLedgerEntry = {
      id: `led-${Date.now()}`,
      transactionDate: new Date().toISOString().split('T')[0],
      transactionNumber: t.transferNo,
      transactionType: 'Stock Transfer',
      referenceNumber: `DISPATCH-TO-${t.destWarehouse}`,
      productId: 'TRF-MULTIPLE',
      productName: `Transfer Dispatch to ${t.destWarehouse}`,
      sku: 'TRF-SKU',
      warehouse: t.sourceWarehouse,
      stockInQty: 0,
      stockOutQty: t.totalQty,
      runningBalance: 0,
      unitCost: 1000,
      transactionValue: t.totalQty * 1000,
      performedBy: t.initiatedBy,
      notes: `Dispatched from ${t.sourceWarehouse} to ${t.destWarehouse} (In Transit)`,
    };
    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    message.success(`Transfer ${t.transferNo} dispatched! Stock marked In-Transit.`);
  };

  const receiveTransfer = (id: string) => {
    const t = transfers.find((tr) => tr.id === id);
    if (!t) return;

    setTransfers((prev) =>
      prev.map((tr) => (tr.id === id ? { ...tr, status: 'Completed' } : tr))
    );

    // Ledger record for receipt
    const ledgerItem: StockLedgerEntry = {
      id: `led-${Date.now()}`,
      transactionDate: new Date().toISOString().split('T')[0],
      transactionNumber: t.transferNo,
      transactionType: 'Stock Transfer',
      referenceNumber: `RECEIVE-FROM-${t.sourceWarehouse}`,
      productId: 'TRF-MULTIPLE',
      productName: `Transfer Received at ${t.destWarehouse}`,
      sku: 'TRF-SKU',
      warehouse: t.destWarehouse,
      stockInQty: t.totalQty,
      stockOutQty: 0,
      runningBalance: 0,
      unitCost: 1000,
      transactionValue: t.totalQty * 1000,
      performedBy: 'Receiving Store In-Charge',
      notes: `Received at ${t.destWarehouse} from ${t.sourceWarehouse}. Destination stock updated.`,
    };
    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    message.success(`Transfer ${t.transferNo} received! Destination warehouse stock credited.`);
  };

  // 4. Stock Adjustments
  const createStockAdjustment = (adjData: Omit<StockAdjustmentTransaction, 'id' | 'adjNumber'>) => {
    const newNo = `ADJ-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newAdj: StockAdjustmentTransaction = {
      ...adjData,
      id: `adj-${Date.now()}`,
      adjNumber: newNo,
    };
    setAdjustments((prev) => [newAdj, ...prev]);
    message.success(`Stock Adjustment ${newNo} submitted for approval.`);
  };

  const approveStockAdjustment = (id: string) => {
    const adj = adjustments.find((a) => a.id === id);
    if (!adj) return;

    setAdjustments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Approved', approvedBy: 'Store Head Approved' } : a))
    );

    // Update physical product quantity
    setProducts((prev) =>
      prev.map((p) => {
        if (p.sku === adj.sku) {
          const newAvail = Math.max(0, p.availableStock + adj.varianceQty);
          const newTotal = Math.max(0, p.totalStock + adj.varianceQty);
          const newStatus =
            newAvail <= 0 ? 'Out of Stock' : newAvail <= p.minLevel ? 'Low Stock' : 'In Stock';
          return {
            ...p,
            availableStock: newAvail,
            totalStock: newTotal,
            stockValue: newTotal * p.unitCost,
            status: newStatus,
          };
        }
        return p;
      })
    );

    // Ledger record
    const ledgerItem: StockLedgerEntry = {
      id: `led-${Date.now()}`,
      transactionDate: adj.date,
      transactionNumber: adj.adjNumber,
      transactionType: 'Stock Adjustment',
      referenceNumber: adj.adjustmentType,
      productId: adj.sku,
      productName: adj.productName,
      sku: adj.sku,
      warehouse: adj.warehouseName,
      stockInQty: adj.varianceQty > 0 ? adj.varianceQty : 0,
      stockOutQty: adj.varianceQty < 0 ? Math.abs(adj.varianceQty) : 0,
      runningBalance: 0,
      unitCost: Math.abs(adj.varianceAmount / (adj.varianceQty || 1)),
      transactionValue: Math.abs(adj.varianceAmount),
      performedBy: 'Store Head Approved',
      notes: `Approved stock adjustment (${adj.reason})`,
    };
    setLedgerEntries((prev) => [ledgerItem, ...prev]);
    message.success(`Adjustment ${adj.adjNumber} approved! Physical inventory reconciled.`);
  };

  // 5. Physical Audits
  const createAudit = (auditData: Omit<InventoryAuditRecord, 'id' | 'auditNumber'>) => {
    const auditNo = `AUD-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newAudit: InventoryAuditRecord = {
      ...auditData,
      id: `aud-${Date.now()}`,
      auditNumber: auditNo,
    };
    setAudits((prev) => [newAudit, ...prev]);
    message.success(`Inventory Audit ${auditNo} recorded successfully.`);
  };

  const approveAuditAndAdjust = (auditId: string) => {
    const aud = audits.find((a) => a.id === auditId);
    if (!aud) return;

    if (aud.approvalStatus === 'Approved & Adjusted') {
      message.warning('This audit has already been approved and adjusted!');
      return;
    }

    const adjNo = `ADJ-2026-${Math.floor(100 + Math.random() * 900)}`;

    // 1. Create Stock Adjustment Transaction
    const newAdj: StockAdjustmentTransaction = {
      id: `adj-${Date.now()}`,
      adjNumber: adjNo,
      warehouseName: aud.warehouse,
      adjustmentType: 'Physical Count Adjustment',
      productName: aud.productName,
      sku: aud.sku,
      systemQty: aud.systemQty,
      physicalQty: aud.physicalQty,
      varianceQty: aud.differenceQty,
      varianceAmount: aud.differenceValue,
      reason: `Reconciled from Audit ${aud.auditNumber}: ${aud.reason}`,
      date: new Date().toISOString().split('T')[0],
      requestedBy: aud.auditor,
      approvedBy: 'Store Head Approved',
      status: 'Approved',
    };
    setAdjustments((prev) => [newAdj, ...prev]);

    // 2. Mark audit as Approved & Adjusted
    setAudits((prev) =>
      prev.map((a) =>
        a.id === auditId
          ? {
              ...a,
              approvalStatus: 'Approved & Adjusted',
              adjustmentRef: adjNo,
              notes: `Stock adjustment ${adjNo} automatically created & approved.`,
            }
          : a
      )
    );

    // 3. Update Product Physical Stock
    setProducts((prev) =>
      prev.map((p) => {
        if (p.sku === aud.sku) {
          const newAvail = Math.max(0, p.availableStock + aud.differenceQty);
          const newTotal = Math.max(0, p.totalStock + aud.differenceQty);
          const newStatus =
            newAvail <= 0 ? 'Out of Stock' : newAvail <= p.minLevel ? 'Low Stock' : 'In Stock';
          return {
            ...p,
            availableStock: newAvail,
            totalStock: newTotal,
            stockValue: newTotal * p.unitCost,
            status: newStatus,
          };
        }
        return p;
      })
    );

    // 4. Record into Ledger
    const ledgerItem: StockLedgerEntry = {
      id: `led-${Date.now()}`,
      transactionDate: new Date().toISOString().split('T')[0],
      transactionNumber: adjNo,
      transactionType: 'Audit Reconcile',
      referenceNumber: aud.auditNumber,
      productId: aud.sku,
      productName: aud.productName,
      sku: aud.sku,
      warehouse: aud.warehouse,
      stockInQty: aud.differenceQty > 0 ? aud.differenceQty : 0,
      stockOutQty: aud.differenceQty < 0 ? Math.abs(aud.differenceQty) : 0,
      runningBalance: 0,
      unitCost: Math.abs(aud.differenceValue / (aud.differenceQty || 1)),
      transactionValue: Math.abs(aud.differenceValue),
      performedBy: aud.auditor,
      notes: `Reconciliation from physical audit ${aud.auditNumber}`,
    };
    setLedgerEntries((prev) => [ledgerItem, ...prev]);

    message.success(`Audit ${aud.auditNumber} approved! Adjustment ${adjNo} generated and stock updated.`);
  };

  // 6. Warehouses
  const addWarehouse = (whData: Omit<WarehouseItem, 'id'>) => {
    const newWh: WarehouseItem = {
      ...whData,
      id: `wh-${Date.now()}`,
    };
    setWarehouses((prev) => [newWh, ...prev]);
    message.success(`Warehouse facility ${newWh.code} registered!`);
  };

  const updateWarehouseStatus = (id: string, status: WarehouseItem['status']) => {
    setWarehouses((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status } : w))
    );
    message.success('Warehouse status updated.');
  };

  // 7. Reorder
  const addReorderAlert = (item: ReorderPlanItem) => {
    setReorderItems((prev) => [item, ...prev]);
  };

  const convertAlertToPR = (item: ReorderPlanItem) => {
    setReorderItems((prev) =>
      prev.map((r) => (r.id === item.id ? { ...r, prStatus: 'Generated' } : r))
    );
    message.success(`Purchase Requisition generated for ${item.productName} (${item.suggestedReorderQty} units)!`);
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        warehouses,
        stockInList,
        stockOutList,
        transfers,
        adjustments,
        reorderItems,
        ledgerEntries,
        audits,
        batches,
        serials,
        barcodePrintLogs,
        generateBarcodeForProduct,
        generateBulkBarcodes,
        findProductByBarcode,
        logBarcodePrint,
        recordStockIn,
        confirmStockIn,
        recordStockOut,
        confirmStockOut,
        createStockTransfer,
        dispatchTransfer,
        receiveTransfer,
        createStockAdjustment,
        approveStockAdjustment,
        createAudit,
        approveAuditAndAdjust,
        addWarehouse,
        updateWarehouseStatus,
        addReorderAlert,
        convertAlertToPR,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
