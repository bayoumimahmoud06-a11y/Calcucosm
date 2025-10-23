import React, { useState, useMemo } from 'react';
import { Giveaway, ProductionBatch, Recipe, GiveawayPurpose } from '../types';

interface GiveawaysProps {
  giveaways: Giveaway[];
  batches: ProductionBatch[];
  recipes: Recipe[];
  onRecordGiveaway: (giveaway: Omit<Giveaway, 'id'>) => void;
}

const Giveaways: React.FC<GiveawaysProps> = ({ giveaways, batches, recipes, onRecordGiveaway }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const initialGiveawayState = { batchId: '', quantity: 1, purpose: GiveawayPurpose.TEST, date: new Date().toISOString().split('T')[0] };
  const [newGiveaway, setNewGiveaway] = useState(initialGiveawayState);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof initialGiveawayState, string>>>({});

  const availableBatches = useMemo(() => batches.filter(b => b.stock > 0), [batches]);

  const getProductInfo = (batchId: string) => {
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return { name: 'Unknown', code: '', cost: 0 };
    const recipe = recipes.find(r => r.id === batch.recipeId);
    return {
      name: recipe?.name || 'Unknown Product',
      code: batch.batchCode,
      cost: batch.costPerUnit
    };
  };

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const handleOpenModal = () => {
    setNewGiveaway(initialGiveawayState);
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof typeof initialGiveawayState, string>> = {};
    const selectedBatch = batches.find(b => b.id === newGiveaway.batchId);

    if (!newGiveaway.batchId) newErrors.batchId = 'يجب اختيار منتج.';
    if (newGiveaway.quantity <= 0) newErrors.quantity = 'الكمية يجب أن تكون أكبر من صفر.';
    if (selectedBatch && newGiveaway.quantity > selectedBatch.stock) newErrors.quantity = `الكمية أكبر من المخزون المتاح (${selectedBatch.stock}).`;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onRecordGiveaway(newGiveaway);
    setIsModalOpen(false);
    showSuccessMessage('تم تسجيل الهدية/العينة بنجاح!');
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
          <h3 className="text-xl font-bold text-gray-700">الهدايا والعينات المجانية</h3>
          <button onClick={handleOpenModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            تسجيل هدية/عينة
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">المنتج (الدفعة)</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الكمية</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الغرض</th>
                <th className="p-3 font-semibold text-sm text-gray-600">التكلفة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {giveaways.map((giveaway) => {
                const { name, code, cost } = getProductInfo(giveaway.batchId);
                return (
                  <tr key={giveaway.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{name} ({code})</td>
                    <td className="p-3">{giveaway.quantity}</td>
                    <td className="p-3">{giveaway.purpose}</td>
                    <td className="p-3">{(giveaway.quantity * cost).toFixed(2)} ج.م</td>
                    <td className="p-3">{giveaway.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">تسجيل هدية/عينة جديدة</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المنتج (الدفعة)</label>
                <select 
                  value={newGiveaway.batchId} 
                  onChange={(e) => setNewGiveaway({...newGiveaway, batchId: e.target.value})}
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
                <input type="number" min="1" value={newGiveaway.quantity} onChange={(e) => setNewGiveaway({...newGiveaway, quantity: parseInt(e.target.value) || 1})} className={`w-full p-2 border rounded-md ${errors.quantity ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الغرض</label>
                <select 
                  value={newGiveaway.purpose} 
                  onChange={(e) => setNewGiveaway({...newGiveaway, purpose: e.target.value as GiveawayPurpose})}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  {Object.values(GiveawayPurpose).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
                <input type="date" value={newGiveaway.date} onChange={(e) => setNewGiveaway({...newGiveaway, date: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md" />
              </div>

            </div>
            <div className="flex justify-end gap-4 pt-6">
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
              <button type="button" onClick={handleSave} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">حفظ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Giveaways;