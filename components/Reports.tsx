import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatCard from './StatCard';
import { Sale, Expense, ProductionBatch, Recipe, Giveaway } from '../types';

interface ReportsProps {
  sales: Sale[];
  expenses: Expense[];
  batches: ProductionBatch[];
  recipes: Recipe[];
  giveaways: Giveaway[];
}

const Reports: React.FC<ReportsProps> = ({ sales, expenses, batches, recipes, giveaways }) => {

  const analytics = useMemo(() => {
    const totalRevenue = sales.reduce((acc, s) => acc + s.quantity * s.salePricePerUnit, 0);

    const costOfGoodsSold = sales.reduce((acc, s) => {
      const batch = batches.find(b => b.id === s.batchId);
      const cost = batch ? s.quantity * batch.costPerUnit : 0;
      return acc + cost;
    }, 0);
    
    const grossProfit = totalRevenue - costOfGoodsSold;

    const generalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

    const giveawaysCost = giveaways.reduce((acc, g) => {
        const batch = batches.find(b => b.id === g.batchId);
        const cost = batch ? g.quantity * batch.costPerUnit : 0;
        return acc + cost;
    }, 0);

    const totalExpenses = generalExpenses + giveawaysCost;
    
    const netProfit = grossProfit - totalExpenses;

    return {
      totalRevenue,
      costOfGoodsSold,
      grossProfit,
      generalExpenses,
      giveawaysCost,
      totalExpenses,
      netProfit,
    };
  }, [sales, expenses, batches, giveaways]);
  
  const expenseChartData = useMemo(() => {
    const dataByCategory: { [key: string]: number } = {};
    
    expenses.forEach(e => {
        if (!dataByCategory[e.category]) {
            dataByCategory[e.category] = 0;
        }
        dataByCategory[e.category] += e.amount;
    });

    if (analytics.giveawaysCost > 0) {
        const giveawaysCategory = 'هدايا وعينات (تسويق)';
        if (!dataByCategory[giveawaysCategory]) {
            dataByCategory[giveawaysCategory] = 0;
        }
        dataByCategory[giveawaysCategory] += analytics.giveawaysCost;
    }

    return Object.entries(dataByCategory).map(([name, value]) => ({ name, value }));
  }, [expenses, analytics.giveawaysCost]);
  
  const dailySalesSummary = useMemo(() => {
    const summary: { [date: string]: number } = {};
    sales.forEach(sale => {
        const revenue = sale.quantity * sale.salePricePerUnit;
        if (summary[sale.saleDate]) {
            summary[sale.saleDate] += revenue;
        } else {
            summary[sale.saleDate] = revenue;
        }
    });

    return Object.entries(summary)
        .map(([date, totalRevenue]) => ({ date, totalRevenue }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sales]);

  const detailedSalesData = useMemo(() => {
    return sales.map(sale => {
        const batch = batches.find(b => b.id === sale.batchId);
        const recipe = batch ? recipes.find(r => r.id === batch.recipeId) : null;
        
        const productName = recipe ? recipe.name : 'منتج غير معروف';
        const batchCode = batch ? batch.batchCode : '---';
        const costPerUnit = batch ? batch.costPerUnit : 0;
        
        const totalRevenue = sale.quantity * sale.salePricePerUnit;
        const totalCost = sale.quantity * costPerUnit;
        const profit = totalRevenue - totalCost;

        return {
            ...sale,
            productName,
            batchCode,
            costPerUnit,
            totalRevenue,
            totalCost,
            profit,
        };
    }).sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());
  }, [sales, batches, recipes]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF1943', '#4CAF50', '#F44336'];
  const formatCurrency = (amount: number) => `${amount.toFixed(2)} ج.م`;
  
  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="إجمالي الإيرادات" value={formatCurrency(analytics.totalRevenue)} color="bg-blue-100 text-blue-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
        <StatCard title="تكلفة البضاعة المباعة" value={formatCurrency(analytics.costOfGoodsSold)} color="bg-yellow-100 text-yellow-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10m16-10v10M4 14h16M4 10h16M9 4h6" /></svg>} />
        <StatCard title="إجمالي المصروفات" value={formatCurrency(analytics.totalExpenses)} color="bg-red-100 text-red-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 4h.01M18 13V5a2 2 0 00-2-2H8a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h1a2 2 0 002-2z" /></svg>} />
        <StatCard title="صافي الربح / الخسارة" value={formatCurrency(analytics.netProfit)} color={analytics.netProfit >= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P&L Table */}
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-gray-700 mb-4">تقرير الأرباح والخسائر</h3>
            <div className="space-y-2 text-base">
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="font-semibold text-gray-600">إجمالي الإيرادات</span>
                    <span className="font-bold text-lg text-green-600">{formatCurrency(analytics.totalRevenue)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="font-semibold text-gray-600">(-) تكلفة البضاعة المباعة (COGS)</span>
                    <span className="font-bold text-lg text-red-600">{formatCurrency(analytics.costOfGoodsSold)}</span>
                </div>
                <div className="flex justify-between items-center py-3 bg-gray-50 rounded-md px-2 my-2">
                    <span className="font-bold text-gray-800 text-lg">= إجمالي الربح</span>
                    <span className={`font-extrabold text-xl ${analytics.grossProfit >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatCurrency(analytics.grossProfit)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="font-semibold text-gray-600">(-) المصروفات العامة</span>
                    <span className="font-bold text-lg text-red-600">{formatCurrency(analytics.generalExpenses)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                    <span className="font-semibold text-gray-600">(-) تكلفة الهدايا والعينات (تسويق)</span>
                    <span className="font-bold text-lg text-red-600">{formatCurrency(analytics.giveawaysCost)}</span>
                </div>
                <div className="flex justify-between items-center py-3 bg-gray-100 rounded-md px-2 border-t-2 border-gray-300 mt-4">
                    <span className="font-bold text-gray-900 text-xl">= صافي الربح / الخسارة</span>
                    <span className={`font-extrabold text-2xl ${analytics.netProfit >= 0 ? 'text-green-800' : 'text-red-800'}`}>{formatCurrency(analytics.netProfit)}</span>
                </div>
            </div>
        </div>


        {/* Expense Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-gray-700 mb-4">تحليل المصروفات</h3>
            {expenseChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                        <Pie
                            data={expenseChartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                            nameKey="name"
                        >
                            {expenseChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-[400px]">
                    <p className="text-gray-500">لا توجد مصروفات مسجلة لعرضها.</p>
                </div>
            )}
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-gray-700 mb-4">تقارير المبيعات</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-1">
            <h4 className="font-semibold text-gray-600 mb-2">ملخص المبيعات اليومي</h4>
            <div className="overflow-auto max-h-96 border rounded-lg">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="p-2 font-semibold text-xs text-gray-600">التاريخ</th>
                    <th className="p-2 font-semibold text-xs text-gray-600">إجمالي الإيرادات</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {dailySalesSummary.map(({ date, totalRevenue }) => (
                    <tr key={date}>
                      <td className="p-2">{date}</td>
                      <td className="p-2 font-medium">{formatCurrency(totalRevenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="lg:col-span-2">
            <h4 className="font-semibold text-gray-600 mb-2">تفاصيل ربحية المبيعات</h4>
            <div className="overflow-auto max-h-96 border rounded-lg">
              <table className="w-full text-right text-sm">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="p-2 font-semibold text-xs text-gray-600">المنتج (الدفعة)</th>
                    <th className="p-2 font-semibold text-xs text-gray-600">الكمية</th>
                    <th className="p-2 font-semibold text-xs text-gray-600">الإيراد</th>
                    <th className="p-2 font-semibold text-xs text-gray-600">التكلفة</th>
                    <th className="p-2 font-semibold text-xs text-gray-600">الربح</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {detailedSalesData.map(sale => (
                    <tr key={sale.id}>
                      <td className="p-2">
                          <div>{sale.productName}</div>
                          <div className="text-xs text-gray-500">{sale.batchCode} - {sale.saleDate}</div>
                      </td>
                      <td className="p-2">{sale.quantity}</td>
                      <td className="p-2 text-green-600">{formatCurrency(sale.totalRevenue)}</td>
                      <td className="p-2 text-red-600">({formatCurrency(sale.totalCost)})</td>
                      <td className={`p-2 font-bold ${sale.profit >= 0 ? 'text-blue-700' : 'text-red-700'}`}>{formatCurrency(sale.profit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Reports;