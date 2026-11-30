import React, { useState } from 'react';
import { Button, message, Tag, Table } from 'antd';
import {
  LayoutDashboard,
  FilePlus2,
  ShoppingCart,
  FileCheck2,
  PackageCheck,
  Undo2,
  Wallet,
  BarChart3,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ServicePurchaseDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const purchaseModules = [
    {
      num: '1',
      title: 'Purchase Dashboard',
      subtitle: 'Overall purchase summary',
      icon: LayoutDashboard,
      path: '/app/services/purchases/dashboard',
      color: '#7544D6',
      bg: '#F3EEFE',
    },
    {
      num: '2',
      title: 'Purchase Requisition',
      subtitle: 'Request materials for service work',
      icon: FilePlus2,
      path: '/app/services/purchases/requisitions',
      color: '#2563EB',
      bg: '#EFF6FF',
    },
    {
      num: '3',
      title: 'Purchase Orders',
      subtitle: 'Create and manage supplier orders',
      icon: ShoppingCart,
      path: '/app/services/purchases/orders',
      color: '#7C3AED',
      bg: '#F5F3FF',
    },
    {
      num: '4',
      title: 'Purchase Approval',
      subtitle: 'Approve or reject requests and orders',
      icon: FileCheck2,
      path: '/app/services/purchases/approvals',
      color: '#0D9488',
      bg: '#F0FDFA',
    },
    {
      num: '5',
      title: 'Goods Received (GRN)',
      subtitle: 'Record and verify received goods',
      icon: PackageCheck,
      path: '/app/services/purchases/grn',
      color: '#16A34A',
      bg: '#F0FDF4',
    },
    {
      num: '6',
      title: 'Purchase Returns',
      subtitle: 'Return damaged or incorrect items',
      icon: Undo2,
      path: '/app/services/purchases/returns',
      color: '#DC2626',
      bg: '#FEF2F2',
    },
    {
      num: '7',
      title: 'Supplier Payments',
      subtitle: 'Manage supplier bills and payments',
      icon: Wallet,
      path: '/app/services/purchases/payments',
      color: '#D97706',
      bg: '#FFFBEB',
    },
    {
      num: '8',
      title: 'Purchase Reports',
      subtitle: 'View and export purchase reports',
      icon: BarChart3,
      path: '/app/services/purchases/reports',
      color: '#9333EA',
      bg: '#FAF5FF',
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        padding: '20px 24px',
        backgroundColor: '#F8F9FE',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* 1. Header Banner */}
      <div
        style={{
          borderRadius: 24,
          padding: '24px 30px',
          background: 'linear-gradient(135deg, #F3EEFE 0%, #FFFFFF 50%, #EDE9FE 100%)',
          border: '1px solid #ECE8F6',
          boxShadow: '0 4px 20px rgba(84, 33, 168, 0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              boxShadow: '0 6px 16px rgba(75, 0, 130, 0.28)',
            }}
          >
            <ShoppingCart size={28} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.8px', color: '#7544D6' }}>
                PURCHASE MANAGEMENT
              </span>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1E1B4B', margin: '2px 0 0 0' }}>
              Service Purchase Overview
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '4px 0 0 0', fontWeight: 600 }}>
              Manage requisitions, purchase orders, vendor goods receipts and bill approvals.
            </p>
          </div>
        </div>

        <Button
          type="primary"
          onClick={() => navigate('/app/services/purchases/orders')}
          style={{
            height: 38,
            borderRadius: 14,
            background: 'linear-gradient(135deg, #7544D6 0%, #4B0082 100%)',
            borderColor: '#4B0082',
            fontWeight: 800,
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Plus size={16} />
          <span>New Purchase Order</span>
        </Button>
      </div>

      {/* 2. Top KPI Metrics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          width: '100%',
        }}
      >
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: '16px 20px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(117, 68, 214, 0.04)',
          }}
        >
          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 700 }}>Total Purchase Value</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>₹2,48,750</div>
          <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700, marginTop: 4 }}>↑ +12% this month</div>
        </div>
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: '16px 20px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(117, 68, 214, 0.04)',
          }}
        >
          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 700 }}>Total Orders</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>28 Orders</div>
          <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700, marginTop: 4 }}>20 Completed</div>
        </div>
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: '16px 20px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(117, 68, 214, 0.04)',
          }}
        >
          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 700 }}>Pending Requisitions</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>5 Requests</div>
          <div style={{ fontSize: 11, color: '#D97706', fontWeight: 700, marginTop: 4 }}>Needs Approval</div>
        </div>
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 20,
            padding: '16px 20px',
            border: '1px solid #ECE8F6',
            boxShadow: '0 2px 8px rgba(117, 68, 214, 0.04)',
          }}
        >
          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 700 }}>Active Suppliers</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1E1B4B', marginTop: 4 }}>12 Vendors</div>
          <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 700, marginTop: 4 }}>83% Active</div>
        </div>
      </div>

      {/* 3. The 8 Modules Navigation Grid (Matches screenshot list) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 900, color: '#1E1B4B', letterSpacing: '0.2px' }}>
          Purchase Management Modules
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 14,
            width: '100%',
          }}
        >
          {purchaseModules.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                onClick={() => navigate(item.path)}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 18,
                  padding: '16px 20px',
                  border: '1px solid #ECE8F6',
                  boxShadow: '0 2px 10px rgba(84, 33, 168, 0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#7544D6';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(117, 68, 214, 0.08)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#ECE8F6';
                  e.currentTarget.style.boxShadow = '0 2px 10px rgba(84, 33, 168, 0.03)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#1E1B4B' }}>
                      {item.num}. {item.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#6B7280', fontWeight: 600, marginTop: 2 }}>
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    backgroundColor: '#F9FAFB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#9CA3AF',
                  }}
                >
                  <ArrowRight size={15} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ServicePurchaseDashboardPage;
