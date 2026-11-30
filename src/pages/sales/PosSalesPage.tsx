import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Button,
  Tag,
  Input,
  InputNumber,
  Select,
  Modal,
  Drawer,
  Divider,
  message,
  Tooltip,
  Table,
  Dropdown,
  MenuProps,
  Radio,
  Segmented,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  getPosBills,
  savePosBill,
  PosBillRecord,
  PosPaymentLine,
  PosPaymentMode,
  PosPaymentStatus,
} from '../../mock/posPaymentStore';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Printer,
  CheckCircle,
  CreditCard,
  Barcode,
  User,
  Search,
  Camera,
  QrCode,
  Banknote,
  DollarSign,
  Package,
  Layers,
  Check,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
  Scan,
  TrendingUp,
  X,
  Landmark,
  Percent,
  History,
  Store,
  Sparkles,
  ShieldCheck,
  Activity,
  Heart,
  Tag as TagIcon,
  Gift,
  ArrowRight,
  LayoutGrid,
  BadgeCheck,
  Award,
  Palette,
} from 'lucide-react';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import { UniversalBarcodeScannerModal } from '../../components/barcode/UniversalBarcodeScannerModal';

const BRAND_NAVY_PURPLE = '#310A70';
const BRAND_PURPLE = '#4A159D';
const BRAND_PURPLE_LIGHT = '#F5F0FF';
const BRAND_PURPLE_HOVER = '#3D0D88';

export interface PosProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  price: number;
  stock: number;
  stockStatus?: 'In Stock' | 'Limited Stock' | 'Low Stock';
  gstRate: number;
  unit: string;
  image: string;
  tag?: string;
}

export interface PosCartItem extends PosProduct {
  qty: number;
}

export interface CustomerInvoiceHistory {
  invoiceNo: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Credit';
  discountGiven: number;
  itemsSummary: string;
}

export interface RegisteredCustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  gstin?: string;
  loyaltyTier: 'Gold VIP' | 'Silver' | 'Standard';
  loyaltyDiscountPercent: number;
  totalSpent: number;
  invoices: CustomerInvoiceHistory[];
}

export const REGISTERED_CUSTOMERS_DB: RegisteredCustomerProfile[] = [
  {
    id: 'cust-1',
    name: 'Aarav Textiles & Heavy Engineering',
    phone: '9840155210',
    email: 'purchase@aaravtextiles.in',
    address: '88 Anna Salai, Chennai 600002',
    gstin: '33AAAFA1234B1Z9',
    loyaltyTier: 'Gold VIP',
    loyaltyDiscountPercent: 12,
    totalSpent: 348500,
    invoices: [
      { invoiceNo: 'INV-2026-1187', date: '14 Nov 2026', amount: 1757, status: 'Paid', discountGiven: 12, itemsSummary: '2x V-Belt B-68, 1x Ball Bearing 6205' },
      { invoiceNo: 'INV-2026-1175', date: '10 Nov 2026', amount: 2240, status: 'Paid', discountGiven: 10, itemsSummary: '1x AC Motor Starter 1.5kW, 2x Seal Kit' },
      { invoiceNo: 'INV-2026-1163', date: '05 Nov 2026', amount: 1420, status: 'Paid', discountGiven: 10, itemsSummary: '1x Synthetic Gear Oil ISO 46' },
      { invoiceNo: 'INV-2026-1102', date: '22 Oct 2026', amount: 12400, status: 'Paid', discountGiven: 15, itemsSummary: 'Induction Motor 15kW Heavy Duty' },
    ],
  },
  {
    id: 'cust-2',
    name: 'Meera Precision Instruments',
    phone: '9000011111',
    email: 'billing@meeraprecision.com',
    address: '45 Beach Road, Puducherry 605001',
    gstin: '34AAAPM5678C1Z2',
    loyaltyTier: 'Silver',
    loyaltyDiscountPercent: 8,
    totalSpent: 96400,
    invoices: [
      { invoiceNo: 'INV-2026-1152', date: '01 Nov 2026', amount: 3400, status: 'Paid', discountGiven: 8, itemsSummary: '1x Digital Pressure Gauge 0-250' },
      { invoiceNo: 'INV-2026-1130', date: '18 Oct 2026', amount: 4850, status: 'Paid', discountGiven: 8, itemsSummary: '4x High-Temp Seal Ring Kit' },
    ],
  },
  {
    id: 'cust-3',
    name: 'Kovai Industrial Works',
    phone: '9840022222',
    email: 'orders@kovaiworks.co.in',
    address: '12 Cross Cut Rd, Coimbatore 641012',
    gstin: '33AAACK9988D1Z4',
    loyaltyTier: 'Gold VIP',
    loyaltyDiscountPercent: 15,
    totalSpent: 520000,
    invoices: [
      { invoiceNo: 'INV-2026-1144', date: '25 Oct 2026', amount: 8900, status: 'Paid', discountGiven: 15, itemsSummary: '6x Pillow Block Bearing UCP205' },
      { invoiceNo: 'INV-2026-1090', date: '12 Oct 2026', amount: 15600, status: 'Paid', discountGiven: 15, itemsSummary: 'Industrial Automation Sensors & VFD' },
    ],
  },
];

export const POS_CATALOG: PosProduct[] = [
  {
    id: 'p-1',
    name: 'Industrial Heavy Duty V-Belt B-68 Classical',
    sku: 'BELTS • B-68 • CLASSIC',
    barcode: '890102030401',
    category: 'Belts & Drives',
    price: 380,
    stock: 84,
    gstRate: 18,
    unit: 'Pcs',
    image: '/pos/products/p-1.png',
    tag: 'GST 18%',
  },
  {
    id: 'p-2',
    name: 'Deep Groove Ball Bearing 6205-2RS C3',
    sku: 'BEARINGS • 6205 • C3',
    barcode: '890102030402',
    category: 'Bearings',
    price: 490,
    stock: 120,
    gstRate: 18,
    unit: 'Pcs',
    image: '/pos/products/p-2.png',
    tag: 'GST 18%',
  },
  {
    id: 'p-3',
    name: 'High-Temp Hydraulic Seal Ring Kit 40mm',
    sku: 'SEAL • 40MM • HT',
    barcode: '890102030403',
    category: 'Hydraulics',
    price: 850,
    stock: 45,
    gstRate: 18,
    unit: 'Kit',
    image: '/pos/products/p-3.png',
    tag: 'GST 18%',
  },
  {
    id: 'p-4',
    name: 'Synthetic Industrial Gear Oil ISO 46 (5L)',
    sku: 'OIL • ISO46 • 5L',
    barcode: '890102030404',
    category: 'Lubricants',
    price: 1250,
    stock: 32,
    stockStatus: 'In Stock',
    gstRate: 18,
    unit: 'Can',
    image: '/pos/products/p-4.png',
  },
  {
    id: 'p-5',
    name: 'Pneumatic Directional Solenoid Valve 24V DC',
    sku: 'PNU • SOL • 24V',
    barcode: '890102030405',
    category: 'Pneumatics',
    price: 2950,
    stock: 28,
    stockStatus: 'Limited Stock',
    gstRate: 18,
    unit: 'Pcs',
    image: '/pos/products/p-5.png',
  },
  {
    id: 'p-6',
    name: 'Digital Pressure Gauge 0-250 Bar G1/4',
    sku: 'GAU • DIG • 250',
    barcode: '890102030407',
    category: 'Hydraulics',
    price: 4200,
    stock: 60,
    stockStatus: 'In Stock',
    gstRate: 18,
    unit: 'Pcs',
    image: '/pos/products/p-6.png',
  },
];

const CATEGORIES = [
  { key: 'Products', label: 'Products', icon: LayoutGrid, isMain: true },
  { key: 'Hydraulics', label: 'Hydraulics', count: 8 },
  { key: 'Lubricants', label: 'Lubricants', count: 7 },
  { key: 'Pneumatics', label: 'Pneumatics', count: 6 },
  { key: 'Electrical', label: 'Electrical', count: 5 },
];

