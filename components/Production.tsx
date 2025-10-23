import React, { useState, useMemo, useEffect } from 'react';
import { ProductionBatch, Recipe, Material } from '../types';
import { getMaterialTotalQuantity, getMaterialAverageCost } from '../utils';

interface ProductionProps {
  batches: ProductionBatch[];
  recipes: Recipe[];
  materials: Material[];
  onProduceBatch: (data: { recipeId: string; producedQuantity: number; productionDate: string }) => { success: boolean; message: string };
}

interface PreviewData {
  requiredMaterials: {
    id: string;
    name: string;
    required: number;
    available: number;
    unit: string;
    hasStock: boolean;
  }[];
  totalCost: number;
  costPerUnit: number;
}

const Production: React.FC<ProductionProps> = ({ batches, recipes, materials, onProduceBatch }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Modal form state
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [producedQuantity, setProducedQuantity] = useState(1);
  const [productionDate, setProductionDate] = useState(new Date().toISOString().split('T')[0]);

  const [preview, setPreview] = useState<PreviewData | null>(null);

  useEffect(() => {
    if (!selectedRecipeId) {
      setPreview(null);
      return;
    }

    const recipe = recipes.find(r => r.id === selectedRecipeId);
    if (!recipe) return;

    const requiredItems = [
      ...recipe.rawMaterials,
      ...recipe.packagingMaterials
    ];

    const previewData: PreviewData['requiredMaterials'] = requiredItems.map(req => {
      const material = materials.find(m => m.id === req.materialId);
      const available = material ? getMaterialTotalQuantity(material) : 0;
      const required = req.quantity * producedQuantity;
      return {
        id: req.materialId,
        name: material?.name || 'Unknown',
        required: required,
        available: available,
        unit: material?.unit || '',
        hasStock: available >= required
      };
    });
    
    const totalCost = requiredItems.reduce((acc, req) => {
        const material = materials.find(m => m.id === req.materialId);
        if (!material) return acc;
        const averageCost = getMaterialAverageCost(material);
        return acc + (req.quantity * producedQuantity * averageCost);
    }, 0);

    setPreview({
        requiredMaterials: previewData,
        totalCost: totalCost,
        costPerUnit: producedQuantity > 0 ? totalCost / producedQuantity : 0,
    });

  }, [selectedRecipeId, producedQuantity, recipes, materials]);
  
  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  const showErrorMessage = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => setErrorMessage(''), 4000);
  };

  const handleOpenModal = () => {
    setSelectedRecipeId(recipes[0]?.id || '');
    setProducedQuantity(1);
    setProductionDate(new Date().toISOString().split('T')[0]);
    setPreview(null);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const result = onProduceBatch({
      recipeId: selectedRecipeId,
      producedQuantity,
      productionDate
    });

    if (result.success) {
      showSuccessMessage(result.message);
      setIsModalOpen(false);
    } else {
      showErrorMessage(result.message);
    }
  };

  const canProduce = preview && preview.requiredMaterials.every(m => m.hasStock) && producedQuantity > 0;
  const getRecipeNameById = (id: string) => recipes.find(r => r.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
       {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md shadow-sm" role="alert">
          <p className="font-bold">نجاح</p>
          <p>{successMessage}</p>
        </div>
      )}
       {errorMessage && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded-md shadow-sm" role="alert">
          <p className="font-bold">خطأ</p>
          <p>{errorMessage}</p>
        </div>
      )}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-700">دفعات الإنتاج</h3>
          <button onClick={handleOpenModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            إنشاء دفعة جديدة
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">كود الدفعة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الوصفة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الكمية المنتجة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">المخزون المتبقي</th>
                <th className="p-3 font-semibold text-sm text-gray-600">تاريخ الإنتاج</th>
                <th className="p-3 font-semibold text-sm text-gray-600">التكلفة الإجمالية</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((batch) => (
                <tr key={batch.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{batch.batchCode}</td>
                  <td className="p-3">{getRecipeNameById(batch.recipeId)}</td>
                  <td className="p-3">{batch.producedQuantity}</td>
                  <td className="p-3">{batch.stock}</td>
                  <td className="p-3">{batch.productionDate}</td>
                  <td className="p-3">{batch.totalCost.toFixed(2)} ج.م</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl" onClick={(e) => e.stopPropagation()} dir="rtl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">إنشاء دفعة إنتاج جديدة</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Form Section */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">الوصفة</label>
                            <select value={selectedRecipeId} onChange={e => setSelectedRecipeId(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                                <option value="" disabled>اختر وصفة...</option>
                                {recipes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">عدد الوحدات المنتجة</label>
                            <input type="number" min="1" value={producedQuantity} onChange={e => setProducedQuantity(Math.max(1, parseInt(e.target.value)))} className="w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإنتاج</label>
                            <input type="date" value={productionDate} onChange={e => setProductionDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" />
                        </div>
                    </div>

                    {/* Preview Section */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-700 mb-3 border-b pb-2">ملخص الإنتاج</h3>
                        {preview ? (
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-600">المواد المطلوبة:</h4>
                                    <ul className="text-sm space-y-1 mt-1 max-h-32 overflow-y-auto pr-2">
                                        {preview.requiredMaterials.map(m => (
                                            <li key={m.id} className={`flex justify-between ${m.hasStock ? 'text-gray-800' : 'text-red-600 font-bold'}`}>
                                                <span>{m.name}</span>
                                                <span>{m.required.toFixed(2)} {m.unit}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="border-t pt-2 space-y-2">
                                     <div className="flex justify-between font-semibold">
                                        <span>التكلفة التقديرية للدفعة:</span>
                                        <span>{preview.totalCost.toFixed(2)} ج.م</span>
                                    </div>
                                    <div className="flex justify-between font-semibold">
                                        <span>التكلفة التقديرية للوحدة:</span>
                                        <span>{preview.costPerUnit.toFixed(2)} ج.م</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">اختر وصفة لعرض الملخص.</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-6 mt-4 border-t">
                    <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
                    <button type="button" onClick={handleSave} disabled={!canProduce} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600 disabled:bg-gray-400 disabled:cursor-not-allowed">
                        {canProduce ? 'تأكيد الإنتاج' : 'مخزون غير كاف'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Production;