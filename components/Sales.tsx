import React, { useState, useMemo } from 'react';
import { Sale, ProductionBatch, Recipe } from '../types';

interface SalesProps {
  sales: Sale[];
  batches: ProductionBatch[];
  recipes: Recipe[];
  onRecordSale: (sale: Omit<Sale, 'id'>) => void;
}

const Sales: React.FC<SalesProps> = ({ sales, batches, recipes, onRecordSale }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const initialSaleState = { batchId: '', quantity: 1, salePricePerUnit: 0, saleDate: new Date().toISOString().split('T')[0] };
  const [newSale, setNewSale] = useState(initialSaleState);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof initialSaleState, string>>>({});

  const availableBatches = useMemo(() => batches.filter(b => b.stock > 0), [batches]);

  const getProductNameFromSale = (sale: Sale) => {
    const batch = batches.find(b => b.id === sale.batchId);
    if (batch) {
      const recipe = recipes.find(r => r.id === batch.recipeId);
      return recipe ? `${recipe.name} (${batch.batchCode})` : 'Unknown Product';
    }
    return 'Unknown Product';
  };

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const handleOpenModal = () => {
    setNewSale(initialSaleState);
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof typeof initialSaleState, string>> = {};
    const selectedBatch = batches.find(b => b.id === newSale.batchId);

    if (!newSale.batchId) newErrors.batchId = 'يجب اختيار منتج.';
    if (newSale.quantity <= 0) newErrors.quantity = 'الكمية يجب أن تكون أكبر من صفر.';
    if (selectedBatch && newSale.quantity > selectedBatch.stock) newErrors.quantity = `الكمية المطلوبة أكبر من المخزون المتاح (${selectedBatch.stock}).`;
    if (newSale.salePricePerUnit <= 0) newErrors.salePricePerUnit = 'سعر البيع يجب أن يكون أكبر من صفر.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveSale = () => {
    if (!validate()) return;
    onRecordSale(newSale);
    setIsModalOpen(false);
    showSuccessMessage('تم تسجيل عملية البيع بنجاح!');
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md shadow-sm" role="alert">
          <p className="font-bold">نجاح</p>
          <p>{successMessage}</p>
        </div>
      )}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-700">إدارة المبيعات</h3>
          <button onClick={handleOpenModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            تسجيل عملية بيع
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">المنتج (الدفعة)</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الكمية</th>
                <th className="p-3 font-semibold text-sm text-gray-600">سعر الوحدة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الإجمالي</th>
                <th className="p-3 font-semibold text-sm text-gray-600">تاريخ البيع</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{getProductNameFromSale(sale)}</td>
                  <td className="p-3">{sale.quantity}</td>
                  <td className="p-3">{sale.salePricePerUnit.toFixed(2)} ج.م</td>
                  <td className="p-3">{(sale.quantity * sale.salePricePerUnit).toFixed(2)} ج.م</td>
                  <td className="p-3">{sale.saleDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">تسجيل عملية بيع جديدة</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المنتج (الدفعة)</label>
                <select 
                  value={newSale.batchId} 
                  onChange={(e) => setNewSale({...newSale, batchId: e.target.value})}
                  className={`w-full p-2 border rounded-md ${errors.batchId ? 'border-red-500' : 'border-gray-300'}`}
                >
                  <option value="">اختر منتج...</option>
                  {availableBatches.map(batch => {
                    const recipe = recipes.find(r => r.id === batch.recipeId);
                    return (
                      <option key={batch.id} value={batch.id}>
                        {recipe?.name} ({batch.batchCode}) - متاح: {batch.stock}
                      </option>
                    )
                  })}
                </select>
                {errors.batchId && <p className="text-red-500 text-xs mt-1">{errors.batchId}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
                  <input type="number" min="1" value={newSale.quantity} onChange={(e) => setNewSale({...newSale, quantity: parseInt(e.target.value)})} className={`w-full p-2 border rounded-md ${errors.quantity ? 'border-red-500' : 'border-gray-300'}`} />
                  {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">سعر الوحدة</label>
                  <input type="number" step="0.01" value={newSale.salePricePerUnit > 0 ? newSale.salePricePerUnit : ''} onChange={(e) => setNewSale({...newSale, salePricePerUnit: parseFloat(e.target.value) || 0})} className={`w-full p-2 border rounded-md ${errors.salePricePerUnit ? 'border-red-500' : 'border-gray-300'}`} />
                  {errors.salePricePerUnit && <p className="text-red-500 text-xs mt-1">{errors.salePricePerUnit}</p>}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ البيع</label>
                <input type="date" value={newSale.saleDate} onChange={(e) => setNewSale({...newSale, saleDate: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md" />
              </div>

            </div>
            <div className="flex justify-end gap-4 pt-6">
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
              <button type="button" onClick={handleSaveSale} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">حفظ البيع</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;