export const PosSalesPage: React.FC = () => {
  const { selectedCompany } = useAuth();
  const navigate = useNavigate();

  // ERP Navigation Menu items
  const erpNavItems: MenuProps['items'] = [
    {
      key: 'pos',
      label: <span style={{ fontWeight: 700, color: BRAND_PURPLE }}>POS Terminal (Active)</span>,
      icon: <ShoppingCart size={15} style={{ color: BRAND_PURPLE }} />,
    },
    {
      key: 'sales-dashboard',
      label: 'Sales Dashboard',
      icon: <TrendingUp size={15} />,
      onClick: () => navigate('/app/sales'),
    },
    {
      key: 'orders',
      label: 'Sales Orders',
      icon: <FileText size={15} />,
      onClick: () => navigate('/app/sales/orders'),
    },
    {
      key: 'invoices',
      label: 'Tax Invoices',
      icon: <FileText size={15} />,
      onClick: () => navigate('/app/sales/invoices'),
    },
    {
      key: 'quotations',
      label: 'Quotations',
      icon: <FileText size={15} />,
      onClick: () => navigate('/app/sales/quotations'),
    },
    {
      type: 'divider',
    },
    {
      key: 'inventory',
      label: 'Inventory & Stock',
      icon: <Package size={15} />,
      onClick: () => navigate('/app/inventory'),
    },
  ];

  // Company details
  const companyName = 'PQR Solutions & Services';
  const companyTagline = 'Your Business. Our Priority.';
  const [cashierName] = useState('Karthik Raja');
  const [currentTime] = useState('10:24 AM');

  // Search & Catalog
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Products');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const searchInputRef = useRef<any>(null);

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>([]);
  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Card selector steppers (in-card before add)
  const [cardQtys, setCardQtys] = useState<Record<string, number>>({});
  const getCardQty = (id: string) => cardQtys[id] || 1;
  const updateCardQty = (id: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCardQtys((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [id]: next };
    });
  };

  // Cart State (Initialized with 3 items)
  const [cart, setCart] = useState<PosCartItem[]>([
    { ...POS_CATALOG[0], qty: 1 }, // 380 x 1 = 380
    { ...POS_CATALOG[1], qty: 1 }, // 490 x 1 = 490
    { ...POS_CATALOG[2], qty: 1 }, // 850 x 1 = 850
  ]);

  // Regular Customer Lookup & Verification Modal
  const [isCustomerVerifyModalOpen, setIsCustomerVerifyModalOpen] = useState(false);
  const [lookupPhoneOrName, setLookupPhoneOrName] = useState('');
  const [activeCustomer, setActiveCustomer] = useState<RegisteredCustomerProfile | null>(null);
  const [loyaltyDiscountPercent, setLoyaltyDiscountPercent] = useState<number>(0);

  // Drawer / Modals & History Records
  const [customerHistoryDrawerOpen, setCustomerHistoryDrawerOpen] = useState(false);
  const [isReceiptsHistoryDrawerOpen, setIsReceiptsHistoryDrawerOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [generatedInvoice, setGeneratedInvoice] = useState<PosBillRecord | null>(null);
  const [reprintInvoiceRecord, setReprintInvoiceRecord] = useState<PosBillRecord | null>(null);

  // Real Database Bills & Transactions
  const [posBillsList, setPosBillsList] = useState<PosBillRecord[]>(() => getPosBills());

  // PAYMENT METHOD MODES & INPUT STATES
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<PosPaymentMode>('UPI');
  // Cash mode inputs
  const [cashTendered, setCashTendered] = useState<number | null>(null);
  // UPI mode inputs
  const [upiRefId, setUpiRefId] = useState<string>('UPI-4829104492');
  const [payerUpiId, setPayerUpiId] = useState<string>('');
  // Card mode inputs
  const [cardType, setCardType] = useState<'Debit' | 'Credit'>('Credit');
  const [cardLast4, setCardLast4] = useState<string>('8821');
  const [cardAuthCode, setCardAuthCode] = useState<string>('994821');
  const [cardTerminal, setCardTerminal] = useState<string>('HDFC POS-01');
  // Bank / NEFT mode inputs
  const [bankName, setBankName] = useState<string>('HDFC Bank');
  const [bankUtrNo, setBankUtrNo] = useState<string>('UTR-HDFC-9918204');
  const [bankDate, setBankDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
  // Split payment state (Multiple rows)
  const [splitRows, setSplitRows] = useState<{ mode: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer'; amount: number; ref: string }[]>([
    { mode: 'Cash', amount: 1000, ref: 'Cash Drawer' },
    { mode: 'UPI', amount: 0, ref: 'UPI Ref 4492019' },
  ]);
  // Partial payment state
  const [partialAmountPaid, setPartialAmountPaid] = useState<number>(1000);
  const [partialMethod, setPartialMethod] = useState<'Cash' | 'UPI' | 'Card'>('UPI');

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return POS_CATALOG.filter((p) => {
      const matchSearch =
        !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery);

      const matchCat =
        selectedCategory === 'Products' ||
        p.category === selectedCategory ||
        (selectedCategory === 'Electrical' && p.category.includes('Electrical'));

      return matchSearch && matchCat;
    });
  }, [searchQuery, selectedCategory]);

  // Customer search suggestions for verification modal
  const customerSearchResults = useMemo(() => {
    if (!lookupPhoneOrName.trim()) return REGISTERED_CUSTOMERS_DB;
    const q = lookupPhoneOrName.toLowerCase();
    return REGISTERED_CUSTOMERS_DB.filter(
      (c) => c.phone.includes(q) || c.name.toLowerCase().includes(q)
    );
  }, [lookupPhoneOrName]);

  // Verify and select regular customer to apply discount
  const handleApplyRegularCustomer = (cust: RegisteredCustomerProfile) => {
    setActiveCustomer(cust);
    setLoyaltyDiscountPercent(cust.loyaltyDiscountPercent);
    setIsCustomerVerifyModalOpen(false);
    message.success(
      `Regular Customer Verified: ${cust.name} (${cust.loyaltyTier})! Applied ${cust.loyaltyDiscountPercent}% Loyalty Discount to this bill.`
    );
  };

  // Remove regular customer discount
  const handleRemoveRegularCustomer = () => {
    setActiveCustomer(null);
    setLoyaltyDiscountPercent(0);
    message.info('Switched back to standard retail pricing.');
  };

  // Calculations dynamically factoring in Regular Customer Discount
  const calculations = useMemo(() => {
    let subtotal = 0;
    cart.forEach((item) => {
      subtotal += item.price * item.qty;
    });

    // Regular Customer Discount calculation
    const regularDiscountAmount = Math.round((subtotal * loyaltyDiscountPercent) / 100);
    const taxableAfterDiscount = Math.max(0, subtotal - regularDiscountAmount);

    const gstAmount = Math.round(taxableAfterDiscount * 0.18 * 100) / 100;
    const grandTotal = Math.round((taxableAfterDiscount + gstAmount) * 100) / 100;
    const baseSavings = 120.40;
    const totalSavings = baseSavings + regularDiscountAmount;

    return {
      subtotal,
      regularDiscountAmount,
      taxableAfterDiscount,
      gstAmount,
      grandTotal,
      totalSavings,
    };
  }, [cart, loyaltyDiscountPercent]);

  // Cart Handlers
  const handleAddToCart = (product: PosProduct, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const qtyToAdd = getCardQty(product.id);

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qtyToAdd } : item
        );
      }
      return [...prev, { ...product, qty: qtyToAdd }];
    });
    message.success(`Added ${product.name} to cart`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const next = item.qty + delta;
            return next > 0 ? { ...item, qty: next } : null;
          }
          return item;
        })
        .filter(Boolean) as PosCartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Keyboard Shortcuts: "/" for search, F2 customer, F9 generate bill
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInputFocused = activeTag === 'input' || activeTag === 'textarea';

      if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        setIsCustomerVerifyModalOpen(true);
      } else if (e.key === 'F9') {
        e.preventDefault();
        if (cart.length > 0) {
          handleGenerateBill();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, calculations]);

  // Auto-fill split second row if remaining
  useEffect(() => {
    if (selectedPaymentMode === 'Split') {
      const firstAmount = splitRows[0]?.amount || 0;
      const remaining = Math.max(0, calculations.grandTotal - firstAmount);
      setSplitRows((prev) => [
        prev[0] || { mode: 'Cash', amount: Math.min(calculations.grandTotal, 1000), ref: 'Cash Drawer' },
        { mode: prev[1]?.mode || 'UPI', amount: remaining, ref: prev[1]?.ref || 'UPI Ref 4492019' },
      ]);
    }
  }, [selectedPaymentMode, calculations.grandTotal]);

  // Payment Validation Engine
  const paymentValidation = useMemo(() => {
    if (cart.length === 0) {
      return { isValid: false, reason: 'Cart is empty. Add products to begin.' };
    }

    if (selectedPaymentMode === 'Cash') {
      const tendered = cashTendered !== null ? cashTendered : calculations.grandTotal;
      if (tendered < calculations.grandTotal) {
        return {
          isValid: false,
          reason: `Cash Tendered (₹${tendered}) is less than Grand Total (₹${calculations.grandTotal}).`,
        };
      }
      return { isValid: true, changeReturn: Math.max(0, Math.round((tendered - calculations.grandTotal) * 100) / 100) };
    }

    if (selectedPaymentMode === 'UPI') {
      if (!upiRefId.trim()) {
        return { isValid: false, reason: 'UPI Transaction Reference / UTR ID is required.' };
      }
      return { isValid: true, changeReturn: 0 };
    }

    if (selectedPaymentMode === 'Card') {
      if (!cardLast4 || cardLast4.trim().length !== 4) {
        return { isValid: false, reason: 'Card Last 4 digits must be exactly 4 digits.' };
      }
      if (!cardAuthCode.trim()) {
        return { isValid: false, reason: 'Card Approval / Auth Code is required from EDC swipe machine.' };
      }
      return { isValid: true, changeReturn: 0 };
    }

    if (selectedPaymentMode === 'Bank Transfer') {
      if (!bankUtrNo.trim()) {
        return { isValid: false, reason: 'Bank NEFT/RTGS UTR Reference number is required.' };
      }
      return { isValid: true, changeReturn: 0 };
    }

    if (selectedPaymentMode === 'Split') {
      const splitSum = splitRows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
      const diff = Math.round((calculations.grandTotal - splitSum) * 100) / 100;
      if (Math.abs(diff) > 0.5) {
        return {
          isValid: false,
          reason: `Split sum (₹${splitSum}) must equal Grand Total (₹${calculations.grandTotal}). Remaining: ₹${diff}`,
        };
      }
      return { isValid: true, changeReturn: 0 };
    }

    if (selectedPaymentMode === 'Partial') {
      if (!activeCustomer) {
        return {
          isValid: false,
          reason: 'Registered regular customer mandatory for Partial Credit sale.',
        };
      }
      if (partialAmountPaid <= 0) {
        return { isValid: false, reason: 'Partial Amount Paid Now must be greater than ₹0.' };
      }
      if (partialAmountPaid >= calculations.grandTotal) {
        return { isValid: false, reason: 'For full payment, select Cash, UPI, or Card mode.' };
      }
      return { isValid: true, changeReturn: 0 };
    }

    return { isValid: true, changeReturn: 0 };
  }, [
    cart.length,
    selectedPaymentMode,
    cashTendered,
    upiRefId,
    cardLast4,
    cardAuthCode,
    bankUtrNo,
    splitRows,
    partialAmountPaid,
    activeCustomer,
    calculations.grandTotal,
  ]);

  const handleGenerateBill = () => {
    if (!paymentValidation.isValid) {
      message.error(paymentValidation.reason);
      return;
    }

    const invNo = `POS-${dayjs().format('YYYY')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const billId = `BILL-${Date.now()}`;
    const nowTimeStr = dayjs().format('hh:mm A');
    const nowDateStr = dayjs().format('YYYY-MM-DD');

    // Build payment lines according to payment mode
    const paymentLines: PosPaymentLine[] = [];

    if (selectedPaymentMode === 'Cash') {
      const tendered = cashTendered !== null ? cashTendered : calculations.grandTotal;
      const change = Math.max(0, Math.round((tendered - calculations.grandTotal) * 100) / 100);
      paymentLines.push({
        id: `PAY-${Date.now()}-1`,
        invoiceId: billId,
        invoiceNo: invNo,
        mode: 'Cash',
        amount: calculations.grandTotal,
        reference: `Tendered: ₹${tendered.toLocaleString('en-IN')} | Change Returned: ₹${change.toLocaleString('en-IN')}`,
        status: 'COMPLETED',
        createdAt: `${nowDateStr} ${nowTimeStr}`,
        createdBy: cashierName,
      });
    } else if (selectedPaymentMode === 'UPI') {
      paymentLines.push({
        id: `PAY-${Date.now()}-1`,
        invoiceId: billId,
        invoiceNo: invNo,
        mode: 'UPI',
        amount: calculations.grandTotal,
        reference: `UPI Ref: ${upiRefId}`,
        payerUpiId: payerUpiId || undefined,
        status: 'COMPLETED',
        createdAt: `${nowDateStr} ${nowTimeStr}`,
        createdBy: cashierName,
      });
    } else if (selectedPaymentMode === 'Card') {
      paymentLines.push({
        id: `PAY-${Date.now()}-1`,
        invoiceId: billId,
        invoiceNo: invNo,
        mode: 'Card',
        amount: calculations.grandTotal,
        reference: `Card: ${cardTerminal} ${cardType} **** ${cardLast4} | Auth: ${cardAuthCode}`,
        maskedDetails: `${cardType} **** ${cardLast4}`,
        cardType,
        cardLast4,
        authCode: cardAuthCode,
        terminalName: cardTerminal,
        status: 'COMPLETED',
        createdAt: `${nowDateStr} ${nowTimeStr}`,
        createdBy: cashierName,
      });
    } else if (selectedPaymentMode === 'Bank Transfer') {
      paymentLines.push({
        id: `PAY-${Date.now()}-1`,
        invoiceId: billId,
        invoiceNo: invNo,
        mode: 'Bank Transfer',
        amount: calculations.grandTotal,
        reference: `Bank: ${bankName} | UTR: ${bankUtrNo} | Date: ${bankDate}`,
        bankName,
        utrNumber: bankUtrNo,
        transferDate: bankDate,
        status: 'COMPLETED',
        createdAt: `${nowDateStr} ${nowTimeStr}`,
        createdBy: cashierName,
      });
    } else if (selectedPaymentMode === 'Split') {
      splitRows.forEach((sr, idx) => {
        paymentLines.push({
          id: `PAY-${Date.now()}-${idx + 1}`,
          invoiceId: billId,
          invoiceNo: invNo,
          mode: sr.mode,
          amount: Number(sr.amount) || 0,
          reference: sr.ref || `${sr.mode} Split Payment`,
          status: 'COMPLETED',
          createdAt: `${nowDateStr} ${nowTimeStr}`,
          createdBy: cashierName,
        });
      });
    } else if (selectedPaymentMode === 'Partial') {
      paymentLines.push({
        id: `PAY-${Date.now()}-1`,
        invoiceId: billId,
        invoiceNo: invNo,
        mode: partialMethod,
        amount: partialAmountPaid,
        reference: `Partial Remittance via ${partialMethod} (Balance Due: ₹${Math.max(0, calculations.grandTotal - partialAmountPaid).toLocaleString('en-IN')})`,
        status: 'COMPLETED',
        createdAt: `${nowDateStr} ${nowTimeStr}`,
        createdBy: cashierName,
      });
    }

    const paidTotal = selectedPaymentMode === 'Partial' ? partialAmountPaid : calculations.grandTotal;
    const balanceDue = Math.max(0, Math.round((calculations.grandTotal - paidTotal) * 100) / 100);
    const paymentStatus: PosPaymentStatus = balanceDue === 0 ? 'PAID' : 'PARTIALLY PAID';

    const newInvoiceObj: PosBillRecord = {
      id: billId,
      invoiceNo: invNo,
      date: nowDateStr,
      time: nowTimeStr,
      cashier: cashierName,
      register: 'Counter 01',
      customerName: activeCustomer?.name || 'Walk-in Retail Customer',
      customerPhone: activeCustomer?.phone || '9840112233',
      customerId: activeCustomer?.id || 'CUST-WALKIN',
      isRegisteredCustomer: !!activeCustomer,
      loyaltyTier: activeCustomer?.loyaltyTier || 'Standard',
      loyaltyDiscountPercent,
      items: cart.map((it) => ({
        id: it.id,
        name: it.name,
        sku: it.sku,
        price: it.price,
        qty: it.qty,
        total: it.price * it.qty,
        gstRate: it.gstRate,
      })),
      subtotal: calculations.subtotal,
      discountAmount: calculations.regularDiscountAmount,
      gstAmount: calculations.gstAmount,
      grandTotal: calculations.grandTotal,
      paidAmount: paidTotal,
      balanceDue,
      changeReturn: paymentValidation.changeReturn || 0,
      dueDate: balanceDue > 0 ? dayjs().add(15, 'day').format('YYYY-MM-DD') : undefined,
      paymentMode: selectedPaymentMode,
      paymentStatus,
      paymentLines,
      companyName,
      status: 'POSTED',
      idempotencyKey: `IDEMP-${invNo}-${Date.now()}`,
    };

    // Save into Persistent POS Store + Ledger & Cash/Bank Registry
    const updatedBills = savePosBill(newInvoiceObj);
    setPosBillsList(updatedBills);

    // If partial payment, also update customer profile past invoices in registered DB
    if (activeCustomer) {
      activeCustomer.invoices.unshift({
        invoiceNo: invNo,
        date: dayjs().format('DD MMM YYYY'),
        amount: paidTotal,
        status: balanceDue > 0 ? 'Credit' : 'Paid',
        discountGiven: loyaltyDiscountPercent,
        itemsSummary: cart.map((i) => `${i.qty}x ${i.name.split(' ')[0]}`).join(', '),
      });
    }

    setGeneratedInvoice(newInvoiceObj);
    setIsReceiptModalOpen(true);
    message.success(`Bill ${invNo} generated successfully with ${selectedPaymentMode} payment!`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: '100%',
        overflow: 'hidden',
        backgroundColor: '#F3F4F9',
        fontFamily: "'Plus Jakarta Sans', Inter, -apple-system, sans-serif",
        color: '#1E293B',
      }}
    >
      {/* 1. TOP HEADER BAR - Rich Royal Dark Purple Card Matching User Image */}
      <header
        style={{
          padding: '8px 18px 4px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #2D086A 0%, #3B0D85 50%, #4C15A1 100%)',
            borderRadius: 16,
            padding: '10px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            color: '#FFFFFF',
            boxShadow: '0 4px 20px rgba(45, 8, 106, 0.25)',
          }}
        >
          {/* Brand Logo & Name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              }}
            >
              <Package size={22} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em', lineHeight: 1.15 }}>
                {companyName}
              </span>
              <span style={{ fontSize: 11, color: '#D8B4FE', fontWeight: 500, marginTop: 1 }}>
                {companyTagline}
              </span>
            </div>

            {/* Sales ERP Dropdown Pill - Fully Functional & Non-Cluttered */}
            <Dropdown menu={{ items: erpNavItems }} trigger={['click']} placement="bottomLeft">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                  padding: '6px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(255, 255, 255, 0.28)',
                  cursor: 'pointer',
                  marginLeft: 14,
                  userSelect: 'none',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.24)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.16)')}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.02em' }}>Sales</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#DDD6FE', letterSpacing: '0.04em' }}>ERP</span>
                </div>
                <ChevronDown size={14} color="#DDD6FE" style={{ marginLeft: 2 }} />
              </div>
            </Dropdown>
          </div>

          {/* Central Search Bar with Camera/Scan Icon */}
          <div style={{ flex: '0 1 500px', position: 'relative' }}>
            <Input
              ref={searchInputRef}
              prefix={<Search size={16} style={{ color: '#94A3B8', marginRight: 8 }} />}
              suffix={
                <button
                  type="button"
                  onClick={() => setIsScannerOpen(true)}
                  style={{
                    border: 'none',
                    backgroundColor: '#F1F5F9',
                    color: '#64748B',
                    padding: '4px 8px',
                    borderRadius: 6,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title="Scan Barcode"
                >
                  <Camera size={16} />
                </button>
              }
              placeholder="Search product name, SKU or scan barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                borderColor: 'transparent',
                borderRadius: 22,
                height: 38,
                fontSize: 13,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
            />
          </div>

          {/* Status, Clock & Cashier Profile Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Shift OPEN Card */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: '#DCFCE7',
                color: '#15803D',
                padding: '4px 12px',
                borderRadius: 14,
                fontSize: 11.5,
                fontWeight: 800,
                lineHeight: 1.2,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#16A34A' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 10 }}>Shift</span>
                <span style={{ fontSize: 11 }}>OPEN</span>
              </div>
            </div>

            {/* Time */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#E9D5FF', fontSize: 12.5, fontWeight: 500 }}>
              <Clock size={15} />
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#FFFFFF' }}>10:24</span>
                <span style={{ fontSize: 10, color: '#DDD6FE' }}>AM</span>
              </div>
            </div>

            {/* Cashier Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                padding: '4px 12px 4px 6px',
                borderRadius: 20,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: '#7C3AED',
                  color: '#FFFFFF',
                  fontSize: 11,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                KR
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#FFFFFF' }}>{cashierName}</span>
                  <ChevronDown size={12} color="#DDD6FE" />
                </div>
                <span style={{ fontSize: 10, color: '#DDD6FE' }}>Cashier</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. CATEGORY PILL STRIP & TOP ACTION CHIPS (With Regular Customer Verification Option) */}
      <div
        style={{
          padding: '2px 18px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexShrink: 0,
        }}
      >
        {/* Left Categories: Products (Active purple pill with grid icon) + Other categories */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto' }}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.key;
            const IconComp = cat.icon;

            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                style={{
                  border: isSelected ? 'none' : '1px solid #E2E8F0',
                  backgroundColor: isSelected ? BRAND_PURPLE : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#475569',
                  padding: '6px 14px',
                  borderRadius: 20,
                  fontSize: 12.5,
                  fontWeight: isSelected ? 800 : 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  whiteSpace: 'nowrap',
                  boxShadow: isSelected ? '0 2px 8px rgba(74, 21, 157, 0.3)' : '0 1px 2px rgba(0, 0, 0, 0.02)',
                  transition: 'all 0.15s ease',
                }}
              >
                {IconComp && <IconComp size={14} />}
                <span>{cat.label}</span>
                {cat.count && (
                  <span
                    style={{
                      backgroundColor: '#F1F5F9',
                      color: '#64748B',
                      padding: '1px 6px',
                      borderRadius: 10,
                      fontSize: 10.5,
                      fontWeight: 800,
                    }}
                  >
                    {cat.count}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            style={{
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#475569',
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
            }}
          >
            <span>More</span>
            <ChevronDown size={13} />
          </button>
        </div>

        {/* Right Action Chips: Regular Customer Verification, History, Offers */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* REGULAR CUSTOMER CHECK OPTION (Directly on Bar) */}
          <Tooltip title="Check Regular Customer & Auto-apply Loyalty Discount (F2)">
            <button
              type="button"
              onClick={() => setIsCustomerVerifyModalOpen(true)}
              style={{
                border: activeCustomer ? '1.5px solid #16A34A' : '1px solid #E2E8F0',
                backgroundColor: activeCustomer ? '#ECFDF5' : '#FFFFFF',
                color: activeCustomer ? '#15803D' : '#334155',
                padding: '6px 14px',
                borderRadius: 16,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: activeCustomer ? '0 2px 8px rgba(22, 163, 74, 0.15)' : '0 1px 2px rgba(0, 0, 0, 0.02)',
                transition: 'all 0.15s ease',
              }}
            >
              <BadgeCheck size={16} style={{ color: activeCustomer ? '#16A34A' : BRAND_PURPLE }} />
              <span>
                {activeCustomer ? `${activeCustomer.name.split(' ')[0]} (-${loyaltyDiscountPercent}%)` : 'Regular Customer'}
              </span>
            </button>
          </Tooltip>

          <Tooltip title="View All POS Invoices & Shift Payment Registers">
            <button
              type="button"
              onClick={() => setIsReceiptsHistoryDrawerOpen(true)}
              style={{
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#334155',
                padding: '6px 14px',
                borderRadius: 16,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
              }}
            >
              <FileText size={14} style={{ color: BRAND_PURPLE }} />
              <span>Receipts</span>
            </button>
          </Tooltip>

          <button
            type="button"
            onClick={() => setCustomerHistoryDrawerOpen(true)}
            style={{
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              padding: '6px 14px',
              borderRadius: 16,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
            }}
          >
            <History size={14} style={{ color: BRAND_PURPLE }} />
            <span>History</span>
          </button>

          <Tooltip title="Customize & Preview POS / Tax Invoice Formats">
            <button
              type="button"
              onClick={() => navigate('/app/finance/invoice-templates')}
              style={{
                border: '1px solid #C4B5FD',
                backgroundColor: '#FAF5FF',
                color: BRAND_PURPLE,
                padding: '6px 14px',
                borderRadius: 16,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 1px 3px rgba(124, 58, 237, 0.12)',
              }}
            >
              <Palette size={14} style={{ color: BRAND_PURPLE }} />
              <span>Invoice Templates</span>
            </button>
          </Tooltip>

          <button
            type="button"
            onClick={() => message.success('Active POS discount: 18% standard GST and bulk savings applied.')}
            style={{
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#334155',
              padding: '6px 14px',
              borderRadius: 16,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
            }}
          >
            <Gift size={14} style={{ color: BRAND_PURPLE }} />
            <span>Offers</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE: 3-Column Product Grid (Left) + Purple Header Cart (Right) */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          padding: '0 18px 12px',
          gap: 16,
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        {/* LEFT COLUMN: Product Catalog (3 Columns Grid matching reference) */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            minWidth: 0,
            paddingRight: 4,
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
            }}
          >
            {filteredProducts.map((p) => {
              const isWishlisted = wishlist.includes(p.id);
              const cardQty = getCardQty(p.id);

              return (
                <div
                  key={p.id}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 16,
                    padding: '14px',
                    border: '1px solid #ECECF2',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 6px 18px rgba(74, 21, 157, 0.08)';
                    e.currentTarget.style.borderColor = '#DDD6FE';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.02)';
                    e.currentTarget.style.borderColor = '#ECECF2';
                  }}
                >
                  {/* Top Badges (Stock indicator on right, GST tag on left/right) */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div>
                      {/* Empty left or placeholder */}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {p.tag && (
                        <span
                          style={{
                            backgroundColor: '#8B5CF6',
                            color: '#FFFFFF',
                            fontSize: 10,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 12,
                          }}
                        >
                          {p.tag}
                        </span>
                      )}

                      {p.stockStatus && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11,
                            fontWeight: 700,
                            color:
                              p.stockStatus === 'Limited Stock' || p.stockStatus === 'Low Stock'
                                ? '#D97706'
                                : '#16A34A',
                          }}
                        >
                          <span
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              backgroundColor:
                                p.stockStatus === 'Limited Stock' || p.stockStatus === 'Low Stock'
                                  ? '#F59E0B'
                                  : '#10B981',
                            }}
                          />
                          <span>{p.stockStatus}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Clean Product Image */}
                  <div
                    style={{
                      height: 145,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 12,
                    }}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      style={{
                        maxHeight: '100%',
                        maxWidth: '92%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>

                  {/* Title & SKU */}
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: '#0F172A',
                        lineHeight: 1.35,
                        minHeight: 38,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {p.name}
                    </div>
                    <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 4, fontWeight: 600 }}>
                      {p.sku}
                    </div>
                  </div>

                  {/* Price & Stepper row (- 1 +) */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 14,
                      marginBottom: 12,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 19,
                        fontWeight: 900,
                        color: '#0F172A',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      ₹{p.price.toLocaleString('en-IN')}
                    </div>

                    {/* Stepper with rounded capsule (- 1 +) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        border: '1px solid #E2E8F0',
                        borderRadius: 20,
                        padding: '4px 12px',
                        backgroundColor: '#FFFFFF',
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#64748B',
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) => updateCardQty(p.id, -1, e)}
                        style={{
                          border: 'none',
                          background: 'none',
                          fontSize: 15,
                          fontWeight: 700,
                          cursor: 'pointer',
                          color: '#64748B',
                          padding: 0,
                        }}
                      >
                        &minus;
                      </button>
                      <span style={{ minWidth: 16, textAlign: 'center', color: '#0F172A', fontWeight: 800 }}>
                        {cardQty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => updateCardQty(p.id, 1, e)}
                        style={{
                          border: 'none',
                          background: 'none',
                          fontSize: 15,
                          fontWeight: 700,
                          cursor: 'pointer',
                          color: '#64748B',
                          padding: 0,
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Add to Cart button (Full-width Solid Purple button) */}
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={(e) => handleAddToCart(p, e)}
                      style={{
                        width: '100%',
                        height: 42,
                        borderRadius: 10,
                        backgroundColor: BRAND_PURPLE,
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: 13,
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BRAND_PURPLE_HOVER)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = BRAND_PURPLE)}
                    >
                      <ShoppingCart size={16} />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: PRECISE PREMIUM CART PANEL (Matching User Screenshot) */}
        <aside
          style={{
            width: 400,
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            boxShadow: '0 8px 30px rgba(74, 21, 157, 0.08), 0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            overflowX: 'hidden',
            flexShrink: 0,
            height: '100%',
            minHeight: 0,
          }}
        >
          {/* Cart Header (Solid Royal Purple Banner) */}
          <div
            style={{
              background: 'linear-gradient(135deg, #4A159D 0%, #3B0D85 100%)',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#FFFFFF',
              boxShadow: '0 2px 10px rgba(74, 21, 157, 0.2)',
              position: 'sticky',
              top: 0,
              zIndex: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShoppingCart size={17} />
              </div>
              <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.01em' }}>
                Your Cart ({cart.reduce((s, i) => s + i.qty, 0)} Items)
              </span>
            </div>

            <button
              type="button"
              onClick={clearCart}
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 8,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.22)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
              }}
            >
              <Trash2 size={13} />
              <span>Clear All</span>
            </button>
          </div>

          {/* Active Customer Indicator Banner (When regular customer is verified) */}
          {activeCustomer && (
            <div
              style={{
                backgroundColor: '#ECFDF5',
                borderBottom: '1px solid #A7F3D0',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 11.5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Award size={15} style={{ color: '#16A34A' }} />
                <span style={{ fontWeight: 800, color: '#065F46' }}>
                  {activeCustomer.name} ({activeCustomer.loyaltyTier})
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    backgroundColor: '#10B981',
                    color: '#FFFFFF',
                    borderRadius: 10,
                    padding: '1px 6px',
                    fontSize: 10.5,
                    fontWeight: 800,
                  }}
                >
                  {loyaltyDiscountPercent}% OFF
                </span>
                <span
                  style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                  onClick={handleRemoveRegularCustomer}
                  title="Remove Discount"
                >
                  <X size={14} color="#047857" />
                </span>
              </div>
            </div>
          )}

          {/* Cart Items List */}
          <div
            style={{
              maxHeight: 220,
              minHeight: 120,
              overflowY: 'auto',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #F1F5F9',
            }}
          >
            {cart.length === 0 ? (
              <div style={{ padding: '60px 20px', textAlign: 'center', color: '#94A3B8' }}>
                <ShoppingCart size={32} color="#CBD5E1" style={{ margin: '0 auto 8px' }} />
                <div style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>Cart is currently empty</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Add items from the catalog on the left</div>
              </div>
            ) : (
              cart.map((item) => {
                const lineTotal = item.price * item.qty;
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      paddingBottom: 12,
                      borderBottom: '1px solid #F1F5F9',
                    }}
                  >
                    {/* Thumbnail */}
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 10,
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ maxWidth: '85%', maxHeight: '85%', objectFit: 'contain' }}
                      />
                    </div>

                    {/* Name */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#0F172A',
                          lineHeight: 1.3,
                          whiteSpace: 'normal',
                        }}
                      >
                        {item.name}
                      </div>
                    </div>

                    {/* Stepper (- 1 +) */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        border: '1px solid #E2E8F0',
                        borderRadius: 18,
                        padding: '4px 10px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#64748B',
                          fontWeight: 700,
                          fontSize: 13,
                          padding: 0,
                        }}
                      >
                        &minus;
                      </button>
                      <span style={{ fontSize: 12, fontWeight: 800, minWidth: 14, textAlign: 'center' }}>
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#64748B',
                          fontWeight: 700,
                          fontSize: 13,
                          padding: 0,
                        }}
                      >
                        +
                      </button>
                    </div>

                    {/* Line Total & Remove Cross */}
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 800,
                        color: '#0F172A',
                        fontVariantNumeric: 'tabular-nums',
                        minWidth: 48,
                        textAlign: 'right',
                      }}
                    >
                      ₹{lineTotal.toLocaleString('en-IN')}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#94A3B8',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Cart Financial Summary & Checkout Dock */}
          <div
            style={{
              padding: '16px 20px',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              flexShrink: 0,
              boxShadow: '0 -4px 16px rgba(0,0,0,0.03)',
            }}
          >
            {/* Subtotal with Tag icon */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: '#475569' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: '#F5F3FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TagIcon size={14} style={{ color: BRAND_PURPLE }} />
                </div>
                <span style={{ fontWeight: 600 }}>Subtotal</span>
              </div>
              <span style={{ fontWeight: 800, color: '#0F172A', fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>
                ₹{calculations.subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Regular Customer Discount Row (if verified) */}
            {loyaltyDiscountPercent > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5, color: '#15803D' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      backgroundColor: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Award size={14} style={{ color: '#16A34A' }} />
                  </div>
                  <span style={{ fontWeight: 600 }}>Regular Customer ({loyaltyDiscountPercent}%)</span>
                </div>
                <span style={{ fontWeight: 800, color: '#15803D', fontVariantNumeric: 'tabular-nums' }}>
                  -₹{calculations.regularDiscountAmount.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {/* GST (18%) with % icon */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: '#475569' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    backgroundColor: '#F5F3FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 800, color: BRAND_PURPLE }}>%</span>
                </div>
                <span style={{ fontWeight: 600 }}>GST (18%)</span>
              </div>
              <span style={{ fontWeight: 800, color: '#0F172A', fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>
                ₹{calculations.gstAmount.toFixed(2)}
              </span>
            </div>

            {/* Total Amount Row with Currency Symbol badge & Paying via Chip */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                backgroundColor: '#FBFBFE',
                borderRadius: 12,
                border: '1px solid #ECECF4',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: BRAND_PURPLE,
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(74, 21, 157, 0.25)',
                  }}
                >
                  ₹
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>Total Amount</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: BRAND_PURPLE,
                      backgroundColor: '#EDE9FE',
                      padding: '2px 8px',
                      borderRadius: 6,
                      display: 'inline-block',
                      width: 'fit-content',
                      marginTop: 3,
                    }}
                  >
                    Paying via: {selectedPaymentMode}
                  </span>
                </div>
              </div>
              <span
                style={{
                  fontSize: 25,
                  fontWeight: 900,
                  color: '#0F172A',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '-0.02em',
                }}
              >
                ₹{calculations.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* PAYMENT MODE SELECTOR (Cash, UPI, Card, Bank, Split, Partial) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: 12, border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11.5, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  PAYMENT METHOD
                </span>
                {selectedPaymentMode === 'Cash' && (paymentValidation.changeReturn || 0) > 0 && (
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#16A34A', backgroundColor: '#DCFCE7', padding: '2px 8px', borderRadius: 6 }}>
                    Change: ₹{(paymentValidation.changeReturn || 0).toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              {/* Payment Mode Pills */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {(['Cash', 'UPI', 'Card', 'Bank Transfer', 'Split', 'Partial'] as PosPaymentMode[]).map((mode) => {
                  const isSel = selectedPaymentMode === mode;
                  const labelShort = mode === 'Bank Transfer' ? 'Bank' : mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSelectedPaymentMode(mode)}
                      style={{
                        padding: '8px 2px',
                        borderRadius: 8,
                        border: isSel ? `2px solid ${BRAND_PURPLE}` : '1px solid #CBD5E1',
                        backgroundColor: isSel ? '#FFFFFF' : '#FFFFFF',
                        color: isSel ? BRAND_PURPLE : '#475569',
                        fontSize: 12,
                        fontWeight: isSel ? 800 : 600,
                        cursor: 'pointer',
                        textAlign: 'center',
                        boxShadow: isSel ? '0 2px 8px rgba(74, 21, 157, 0.15)' : 'none',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {labelShort}
                    </button>
                  );
                })}
              </div>

              {/* METHOD-SPECIFIC INLINE COMPACT INPUTS */}
              {selectedPaymentMode === 'Cash' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Amount Tendered</div>
                    <InputNumber
                      size="small"
                      style={{ width: '100%', borderRadius: 6 }}
                      prefix="₹"
                      value={cashTendered !== null ? cashTendered : calculations.grandTotal}
                      onChange={(val) => setCashTendered(val)}
                      placeholder="e.g. 2000"
                    />
                  </div>
                  <div style={{ flex: 1, backgroundColor: '#FFFFFF', padding: '4px 8px', borderRadius: 6, border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600 }}>Change to Return</div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: (paymentValidation.changeReturn || 0) >= 0 ? '#16A34A' : '#DC2626' }}>
                      ₹{(paymentValidation.changeReturn || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              )}

              {selectedPaymentMode === 'UPI' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>UPI Ref / Txn ID *</div>
                      <Input
                        size="small"
                        value={upiRefId}
                        onChange={(e) => setUpiRefId(e.target.value)}
                        placeholder="e.g. 489201992019"
                        style={{ borderRadius: 6 }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Payer UPI ID (Opt)</div>
                      <Input
                        size="small"
                        value={payerUpiId}
                        onChange={(e) => setPayerUpiId(e.target.value)}
                        placeholder="customer@upi"
                        style={{ borderRadius: 6 }}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: '#6E56CF', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <QrCode size={11} /> <span>Dynamic BharatQR active on customer display.</span>
                  </div>
                </div>
              )}

              {selectedPaymentMode === 'Card' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 4 }}>
                  <div>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Last 4 Digits *</div>
                    <Input
                      size="small"
                      maxLength={4}
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                      placeholder="8821"
                      style={{ borderRadius: 6 }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Auth Code *</div>
                    <Input
                      size="small"
                      value={cardAuthCode}
                      onChange={(e) => setCardAuthCode(e.target.value)}
                      placeholder="449201"
                      style={{ borderRadius: 6 }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>EDC Terminal</div>
                    <Input
                      size="small"
                      value={cardTerminal}
                      onChange={(e) => setCardTerminal(e.target.value)}
                      placeholder="HDFC POS"
                      style={{ borderRadius: 6 }}
                    />
                  </div>
                </div>
              )}

              {selectedPaymentMode === 'Bank Transfer' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 6, marginTop: 4 }}>
                  <div>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>UTR / Ref No *</div>
                    <Input
                      size="small"
                      value={bankUtrNo}
                      onChange={(e) => setBankUtrNo(e.target.value)}
                      placeholder="UTR-HDFC-9918204"
                      style={{ borderRadius: 6 }}
                    />
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Remit Bank</div>
                    <Input
                      size="small"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="HDFC Bank"
                      style={{ borderRadius: 6 }}
                    />
                  </div>
                </div>
              )}

              {selectedPaymentMode === 'Split' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                  {splitRows.map((row, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Select
                        size="small"
                        value={row.mode}
                        onChange={(m) => {
                          const updated = [...splitRows];
                          updated[idx].mode = m as any;
                          setSplitRows(updated);
                        }}
                        style={{ width: 85 }}
                        options={[
                          { label: 'Cash', value: 'Cash' },
                          { label: 'UPI', value: 'UPI' },
                          { label: 'Card', value: 'Card' },
                          { label: 'Bank', value: 'Bank Transfer' },
                        ]}
                      />
                      <InputNumber
                        size="small"
                        prefix="₹"
                        style={{ flex: 1, borderRadius: 6 }}
                        value={row.amount}
                        onChange={(v) => {
                          const updated = [...splitRows];
                          updated[idx].amount = Number(v) || 0;
                          setSplitRows(updated);
                        }}
                      />
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontWeight: 700, marginTop: 2 }}>
                    <span>Split Sum: ₹{splitRows.reduce((s, r) => s + (Number(r.amount) || 0), 0)}</span>
                    <span style={{ color: paymentValidation.isValid ? '#16A34A' : '#DC2626' }}>
                      Remaining: ₹{Math.max(0, Math.round((calculations.grandTotal - splitRows.reduce((s, r) => s + (Number(r.amount) || 0), 0)) * 100) / 100)}
                    </span>
                  </div>
                </div>
              )}

              {selectedPaymentMode === 'Partial' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Paid Now (₹)</div>
                      <InputNumber
                        size="small"
                        prefix="₹"
                        value={partialAmountPaid}
                        onChange={(v) => setPartialAmountPaid(Number(v) || 0)}
                        style={{ width: '100%', borderRadius: 6 }}
                      />
                    </div>
                    <div style={{ width: 90 }}>
                      <div style={{ fontSize: 10, color: '#64748B', fontWeight: 600, marginBottom: 2 }}>Method</div>
                      <Select
                        size="small"
                        value={partialMethod}
                        onChange={setPartialMethod}
                        style={{ width: '100%' }}
                        options={[
                          { label: 'UPI', value: 'UPI' },
                          { label: 'Cash', value: 'Cash' },
                          { label: 'Card', value: 'Card' },
                        ]}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: '#FEF3C7', padding: '3px 8px', borderRadius: 6, fontSize: 10.5 }}>
                    <span style={{ color: '#B45309', fontWeight: 700 }}>AR Balance Due:</span>
                    <strong style={{ color: '#B45309' }}>₹{Math.max(0, Math.round((calculations.grandTotal - partialAmountPaid) * 100) / 100).toLocaleString('en-IN')}</strong>
                  </div>
                  {!activeCustomer && (
                    <div style={{ fontSize: 10, color: '#DC2626', fontWeight: 700 }}>
                      ⚠️ Regular Customer verification required for credit balance.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Savings Pill Chip */}
            <div
              style={{
                backgroundColor: '#ECFDF5',
                color: '#059669',
                borderRadius: 8,
                padding: '4px 10px',
                fontSize: 11,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CheckCircle size={13} style={{ color: '#10B981' }} />
              <span>
                You are saving ₹{calculations.totalSavings.toFixed(2)} with {activeCustomer ? 'regular customer' : 'bulk'} pricing!
              </span>
            </div>

            {/* Validation Notice when payment is incomplete */}
            {!paymentValidation.isValid && cart.length > 0 && (
              <div style={{ fontSize: 10.5, color: '#DC2626', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertCircle size={12} />
                <span>{paymentValidation.reason}</span>
              </div>
            )}

            {/* Generate Bill (F9) CTA Button */}
            <button
              type="button"
              disabled={!paymentValidation.isValid}
              onClick={handleGenerateBill}
              style={{
                width: '100%',
                height: 44,
                borderRadius: 10,
                backgroundColor: !paymentValidation.isValid ? '#CBD5E1' : BRAND_PURPLE,
                color: '#FFFFFF',
                border: 'none',
                fontSize: 13.5,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                boxShadow: cart.length === 0 ? 'none' : '0 4px 14px rgba(74, 21, 157, 0.3)',
                transition: 'background 0.2s',
              }}
            >
              <ShoppingCart size={16} />
              <span>Generate Bill (F9)</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </aside>
      </div>

      {/* 4. MODAL: REGULAR CUSTOMER CHECK & AUTO DISCOUNT APPLIER */}
      <Modal
        open={isCustomerVerifyModalOpen}
        onCancel={() => setIsCustomerVerifyModalOpen(false)}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BadgeCheck size={20} style={{ color: BRAND_PURPLE }} />
            <span style={{ fontWeight: 800, fontSize: 16, color: '#0F172A' }}>
              Check Regular Customer & Apply Discount
            </span>
          </div>
        }
        footer={null}
        width={560}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '6px 0' }}>
          <p style={{ color: '#64748B', fontSize: 12.5, margin: 0 }}>
            Search customer by mobile number or name. If they are registered, their loyalty discount will automatically apply to this bill.
          </p>

          <Input
            prefix={<Search size={16} style={{ color: '#94A3B8', marginRight: 6 }} />}
            placeholder="Search by 10-digit mobile number or company name..."
            value={lookupPhoneOrName}
            onChange={(e) => setLookupPhoneOrName(e.target.value)}
            autoFocus
            style={{
              height: 42,
              borderRadius: 10,
              fontSize: 13,
            }}
          />

          {/* Matching Customer List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
            {customerSearchResults.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94A3B8', fontSize: 13 }}>
                No customer found matching "{lookupPhoneOrName}".
              </div>
            ) : (
              customerSearchResults.map((cust) => {
                const isSelected = activeCustomer?.id === cust.id;
                return (
                  <div
                    key={cust.id}
                    style={{
                      border: isSelected ? '1.5px solid #16A34A' : '1px solid #E2E8F0',
                      backgroundColor: isSelected ? '#F0FDF4' : '#FFFFFF',
                      borderRadius: 12,
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onClick={() => handleApplyRegularCustomer(cust)}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#FFFFFF';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          backgroundColor: BRAND_PURPLE_LIGHT,
                          color: BRAND_PURPLE,
                          fontWeight: 800,
                          fontSize: 14,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {cust.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>{cust.name}</div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                          📱 {cust.phone} &bull; Total Spend: ₹{cust.totalSpent.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Tag color={cust.loyaltyTier === 'Gold VIP' ? 'gold' : 'blue'} style={{ fontWeight: 800, margin: 0 }}>
                        {cust.loyaltyTier}
                      </Tag>
                      <button
                        type="button"
                        style={{
                          border: 'none',
                          backgroundColor: isSelected ? '#16A34A' : BRAND_PURPLE,
                          color: '#FFFFFF',
                          padding: '6px 14px',
                          borderRadius: 8,
                          fontSize: 11.5,
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        {isSelected ? 'Applied ✓' : `Apply ${cust.loyaltyDiscountPercent}% Discount`}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      {/* 5. CUSTOMER HISTORY & PAST INVOICES DRAWER */}
      <Drawer
        open={customerHistoryDrawerOpen}
        onClose={() => setCustomerHistoryDrawerOpen(false)}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <History size={18} style={{ color: BRAND_PURPLE }} />
            <span style={{ fontWeight: 800, color: '#0F172A' }}>
              Customer Purchase History & Past Invoices
            </span>
          </div>
        }
        width={540}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              backgroundColor: BRAND_PURPLE_LIGHT,
              borderRadius: 10,
              padding: 12,
              border: '1px solid #DDD6FE',
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A' }}>
              {activeCustomer?.name || 'Aarav Textiles & Heavy Engineering'}
            </div>
            <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
              📱 {activeCustomer?.phone || '9840155210'} &bull; {activeCustomer?.address || '88 Anna Salai, Chennai'}
            </div>
            <div style={{ marginTop: 8, display: 'flex', gap: 12, fontSize: 12 }}>
              <div>
                <span style={{ color: '#64748B' }}>Tier: </span>
                <strong>{activeCustomer?.loyaltyTier || 'Gold VIP'}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Discount: </span>
                <strong style={{ color: '#16A34A' }}>{loyaltyDiscountPercent > 0 ? loyaltyDiscountPercent : 12}% Applied</strong>
              </div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>Past Invoices & Payment Ledger</div>
              <Tag color="purple" style={{ fontSize: 11, fontWeight: 700 }}>Real Ledger Records</Tag>
            </div>
            <Table
              dataSource={activeCustomer?.invoices || REGISTERED_CUSTOMERS_DB[0].invoices}
              rowKey="invoiceNo"
              size="small"
              pagination={false}
              columns={[
                {
                  title: 'Invoice',
                  dataIndex: 'invoiceNo',
                  key: 'invoiceNo',
                  render: (inv, row) => (
                    <div>
                      <strong style={{ color: BRAND_PURPLE }}>{inv}</strong>
                      <div style={{ fontSize: 10.5, color: '#64748B' }}>{row.date}</div>
                    </div>
                  ),
                },
                {
                  title: 'Payment Mode',
                  key: 'mode',
                  render: (_, row: any) => {
                    const matchedBill = posBillsList.find((b) => b.invoiceNo === row.invoiceNo);
                    const mode = matchedBill?.paymentMode || 'UPI';
                    return (
                      <Tag
                        color={mode === 'Cash' ? 'green' : mode === 'UPI' ? 'blue' : mode === 'Card' ? 'purple' : mode === 'Split' ? 'orange' : 'magenta'}
                        style={{ fontWeight: 800, borderRadius: 4, fontSize: 10 }}
                      >
                        {mode}
                      </Tag>
                    );
                  },
                },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  render: (st: string) => (
                    <Tag
                      color={st === 'Paid' ? 'success' : st === 'Credit' ? 'warning' : 'default'}
                      style={{ fontWeight: 700, borderRadius: 4, fontSize: 10 }}
                    >
                      {st.toUpperCase()}
                    </Tag>
                  ),
                },
                {
                  title: 'Amount',
                  dataIndex: 'amount',
                  key: 'amount',
                  align: 'right',
                  render: (a) => <strong style={{ fontVariantNumeric: 'tabular-nums' }}>₹{a.toLocaleString('en-IN')}</strong>,
                },
              ]}
            />
          </div>
        </div>
      </Drawer>

      {/* 5B. ALL RECEIPTS / BILLS HISTORY DRAWER */}
      <Drawer
        open={isReceiptsHistoryDrawerOpen}
        onClose={() => setIsReceiptsHistoryDrawerOpen(false)}
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingRight: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} style={{ color: BRAND_PURPLE }} />
              <span style={{ fontWeight: 800, color: '#0F172A' }}>
                POS Bills & Receipts History Register
              </span>
            </div>
            <Tag color="geekblue" style={{ fontWeight: 800 }}>{posBillsList.length} Bills</Tag>
          </div>
        }
        width={720}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Day-End & Shift Summary KPI Chips */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 10,
              backgroundColor: '#F8FAFC',
              padding: 12,
              borderRadius: 12,
              border: '1px solid #E2E8F0',
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>CASH COLLECTED</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: '#16A34A', marginTop: 2 }}>
                ₹{posBillsList.reduce((acc, b) => acc + (b.paymentLines.filter((pl) => pl.mode === 'Cash').reduce((s, pl) => s + pl.amount, 0)), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>UPI REMITTED</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: '#2563EB', marginTop: 2 }}>
                ₹{posBillsList.reduce((acc, b) => acc + (b.paymentLines.filter((pl) => pl.mode === 'UPI').reduce((s, pl) => s + pl.amount, 0)), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>CARD SWIPES</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: '#7C3AED', marginTop: 2 }}>
                ₹{posBillsList.reduce((acc, b) => acc + (b.paymentLines.filter((pl) => pl.mode === 'Card').reduce((s, pl) => s + pl.amount, 0)), 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>AR OUTSTANDING</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: '#D97706', marginTop: 2 }}>
                ₹{posBillsList.reduce((acc, b) => acc + (b.balanceDue || 0), 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <Table
            dataSource={posBillsList}
            rowKey="id"
            size="small"
            pagination={{ pageSize: 8 }}
            columns={[
              {
                title: 'Invoice #',
                dataIndex: 'invoiceNo',
                key: 'invoiceNo',
                render: (inv, row) => (
                  <div>
                    <span
                      onClick={() => {
                        setReprintInvoiceRecord(row);
                        setIsReceiptModalOpen(true);
                      }}
                      style={{ color: BRAND_PURPLE, fontWeight: 800, cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {inv}
                    </span>
                    <div style={{ fontSize: 10.5, color: '#64748B' }}>{row.date} {row.time}</div>
                  </div>
                ),
              },
              {
                title: 'Customer',
                dataIndex: 'customerName',
                key: 'customerName',
                render: (name) => <span style={{ fontWeight: 600, fontSize: 12 }}>{name}</span>,
              },
              {
                title: 'Payment Mode',
                dataIndex: 'paymentMode',
                key: 'paymentMode',
                render: (mode, row) => {
                  const isSplit = mode === 'Split';
                  return (
                    <Tooltip
                      title={
                        isSplit
                          ? row.paymentLines.map((pl) => `${pl.mode}: ₹${pl.amount} (${pl.reference})`).join(' | ')
                          : row.paymentLines[0]?.reference || mode
                      }
                    >
                      <Tag
                        color={mode === 'Cash' ? 'green' : mode === 'UPI' ? 'blue' : mode === 'Card' ? 'purple' : mode === 'Split' ? 'orange' : 'magenta'}
                        style={{ fontWeight: 800, borderRadius: 4, cursor: 'help' }}
                      >
                        {mode}
                      </Tag>
                    </Tooltip>
                  );
                },
              },
              {
                title: 'Status',
                dataIndex: 'paymentStatus',
                key: 'paymentStatus',
                render: (st) => (
                  <Tag
                    color={st === 'PAID' ? 'success' : st === 'PARTIALLY PAID' ? 'warning' : 'error'}
                    style={{ fontWeight: 800, borderRadius: 4, fontSize: 10.5 }}
                  >
                    {st}
                  </Tag>
                ),
              },
              {
                title: 'Paid',
                dataIndex: 'paidAmount',
                key: 'paidAmount',
                align: 'right',
                render: (a) => <strong style={{ color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>₹{a.toLocaleString('en-IN')}</strong>,
              },
              {
                title: 'Balance',
                dataIndex: 'balanceDue',
                key: 'balanceDue',
                align: 'right',
                render: (b) => (
                  <span style={{ color: b > 0 ? '#DC2626' : '#10B981', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                    {b > 0 ? `₹${b.toLocaleString('en-IN')}` : '₹0'}
                  </span>
                ),
              },
              {
                title: 'Action',
                key: 'action',
                align: 'center',
                render: (_, row) => (
                  <Button
                    size="small"
                    icon={<Printer size={12} />}
                    onClick={() => {
                      setReprintInvoiceRecord(row);
                      setIsReceiptModalOpen(true);
                    }}
                    style={{ borderRadius: 6, fontWeight: 700, fontSize: 11 }}
                  >
                    Reprint
                  </Button>
                ),
              },
            ]}
          />
        </div>
      </Drawer>

      {/* 6. INVOICE GENERATED & REPRINT RECEIPT MODAL (With Comprehensive Payment Details Block) */}
      <Modal
        open={isReceiptModalOpen}
        onCancel={() => {
          setIsReceiptModalOpen(false);
          setReprintInvoiceRecord(null);
        }}
        footer={[
          <Button
            key="templates"
            icon={<Palette size={14} />}
            onClick={() => navigate('/app/finance/invoice-templates')}
            style={{ fontWeight: 600, color: BRAND_PURPLE, borderColor: '#C4B5FD', backgroundColor: '#FAF5FF' }}
          >
            Invoice Templates
          </Button>,
          <Button
            key="close"
            onClick={() => {
              setIsReceiptModalOpen(false);
              setReprintInvoiceRecord(null);
            }}
          >
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<Printer size={14} />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE, fontWeight: 800 }}
            onClick={() => window.print()}
          >
            Print Thermal Receipt
          </Button>,
        ]}
        width={460}
      >
        {(() => {
          const inv: PosBillRecord | any = reprintInvoiceRecord || generatedInvoice;
          if (!inv) return null;

          const isPaid = inv.paymentStatus === 'PAID';
          const isPartial = inv.paymentStatus === 'PARTIALLY PAID';

          return (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <CheckCircle size={38} color="#16A34A" style={{ margin: '0 auto 6px' }} />
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0F172A' }}>
                Tax Invoice & Payment Receipt
              </h3>
              <p style={{ color: '#64748B', marginTop: 2, fontSize: 11.5 }}>
                Receipt #{inv.invoiceNo} &bull; {inv.date} {inv.time || ''} &bull; Mode: <strong>{inv.paymentMode}</strong>
              </p>

              <Divider style={{ margin: '10px 0' }} />

              <div style={{ textAlign: 'left', backgroundColor: '#F8FAFC', padding: '12px 14px', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                {/* Header Meta */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                  <span style={{ color: '#64748B' }}>Customer:</span>
                  <strong>{inv.customerName}</strong>
                </div>
                {inv.customerPhone && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11.5 }}>
                    <span style={{ color: '#64748B' }}>Mobile:</span>
                    <span>{inv.customerPhone}</span>
                  </div>
                )}
                {inv.loyaltyDiscountPercent > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                    <span style={{ color: '#64748B' }}>Loyalty Discount:</span>
                    <span style={{ color: '#16A34A', fontWeight: 700 }}>
                      {inv.loyaltyDiscountPercent}% Applied (-₹{inv.discountAmount?.toLocaleString('en-IN')})
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                  <span style={{ color: '#64748B' }}>Cashier / Terminal:</span>
                  <span>{inv.cashier} ({inv.register || 'Counter 01'})</span>
                </div>

                {/* Items Summary Table */}
                <div style={{ borderTop: '1px dashed #CBD5E1', borderBottom: '1px dashed #CBD5E1', padding: '6px 0', margin: '6px 0' }}>
                  {inv.items.map((it: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 2 }}>
                      <span>{it.qty}x {it.name}</span>
                      <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                        ₹{(it.price * it.qty).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* Totals Summary */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 2 }}>
                  <span style={{ color: '#64748B' }}>Subtotal:</span>
                  <span>₹{inv.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: '#64748B' }}>GST (18%):</span>
                  <span>₹{inv.gstAmount?.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 900, color: '#0F172A', paddingTop: 4, borderTop: '1px solid #E2E8F0', marginBottom: 10 }}>
                  <span>Grand Total:</span>
                  <span style={{ color: BRAND_PURPLE, fontVariantNumeric: 'tabular-nums' }}>
                    ₹{inv.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {/* COMPREHENSIVE PAYMENT DETAILS BLOCK */}
                <div style={{ backgroundColor: '#FFFFFF', padding: 10, borderRadius: 8, border: '1px solid #E2E8F0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>Payment Details</span>
                    <Tag
                      color={isPaid ? 'success' : isPartial ? 'warning' : 'error'}
                      style={{ fontWeight: 800, borderRadius: 4, fontSize: 10.5, margin: 0 }}
                    >
                      {inv.paymentStatus}
                    </Tag>
                  </div>

                  {/* Payment Lines */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {(inv.paymentLines || []).map((pl: PosPaymentLine, pIdx: number) => (
                      <div key={pIdx} style={{ fontSize: 11.5, display: 'flex', justifyContent: 'space-between', borderBottom: pIdx < inv.paymentLines.length - 1 ? '1px dashed #F1F5F9' : 'none', paddingBottom: 3 }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0F172A' }}>Mode: {pl.mode}</span>
                          <span style={{ fontSize: 10, color: '#64748B' }}>{pl.reference}</span>
                        </div>
                        <span style={{ fontWeight: 800, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                          ₹{pl.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Cash Change info if applicable */}
                  {inv.changeReturn > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginTop: 4, color: '#16A34A', fontWeight: 700 }}>
                      <span>Change Returned to Customer:</span>
                      <span>₹{inv.changeReturn.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {/* Partial Balance Due if applicable */}
                  {inv.balanceDue > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginTop: 4, color: '#DC2626', fontWeight: 800, backgroundColor: '#FEF2F2', padding: '3px 6px', borderRadius: 4 }}>
                      <span>Balance Due (A/R Outstanding):</span>
                      <span>₹{inv.balanceDue.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* 7. HARDWARE & CAMERA BARCODE SCANNER MODAL */}
      <UniversalBarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={(code) => {
          const found = POS_CATALOG.find(
            (p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase()
          );
          if (found) {
            handleAddToCart(found);
            message.success(`Scanned & added "${found.name}" (₹${found.price})!`);
          } else {
            message.error(`Product not found for SKU / Barcode "${code}"`);
          }
        }}
      />
    </div>
  );
};

export default PosSalesPage;
