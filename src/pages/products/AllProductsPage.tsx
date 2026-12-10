import React, { useState, useMemo, useEffect } from 'react';
import apiClient from '../../services/apiClient';
import {
  Table,
  Button,
  Tag,
  Select,
  Input,
  InputNumber,
  Modal,
  Drawer,
  Form,
  Space,
  Tabs,
  Tooltip,
  Popconfirm,
  message,
  Divider,
  Upload,
  Switch,
  Badge,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Package,
  Plus,
  FileSpreadsheet,
  Upload as UploadIcon,
  Search,
  RotateCcw,
  Eye,
  Edit2,
  Trash2,
  Copy,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Barcode,
  Building,
  DollarSign,
  ShieldCheck,
  Calendar,
  SlidersHorizontal,
  Download,
  Image as ImageIcon,
  Check,
  X,
  FileText,
  Printer,
  ChevronDown,
  Percent,
  TrendingUp,
  Tag as TagIcon,
  Archive,
  Info,
  Network,
} from 'lucide-react';
import { INITIAL_PRODUCTS, INITIAL_BRANDS, INITIAL_CATEGORIES } from './productMockData';
import type { ProductItem, ProductVariant, BrandItem } from './productData';
import { DepartmentMappingModal } from './DepartmentMappingModal';
import { ProductImportCsvModal } from './ProductImportCsvModal';
import { purchaserDeskService, ProductDepartmentMapping, DepartmentItem } from '../../services/purchaserDeskService';
import { useAuth } from '../../context/AuthContext';
import { useSupplierPurchase } from '../../context/SupplierPurchaseContext';
import { encodeCode128, BarcodeSvg } from '../../utils/BarcodeGeneratorUtils';

const BRAND_PURPLE = '#441A87';
const BRAND_PURPLE_LIGHT = '#F3E8FF';
const ACCENT_PURPLE = '#7544D6';

