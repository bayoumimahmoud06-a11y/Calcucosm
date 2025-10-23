import React, { useMemo } from 'react';
import { ProductionBatch, Recipe } from '../types';

interface FinishedProductsProps {
  batches: ProductionBatch[];
  recipes: Recipe[];
}

const FinishedProducts: React.FC<FinishedProductsProps> = ({ batches, recipes }) => {
  const getRecipeName = (recipeId: string): string => {
    return recipes.find(r => r.id === recipeId)?.name || 'وصفة غير معروفة';
  };

  const totalInventoryValue = useMemo(() => {
    return batches.reduce((acc, batch) => acc + batch.stock * batch.costPerUnit, 0);
  }, [batches]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center">
              <div className="p-4 rounded-full bg-indigo-100 text-indigo-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <div className="ms-4">
                  <p className="text-sm text-gray-500 font-medium">القيمة الإجمالية للمخزون الجاهز</p>
                  <p className="text-2xl font-bold text-gray-800">{totalInventoryValue.toFixed(2)} ج.م</p>
              </div>
          </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold text-gray-700 mb-4">مخزون المنتجات الجاهزة</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">اسم المنتج</th>
                <th className="p-3 font-semibold text-sm text-gray-600">كود الدفعة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">المخزون المتبقي</th>
                <th className="p-3 font-semibold text-sm text-gray-600">تكلفة الوحدة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">القيمة الإجمالية</th>
                <th className="p-3 font-semibold text-sm text-gray-600">تاريخ الإنتاج</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-semibold">{getRecipeName(batch.recipeId)}</td>
                  <td className="p-3">{batch.batchCode}</td>
                  <td className="p-3">{batch.stock}</td>
                  <td className="p-3">{batch.costPerUnit.toFixed(2)} ج.م</td>
                  <td className="p-3 font-medium">{(batch.stock * batch.costPerUnit).toFixed(2)} ج.م</td>
                  <td className="p-3">{batch.productionDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinishedProducts;