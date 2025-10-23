import React, { useState, useMemo, useEffect } from 'react';
import { Recipe, Material, Unit, RecipeMaterial, CostingMethod, MaterialPurchase } from '../types';
import ConfirmationModal from './ConfirmationModal';
import { getMaterialAverageCost } from '../utils';

interface RecipesProps {
  recipes: Recipe[];
  materials: Material[];
  onAddRecipe: (recipe: Omit<Recipe, 'id'>) => void;
  onUpdateRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
}

const Recipes: React.FC<RecipesProps> = ({ recipes, materials, onAddRecipe, onUpdateRecipe, onDeleteRecipe }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<string | null>(null);
  const [viewSellingPrice, setViewSellingPrice] = useState(0);
  const [costingMethod, setCostingMethod] = useState<CostingMethod>('FIFO');

  const initialFormState = {
    name: '',
    unitOutput: 1,
    outputUnit: Unit.PIECE,
    rawMaterials: [],
    packagingMaterials: [],
    notes: ''
  };
  const [formData, setFormData] = useState<Omit<Recipe, 'id'>>(initialFormState);

  useEffect(() => {
    if (selectedRecipe) {
      setViewSellingPrice(0); // Reset on new recipe view
    }
  }, [selectedRecipe]);

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const calculateRecipeCost = (
    recipeMaterials: RecipeMaterial[],
    allMaterials: Material[],
    method: CostingMethod
  ) => {
    return recipeMaterials.reduce((acc, item) => {
        const material = allMaterials.find(m => m.id === item.materialId);
        if (!material) return acc;
        
        let itemCost = 0;
        if (method === 'Average') {
            itemCost = item.quantity * getMaterialAverageCost(material);
        } else { // FIFO or LIFO simulation
            const purchases = [...material.purchases].sort((a, b) => {
                const dateA = new Date(a.purchaseDate).getTime();
                const dateB = new Date(b.purchaseDate).getTime();
                return method === 'FIFO' ? dateA - dateB : dateB - dateA;
            });
            
            let remainingQty = item.quantity;
            for (const purchase of purchases) {
                if (remainingQty <= 0) break;
                const qtyToUse = Math.min(remainingQty, purchase.quantityRemaining);
                itemCost += qtyToUse * purchase.unitCost;
                remainingQty -= qtyToUse;
            }
        }
        return acc + itemCost;
      }, 0);
  };

  const calculateDetailedRecipeCost = (
    recipe: Recipe,
    allMaterials: Material[],
    method: CostingMethod
  ) => {
    const rawMaterialCost = calculateRecipeCost(recipe.rawMaterials, allMaterials, method);
    const packagingMaterialCost = calculateRecipeCost(recipe.packagingMaterials, allMaterials, method);
    const totalCost = rawMaterialCost + packagingMaterialCost;
    return { rawMaterialCost, packagingMaterialCost, totalCost };
  }
  
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentRecipe(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (recipe: Recipe) => {
    setIsEditing(true);
    setCurrentRecipe(recipe);
    setFormData({
        name: recipe.name,
        unitOutput: recipe.unitOutput,
        outputUnit: recipe.outputUnit,
        rawMaterials: [...recipe.rawMaterials],
        packagingMaterials: [...recipe.packagingMaterials],
        notes: recipe.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleViewRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
  };

  const handleSave = () => {
    if (!formData.name.trim() || formData.unitOutput <= 0) {
      alert("يرجى ملء اسم الوصفة وكمية الإنتاج.");
      return;
    }
    
    if (isEditing && currentRecipe) {
        onUpdateRecipe({ ...currentRecipe, ...formData });
        showSuccessMessage('تم تحديث الوصفة بنجاح!');
    } else {
        onAddRecipe(formData);
        showSuccessMessage('تمت إضافة الوصفة بنجاح!');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setRecipeToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (recipeToDelete) {
      onDeleteRecipe(recipeToDelete);
      showSuccessMessage('تم حذف الوصفة بنجاح.');
      if (selectedRecipe?.id === recipeToDelete) {
        setSelectedRecipe(null);
      }
    }
    setIsConfirmModalOpen(false);
    setRecipeToDelete(null);
  };
  
  const getMaterialName = (id: string) => materials.find(m => m.id === id)?.name || 'Unknown';
  
  const handleMaterialChange = (index: number, field: 'materialId' | 'quantity', value: string, type: 'raw' | 'packaging') => {
    const list = type === 'raw' ? [...formData.rawMaterials] : [...formData.packagingMaterials];
    const updatedItem = { ...list[index], [field]: field === 'quantity' ? Number(value) : value };
    list[index] = updatedItem;
    if (type === 'raw') {
      setFormData({ ...formData, rawMaterials: list });
    } else {
      setFormData({ ...formData, packagingMaterials: list });
    }
  };

  const addMaterialField = (type: 'raw' | 'packaging') => {
    const availableMaterials = materials.filter(m => m.type === (type === 'raw' ? 'Raw Material' : 'Packaging'));
    if (availableMaterials.length === 0) {
        alert(`لا توجد مواد ${type === 'raw' ? 'خام' : 'تعبئة'} متاحة. يرجى إضافتها أولاً.`);
        return;
    }

    const newItem = { materialId: availableMaterials[0].id, quantity: 0 };
    if (type === 'raw') {
      setFormData({ ...formData, rawMaterials: [...formData.rawMaterials, newItem] });
    } else {
      setFormData({ ...formData, packagingMaterials: [...formData.packagingMaterials, newItem] });
    }
  };
  
  const removeMaterialField = (index: number, type: 'raw' | 'packaging') => {
     if (type === 'raw') {
      setFormData({ ...formData, rawMaterials: formData.rawMaterials.filter((_, i) => i !== index) });
    } else {
      setFormData({ ...formData, packagingMaterials: formData.packagingMaterials.filter((_, i) => i !== index) });
    }
  };

  const costSummaryForEditor = useMemo(() => {
    if (!isModalOpen) return { rawMaterialCost: 0, packagingMaterialCost: 0, totalCost: 0 };
    // FIX: Added a temporary 'id' to satisfy the 'Recipe' type for cost calculation, as it's not used in the calculation logic.
    const recipeData = { ...initialFormState, ...formData, id: 'temp-for-calc' };
    return calculateDetailedRecipeCost(recipeData, materials, 'Average'); // Editor always uses Average for simplicity
  }, [formData, isModalOpen, materials]);

  const { rawMaterialCost, packagingMaterialCost, totalCost } = selectedRecipe 
    ? calculateDetailedRecipeCost(selectedRecipe, materials, costingMethod)
    : { rawMaterialCost: 0, packagingMaterialCost: 0, totalCost: 0 };

  const profit = viewSellingPrice - totalCost;
  const margin = viewSellingPrice > 0 ? (profit / viewSellingPrice) * 100 : 0;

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
          <h3 className="text-xl font-bold text-gray-700">الوصفات</h3>
          <button onClick={handleOpenAddModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            إضافة وصفة جديدة
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map(recipe => (
            <div key={recipe.id} className="bg-gray-50 p-4 rounded-lg shadow-sm border flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-lg text-teal-700">{recipe.name}</h4>
                <p className="text-sm text-gray-500">الإنتاج: {recipe.unitOutput} {recipe.outputUnit}</p>
                <div className="mt-2 pt-2 border-t">
                    <p className="text-xs font-semibold text-gray-600">المكونات الرئيسية:</p>
                    <ul className="text-xs list-disc pr-4 text-gray-600">
                      {recipe.rawMaterials.slice(0, 3).map(m => <li key={m.materialId}>{getMaterialName(m.materialId)}</li>)}
                      {recipe.rawMaterials.length > 3 && <li>...والمزيد</li>}
                    </ul>
                </div>
              </div>
              <div className="flex justify-between items-center mt-3">
                <button onClick={() => handleViewRecipe(recipe)} className="text-sm text-teal-600 font-semibold hover:underline">عرض التفاصيل</button>
                <div className="flex items-center">
                  <button onClick={() => handleOpenEditModal(recipe)} className="text-blue-600 hover:underline mx-2 text-sm font-medium">تعديل</button>
                  <button onClick={() => handleDelete(recipe.id)} className="text-red-600 hover:underline text-sm font-medium">حذف</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setSelectedRecipe(null)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{selectedRecipe.name}</h2>
              <div className="space-y-4">
                  <div>
                      <h4 className="font-semibold text-gray-700">المواد الخام:</h4>
                      <ul>{selectedRecipe.rawMaterials.map(m => <li key={m.materialId}>{getMaterialName(m.materialId)}: {m.quantity}</li>)}</ul>
                  </div>
                  <div>
                      <h4 className="font-semibold text-gray-700">مواد التعبئة:</h4>
                      <ul>{selectedRecipe.packagingMaterials.map(m => <li key={m.materialId}>{getMaterialName(m.materialId)}: {m.quantity}</li>)}</ul>
                  </div>
                  {selectedRecipe.notes && <div><h4 className="font-semibold text-gray-700">ملاحظات:</h4><p>{selectedRecipe.notes}</p></div>}
              </div>

              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-gray-700">تحليل التكلفة (للوحدة):</h4>
                    <select value={costingMethod} onChange={e => setCostingMethod(e.target.value as CostingMethod)} className="text-sm border-gray-300 rounded-md shadow-sm">
                        <option value="FIFO">FIFO (الوارد أولاً يصرف أولاً)</option>
                        <option value="LIFO">LIFO (الوارد أخيراً يصرف أولاً)</option>
                        <option value="Average">المتوسط المرجح</option>
                    </select>
                </div>
                <div className="text-sm space-y-1 bg-gray-50 p-3 rounded-md">
                    <div className="flex justify-between"><span>تكلفة المواد الخام:</span> <span className="font-medium">{rawMaterialCost.toFixed(2)} ج.م</span></div>
                    <div className="flex justify-between"><span>تكلفة التعبئة:</span> <span className="font-medium">{packagingMaterialCost.toFixed(2)} ج.м</span></div>
                    <div className="flex justify-between font-bold text-base border-t mt-2 pt-2"><span>التكلفة الإجمالية للوحدة:</span> <span>{totalCost.toFixed(2)} ج.м</span></div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t space-y-2">
                <h4 className="font-semibold text-gray-700">تقدير الربحية:</h4>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">أدخل سعر البيع المقترح</label>
                    <input 
                        type="number" 
                        value={viewSellingPrice > 0 ? viewSellingPrice : ''} 
                        onChange={e => setViewSellingPrice(Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full p-2 border rounded-md"
                    />
                </div>
                {viewSellingPrice > 0 && (
                    <div className="text-sm space-y-1 mt-2">
                        <div className={`flex justify-between font-bold text-base p-2 rounded-md ${profit >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            <span>الربح المقدر للوحدة:</span> 
                            <span>{profit.toFixed(2)} ج.м</span>
                        </div>
                        <div className={`flex justify-between font-bold text-base p-2 rounded-md ${margin >= 0 ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                            <span>هامش الربح:</span> 
                            <span>{margin.toFixed(2)}%</span>
                        </div>
                    </div>
                )}
              </div>

              <div className="flex justify-end pt-6"><button onClick={() => setSelectedRecipe(null)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إغلاق</button></div>
          </div>
        </div>
      )}
      
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditing ? 'تعديل الوصفة' : 'إضافة وصفة جديدة'}</h2>
              {/* Form fields */}
              <div className="space-y-4">
                 <input type="text" placeholder="اسم الوصفة" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-md" />
                 <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="كمية الإنتاج" min="1" value={formData.unitOutput} onChange={e => setFormData({...formData, unitOutput: Number(e.target.value)})} className="w-full p-2 border rounded-md" />
                    <select value={formData.outputUnit} onChange={e => setFormData({...formData, outputUnit: e.target.value as Unit})} className="w-full p-2 border rounded-md">
                        {Object.values(Unit).map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                 </div>
                 
                 {/* Raw Materials */}
                 <div className="p-4 border rounded-md">
                    <h4 className="font-semibold mb-2">المواد الخام</h4>
                    {formData.rawMaterials.map((item, index) => (
                        <div key={index} className="flex gap-2 items-center mb-2">
                           <select value={item.materialId} onChange={e => handleMaterialChange(index, 'materialId', e.target.value, 'raw')} className="flex-1 p-2 border rounded-md">
                                {materials.filter(m => m.type === 'Raw Material').map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                           </select>
                           <input type="number" placeholder="الكمية" value={item.quantity} onChange={e => handleMaterialChange(index, 'quantity', e.target.value, 'raw')} className="w-24 p-2 border rounded-md" />
                           <button onClick={() => removeMaterialField(index, 'raw')} className="text-red-500 p-2">X</button>
                        </div>
                    ))}
                    <button onClick={() => addMaterialField('raw')} className="text-sm text-teal-600">+ إضافة مادة خام</button>
                 </div>
                 
                 {/* Packaging Materials */}
                 <div className="p-4 border rounded-md">
                    <h4 className="font-semibold mb-2">مواد التعبئة</h4>
                    {formData.packagingMaterials.map((item, index) => (
                        <div key={index} className="flex gap-2 items-center mb-2">
                           <select value={item.materialId} onChange={e => handleMaterialChange(index, 'materialId', e.target.value, 'packaging')} className="flex-1 p-2 border rounded-md">
                                {materials.filter(m => m.type === 'Packaging').map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                           </select>
                           <input type="number" placeholder="الكمية" value={item.quantity} onChange={e => handleMaterialChange(index, 'quantity', e.target.value, 'packaging')} className="w-24 p-2 border rounded-md" />
                           <button onClick={() => removeMaterialField(index, 'packaging')} className="text-red-500 p-2">X</button>
                        </div>
                    ))}
                    <button onClick={() => addMaterialField('packaging')} className="text-sm text-teal-600">+ إضافة مادة تعبئة</button>
                 </div>
                 
                 <textarea placeholder="ملاحظات (اختياري)" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full p-2 border rounded-md" rows={3}></textarea>

                 <div className="p-4 border rounded-md bg-gray-50 mt-4">
                    <h4 className="font-semibold mb-2 text-gray-700">ملخص التكلفة (للوحدة - حسب المتوسط)</h4>
                    <div className="space-y-1 text-sm">
                        <div className="flex justify-between"><span>تكلفة المواد الخام:</span> <span className="font-medium">{costSummaryForEditor.rawMaterialCost.toFixed(2)} ج.م</span></div>
                        <div className="flex justify-between"><span>تكلفة التعبئة:</span> <span className="font-medium">{costSummaryForEditor.packagingMaterialCost.toFixed(2)} ج.م</span></div>
                        <div className="flex justify-between border-t pt-1 mt-1 font-bold"><span>التكلفة الإجمالية:</span> <span>{costSummaryForEditor.totalCost.toFixed(2)} ج.м</span></div>
                    </div>
                </div>

              </div>
              <div className="flex justify-end gap-4 pt-6 mt-4 border-t">
                 <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
                 <button type="button" onClick={handleSave} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">{isEditing ? 'حفظ التعديلات' : 'حفظ الوصفة'}</button>
              </div>
            </div>
        </div>
      )}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف الوصفة"
        message="هل أنت متأكد من رغبتك في حذف هذه الوصفة؟ سيؤثر هذا على أي دفعات إنتاج مرتبطة بها."
      />
    </div>
  );
};

export default Recipes;