export const AllProductsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [brands, setBrands] = useState<BrandItem[]>(INITIAL_BRANDS);

  // Search & Filters State
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [colorFilter, setColorFilter] = useState('ALL');
  const [gstFilter, setGstFilter] = useState<number | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [uomFilter, setUomFilter] = useState('ALL');
  const [stockAvailabilityFilter, setStockAvailabilityFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<'ALL' | 'UNASSIGNED' | string>('ALL');
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'NAME_ASC' | 'PRICE_LOW_HIGH' | 'PRICE_HIGH_LOW' | 'BRAND_ASC' | 'RECENT'>('RECENT');

  // Modals & Drawers
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [barcodeProduct, setBarcodeProduct] = useState<ProductItem | null>(null);
  const [isTestPrintModalOpen, setIsTestPrintModalOpen] = useState(false);
  const [testPrintData, setTestPrintData] = useState<{
    name: string;
    barcode: string;
    sku: string;
    price: number;
    mrp: number;
    size: '50x25' | '50x30';
  } | null>(null);
  const [testPrintLabelSize, setTestPrintLabelSize] = useState<'50x25' | '50x30'>('50x30');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isNewBrandModalOpen, setIsNewBrandModalOpen] = useState(false);

  // Department Mapping Modal State
  const [isDeptMappingModalOpen, setIsDeptMappingModalOpen] = useState(false);
  const [productDeptMappings, setProductDeptMappings] = useState<ProductDepartmentMapping[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const { user } = useAuth();
  const { suppliers } = useSupplierPurchase();

  // Load department mappings & real departments from backend
  const reloadMappings = async () => {
    setProductDeptMappings(purchaserDeskService.getMappings());
    try {
      const res = await apiClient.get('/products/departments');
      const deptList = res.data?.data || res.data;
      if (Array.isArray(deptList) && deptList.length > 0) {
        setDepartments(
          deptList.map((d: any) => ({
            id: d.id,
            name: d.name,
            code: d.code || d.name.slice(0, 3).toUpperCase(),
            headId: d.manager?.id || d.managerId || '',
            headName: d.manager
              ? `${d.manager.firstName || ''} ${d.manager.lastName || ''}`.trim()
              : 'Not Assigned',
            allocatedBudgetMinor: Number(d.monthlyBudget || 0),
            usedBudgetMinor: 0,
            active: d.isActive ?? true,
          })),
        );
        return;
      }
    } catch {
      // Fallback to local service if backend is unavailable
    }
    setDepartments(purchaserDeskService.getDepartments());
  };

  useEffect(() => {
    reloadMappings();
  }, [isDeptMappingModalOpen, isAddModalOpen]);

  // Product Drawer Department Mapping Row State
  const [editingDeptMappings, setEditingDeptMappings] = useState<
    { departmentId: string; usualOrderQty: number; minQty: number; preferredSupplierId?: string; active: boolean }[]
  >([]);
  const [isProductCommonFlag, setIsProductCommonFlag] = useState(false);

  // Table row selection for bulk actions
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  // Form instance for Add / Edit
  const [form] = Form.useForm();
  const [brandForm] = Form.useForm();

  // Temporary state for Variants in Add/Edit Form
  const [formVariants, setFormVariants] = useState<ProductVariant[]>([]);

  // Calculate 5 Summary Metric Cards
  const summaryMetrics = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.status === 'Active').length;
    const inactiveProducts = products.filter((p) => p.status === 'Inactive' || p.status === 'Discontinued').length;
    const productVariants = products.reduce((acc, p) => acc + (p.variants?.length || 0), 0);
    const lowStockProducts = products.filter((p) => p.availableStock < 10).length;

    return {
      totalProducts,
      activeProducts,
      inactiveProducts,
      productVariants,
      lowStockProducts,
    };
  }, [products]);

  // Unique options for filters based on dataset
  const filterOptions = useMemo(() => {
    const sizes = new Set<string>();
    const colors = new Set<string>();
    const uoms = new Set<string>();

    products.forEach((p) => {
      if (p.size) sizes.add(p.size);
      if (p.color) colors.add(p.color);
      if (p.uom) uoms.add(p.uom);
      p.variants?.forEach((v) => {
        if (v.size) sizes.add(v.size);
        if (v.color) colors.add(v.color);
      });
    });

    return {
      sizes: Array.from(sizes),
      colors: Array.from(colors),
      uoms: Array.from(uoms),
    };
  }, [products]);

  // Combined Search, Filter and Sort
  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    return products
      .filter((p) => {
        // Global search across Name, SKU, Brand, Category, Subcategory, Size, Color, Model, Barcode, HSN, Variant SKUs/sizes
        if (q) {
          const matchParent =
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.subcategory && p.subcategory.toLowerCase().includes(q)) ||
            (p.size && p.size.toLowerCase().includes(q)) ||
            (p.color && p.color.toLowerCase().includes(q)) ||
            (p.modelNumber && p.modelNumber.toLowerCase().includes(q)) ||
            p.barcode.includes(q) ||
            p.hsnCode.includes(q);

          const matchVariant = p.variants?.some(
            (v) =>
              v.sku.toLowerCase().includes(q) ||
              v.size.toLowerCase().includes(q) ||
              v.color.toLowerCase().includes(q) ||
              v.barcode.includes(q)
          );

          if (!matchParent && !matchVariant) return false;
        }

        // Brand Filter
        if (brandFilter !== 'ALL' && p.brand !== brandFilter) return false;

        // Category Filter
        if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;

        // Size Filter (parent or variants)
        if (sizeFilter !== 'ALL') {
          const parentMatch = p.size === sizeFilter;
          const variantMatch = p.variants?.some((v) => v.size === sizeFilter);
          if (!parentMatch && !variantMatch) return false;
        }

        // Color Filter (parent or variants)
        if (colorFilter !== 'ALL') {
          const parentMatch = p.color === colorFilter;
          const variantMatch = p.variants?.some((v) => v.color === colorFilter);
          if (!parentMatch && !variantMatch) return false;
        }

        // GST Rate Filter
        if (gstFilter !== 'ALL' && p.taxPercent !== gstFilter) return false;

        // Status Filter
        if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;

        // UOM Filter
        if (uomFilter !== 'ALL' && p.uom !== uomFilter) return false;

        // Stock Availability Filter
        if (stockAvailabilityFilter === 'IN_STOCK' && p.availableStock <= 0) return false;
        if (stockAvailabilityFilter === 'LOW_STOCK' && (p.availableStock <= 0 || p.availableStock >= 10)) return false;
        if (stockAvailabilityFilter === 'OUT_OF_STOCK' && p.availableStock > 0) return false;

        // Department Mapping Filter
        if (departmentFilter === 'UNASSIGNED') {
          const isCommon = purchaserDeskService.isProductCommon(p.id);
          const hasMapping = productDeptMappings.some((m) => m.productId === p.id && m.active);
          if (isCommon || hasMapping) return false;
        } else if (departmentFilter !== 'ALL') {
          const isCommon = purchaserDeskService.isProductCommon(p.id);
          const mapsToDept = productDeptMappings.some((m) => m.productId === p.id && m.departmentId === departmentFilter && m.active);
          if (!isCommon && !mapsToDept) return false;
        }

        // Price Range Filter (Min - Max)
        if (minPrice !== null && p.sellingPrice < minPrice) return false;
        if (maxPrice !== null && p.sellingPrice > maxPrice) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name);
        if (sortBy === 'PRICE_LOW_HIGH') return a.sellingPrice - b.sellingPrice;
        if (sortBy === 'PRICE_HIGH_LOW') return b.sellingPrice - a.sellingPrice;
        if (sortBy === 'BRAND_ASC') return a.brand.localeCompare(b.brand);
        if (sortBy === 'RECENT') return b.createdAt.localeCompare(a.createdAt);
        return 0;
      });
  }, [
    products,
    search,
    brandFilter,
    categoryFilter,
    sizeFilter,
    colorFilter,
    gstFilter,
    statusFilter,
    uomFilter,
    stockAvailabilityFilter,
    departmentFilter,
    productDeptMappings,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  // Clear all filters handler
  const handleClearFilters = () => {
    setSearch('');
    setBrandFilter('ALL');
    setCategoryFilter('ALL');
    setSizeFilter('ALL');
    setColorFilter('ALL');
    setGstFilter('ALL');
    setStatusFilter('ALL');
    setUomFilter('ALL');
    setStockAvailabilityFilter('ALL');
    setDepartmentFilter('ALL');
    setMinPrice(null);
    setMaxPrice(null);
    setSortBy('RECENT');
    message.info('All filters reset');
  };

  // Bulk actions handlers
  const handleBulkActivate = () => {
    if (selectedRowKeys.length === 0) return;
    setProducts((prev) =>
      prev.map((p) => (selectedRowKeys.includes(p.id) ? { ...p, status: 'Active' as const } : p))
    );
    message.success(`${selectedRowKeys.length} products activated successfully`);
    setSelectedRowKeys([]);
  };

  const handleBulkDeactivate = () => {
    if (selectedRowKeys.length === 0) return;
    setProducts((prev) =>
      prev.map((p) => (selectedRowKeys.includes(p.id) ? { ...p, status: 'Inactive' as const } : p))
    );
    message.success(`${selectedRowKeys.length} products deactivated successfully`);
    setSelectedRowKeys([]);
  };

  const handleBulkExport = () => {
    const selected = products.filter((p) => selectedRowKeys.includes(p.id));
    exportToCsv(selected.length > 0 ? selected : filteredProducts);
  };

  const exportToCsv = (itemsToExport: ProductItem[]) => {
    const headers = [
      'Product Name',
      'SKU',
      'Barcode',
      'Brand',
      'Category',
      'Subcategory',
      'Selling Price (INR)',
      'MRP (INR)',
      'GST %',
      'HSN Code',
      'Available Stock',
      'UOM',
      'Status',
    ];

    const rows = itemsToExport.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.sku}"`,
      `"${p.barcode}"`,
      `"${p.brand}"`,
      `"${p.category}"`,
      `"${p.subcategory || ''}"`,
      p.sellingPrice,
      p.mrp,
      p.taxPercent,
      `"${p.hsnCode}"`,
      p.availableStock,
      `"${p.uom}"`,
      `"${p.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Sri_Thillai_Product_Master_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success(`Exported ${itemsToExport.length} products to CSV`);
  };

  // Delete product handler
  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    message.success('Product deleted successfully');
    if (selectedProduct?.id === id) {
      setIsDetailDrawerOpen(false);
      setSelectedProduct(null);
    }
  };

  // Duplicate product handler
  const handleDuplicateProduct = (prod: ProductItem) => {
    const newSku = `${prod.sku}-COPY`;
    const newBarcode = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const duplicated: ProductItem = {
      ...prod,
      id: `p-${Date.now()}`,
      name: `${prod.name} (Copy)`,
      sku: newSku,
      barcode: newBarcode,
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    setProducts((prev) => [duplicated, ...prev]);
    message.success(`Duplicated product created with SKU: ${newSku}`);
  };

  // Open Add Product Modal
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditingProduct(null);
    setFormVariants([]);
    setEditingDeptMappings([]);
    setIsProductCommonFlag(false);
    form.resetFields();
    // Default initial values
    form.setFieldsValue({
      productType: 'Goods',
      status: 'Active',
      taxPercent: 18,
      taxInclusive: false,
      uom: 'PCS',
      warrantyMonths: 12,
      discountPercent: 0,
      sku: `PRD-${Math.floor(1000 + Math.random() * 9000)}`,
      barcode: `89012345${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setIsAddModalOpen(true);
  };

  // Open Edit Product Modal
  const handleOpenEditModal = (prod: ProductItem) => {
    setIsEditing(true);
    setEditingProduct(prod);
    setFormVariants(prod.variants || []);
    const existingMappings = purchaserDeskService.getMappingsByProduct(prod.id);
    setEditingDeptMappings(
      existingMappings.map((m) => ({
        departmentId: m.departmentId,
        usualOrderQty: m.usualOrderQty,
        minQty: m.minQty,
        preferredSupplierId: m.preferredSupplierId,
        active: m.active,
      }))
    );
    setIsProductCommonFlag(purchaserDeskService.isProductCommon(prod.id));
    form.setFieldsValue({
      ...prod,
      discountPercent: prod.discountPercent || 0,
    });
    setIsAddModalOpen(true);
  };

  // Save Add/Edit Product
  const handleSaveProduct = async () => {
    try {
      const values = await form.validateFields();

      // Check unique SKU
      const existingSku = products.find(
        (p) => p.sku.toLowerCase() === values.sku.trim().toLowerCase() && (!isEditing || p.id !== editingProduct?.id)
      );
      if (existingSku) {
        message.error(`SKU "${values.sku}" is already assigned to another product.`);
        return;
      }

      // Check unique variant SKUs
      const variantSkus = new Set<string>();
      for (const v of formVariants) {
        if (!v.sku || !v.sku.trim()) {
          message.error('All variants must have a valid SKU.');
          return;
        }
        if (variantSkus.has(v.sku.trim().toLowerCase())) {
          message.error(`Duplicate variant SKU found: "${v.sku}". Variant SKUs must be unique.`);
          return;
        }
        variantSkus.add(v.sku.trim().toLowerCase());
      }

      const currentDate = new Date().toISOString().slice(0, 10);
      let targetProductId = '';

      const apiPayload = {
        name: values.name,
        sku: values.sku,
        brandName: values.brand,
        categoryName: values.category,
        subcategoryName: values.subcategory,
        productType: values.productType || 'Goods',
        status: values.status || 'Active',
        description: values.description,
        modelNumber: values.modelNumber,
        manufacturer: values.manufacturer,
        size: values.size,
        color: values.color,
        material: values.material,
        weightKg: values.weightKg !== undefined ? Number(values.weightKg) : undefined,
        dimensions: values.dimensions,
        uom: values.uom || 'PCS',
        warrantyMonths: values.warrantyMonths !== undefined ? Number(values.warrantyMonths) : 0,
        costPrice: Number(values.costPrice || 0),
        sellingPrice: Number(values.sellingPrice || 0),
        mrp: Number(values.mrp || 0),
        wholesalePrice: values.wholesalePrice !== undefined ? Number(values.wholesalePrice) : undefined,
        retailPrice: values.retailPrice !== undefined ? Number(values.retailPrice) : undefined,
        dealerPrice: values.dealerPrice !== undefined ? Number(values.dealerPrice) : undefined,
        minSellingPrice: values.minSellingPrice !== undefined ? Number(values.minSellingPrice) : undefined,
        discountPercent: Number(values.discountPercent || 0),
        hsnCode: values.hsnCode,
        gstRate: Number(values.taxPercent ?? 18),
        taxInclusive: Boolean(values.taxInclusive),
        barcode: values.barcode,
        mpn: values.mpn,
        alternateCode: values.alternateCode,
        imageUrl: values.image,
        isCommon: isProductCommonFlag,
        variants: formVariants.map((v) => ({
          variantSku: v.sku,
          size: v.size,
          color: v.color,
          sellingPrice: Number(v.price || 0),
          barcode: v.barcode,
        })),
        departmentMappings: editingDeptMappings.map((m) => ({
          departmentId: m.departmentId,
          usualOrderQty: m.usualOrderQty,
          minQty: m.minQty,
          preferredSupplierId: m.preferredSupplierId,
          isActive: m.active,
        })),
      };

      if (isEditing && editingProduct) {
        const res = await apiClient.patch(`/products/${editingProduct.id}`, apiPayload);
        const saved = res.data?.data || res.data;
        targetProductId = saved?.id || editingProduct.id;
        const updated: ProductItem = {
          ...editingProduct,
          ...values,
          id: targetProductId,
          isCommon: isProductCommonFlag,
          variants: formVariants,
          updatedAt: currentDate,
        };
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
        if (selectedProduct?.id === editingProduct.id) {
          setSelectedProduct(updated);
        }
        message.success('Product updated successfully!');
      } else {
        const res = await apiClient.post('/products', apiPayload);
        const saved = res.data?.data || res.data;
        targetProductId = saved?.id || `p-${Date.now()}`;
        const newProd: ProductItem = {
          ...values,
          id: targetProductId,
          code: saved?.sku || values.sku || `PRD-${Math.floor(1000 + Math.random() * 9000)}`,
          barcode: saved?.barcode || values.barcode,
          availableStock: values.availableStock !== undefined ? values.availableStock : 10,
          totalSold: 0,
          isCommon: isProductCommonFlag,
          variants: formVariants,
          createdAt: currentDate,
          updatedAt: currentDate,
        };
        setProducts((prev) => [newProd, ...prev]);
        message.success('Product created successfully!');
      }

      // Save Common flag
      purchaserDeskService.setProductCommon(targetProductId, isProductCommonFlag);

      // Save Department Mappings
      for (const row of editingDeptMappings) {
        const sup = suppliers.find((s) => s.id === row.preferredSupplierId);
        purchaserDeskService.upsertMapping(
          {
            productId: targetProductId,
            departmentId: row.departmentId,
            usualOrderQty: row.usualOrderQty || 10,
            minQty: row.minQty || 1,
            reorderLevel: 5,
            preferredSupplierId: row.preferredSupplierId,
            preferredSupplierName: sup?.name,
            active: row.active !== undefined ? row.active : true,
            notes: 'Configured from Product Master drawer',
            updatedAt: new Date().toISOString(),
            updatedBy: user?.name || 'Admin Janani',
          },
          { id: user?.id || 'admin', name: user?.name || 'Admin Janani' }
        );
      }
      reloadMappings();

      setIsAddModalOpen(false);
      form.resetFields();
      setFormVariants([]);
      setEditingDeptMappings([]);
    } catch (err) {
      message.error('Please resolve validation errors in the form.');
    }
  };

  // Quick Add Brand
  const handleSaveQuickBrand = async () => {
    try {
      const values = await brandForm.validateFields();
      const newBrand: BrandItem = {
        id: `b-${Date.now()}`,
        name: values.brandName,
        code: `BRD-${values.brandName.slice(0, 3).toUpperCase()}`,
        logoText: values.brandName.slice(0, 3).toUpperCase(),
        description: values.brandDescription || '',
        website: values.website || '',
        country: 'India',
        manufacturer: values.brandName,
        contactPerson: 'Vendor Support',
        phone: '+91 90000 00000',
        email: 'support@vendor.com',
        address: 'Industrial Zone',
        categories: [],
        totalProducts: 1,
        activeProducts: 1,
        status: 'Active',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setBrands((prev) => [...prev, newBrand]);
      form.setFieldsValue({ brand: newBrand.name });
      setIsNewBrandModalOpen(false);
      brandForm.resetFields();
      message.success(`Brand "${newBrand.name}" added successfully.`);
    } catch (err) {
      // validation error
    }
  };

  // Thermal Barcode Direct Printing Helper
  const printThermalBarcodeLabel = (label: {
    productName: string;
    barcode: string;
    sku?: string;
    mrp?: number;
    sellingPrice?: number;
    size: '50x25' | '50x30';
  }) => {
    const is50x25 = label.size === '50x25';
    const labelHeight = is50x25 ? '25mm' : '30mm';
    const binary = encodeCode128(label.barcode || '00000000');
    const barWidth = 1.25;
    const totalSvgWidth = binary.length * barWidth;
    const svgHeight = is50x25 ? 26 : 34;

    const barsSvg = binary
      .split('')
      .map((bit, idx) => (bit === '1' ? `<rect x="${(idx * barWidth).toFixed(2)}" y="0" width="${barWidth}" height="${svgHeight}" fill="#000" />` : ''))
      .join('');

    const printWindow = window.open('', '_blank', 'width=450,height=400');
    if (!printWindow) {
      message.error('Please allow pop-ups to open the browser print dialog.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Thermal Barcode Label - ${label.barcode}</title>
          <style>
            @page {
              size: 50mm ${labelHeight};
              margin: 0;
            }
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              width: 50mm;
              height: ${labelHeight};
              padding: 1.5mm 2mm;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              background: #FFF;
              color: #000;
              overflow: hidden;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 7.5pt;
              font-weight: 800;
              line-height: 1.1;
              border-bottom: 0.5px solid #000;
              padding-bottom: 0.5mm;
            }
            .title {
              font-size: 7pt;
              font-weight: 700;
              line-height: 1.1;
              max-height: 2.2em;
              overflow: hidden;
              text-overflow: ellipsis;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              margin-top: 0.5mm;
            }
            .barcode-box {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              margin: 0.5mm 0;
            }
            .barcode-num {
              font-family: "Courier New", Courier, monospace;
              font-size: 7pt;
              font-weight: 800;
              letter-spacing: 1.2px;
              margin-top: 0.5mm;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 6.5pt;
              border-top: 0.5px solid #000;
              padding-top: 0.5mm;
            }
            .sku {
              font-family: monospace;
              font-weight: 700;
            }
            .price {
              font-weight: 800;
              font-size: 7.5pt;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <span>SRI THILLAI TRADERS</span>
            <span style="font-size: 6pt;">${label.size}mm</span>
          </div>
          <div class="title">${label.productName || 'SAMPLE INDUSTRIAL PRODUCT'}</div>
          <div class="barcode-box">
            <svg width="${totalSvgWidth}" height="${svgHeight}" viewBox="0 0 ${totalSvgWidth} ${svgHeight}" style="shape-rendering: crispEdges;">
              <rect width="${totalSvgWidth}" height="${svgHeight}" fill="#FFF" />
              ${barsSvg}
            </svg>
            <div class="barcode-num">${label.barcode}</div>
          </div>
          <div class="footer">
            <span class="sku">${label.sku ? 'SKU: ' + label.sku : 'TEST PRINT'}</span>
            <span class="price">${label.sellingPrice ? '₹' + label.sellingPrice.toLocaleString('en-IN') : (label.mrp ? 'MRP ₹' + label.mrp.toLocaleString('en-IN') : 'TEST SPECIMEN')}</span>
          </div>
          <script>
            window.onload = function() {
              window.focus();
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Test Print Handler from Tab F Identification
  const handleTriggerTestPrint = () => {
    const rawBarcode = form.getFieldValue('barcode');
    const barcodeStr = typeof rawBarcode === 'string' || typeof rawBarcode === 'number' ? String(rawBarcode).trim() : '';

    if (!barcodeStr) {
      message.error('Please enter a valid Barcode Number (EAN-13 / UPC / Code-128) to test print.');
      return;
    }

    if (barcodeStr.length < 4) {
      message.warning('Barcode number is too short. Please enter a valid barcode (at least 4 digits/characters).');
      return;
    }

    const prodName = form.getFieldValue('name') || editingProduct?.name || 'Sample Industrial Product';
    const prodSku = form.getFieldValue('sku') || editingProduct?.sku || 'SKU-TEST-001';
    const prodPrice = form.getFieldValue('sellingPrice') || editingProduct?.sellingPrice || 1250;
    const prodMrp = form.getFieldValue('mrp') || editingProduct?.mrp || 1500;

    setTestPrintData({
      name: prodName,
      barcode: barcodeStr,
      sku: prodSku,
      price: prodPrice,
      mrp: prodMrp,
      size: testPrintLabelSize,
    });
    setIsTestPrintModalOpen(true);
  };

  // Table Columns Definition
  const columns: ColumnsType<ProductItem> = [
    {
      title: 'Image',
      dataIndex: 'image',
      key: 'image',
      width: 65,
      align: 'center',
      render: (img: string | undefined, record) => (
        <div
          onClick={() => {
            setSelectedProduct(record);
            setIsDetailDrawerOpen(true);
          }}
          style={{
            width: 38,
            height: 38,
            borderRadius: 8,
            border: '1px solid #ECE8F6',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            margin: '0 auto',
            overflow: 'hidden',
          }}
        >
          {img ? (
            <img src={img} alt={record.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', borderRadius: 6, background: '#FAF8FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6E56CF' }}>
              <Package size={17} />
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Product Name',
      dataIndex: 'name',
      key: 'name',
      width: 260,
      render: (name: string, record) => (
        <div>
          <div
            onClick={() => {
              setSelectedProduct(record);
              setIsDetailDrawerOpen(true);
            }}
            className="font-semibold text-slate-900 hover:text-purple-700 cursor-pointer text-sm truncate max-w-xs"
            title={name}
          >
            {name}
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
            <span>Model: {record.modelNumber || 'N/A'}</span>
            <span>•</span>
            <span className="font-mono text-purple-600 font-medium">HSN: {record.hsnCode}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'SKU / Item Code',
      dataIndex: 'sku',
      key: 'sku',
      width: 160,
      render: (sku: string, record) => (
        <div>
          <span className="font-mono font-bold text-slate-800 text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-200 inline-block">
            {sku}
          </span>
          <div className="text-[11px] text-slate-500 font-mono mt-0.5">BC: {record.barcode}</div>
        </div>
      ),
    },
    {
      title: 'Brand',
      dataIndex: 'brand',
      key: 'brand',
      width: 130,
      render: (brand: string) => (
        <Tag color="purple" className="font-medium px-2 py-0.5 text-xs m-0">
          {brand}
        </Tag>
      ),
    },
    {
      title: 'Department, ID & Head',
      key: 'departments',
      width: 230,
      render: (_, record) => {
        const isCommon = purchaserDeskService.isProductCommon(record.id);
        const mapped = productDeptMappings.filter((m) => m.productId === record.id && m.active);
        if (isCommon) {
          return (
            <Tag color="cyan" style={{ fontWeight: 600, fontSize: 11, margin: 0 }}>
              Universal / Common
            </Tag>
          );
        }
        if (mapped.length === 0) {
          return (
            <Tag color="orange" style={{ fontWeight: 600, fontSize: 11, margin: 0 }}>
              Unassigned
            </Tag>
          );
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {mapped.slice(0, 2).map((m) => {
              const d = departments.find((dept) => dept.id === m.departmentId);
              return (
                <div
                  key={m.departmentId}
                  style={{
                    background: '#F7F4FF',
                    border: '1px solid #E4DCF8',
                    borderRadius: 8,
                    padding: '4px 8px',
                    fontSize: 11,
                    lineHeight: 1.35,
                  }}
                >
                  <div style={{ fontWeight: 700, color: '#0F172A' }}>{d?.name || m.departmentId}</div>
                  <div style={{ color: '#6E56CF', fontFamily: 'monospace', fontSize: 10.5 }}>
                    ID: {d?.id || m.departmentId} {d?.code ? `• ${d.code}` : ''}
                  </div>
                  <div style={{ color: '#64748B', fontSize: 10.5 }}>
                    Head: <strong>{d?.headName || 'Not Assigned'}</strong>
                  </div>
                </div>
              );
            })}
            {mapped.length > 2 && (
              <Tag style={{ fontSize: 10, margin: 0, width: 'fit-content' }}>
                +{mapped.length - 2} more
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 160,
      render: (cat: string, record) => (
        <div>
          <div className="text-xs font-semibold text-slate-800">{cat}</div>
          <div className="text-[11px] text-slate-500 truncate max-w-[140px]">{record.subcategory}</div>
        </div>
      ),
    },
    {
      title: 'Size / Variant',
      key: 'variant',
      width: 140,
      render: (_, record) => {
        const variantCount = record.variants?.length || 0;
        return variantCount > 0 ? (
          <Tag
            color="geekblue"
            className="font-medium text-xs m-0 cursor-pointer"
            onClick={() => {
              setSelectedProduct(record);
              setIsDetailDrawerOpen(true);
            }}
          >
            <Layers size={11} className="inline mr-1" />
            {variantCount} Variants
          </Tag>
        ) : (
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded inline-block">
            {record.size || 'Standard'}
          </span>
        );
      },
    },
    {
      title: 'Color',
      dataIndex: 'color',
      key: 'color',
      width: 120,
      render: (color: string | undefined, record) => {
        const displayColor = color || record.variants?.[0]?.color || 'Standard';
        return (
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block border border-slate-300 shadow-sm shrink-0"
              style={{
                backgroundColor:
                  displayColor.toLowerCase().includes('black')
                    ? '#1E293B'
                    : displayColor.toLowerCase().includes('blue')
                    ? '#2563EB'
                    : displayColor.toLowerCase().includes('silver')
                    ? '#CBD5E1'
                    : displayColor.toLowerCase().includes('grey')
                    ? '#64748B'
                    : '#A855F7',
              }}
            />
            <span className="text-xs text-slate-700 font-medium">{displayColor}</span>
          </div>
        );
      },
    },
    {
      title: 'Selling Price',
      dataIndex: 'sellingPrice',
      key: 'sellingPrice',
      width: 130,
      align: 'right',
      render: (price: number, record) => (
        <div className="text-right">
          <div className="font-bold text-slate-900 text-sm">₹{price.toLocaleString('en-IN')}</div>
          {record.mrp > price && (
            <div className="text-[11px] text-slate-400 line-through">MRP ₹{record.mrp.toLocaleString('en-IN')}</div>
          )}
        </div>
      ),
    },
    {
      title: 'GST Rate',
      dataIndex: 'taxPercent',
      key: 'taxPercent',
      width: 100,
      align: 'center',
      render: (tax: number) => (
        <Tag color="cyan" className="font-semibold text-xs m-0">
          {tax}% GST
        </Tag>
      ),
    },
    {
      title: 'Available Stock',
      dataIndex: 'availableStock',
      key: 'availableStock',
      width: 130,
      align: 'center',
      render: (stock: number, record) => {
        let tagColor = 'success';
        let statusText = `${stock} ${record.uom}`;

        if (stock === 0) {
          tagColor = 'error';
          statusText = `Out of Stock`;
        } else if (stock < 10) {
          tagColor = 'warning';
          statusText = `${stock} ${record.uom} (Low)`;
        }

        return (
          <Tag color={tagColor} className="font-semibold text-xs m-0">
            {statusText}
          </Tag>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center',
      render: (status: string) => {
        const isActive = status === 'Active';
        return (
          <Tag color={isActive ? '#10B981' : '#EF4444'} className="font-medium text-xs m-0 px-2 py-0.5">
            {status}
          </Tag>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 160,
      align: 'center',
      render: (_, record) => (
        <div className="flex items-center justify-center gap-1">
          <Tooltip title="View Product Details">
            <Button
              type="text"
              size="small"
              icon={<Eye size={15} className="text-purple-600" />}
              onClick={() => {
                setSelectedProduct(record);
                setIsDetailDrawerOpen(true);
              }}
            />
          </Tooltip>

          <Tooltip title="Edit Product">
            <Button
              type="text"
              size="small"
              icon={<Edit2 size={15} className="text-blue-600" />}
              onClick={() => handleOpenEditModal(record)}
            />
          </Tooltip>

          <Tooltip title="Duplicate Product">
            <Button
              type="text"
              size="small"
              icon={<Copy size={15} className="text-amber-600" />}
              onClick={() => handleDuplicateProduct(record)}
            />
          </Tooltip>

          <Tooltip title="Barcode Print">
            <Button
              type="text"
              size="small"
              icon={<Barcode size={15} className="text-slate-600" />}
              onClick={() => {
                setBarcodeProduct(record);
                setIsBarcodeModalOpen(true);
              }}
            />
          </Tooltip>

          <Popconfirm
            title="Delete Product"
            description="Are you sure you want to delete this product? This action cannot be undone."
            onConfirm={() => handleDeleteProduct(record.id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Product">
              <Button type="text" size="small" icon={<Trash2 size={15} className="text-red-500" />} />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  // Calculated Pricing in Add/Edit Form
  const formSellingPrice = Form.useWatch('sellingPrice', form) || 0;
  const formPurchasePrice = Form.useWatch('purchasePrice', form) || 0;
  const formDiscountPercent = Form.useWatch('discountPercent', form) || 0;
  const formGstPercent = Form.useWatch('taxPercent', form) || 18;

  const profitAmount = formSellingPrice - formPurchasePrice;
  const profitMarginPercent = formPurchasePrice > 0 ? ((profitAmount / formPurchasePrice) * 100).toFixed(1) : '0';
  const discountedSellingPrice = formSellingPrice * (1 - formDiscountPercent / 100);
  const taxAmount = (discountedSellingPrice * formGstPercent) / 100;
  const halfTaxAmount = (taxAmount / 2).toFixed(2);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, background: '#F8FAFC', minHeight: '100vh', padding: '16px 20px' }}>
      {/* 1. Header Bar - Responsive Luxury Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 100%)',
          borderRadius: 16,
          border: '1px solid #ECE8F6',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 16px rgba(110, 86, 207, 0.05)',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 280, flex: '1 1 360px' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(88, 62, 199, 0.25)',
            }}
          >
            <Package size={24} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#19153B', margin: 0, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
                Product Master Directory
              </h1>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#6E56CF',
                  background: '#F3EEFF',
                  border: '1px solid #E4D7FC',
                  padding: '2px 8px',
                  borderRadius: 20,
                  whiteSpace: 'nowrap',
                }}
              >
                Sri Thillai Traders Catalog
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: '#64748B', margin: '3px 0 0', lineHeight: 1.4 }}>
              General-purpose industrial catalog, multi-attribute specifications, variants matrix, and departmental sourcing rules.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Button
            icon={<Building size={15} style={{ color: '#6E56CF' }} />}
            onClick={() => setIsDeptMappingModalOpen(true)}
            style={{
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E2E8F0',
              borderRadius: 10,
              height: 40,
              padding: '0 16px',
              background: '#FFFFFF',
              boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
              whiteSpace: 'nowrap',
            }}
          >
            Departments Mapping
          </Button>
          <Button
            icon={<FileSpreadsheet size={15} style={{ color: '#059669' }} />}
            onClick={() => exportToCsv(filteredProducts)}
            style={{
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E2E8F0',
              borderRadius: 10,
              height: 40,
              padding: '0 16px',
              background: '#FFFFFF',
              boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
              whiteSpace: 'nowrap',
            }}
          >
            Export Catalog
          </Button>
          <Button
            icon={<UploadIcon size={15} style={{ color: '#2563EB' }} />}
            onClick={() => setIsImportModalOpen(true)}
            style={{
              fontWeight: 700,
              fontSize: 12.5,
              borderColor: '#E2E8F0',
              borderRadius: 10,
              height: 40,
              padding: '0 16px',
              background: '#FFFFFF',
              boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
              whiteSpace: 'nowrap',
            }}
          >
            Import CSV
          </Button>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={handleOpenAddModal}
            style={{
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              borderColor: '#583EC7',
              fontWeight: 700,
              fontSize: 12.5,
              borderRadius: 10,
              height: 40,
              padding: '0 20px',
              boxShadow: '0 4px 14px rgba(88, 62, 199, 0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            Add New Product
          </Button>
        </div>
      </div>

      {/* 2. 5 Headline KPI Cards Locked in 1 Single Line */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 14,
          width: '100%',
        }}
      >
        {/* Card 1: Total Products - Royal Purple Gradient */}
        <div
          style={{
            background: 'linear-gradient(135deg, #151136 0%, #2B2163 55%, #5B3FD1 100%)',
            borderRadius: 18,
            padding: '20px 22px',
            minHeight: 112,
            color: '#FFFFFF',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 10px 28px -6px rgba(88, 62, 199, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#C4B5FD', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Total Products
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', marginTop: 6, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {summaryMetrics.totalProducts}
            </div>
            <div style={{ fontSize: 11.5, color: 'rgba(255, 255, 255, 0.78)', marginTop: 6, fontWeight: 500 }}>
              Catalog SKUs
            </div>
          </div>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: 'rgba(255, 255, 255, 0.14)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              flexShrink: 0,
            }}
          >
            <Package size={22} />
          </div>
        </div>

        {/* Card 2: Active Products - White Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '20px 22px',
            minHeight: 112,
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 6px 20px -4px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(110, 86, 207, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Active Products
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#059669', marginTop: 6, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {summaryMetrics.activeProducts}
            </div>
            <div style={{ fontSize: 11.5, color: '#047857', marginTop: 6, fontWeight: 500 }}>
              Ready for Order & POS
            </div>
          </div>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#059669',
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={22} />
          </div>
        </div>

        {/* Card 3: Inactive Products - White Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '20px 22px',
            minHeight: 112,
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 6px 20px -4px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(110, 86, 207, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Inactive Products
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#E11D48', marginTop: 6, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {summaryMetrics.inactiveProducts}
            </div>
            <div style={{ fontSize: 11.5, color: '#BE123C', marginTop: 6, fontWeight: 500 }}>
              Disabled or Discontinued
            </div>
          </div>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: '#FFF1F2',
              border: '1px solid #FECDD3',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E11D48',
              flexShrink: 0,
            }}
          >
            <Archive size={22} />
          </div>
        </div>

        {/* Card 4: Product Variants - White Card */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '20px 22px',
            minHeight: 112,
            border: '1px solid rgba(226, 232, 240, 0.9)',
            boxShadow: '0 6px 20px -4px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(110, 86, 207, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Product Variants
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#2563EB', marginTop: 6, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {summaryMetrics.productVariants}
            </div>
            <div style={{ fontSize: 11.5, color: '#1D4ED8', marginTop: 6, fontWeight: 500 }}>
              Sizes & Colors matrix
            </div>
          </div>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563EB',
              flexShrink: 0,
            }}
          >
            <Layers size={22} />
          </div>
        </div>

        {/* Card 5: Low Stock Products - Royal Purple Gradient */}
        <div
          style={{
            background: 'linear-gradient(135deg, #151136 0%, #2B2163 55%, #5B3FD1 100%)',
            borderRadius: 18,
            padding: '20px 22px',
            minHeight: 112,
            color: '#FFFFFF',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: '0 10px 28px -6px rgba(88, 62, 199, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#FDE68A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Low Stock Products
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', marginTop: 6, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              {summaryMetrics.lowStockProducts}
            </div>
            <div style={{ fontSize: 11.5, color: '#FCD34D', marginTop: 6, fontWeight: 500 }}>
              &lt; 10 units in warehouse
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FDE68A',
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={22} />
          </div>
        </div>
      </div>

      {/* 3. Advanced Global Search & Multi-Filter Bar (2 Structured Clean Rows) */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 20,
          padding: '20px 24px',
          border: '1px solid rgba(110, 86, 207, 0.14)',
          boxShadow: '0 12px 36px -8px rgba(15, 23, 42, 0.07), 0 4px 12px -2px rgba(110, 86, 207, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Row 1: Global Search & Sort */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 340px', minWidth: 280 }}>
            <Input
              prefix={<Search size={16} style={{ color: '#6E56CF', marginRight: 8 }} />}
              placeholder="Search by Product Name, SKU, Brand, Category, Size, Color, Model #, Barcode, HSN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              style={{
                height: 44,
                borderRadius: 12,
                borderColor: '#E2E8F0',
                background: '#F8FAFC',
                fontSize: 13.5,
                boxShadow: 'inset 0 1px 2px rgba(15, 23, 42, 0.03)',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flexShrink: 0 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: 12,
                padding: '2px 6px 2px 12px',
                height: 42,
              }}
            >
              <span style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Sort by:</span>
              <Select
                value={sortBy}
                onChange={setSortBy}
                variant="borderless"
                style={{ width: 165, fontWeight: 600 }}
                options={[
                  { value: 'RECENT', label: 'Recently Added' },
                  { value: 'NAME_ASC', label: 'Product Name (A-Z)' },
                  { value: 'PRICE_LOW_HIGH', label: 'Price: Low to High' },
                  { value: 'PRICE_HIGH_LOW', label: 'Price: High to Low' },
                  { value: 'BRAND_ASC', label: 'Brand Name (A-Z)' },
                ]}
              />
            </div>

            <Button
              icon={<RotateCcw size={14} />}
              onClick={handleClearFilters}
              style={{
                height: 42,
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 600,
                color: '#475569',
                borderColor: '#E2E8F0',
                background: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 16px',
                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
              }}
            >
              Clear All Filters
            </Button>

            <span
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: '#FFFFFF',
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C3AED 100%)',
                boxShadow: '0 6px 16px -4px rgba(110, 86, 207, 0.4)',
                padding: '10px 18px',
                borderRadius: 999,
                whiteSpace: 'nowrap',
                letterSpacing: '0.01em',
              }}
            >
              Matching: {filteredProducts.length} Products
            </span>
          </div>
        </div>

        {/* Row 2: Advanced Independent & Combined Filters */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 14,
            width: '100%',
            paddingTop: 14,
            borderTop: '1px solid #F1F5F9',
          }}
        >
          {/* Department Filter */}
          <div style={{ flex: '1 1 150px', minWidth: 140 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#6E56CF', display: 'block', marginBottom: 5, letterSpacing: '0.03em', textTransform: 'uppercase' }}>Department</label>
            <Select
              value={departmentFilter}
              onChange={setDepartmentFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Departments' },
                { value: 'UNASSIGNED', label: '⚠️ Unassigned Products' },
                ...departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` })),
              ]}
            />
          </div>

          {/* Brand */}
          <div style={{ flex: '1 1 130px', minWidth: 120 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Brand</label>
            <Select
              value={brandFilter}
              onChange={setBrandFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Brands' },
                ...brands.map((b) => ({ value: b.name, label: b.name })),
              ]}
            />
          </div>

          {/* Category */}
          <div style={{ flex: '1 1 150px', minWidth: 130 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Category</label>
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Categories' },
                ...INITIAL_CATEGORIES.map((c) => ({ value: c.name, label: c.name })),
              ]}
            />
          </div>

          {/* Size */}
          <div style={{ flex: '1 1 110px', minWidth: 100 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Size</label>
            <Select
              value={sizeFilter}
              onChange={setSizeFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Sizes' },
                ...filterOptions.sizes.map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>

          {/* Color */}
          <div style={{ flex: '1 1 110px', minWidth: 100 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Color</label>
            <Select
              value={colorFilter}
              onChange={setColorFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Colors' },
                ...filterOptions.colors.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>

          {/* GST Rate */}
          <div style={{ flex: '1 1 110px', minWidth: 100 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>GST Rate</label>
            <Select
              value={gstFilter}
              onChange={setGstFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Rates' },
                { value: 0, label: '0% GST' },
                { value: 5, label: '5% GST' },
                { value: 12, label: '12% GST' },
                { value: 18, label: '18% GST' },
                { value: 28, label: '28% GST' },
              ]}
            />
          </div>

          {/* Status */}
          <div style={{ flex: '1 1 110px', minWidth: 100 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Status</label>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
                { value: 'Discontinued', label: 'Discontinued' },
              ]}
            />
          </div>

          {/* Stock Availability */}
          <div style={{ flex: '1 1 130px', minWidth: 120 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Stock Level</label>
            <Select
              value={stockAvailabilityFilter}
              onChange={setStockAvailabilityFilter}
              style={{ width: '100%', height: 38 }}
              options={[
                { value: 'ALL', label: 'All Stock' },
                { value: 'IN_STOCK', label: 'In Stock (>0)' },
                { value: 'LOW_STOCK', label: 'Low Stock (<10)' },
                { value: 'OUT_OF_STOCK', label: 'Out of Stock (0)' },
              ]}
            />
          </div>

          {/* Price Range */}
          <div style={{ flex: '1 1 170px', minWidth: 160 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 4 }}>Price Range (₹)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <InputNumber
                placeholder="Min"
                min={0}
                value={minPrice}
                onChange={(val) => setMinPrice(val)}
                style={{ width: '50%', height: 38 }}
              />
              <span style={{ color: '#94A3B8', fontWeight: 700 }}>-</span>
              <InputNumber
                placeholder="Max"
                min={0}
                value={maxPrice}
                onChange={(val) => setMaxPrice(val)}
                style={{ width: '50%', height: 38 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Action Toolbar (appears when rows selected) */}
      {selectedRowKeys.length > 0 && (
        <div className="bg-purple-900 text-white px-4 py-2.5 rounded-xl flex items-center justify-between shadow-md animate-fade-in text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-purple-300" />
            <span className="font-semibold">{selectedRowKeys.length} products selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="small" onClick={handleBulkActivate} className="bg-emerald-600 text-white border-none hover:bg-emerald-500">
              Activate Selected
            </Button>
            <Button size="small" onClick={handleBulkDeactivate} className="bg-rose-600 text-white border-none hover:bg-rose-500">
              Deactivate Selected
            </Button>
            <Button size="small" onClick={handleBulkExport} className="bg-purple-800 text-white border-purple-600 hover:bg-purple-700">
              Export Selected
            </Button>
            <Button size="small" onClick={() => setSelectedRowKeys([])} type="text" className="text-purple-200 hover:text-white">
              Deselect All
            </Button>
          </div>
        </div>
      )}

      {/* Product Master Main Data Table (Luxury Glassmorphic Panel) */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 16px rgba(110, 86, 207, 0.04)',
          overflow: 'hidden',
        }}
      >
        <Table<ProductItem>
          rowKey="id"
          columns={columns}
          dataSource={filteredProducts}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          pagination={{
            defaultPageSize: 10,
            pageSizeOptions: ['10', '20', '50', '100'],
            showSizeChanger: true,
            showTotal: (total, range) => `Showing ${range[0]} to ${range[1]} of ${total} registered products`,
            className: 'px-4 py-3',
          }}
          scroll={{ x: 1650 }}
          className="product-master-table"
        />
      </div>

      {/* ADD / EDIT PRODUCT MODAL (7 Comprehensive Tabs) */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#0F172A' }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #6E56CF 0%, #7C3AED 100%)',
                boxShadow: '0 6px 14px -3px rgba(110, 86, 207, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                flexShrink: 0,
              }}
            >
              {isEditing ? <Edit2 size={18} /> : <Plus size={18} />}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.25, color: '#0F172A' }}>
                {isEditing ? 'Edit Product Master' : 'Add New Industrial Product'}
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', fontWeight: 500, marginTop: 2 }}>
                {isEditing ? `Modifying: ${editingProduct?.name} (${editingProduct?.sku})` : 'Catalog entry for Sri Thillai Traders ERP'}
              </div>
            </div>
          </div>
        }
        open={isAddModalOpen}
        onOk={handleSaveProduct}
        onCancel={() => setIsAddModalOpen(false)}
        width={980}
        okText={isEditing ? 'Update Product' : 'Save & Publish Product'}
        okButtonProps={{
          style: {
            background: 'linear-gradient(135deg, #6E56CF 0%, #7C3AED 100%)',
            borderColor: 'transparent',
            height: 40,
            borderRadius: 10,
            fontWeight: 600,
            padding: '0 20px',
            boxShadow: '0 4px 12px rgba(110, 86, 207, 0.3)',
          },
        }}
        cancelButtonProps={{
          style: {
            height: 40,
            borderRadius: 10,
            fontWeight: 600,
            padding: '0 18px',
          },
        }}
        styles={{
          header: {
            paddingBottom: 16,
            borderBottom: '1px solid #F1F5F9',
            marginBottom: 12,
          },
          footer: {
            paddingTop: 16,
            borderTop: '1px solid #F1F5F9',
            marginTop: 16,
          },
        }}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <Tabs
            defaultActiveKey="basic"
            tabBarStyle={{ marginBottom: 18, borderBottom: '1px solid #F1EEF9', fontWeight: 600 }}
            items={[
              {
                key: 'basic',
                label: 'A. Basic Info',
                children: (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                    <Form.Item
                      label="Product Name"
                      name="name"
                      rules={[
                        { required: true, message: 'Product Name is mandatory' },
                        { min: 2, message: 'Product Name must be at least 2 characters' },
                        { max: 150, message: 'Product Name cannot exceed 150 characters' },
                      ]}
                      className="col-span-full"
                    >
                      <Input placeholder="e.g. Deep Groove Ball Bearing 6205-2RS C3" />
                    </Form.Item>

                    <Form.Item
                      label="Product SKU / Item Code"
                      name="sku"
                      rules={[{ required: true, message: 'SKU is mandatory' }]}
                    >
                      <Input placeholder="e.g. BRG-6205-2RS" />
                    </Form.Item>

                    <Form.Item
                      label="Department"
                      name="primaryDepartment"
                    >
                      <Select
                        showSearch
                        optionFilterProp="label"
                        placeholder="Select Department"
                        allowClear
                        onChange={(deptId) => {
                          const dept = departments.find((d) => d.id === deptId);
                          form.setFieldsValue({
                            primaryDepartmentId: dept?.id || '',
                            primaryDepartmentHead: dept?.headName || 'Not Assigned',
                          });
                          if (deptId) {
                            setEditingDeptMappings((prev) => {
                              if (prev.some((m) => m.departmentId === deptId)) return prev;
                              return [
                                ...prev,
                                {
                                  departmentId: deptId,
                                  usualOrderQty: 10,
                                  minQty: 1,
                                  preferredSupplierId: 'SUP-001',
                                  active: true,
                                },
                              ];
                            });
                          }
                        }}
                        options={departments.map((d) => ({
                          value: d.id,
                          label: `${d.name} (${d.code})`,
                        }))}
                      />
                    </Form.Item>

                    <Form.Item label="Department ID" name="primaryDepartmentId">
                      <Input readOnly placeholder="Auto-filled on department select" style={{ background: '#F8FAFC', color: '#6E56CF', fontFamily: 'monospace' }} />
                    </Form.Item>

                    <Form.Item label="Department Head Name" name="primaryDepartmentHead">
                      <Input readOnly placeholder="Auto-filled on department select" style={{ background: '#F8FAFC', color: '#334155', fontWeight: 600 }} />
                    </Form.Item>

                    <Form.Item
                      label={
                        <div className="flex items-center justify-between w-full gap-2">
                          <span>Brand</span>
                          <span
                            onClick={() => setIsNewBrandModalOpen(true)}
                            className="text-purple-600 hover:text-purple-800 text-xs font-semibold cursor-pointer"
                          >
                            + Add Brand
                          </span>
                        </div>
                      }
                      name="brand"
                      rules={[{ required: true, message: 'Please select brand' }]}
                    >
                      <Select
                        placeholder="Select Brand"
                        options={brands.map((b) => ({ value: b.name, label: b.name }))}
                      />
                    </Form.Item>

                    <Form.Item
                      label="Category"
                      name="category"
                      rules={[{ required: true, message: 'Please select category' }]}
                    >
                      <Select
                        placeholder="Select Category"
                        options={INITIAL_CATEGORIES.map((c) => ({ value: c.name, label: c.name }))}
                      />
                    </Form.Item>

                    <Form.Item label="Subcategory" name="subcategory">
                      <Input placeholder="e.g. Ball Bearings, Low Voltage Motors" />
                    </Form.Item>

                    <Form.Item label="Product Type" name="productType" initialValue="Goods">
                      <Select
                        options={[
                          { value: 'Goods', label: 'Goods (Physical Inventory)' },
                          { value: 'Service', label: 'Service (Labor / Inspection)' },
                          { value: 'Spares / Components', label: 'Spares / Components' },
                          { value: 'Finished Goods', label: 'Finished Goods' },
                        ]}
                      />
                    </Form.Item>

                    <Form.Item label="Product Status" name="status" initialValue="Active">
                      <Select
                        options={[
                          { value: 'Active', label: 'Active (Available for Sale)' },
                          { value: 'Inactive', label: 'Inactive (Temporarily Hidden)' },
                          { value: 'Discontinued', label: 'Discontinued' },
                        ]}
                      />
                    </Form.Item>

                    <Form.Item label="Product Description" name="description" className="col-span-full">
                      <Input.TextArea rows={2} placeholder="Detailed industrial specifications, key functions, and operating ranges..." />
                    </Form.Item>
                  </div>
                ),
              },
              {
                key: 'specs',
                label: 'B. Specifications',
                children: (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                    <Form.Item label="Model Number" name="modelNumber">
                      <Input placeholder="e.g. 6205-2RSH/C3GJN" />
                    </Form.Item>

                    <Form.Item label="Manufacturer" name="manufacturer">
                      <Input placeholder="e.g. SKF India Limited" />
                    </Form.Item>

                    <Form.Item label="Size / Frame / Dimensions" name="size">
                      <Input placeholder="e.g. 25x52x15 mm or 15kW 160L" />
                    </Form.Item>

                    <Form.Item label="Color / Finish" name="color">
                      <Input placeholder="e.g. Silver Metallic, Slate Grey, Black" />
                    </Form.Item>

                    <Form.Item label="Material Composition" name="material">
                      <Input placeholder="e.g. Chromium Steel 100Cr6, Cast Iron" />
                    </Form.Item>

                    <Form.Item label="Weight (Kg)" name="weightKg">
                      <InputNumber min={0} step={0.1} placeholder="0.13" className="w-full" />
                    </Form.Item>

                    <Form.Item label="Physical Dimensions" name="dimensions">
                      <Input placeholder="e.g. 52 x 52 x 15 mm" />
                    </Form.Item>

                    <Form.Item label="Unit of Measurement (UOM)" name="uom" initialValue="PCS">
                      <Select
                        options={[
                          { value: 'PCS', label: 'Piece (PCS)' },
                          { value: 'PAIR', label: 'Pair (PAIR)' },
                          { value: 'SET', label: 'Set (SET)' },
                          { value: 'BOX', label: 'Box (BOX)' },
                          { value: 'KG', label: 'Kilogram (KG)' },
                          { value: 'MTR', label: 'Meter (MTR)' },
                          { value: 'LTR', label: 'Litre (LTR)' },
                        ]}
                      />
                    </Form.Item>

                    <Form.Item label="Warranty Period (Months)" name="warrantyMonths" initialValue={12}>
                      <InputNumber min={0} className="w-full" />
                    </Form.Item>

                    <Form.Item label="Technical Specifications" name="technicalSpecs" className="col-span-full">
                      <Input.TextArea rows={2} placeholder="e.g. Dynamic Load 14.8kN, Max 8500 RPM, IP55 Enclosure, Modbus Protocol..." />
                    </Form.Item>
                  </div>
                ),
              },
              {
                key: 'variants',
                label: `C. Product Variants (${formVariants.length})`,
                children: (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 6 }}>
                    <div
                      style={{
                        background: 'linear-gradient(135deg, #F7F4FF 0%, #F1ECFF 100%)',
                        padding: '14px 18px',
                        borderRadius: 14,
                        border: '1px solid #E4DCF8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        flexWrap: 'wrap',
                        fontSize: 13,
                        color: '#3B2878',
                      }}
                    >
                      <div style={{ lineHeight: 1.5 }}>
                        <span style={{ fontWeight: 700, color: '#6E56CF' }}>Manage Product Variants:</span>{' '}
                        Add multiple sizes, colors, and specific prices under this master product. Each variant must have a unique SKU.
                      </div>
                      <Button
                        type="primary"
                        icon={<Plus size={14} />}
                        style={{
                          background: 'linear-gradient(135deg, #6E56CF 0%, #7C3AED 100%)',
                          borderColor: 'transparent',
                          height: 36,
                          borderRadius: 10,
                          fontWeight: 600,
                          padding: '0 16px',
                          boxShadow: '0 4px 12px rgba(110, 86, 207, 0.3)',
                          flexShrink: 0,
                        }}
                        onClick={() => {
                          const newVar: ProductVariant = {
                            id: `v-${Date.now()}`,
                            sku: `${form.getFieldValue('sku') || 'VAR'}-${formVariants.length + 1}`,
                            size: 'Standard',
                            color: 'Black',
                            price: form.getFieldValue('sellingPrice') || 100,
                            barcode: `8901234${Math.floor(10000 + Math.random() * 90000)}`,
                            stock: 10,
                          };
                          setFormVariants([...formVariants, newVar]);
                        }}
                      >
                        Add Variant
                      </Button>
                    </div>

                    {formVariants.length === 0 ? (
                      <div
                        style={{
                          textAlign: 'center',
                          padding: '32px 20px',
                          border: '1.5px dashed #CBD5E1',
                          borderRadius: 14,
                          background: '#F8FAFC',
                          color: '#64748B',
                          fontSize: 13,
                        }}
                      >
                        No variants added yet. Click &quot;Add Variant&quot; above to create sizes (S, M, L, XL) or color variants.
                      </div>
                    ) : (
                      <div
                        style={{
                          border: '1px solid #E2E8F0',
                          borderRadius: 14,
                          overflow: 'hidden',
                          background: '#FFFFFF',
                          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
                        }}
                      >
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, textAlign: 'left' }}>
                          <thead
                            style={{
                              background: '#F8FAFC',
                              color: '#475569',
                              fontWeight: 700,
                              fontSize: 11.5,
                              textTransform: 'uppercase',
                              letterSpacing: '0.03em',
                              borderBottom: '1px solid #E2E8F0',
                            }}
                          >
                            <tr>
                              <th style={{ padding: '12px 14px' }}>Variant SKU (Unique)</th>
                              <th style={{ padding: '12px 14px' }}>Size</th>
                              <th style={{ padding: '12px 14px' }}>Color</th>
                              <th style={{ padding: '12px 14px' }}>Selling Price (₹)</th>
                              <th style={{ padding: '12px 14px' }}>Barcode</th>
                              <th style={{ padding: '12px 14px', textAlign: 'center' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formVariants.map((v, idx) => (
                              <tr key={v.id} style={{ borderBottom: idx === formVariants.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                                <td style={{ padding: '10px 12px' }}>
                                  <Input
                                    size="small"
                                    value={v.sku}
                                    onChange={(e) => {
                                      const next = [...formVariants];
                                      next[idx].sku = e.target.value;
                                      setFormVariants(next);
                                    }}
                                  />
                                </td>
                                <td className="p-2">
                                  <Input
                                    size="small"
                                    value={v.size}
                                    onChange={(e) => {
                                      const next = [...formVariants];
                                      next[idx].size = e.target.value;
                                      setFormVariants(next);
                                    }}
                                  />
                                </td>
                                <td className="p-2">
                                  <Input
                                    size="small"
                                    value={v.color}
                                    onChange={(e) => {
                                      const next = [...formVariants];
                                      next[idx].color = e.target.value;
                                      setFormVariants(next);
                                    }}
                                  />
                                </td>
                                <td className="p-2">
                                  <InputNumber
                                    size="small"
                                    min={1}
                                    value={v.price}
                                    onChange={(val) => {
                                      const next = [...formVariants];
                                      next[idx].price = val || 0;
                                      setFormVariants(next);
                                    }}
                                    className="w-24"
                                  />
                                </td>
                                <td className="p-2">
                                  <Input
                                    size="small"
                                    value={v.barcode}
                                    onChange={(e) => {
                                      const next = [...formVariants];
                                      next[idx].barcode = e.target.value;
                                      setFormVariants(next);
                                    }}
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <Button
                                    size="small"
                                    type="text"
                                    danger
                                    icon={<Trash2 size={14} />}
                                    onClick={() => setFormVariants(formVariants.filter((item) => item.id !== v.id))}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'pricing',
                label: 'D. Pricing Info',
                children: (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <Form.Item
                        label="Purchase / Cost Price (₹)"
                        name="purchasePrice"
                        rules={[{ required: true, message: 'Required' }]}
                      >
                        <InputNumber min={0} className="w-full" placeholder="42000" />
                      </Form.Item>

                      <Form.Item
                        label="Standard Selling Price (₹)"
                        name="sellingPrice"
                        rules={[{ required: true, message: 'Must be greater than 0' }]}
                      >
                        <InputNumber min={1} className="w-full" placeholder="52000" />
                      </Form.Item>

                      <Form.Item label="Maximum Retail Price - MRP (₹)" name="mrp">
                        <InputNumber min={0} className="w-full" placeholder="58000" />
                      </Form.Item>

                      <Form.Item label="Wholesale Price (₹)" name="wholesalePrice">
                        <InputNumber min={0} className="w-full" placeholder="48500" />
                      </Form.Item>

                      <Form.Item label="Retail Price (₹)" name="retailPrice">
                        <InputNumber min={0} className="w-full" placeholder="54000" />
                      </Form.Item>

                      <Form.Item label="Dealer Price (₹)" name="dealerPrice">
                        <InputNumber min={0} className="w-full" placeholder="46000" />
                      </Form.Item>

                      <Form.Item label="Minimum Selling Price (₹)" name="minSellingPrice">
                        <InputNumber min={0} className="w-full" placeholder="45000" />
                      </Form.Item>

                      <Form.Item label="Discount Allowance (%)" name="discountPercent" initialValue={0}>
                        <InputNumber min={0} max={100} className="w-full" placeholder="5" />
                      </Form.Item>
                    </div>

                    {/* Real-time automated calculations box */}
                    <div
                      style={{
                        background: '#F8FAFC',
                        padding: 18,
                        borderRadius: 16,
                        border: '1px solid #E2E8F0',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 14,
                        marginTop: 8,
                      }}
                    >
                      <div
                        style={{
                          background: '#FFFFFF',
                          padding: '14px 16px',
                          borderRadius: 12,
                          border: '1px solid #E2E8F0',
                          borderLeft: '4px solid #10B981',
                          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                        }}
                      >
                        <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Profit Margin (Standard)</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#059669', marginTop: 4 }}>
                          ₹{profitAmount.toLocaleString('en-IN')} ({profitMarginPercent}%)
                        </div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Selling Price minus Cost</div>
                      </div>

                      <div
                        style={{
                          background: '#FFFFFF',
                          padding: '14px 16px',
                          borderRadius: 12,
                          border: '1px solid #E2E8F0',
                          borderLeft: '4px solid #6E56CF',
                          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                        }}
                      >
                        <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Discounted Net Selling Price</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#6E56CF', marginTop: 4 }}>
                          ₹{discountedSellingPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>After applying {formDiscountPercent}% discount</div>
                      </div>

                      <div
                        style={{
                          background: '#FFFFFF',
                          padding: '14px 16px',
                          borderRadius: 12,
                          border: '1px solid #E2E8F0',
                          borderLeft: '4px solid #3B82F6',
                          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                        }}
                      >
                        <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Applicable GST ({formGstPercent}%)</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#2563EB', marginTop: 4 }}>
                          ₹{taxAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </div>
                        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                          CGST: ₹{halfTaxAmount} | SGST: ₹{halfTaxAmount}
                        </div>
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'tax',
                label: 'E. Tax & Statutory',
                children: (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                    <Form.Item
                      label="HSN Code (Harmonized System)"
                      name="hsnCode"
                      rules={[{ required: true, message: 'HSN code is mandatory' }]}
                    >
                      <Input placeholder="e.g. 84821011 or 85015210" />
                    </Form.Item>

                    <Form.Item
                      label="GST Tax Rate (%)"
                      name="taxPercent"
                      rules={[{ required: true, message: 'Please select GST rate' }]}
                    >
                      <Select
                        options={[
                          { value: 0, label: '0% (Exempt)' },
                          { value: 5, label: '5% (Industrial raw supplies)' },
                          { value: 12, label: '12% (Apparel / Safety goods)' },
                          { value: 18, label: '18% (Industrial machinery & spares)' },
                          { value: 28, label: '28% (Automotive & air conditioning)' },
                        ]}
                      />
                    </Form.Item>

                    <Form.Item label="Tax Calculation Method" name="taxInclusive" valuePropName="checked">
                      <div className="pt-2 flex items-center gap-2">
                        <Switch />
                        <span className="text-xs text-slate-700">Tax Inclusive Price</span>
                      </div>
                    </Form.Item>

                    <div
                      style={{
                        gridColumn: '1 / -1',
                        background: 'linear-gradient(135deg, #EFF6FF 0%, #F0F9FF 100%)',
                        padding: '14px 18px',
                        borderRadius: 14,
                        border: '1px solid #BFDBFE',
                        fontSize: 12.5,
                        color: '#1E3A8A',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                        marginTop: 6,
                      }}
                    >
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, color: '#1D4ED8' }}>
                        <Info size={15} />
                        Automated GST Tax Breakup:
                      </div>
                      <div style={{ paddingLeft: 2 }}>
                        • <strong>Intra-State (Tamil Nadu):</strong> CGST: {formGstPercent / 2}% + SGST: {formGstPercent / 2}%
                      </div>
                      <div style={{ paddingLeft: 2 }}>
                        • <strong>Inter-State (Outside TN):</strong> IGST: {formGstPercent}%
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'barcode',
                label: 'F. Identification',
                children: (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                    <Form.Item
                      label="Barcode Number (EAN-13 / UPC)"
                      name="barcode"
                      rules={[{ required: true, message: 'Barcode is mandatory' }]}
                    >
                      <Input placeholder="e.g. 890123450001" />
                    </Form.Item>

                    <Form.Item label="Manufacturer Part Number (MPN)" name="mpn">
                      <Input placeholder="e.g. 1LE7160-2BB23-4AA4" />
                    </Form.Item>

                    <Form.Item label="Alternate Product Code" name="alternateCode">
                      <Input placeholder="e.g. SIE-1LE7-15K" />
                    </Form.Item>

                    <div
                      style={{
                        gridColumn: '1 / -1',
                        padding: '16px 20px',
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: 14,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 16,
                        flexWrap: 'wrap',
                        marginTop: 6,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div
                          style={{
                            background: '#FFFFFF',
                            padding: 10,
                            borderRadius: 10,
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#1E293B',
                          }}
                        >
                          <Barcode size={30} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>Barcode Print & Label Generation</div>
                          <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                            Thermal barcode labels can be printed directly from the actions menu.
                          </div>
                        </div>
                      </div>
                      <Button
                        icon={<Printer size={14} />}
                        onClick={handleTriggerTestPrint}
                        style={{
                          height: 36,
                          borderRadius: 10,
                          padding: '0 16px',
                          fontWeight: 700,
                          fontSize: 12.5,
                          color: '#583EC7',
                          borderColor: '#DDD6FE',
                          background: '#F5F3FF',
                          boxShadow: '0 2px 6px rgba(110, 86, 207, 0.12)',
                        }}
                      >
                        Test Print
                      </Button>
                    </div>
                  </div>
                ),
              },
              {
                key: 'media',
                label: 'G. Media & Files',
                children: (
                  <div className="space-y-4 pt-2">
                    <Form.Item label="Product Image URL / POS Thumbnail" name="image">
                      <Input placeholder="/pos/products/bearing-6205.png" />
                    </Form.Item>

                    <Upload.Dragger
                      multiple
                      accept=".png,.jpg,.jpeg,.webp,.pdf"
                      beforeUpload={(file) => {
                        const isAllowed =
                          ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type) ||
                          /\.(png|jpe?g|webp|pdf)$/i.test(file.name);
                        if (!isAllowed) {
                          message.error('Only PNG, JPG, WEBP, and PDF files are supported.');
                          return Upload.LIST_IGNORE;
                        }
                        if (file.size > 10 * 1024 * 1024) {
                          message.error('File size must be under 10MB.');
                          return Upload.LIST_IGNORE;
                        }
                        if (file.type.startsWith('image/')) {
                          const reader = new FileReader();
                          reader.onload = () => {
                            form.setFieldValue('image', reader.result as string);
                            message.success(`${file.name} attached as product image.`);
                          };
                          reader.readAsDataURL(file);
                        } else {
                          message.success(`${file.name} attached.`);
                        }
                        return false;
                      }}
                      style={{
                        padding: '24px 16px',
                        border: '1.5px dashed #C4B5FD',
                        borderRadius: 16,
                        background: 'linear-gradient(180deg, #FAF8FF 0%, #F5F2FF 100%)',
                        marginTop: 4,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 14,
                            background: '#FFFFFF',
                            border: '1px solid #E4DCF8',
                            boxShadow: '0 4px 12px rgba(110, 86, 207, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#6E56CF',
                            marginBottom: 4,
                          }}
                        >
                          <ImageIcon size={26} />
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B' }}>
                          Drag &amp; drop product images or technical datasheets
                        </div>
                        <div style={{ fontSize: 12, color: '#64748B' }}>
                          Supports PNG, JPG, WEBP, and PDF documents up to 10MB
                        </div>
                        <Button
                          icon={<UploadIcon size={14} />}
                          style={{
                            marginTop: 8,
                            height: 36,
                            borderRadius: 10,
                            padding: '0 18px',
                            fontWeight: 600,
                            color: '#6E56CF',
                            borderColor: '#DDD6FE',
                            background: '#FFFFFF',
                            boxShadow: '0 2px 6px rgba(110, 86, 207, 0.1)',
                          }}
                        >
                          Select File
                        </Button>
                      </div>
                    </Upload.Dragger>
                  </div>
                ),
              },
              {
                key: 'departments',
                label: 'H. Departments',
                children: (
                  <div className="space-y-4 pt-2">
                    {/* Common Product Switch */}
                    <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-xs text-purple-900 flex items-center gap-1.5">
                          <CheckCircle2 size={16} className="text-purple-600" />
                          Mark as Common Product (Universal Department Availability)
                        </div>
                        <div className="text-[11px] text-purple-700 mt-0.5">
                          Common products can be ordered across every department without individual departmental mappings.
                        </div>
                      </div>
                      <Switch
                        checked={isProductCommonFlag}
                        onChange={(checked) => setIsProductCommonFlag(checked)}
                      />
                    </div>

                    {/* Department Multi-Select & Editable Table */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-slate-800">Mapped Departments & Sourcing Rules</div>
                        <Select
                          mode="multiple"
                          placeholder="+ Add Department Mapping"
                          style={{ minWidth: 260 }}
                          value={editingDeptMappings.map((m) => m.departmentId)}
                          onChange={(selectedDeptIds) => {
                            setEditingDeptMappings((prev) => {
                              const existingMap = new Map(prev.map((item) => [item.departmentId, item]));
                              return selectedDeptIds.map((deptId) => {
                                if (existingMap.has(deptId)) {
                                  return existingMap.get(deptId)!;
                                }
                                return {
                                  departmentId: deptId,
                                  usualOrderQty: 10,
                                  minQty: 1,
                                  preferredSupplierId: 'SUP-001',
                                  active: true,
                                };
                              });
                            });
                          }}
                          options={departments.map((d) => ({
                            value: d.id,
                            label: `${d.name} (${d.code}) — Head: ${d.headName || 'N/A'}`,
                          }))}
                        />
                      </div>

                      {editingDeptMappings.length === 0 ? (
                        <div className="py-6 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl text-slate-400 text-xs">
                          No specific departmental mappings configured. {isProductCommonFlag ? 'Product is marked Common.' : 'Product will appear as "Unassigned".'}
                        </div>
                      ) : (
                        <Table
                          size="small"
                          pagination={false}
                          dataSource={editingDeptMappings}
                          rowKey="departmentId"
                          columns={[
                            {
                              title: 'Department, ID & Head',
                              key: 'department',
                              render: (_, r) => {
                                const d = departments.find((dept) => dept.id === r.departmentId);
                                return (
                                  <div>
                                    <div style={{ fontWeight: 700, fontSize: 12.5, color: '#0F172A' }}>{d?.name || r.departmentId}</div>
                                    <div style={{ fontSize: 11, color: '#6E56CF', fontFamily: 'monospace' }}>
                                      ID: {d?.id || r.departmentId} {d?.code ? `• ${d.code}` : ''}
                                    </div>
                                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                                      Head: <strong>{d?.headName || 'Not Assigned'}</strong>
                                    </div>
                                  </div>
                                );
                              },
                            },
                            {
                              title: 'Usual Order Qty',
                              key: 'usualOrderQty',
                              width: 130,
                              render: (_, r, idx) => (
                                <InputNumber
                                  min={1}
                                  value={r.usualOrderQty}
                                  onChange={(v) => {
                                    const next = [...editingDeptMappings];
                                    next[idx].usualOrderQty = v || 1;
                                    setEditingDeptMappings(next);
                                  }}
                                  className="w-full text-xs"
                                />
                              ),
                            },
                            {
                              title: 'Min Qty',
                              key: 'minQty',
                              width: 110,
                              render: (_, r, idx) => (
                                <InputNumber
                                  min={1}
                                  value={r.minQty}
                                  onChange={(v) => {
                                    const next = [...editingDeptMappings];
                                    next[idx].minQty = v || 1;
                                    setEditingDeptMappings(next);
                                  }}
                                  className="w-full text-xs"
                                />
                              ),
                            },
                            {
                              title: 'Preferred Supplier',
                              key: 'supplier',
                              width: 220,
                              render: (_, r, idx) => (
                                <Select
                                  value={r.preferredSupplierId}
                                  placeholder="Select supplier"
                                  onChange={(v) => {
                                    const next = [...editingDeptMappings];
                                    next[idx].preferredSupplierId = v;
                                    setEditingDeptMappings(next);
                                  }}
                                  className="w-full text-xs"
                                  options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
                                />
                              ),
                            },
                            {
                              title: 'Active',
                              key: 'active',
                              width: 80,
                              align: 'center',
                              render: (_, r, idx) => (
                                <Switch
                                  size="small"
                                  checked={r.active}
                                  onChange={(checked) => {
                                    const next = [...editingDeptMappings];
                                    next[idx].active = checked;
                                    setEditingDeptMappings(next);
                                  }}
                                />
                              ),
                            },
                            {
                              title: 'Remove',
                              key: 'remove',
                              width: 70,
                              align: 'center',
                              render: (_, __, idx) => (
                                <Button
                                  type="text"
                                  danger
                                  size="small"
                                  icon={<Trash2 size={13} />}
                                  onClick={() => {
                                    setEditingDeptMappings((prev) => prev.filter((_, i) => i !== idx));
                                  }}
                                />
                              ),
                            },
                          ]}
                        />
                      )}
                    </div>
                  </div>
                ),
              },
            ]}
          />
        </Form>
      </Modal>

      {/* QUICK ADD BRAND MODAL */}
      <Modal
        title="Add New Brand"
        open={isNewBrandModalOpen}
        onOk={handleSaveQuickBrand}
        onCancel={() => setIsNewBrandModalOpen(false)}
        okText="Add Brand"
        okButtonProps={{ style: { backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE } }}
      >
        <Form form={brandForm} layout="vertical" className="mt-3">
          <Form.Item
            label="Brand Name"
            name="brandName"
            rules={[{ required: true, message: 'Brand name is required' }]}
          >
            <Input placeholder="e.g. SKF, Siemens, Festo" />
          </Form.Item>
          <Form.Item label="Website" name="website">
            <Input placeholder="https://brand.com" />
          </Form.Item>
          <Form.Item label="Description" name="brandDescription">
            <Input.TextArea rows={2} placeholder="Brief summary of industrial line" />
          </Form.Item>
        </Form>
      </Modal>

      {/* PRODUCT DETAILS DRAWER */}
      <Drawer
        title={
          selectedProduct && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg border border-purple-100 bg-white p-1 flex items-center justify-center">
                {selectedProduct.image ? (
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-contain" />
                ) : (
                  <Package size={20} className="text-purple-600" />
                )}
              </div>
              <div>
                <div className="font-bold text-slate-900 text-sm leading-tight">{selectedProduct.name}</div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">SKU: {selectedProduct.sku}</div>
              </div>
            </div>
          )
        }
        open={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedProduct(null);
        }}
        width={650}
        extra={
          selectedProduct && (
            <div className="flex items-center gap-2">
              <Button
                size="small"
                icon={<Edit2 size={14} />}
                onClick={() => {
                  setIsDetailDrawerOpen(false);
                  handleOpenEditModal(selectedProduct);
                }}
              >
                Edit
              </Button>
              <Button
                size="small"
                icon={<Copy size={14} />}
                onClick={() => handleDuplicateProduct(selectedProduct)}
              >
                Duplicate
              </Button>
            </div>
          )
        }
      >
        {selectedProduct && (
          <div className="space-y-5 text-xs text-slate-700">
            {/* Status & Inventory Badge */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-slate-500 text-[11px] font-medium">Available Warehouse Stock</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {selectedProduct.availableStock} {selectedProduct.uom}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Managed via Inventory Module (Read-only)
                </div>
              </div>
              <div className="text-right">
                <Tag color={selectedProduct.status === 'Active' ? 'success' : 'error'} className="font-semibold text-xs px-2.5 py-1">
                  {selectedProduct.status}
                </Tag>
                <div className="text-[11px] text-slate-500 mt-1">Total Sold: {selectedProduct.totalSold}</div>
              </div>
            </div>

            {/* Overview Grid */}
            <div className="grid grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[11px]">Brand:</span>
                <span className="font-semibold text-slate-900">{selectedProduct.brand}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Category:</span>
                <span className="font-semibold text-slate-900">{selectedProduct.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Subcategory:</span>
                <span className="font-semibold text-slate-900">{selectedProduct.subcategory || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Product Type:</span>
                <span className="font-semibold text-slate-900">{selectedProduct.productType}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Model Number:</span>
                <span className="font-mono font-semibold text-slate-900">{selectedProduct.modelNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">HSN Code:</span>
                <span className="font-mono font-semibold text-purple-700">{selectedProduct.hsnCode}</span>
              </div>
            </div>

            {/* Pricing Matrix */}
            <div>
              <div className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                <DollarSign size={15} className="text-purple-600" />
                Pricing Details & Multi-tier Rates
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-purple-50 p-2.5 rounded-lg border border-purple-200">
                  <div className="text-[10px] text-purple-600 font-medium">Selling Price</div>
                  <div className="text-sm font-bold text-purple-900 mt-0.5">₹{selectedProduct.sellingPrice.toLocaleString('en-IN')}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium">MRP</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">₹{selectedProduct.mrp.toLocaleString('en-IN')}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium">Purchase Cost</div>
                  <div className="text-sm font-bold text-slate-800 mt-0.5">₹{selectedProduct.purchasePrice.toLocaleString('en-IN')}</div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium">Wholesale Rate</div>
                  <div className="text-xs font-semibold text-slate-800 mt-0.5">
                    ₹{(selectedProduct.wholesalePrice || selectedProduct.sellingPrice * 0.9).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium">Dealer Rate</div>
                  <div className="text-xs font-semibold text-slate-800 mt-0.5">
                    ₹{(selectedProduct.dealerPrice || selectedProduct.sellingPrice * 0.88).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[10px] text-slate-500 font-medium">Min Floor Price</div>
                  <div className="text-xs font-semibold text-slate-800 mt-0.5">
                    ₹{(selectedProduct.minSellingPrice || selectedProduct.purchasePrice).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            {/* Variants Matrix (if present) */}
            {selectedProduct.variants && selectedProduct.variants.length > 0 && (
              <div>
                <div className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <Layers size={15} className="text-purple-600" />
                  Product Variants Matrix ({selectedProduct.variants.length})
                </div>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-semibold border-b">
                      <tr>
                        <th className="p-2">Variant SKU</th>
                        <th className="p-2">Size</th>
                        <th className="p-2">Color</th>
                        <th className="p-2">Price</th>
                        <th className="p-2">Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProduct.variants.map((v) => (
                        <tr key={v.id} className="border-b last:border-b-0">
                          <td className="p-2 font-mono font-semibold text-purple-700">{v.sku}</td>
                          <td className="p-2">{v.size}</td>
                          <td className="p-2">{v.color}</td>
                          <td className="p-2 font-bold text-slate-900">₹{v.price.toLocaleString('en-IN')}</td>
                          <td className="p-2">{v.stock || 10}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Specifications & Technical Details */}
            <div>
              <div className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-purple-600" />
                Technical Specifications & Compliance
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Material Composition:</span>
                  <span className="font-medium text-slate-800">{selectedProduct.material || 'Standard Industrial Grade'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Warranty Coverage:</span>
                  <span className="font-medium text-slate-800">{selectedProduct.warrantyMonths} Months Manufacturer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">GST Rate Applied:</span>
                  <span className="font-semibold text-purple-700">{selectedProduct.taxPercent}% GST</span>
                </div>
                {selectedProduct.technicalSpecs && (
                  <div className="pt-2 border-t border-slate-200 text-slate-600">
                    <span className="font-medium text-slate-800 block mb-0.5">Technical Notes:</span>
                    {selectedProduct.technicalSpecs}
                  </div>
                )}
              </div>
            </div>

            {/* Audit Dates */}
            <div className="text-[11px] text-slate-400 flex items-center justify-between pt-3 border-t">
              <span>Created: {selectedProduct.createdAt}</span>
              <span>Updated: {selectedProduct.updatedAt || selectedProduct.createdAt}</span>
            </div>
          </div>
        )}
      </Drawer>

      {/* BARCODE THERMAL PRINT MODAL (Existing Row Action Modal) */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: '#F3EEFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6E56CF' }}>
              <Printer size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: '#19153B' }}>Thermal Barcode Label Print</div>
              <div style={{ fontSize: 11.5, color: '#64748B' }}>Direct hardware thermal printer dispatch (50×30 mm / 50×25 mm)</div>
            </div>
          </div>
        }
        open={isBarcodeModalOpen}
        onCancel={() => setIsBarcodeModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsBarcodeModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<Printer size={15} />}
            style={{ backgroundColor: BRAND_PURPLE, borderColor: BRAND_PURPLE }}
            onClick={() => {
              if (barcodeProduct) {
                printThermalBarcodeLabel({
                  productName: barcodeProduct.name,
                  barcode: barcodeProduct.barcode,
                  sku: barcodeProduct.sku,
                  mrp: barcodeProduct.mrp,
                  sellingPrice: barcodeProduct.sellingPrice,
                  size: '50x30',
                });
              }
            }}
          >
            Print Barcode Label
          </Button>,
        ]}
      >
        {barcodeProduct && (
          <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center text-center space-y-3">
            <div className="font-bold text-sm text-slate-900 tracking-tight">SRI THILLAI TRADERS</div>
            <div className="text-xs text-slate-700 max-w-xs font-medium">{barcodeProduct.name}</div>
            <div className="bg-white p-3 rounded border border-slate-300 shadow-inner w-56 flex flex-col items-center">
              <BarcodeSvg value={barcodeProduct.barcode} width={1.3} height={46} showText={true} />
            </div>
            <div className="text-xs font-mono text-slate-600">
              SKU: <span className="font-bold text-purple-700">{barcodeProduct.sku}</span> | HSN: {barcodeProduct.hsnCode}
            </div>
            <div className="text-sm font-bold text-slate-900">
              MRP: ₹{barcodeProduct.mrp.toLocaleString('en-IN')} (Incl. of all taxes)
            </div>
          </div>
        )}
      </Modal>

      {/* DEDICATED THERMAL TEST PRINT MODAL */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
              <Printer size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: '#1E293B' }}>Test Print Thermal Barcode Label</div>
              <div style={{ fontSize: 11.5, color: '#64748B' }}>Live specimen preview & browser thermal print dialog</div>
            </div>
          </div>
        }
        open={isTestPrintModalOpen}
        onCancel={() => setIsTestPrintModalOpen(false)}
        width={500}
        footer={[
          <Button key="cancel" onClick={() => setIsTestPrintModalOpen(false)}>
            Close
          </Button>,
          <Button
            key="directPrint"
            type="primary"
            icon={<Printer size={15} />}
            style={{
              background: 'linear-gradient(135deg, #19153B 0%, #583EC7 100%)',
              borderColor: '#583EC7',
              fontWeight: 700,
            }}
            onClick={() => {
              if (testPrintData) {
                printThermalBarcodeLabel({
                  productName: testPrintData.name,
                  barcode: testPrintData.barcode,
                  sku: testPrintData.sku,
                  mrp: testPrintData.mrp,
                  sellingPrice: testPrintData.price,
                  size: testPrintLabelSize,
                });
              }
            }}
          >
            Open Print Dialog Now
          </Button>,
        ]}
      >
        {testPrintData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
            {/* Label Size Selector */}
            <div style={{ background: '#F8FAFC', padding: '12px 16px', borderRadius: 10, border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Thermal Label Size:</span>
              <Select
                value={testPrintLabelSize}
                onChange={(val) => {
                  setTestPrintLabelSize(val);
                  setTestPrintData((prev) => (prev ? { ...prev, size: val } : null));
                }}
                style={{ width: 180 }}
                options={[
                  { value: '50x30', label: '50 × 30 mm (Standard)' },
                  { value: '50x25', label: '50 × 25 mm (Compact)' },
                ]}
              />
            </div>

            {/* Specimen Info Banner */}
            <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '10px 14px', fontSize: 12, color: '#1E40AF', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Info size={16} style={{ flexShrink: 0 }} />
              <span>
                Testing label for <strong>{testPrintData.name}</strong> without saving or modifying the product.
              </span>
            </div>

            {/* Live Visual Specimen Box */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 12px', background: '#F1F5F9', borderRadius: 12, border: '1px dashed #CBD5E1' }}>
              <div
                style={{
                  width: testPrintLabelSize === '50x25' ? '220px' : '230px',
                  height: testPrintLabelSize === '50x25' ? '115px' : '135px',
                  border: '1px solid #94A3B8',
                  borderRadius: 6,
                  background: '#FFFFFF',
                  padding: '8px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: 2 }}>
                  <span style={{ fontSize: '9px', fontWeight: 800, color: '#1E293B', textTransform: 'uppercase' }}>
                    SRI THILLAI TRADERS
                  </span>
                  <span style={{ fontSize: '8.5px', color: '#64748B', fontFamily: 'monospace' }}>
                    {testPrintLabelSize}mm
                  </span>
                </div>

                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                  {testPrintData.name}
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', margin: '2px 0' }}>
                  <BarcodeSvg
                    value={testPrintData.barcode}
                    width={testPrintLabelSize === '50x25' ? 1.15 : 1.25}
                    height={testPrintLabelSize === '50x25' ? 26 : 34}
                    showText={false}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: 2 }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '9.5px', fontFamily: 'monospace', fontWeight: 800, color: '#0F172A' }}>
                      {testPrintData.barcode}
                    </span>
                    <span style={{ fontSize: '8px', color: '#64748B', fontFamily: 'monospace' }}>
                      SKU: {testPrintData.sku}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{testPrintData.price.toLocaleString('en-IN')}
                    </span>
                    <span style={{ fontSize: '8px', color: '#64748B', display: 'block' }}>Incl. GST</span>
                  </div>
                </div>
              </div>
              <span style={{ fontSize: 11, color: '#64748B', marginTop: 10 }}>
                High-precision crisp vector barcode preview
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* CSV IMPORT MODAL WITH LIVE PREVIEW & VALIDATION */}
      <ProductImportCsvModal
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        existingProducts={products}
        onImportSuccess={(newProducts) => {
          setProducts((prev) => [...newProducts, ...prev]);
        }}
      />

      {/* DEPARTMENT-PRODUCT MATRIX MODAL */}
      <DepartmentMappingModal
        open={isDeptMappingModalOpen}
        onClose={() => {
          setIsDeptMappingModalOpen(false);
          reloadMappings();
        }}
        products={products}
        initialSelectedDept={departmentFilter !== 'ALL' && departmentFilter !== 'UNASSIGNED' ? departmentFilter : undefined}
      />
    </div>
  );
};

export default AllProductsPage;
