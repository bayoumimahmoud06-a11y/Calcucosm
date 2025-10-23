import React, { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import StatCard from './StatCard';
import { Material, Sale, Expense, Page, MaterialPurchase, Unit } from '../types';
import { getMaterialTotalQuantity } from '../utils';

interface DashboardProps {
    materials: Material[];
    sales: Sale[];
    expenses: Expense[];
    expiringSoonMaterials: {materialName: string, expiryDate: string, quantityRemaining: number, unit: Unit}[];
    lowStockMaterials: Material[];
    setCurrentPage: (page: Page) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ materials, sales, expenses, expiringSoonMaterials, lowStockMaterials, setCurrentPage }) => {
  
  const calculateInventoryValue = (type: 'Raw Material' | 'Packaging') => {
    return materials
      .filter(m => m.type === type)
      .reduce((totalValue, m) => {
        const materialValue = m.purchases.reduce((acc, p) => acc + p.quantityRemaining * p.unitCost, 0);
        return totalValue + materialValue;
      }, 0);
  };
  
  const rawMaterialValue = calculateInventoryValue('Raw Material');
  const packagingValue = calculateInventoryValue('Packaging');
  
  const totalSales = sales.reduce((acc, s) => acc + s.quantity * s.salePricePerUnit, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const profitLoss = totalSales - totalExpenses;

  const monthlyData = useMemo(() => {
    const dataByMonth: { [key: string]: { name: string, sales: number, expenses: number, profit: number } } = {};
    const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

    const currentYear = new Date().getFullYear();

    sales.forEach(item => {
        const date = new Date(item.saleDate);
        if (date.getFullYear() !== currentYear) return;
        const monthIndex = date.getMonth();
        const key = `${currentYear}-${monthIndex}`;
        if (!dataByMonth[key]) dataByMonth[key] = { name: monthNames[monthIndex], sales: 0, expenses: 0, profit: 0 };
        dataByMonth[key].sales += item.quantity * item.salePricePerUnit;
    });
    
    expenses.forEach(item => {
        const date = new Date(item.date);
        if (date.getFullYear() !== currentYear) return;
        const monthIndex = date.getMonth();
        const key = `${currentYear}-${monthIndex}`;
        if (!dataByMonth[key]) dataByMonth[key] = { name: monthNames[monthIndex], sales: 0, expenses: 0, profit: 0 };
        dataByMonth[key].expenses += item.amount;
    });

    return Object.values(dataByMonth)
      .map(month => ({ ...month, profit: month.sales - month.expenses }))
      .sort((a,b) => monthNames.indexOf(a.name) - monthNames.indexOf(b.name));

  }, [sales, expenses]);
  
  const currentMonthExpenseData = useMemo(() => {
    const dataByCategory: { [key: string]: number } = {};
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    expenses
      .filter(e => {
        const expenseDate = new Date(e.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
      })
      .forEach(e => {
        if (!dataByCategory[e.category]) {
          dataByCategory[e.category] = 0;
        }
        dataByCategory[e.category] += e.amount;
      });

    return Object.entries(dataByCategory).map(([name, value]) => ({ name, value }));
  }, [expenses]);
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF1943', '#4CAF50', '#F44336'];


  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="قيمة المواد الخام" value={`${rawMaterialValue.toFixed(2)} ج.م`} color="bg-blue-100 text-blue-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 '""' 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>} />
        <StatCard title="قيمة مواد التعبئة" value={`${packagingValue.toFixed(2)} ج.م`} color="bg-green-100 text-green-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>} />
        <StatCard title="إجمالي المبيعات" value={`${totalSales.toFixed(2)} ج.م`} color="bg-yellow-100 text-yellow-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
        <StatCard title="الربح / الخسارة" value={`${profitLoss.toFixed(2)} ج.م`} color={profitLoss > 0 ? 'bg-indigo-100 text-indigo-600' : 'bg-red-100 text-red-600'} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-gray-700 mb-4">نظرة عامة شهرية (العام الحالي)</h3>
            <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => `${value.toFixed(2)} ج.م`} />
                <Legend />
                <Bar dataKey="sales" fill="#8884d8" name="مبيعات" />
                <Bar dataKey="expenses" fill="#82ca9d" name="مصروفات" />
                <Bar dataKey="profit" fill="#ffc658" name="ربح" />
            </BarChart>
            </ResponsiveContainer>
        </div>
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-gray-700 mb-4">مصروفات الشهر الحالي</h3>
            {currentMonthExpenseData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={currentMonthExpenseData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                        >
                            {currentMonthExpenseData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value.toFixed(2)} ج.م`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-[300px]">
                    <p className="text-gray-500">لا توجد مصروفات مسجلة لهذا الشهر.</p>
                </div>
            )}
        </div>
      </div>
      
      {/* Notifications and Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-bold text-gray-700 mb-4">تنبيهات</h3>
          <div className="space-y-3">
            {lowStockMaterials.length === 0 && expiringSoonMaterials.length === 0 && <p className="text-gray-500">لا توجد تنبيهات حالياً.</p>}
            {lowStockMaterials.map(m => {
              const totalQuantity = getMaterialTotalQuantity(m);
              return (
                <div key={m.id} className="flex items-start bg-yellow-50 p-3 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  <div className="ms-3 text-sm text-yellow-800">
                     <p className="font-bold">{m.name}</p>
                     <p>مخزون منخفض. الحالي: <span className="font-semibold">{totalQuantity} {m.unit}</span> / الحد: <span className="font-semibold">{m.lowStockThreshold} {m.unit}</span></p>
                  </div>
                </div>
              )
            })}
            {expiringSoonMaterials.map((m, index) => (
              <div key={index} className="flex items-start bg-red-50 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <div className="ms-3 text-sm text-red-800">
                  <p className="font-bold">{m.materialName}</p>
                  <p>
                    ينتهي في <span className="font-semibold">{m.expiryDate}</span>. الكمية المتبقية: <span className="font-semibold">{m.quantityRemaining} {m.unit}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h3 className="text-xl font-bold text-gray-700 mb-4">روابط سريعة</h3>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => setCurrentPage('Materials')} className="bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors">إضافة مادة</button>
            <button onClick={() => setCurrentPage('Recipes')} className="bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors">إضافة وصفة</button>
            <button onClick={() => setCurrentPage('Production')} className="bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors">إضافة دفعة إنتاج</button>
            <button onClick={() => setCurrentPage('Sales')} className="bg-teal-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-600 transition-colors">تسجيل بيع</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;