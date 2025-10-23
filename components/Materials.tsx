import React, { useState, useMemo } from 'react';
import { Material, Supplier, MaterialType, Unit, MaterialMovement, MaterialPurchase } from '../types';
import ConfirmationModal from './ConfirmationModal';
import MaterialMovementModal from './MaterialMovementModal';
import { getMaterialTotalQuantity, getMaterialAverageCost } from '../utils';

interface MaterialsProps {
  materials: Material[];
  suppliers: Supplier[];
  materialMovements: MaterialMovement[];
  onAdd: (materialData: Omit<Material, 'id' | 'purchases'>, firstPurchase: Omit<MaterialPurchase, 'id' | 'quantityRemaining'>) => void;
  onUpdate: (material: Pick<Material, 'id' | 'name' | 'lowStockThreshold'>) => void;
  onDelete: (id: string) => void;
  onAddMovement: (movement: Omit<MaterialMovement, 'id'>) => void;
  onAddPurchase: (materialId: string, purchase: Omit<MaterialPurchase, 'id' | 'quantityRemaining'>) => void;
}

const isPurchaseExpiringSoon = (purchase: MaterialPurchase, days: number): boolean => {
    if (!purchase.expiryDate) return false;
    const today = new Date();
    const threshold = new Date();
    threshold.setDate(today.getDate() + days);
    const expiryDate = new Date(purchase.expiryDate);
    // Set time to 0 to compare dates only
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);

    return expiryDate <= threshold && expiryDate >= today;
};


const CostHistoryModal: React.FC<{
    material: Material;
    suppliers: Supplier[];
    onClose: () => void;
    onAddPurchase: (materialId: string, purchase: Omit<MaterialPurchase, 'id' | 'quantityRemaining'>) => void;
}> = ({ material, suppliers, onClose, onAddPurchase }) => {
    const [isAddPurchaseOpen, setIsAddPurchaseOpen] = useState(false);
    const initialPurchaseState = {
        supplierId: suppliers[0]?.id || '',
        purchaseDate: new Date().toISOString().split('T')[0],
        quantityPurchased: 0,
        unitCost: 0,
        expiryDate: '',
    };
    const [newPurchase, setNewPurchase] = useState(initialPurchaseState);

    const handleSavePurchase = () => {
        if (newPurchase.quantityPurchased <= 0 || newPurchase.unitCost < 0) {
            alert("يرجى إدخال كمية وتكلفة صحيحة.");
            return;
        }
        onAddPurchase(material.id, newPurchase);
        setNewPurchase(initialPurchaseState);
        setIsAddPurchaseOpen(false);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={onClose}>
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">سجل تكلفة <span className="text-teal-600">{material.name}</span></h2>
                
                <table className="w-full text-right mb-4">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-2 font-semibold text-sm">تاريخ الشراء</th>
                            <th className="p-2 font-semibold text-sm">المورد</th>
                            <th className="p-2 font-semibold text-sm">الكمية المشتراة</th>
                            <th className="p-2 font-semibold text-sm">الكمية المتبقية</th>
                            <th className="p-2 font-semibold text-sm">تكلفة الوحدة</th>
                            <th className="p-2 font-semibold text-sm">تاريخ الانتهاء</th>
                        </tr>
                    </thead>
                    <tbody>
                        {material.purchases.map(p => {
                            const isExpiring = isPurchaseExpiringSoon(p, 15);
                            return (
                                <tr key={p.id} className={`border-b ${isExpiring ? 'bg-red-50' : ''}`}>
                                    <td className="p-2">{p.purchaseDate}</td>
                                    <td className="p-2">{suppliers.find(s => s.id === p.supplierId)?.name || 'غير معروف'}</td>
                                    <td className="p-2">{p.quantityPurchased} {material.unit}</td>
                                    <td className="p-2 font-bold">{p.quantityRemaining} {material.unit}</td>
                                    <td className="p-2">{p.unitCost.toFixed(2)} ج.م</td>
                                    <td className={`p-2 ${isExpiring ? 'font-bold text-red-600' : ''}`}>{p.expiryDate || '-'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {isAddPurchaseOpen ? (
                    <div className="p-4 border rounded-md mt-4 bg-gray-50">
                         <h3 className="text-lg font-bold mb-2">إضافة شراء جديد</h3>
                         <div className="grid grid-cols-2 gap-4">
                            <input type="date" value={newPurchase.purchaseDate} onChange={e => setNewPurchase({...newPurchase, purchaseDate: e.target.value})} className="p-2 border rounded" />
                            <select value={newPurchase.supplierId} onChange={e => setNewPurchase({...newPurchase, supplierId: e.target.value})} className="p-2 border rounded">
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                            <input type="number" placeholder="الكمية" value={newPurchase.quantityPurchased || ''} onChange={e => setNewPurchase({...newPurchase, quantityPurchased: Number(e.target.value)})} className="p-2 border rounded" />
                            <input type="number" placeholder="تكلفة الوحدة" value={newPurchase.unitCost || ''} onChange={e => setNewPurchase({...newPurchase, unitCost: Number(e.target.value)})} className="p-2 border rounded" />
                             <input type="date" value={newPurchase.expiryDate} onChange={e => setNewPurchase({...newPurchase, expiryDate: e.target.value})} className="p-2 border rounded col-span-2" />
                         </div>
                         <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => setIsAddPurchaseOpen(false)} className="bg-gray-300 text-gray-800 px-4 py-2 rounded">إلغاء</button>
                            <button onClick={handleSavePurchase} className="bg-teal-500 text-white px-4 py-2 rounded">حفظ الشراء</button>
                         </div>
                    </div>
                ) : (
                    <button onClick={() => setIsAddPurchaseOpen(true)} className="bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-600">
                        + إضافة دفعة شراء جديدة
                    </button>
                )}
                
                <div className="flex justify-end pt-6 mt-4 border-t">
                    <button onClick={onClose} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إغلاق</button>
                </div>
            </div>
        </div>
    );
};

const Materials: React.FC<MaterialsProps> = ({ materials, suppliers, onAdd, onUpdate, onDelete, onAddMovement, onAddPurchase }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<Material | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState<string | null>(null);

  const initialFormState = {
    name: '', type: MaterialType.RAW, unit: Unit.G, lowStockThreshold: 0,
    // First purchase info
    supplierId: '', purchaseDate: new Date().toISOString().split('T')[0],
    quantityPurchased: 0, unitCost: 0, expiryDate: ''
  };
  const [formData, setFormData] = useState(initialFormState);
  
  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentMaterial(null);
    setFormData({...initialFormState, supplierId: suppliers[0]?.id || ''});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (material: Material) => {
    setIsEditing(true);
    setCurrentMaterial(material);
    setFormData({
      ...initialFormState,
      name: material.name,
      type: material.type,
      unit: material.unit,
      lowStockThreshold: material.lowStockThreshold,
    });
    setIsModalOpen(true);
  };

  const handleOpenHistoryModal = (material: Material) => {
    setCurrentMaterial(material);
    setIsHistoryModalOpen(true);
  };
  
  const handleSave = () => {
    if (isEditing && currentMaterial) {
      onUpdate({ id: currentMaterial.id, name: formData.name, lowStockThreshold: formData.lowStockThreshold });
      showSuccessMessage('تم تحديث المادة بنجاح!');
    } else {
      const materialData = { name: formData.name, type: formData.type, unit: formData.unit, lowStockThreshold: formData.lowStockThreshold };
      const purchaseData = { supplierId: formData.supplierId, purchaseDate: formData.purchaseDate, quantityPurchased: formData.quantityPurchased, unitCost: formData.unitCost, expiryDate: formData.expiryDate };
      onAdd(materialData, purchaseData);
      showSuccessMessage('تمت إضافة المادة بنجاح!');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setMaterialToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (materialToDelete) {
      onDelete(materialToDelete);
      showSuccessMessage('تم حذف المادة بنجاح.');
    }
    setIsConfirmModalOpen(false);
    setMaterialToDelete(null);
  };

  const handleSaveMovement = (movement: Omit<MaterialMovement, 'id'>) => {
    onAddMovement(movement);
    setIsMovementModalOpen(false);
    showSuccessMessage('تم تسجيل حركة المخزون بنجاح!');
  };

  const isMaterialExpiringSoon = (material: Material, days: number): boolean => {
    return material.purchases.some(p => isPurchaseExpiringSoon(p, days));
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
            <h3 className="text-xl font-bold text-gray-700">المواد الخام والتعبئة</h3>
            <div className="flex gap-2">
                <button onClick={() => setIsMovementModalOpen(true)} className="bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors">
                  تسجيل حركة مخزون
                </button>
                <button onClick={handleOpenAddModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
                  إضافة مادة جديدة
                </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 font-semibold text-sm text-gray-600">الاسم</th>
                  <th className="p-3 font-semibold text-sm text-gray-600">الكمية الإجمالية</th>
                  <th className="p-3 font-semibold text-sm text-gray-600">متوسط التكلفة</th>
                  <th className="p-3 font-semibold text-sm text-gray-600">القيمة الإجمالية</th>
                  <th className="p-3 font-semibold text-sm text-gray-600">تنبيه المخزون</th>
                  <th className="p-3 font-semibold text-sm text-gray-600">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => {
                  const totalQuantity = getMaterialTotalQuantity(m);
                  const averageCost = getMaterialAverageCost(m);
                  const isLowStock = totalQuantity < m.lowStockThreshold;
                  const isExpiring = isMaterialExpiringSoon(m, 15);
                  return (
                    <tr key={m.id} className={`border-b hover:bg-gray-50 ${isLowStock ? 'bg-yellow-50' : ''}`}>
                      <td className="p-3 font-semibold">
                         <div className="flex items-center gap-2">
                              <span>{m.name}</span>
                              {isExpiring && (
                                  <div title="بعض الدفعات قاربت على الانتهاء">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                  </div>
                              )}
                          </div>
                      </td>
                      <td className={`p-3 ${isLowStock ? 'text-red-600 font-bold' : ''}`}>{totalQuantity} {m.unit}</td>
                      <td className="p-3">{averageCost.toFixed(2)} ج.م</td>
                      <td className="p-3">{(totalQuantity * averageCost).toFixed(2)} ج.م</td>
                      <td className="p-3">{m.lowStockThreshold} {m.unit}</td>
                      <td className="p-3">
                        <button onClick={() => handleOpenHistoryModal(m)} className="text-indigo-500 hover:underline mx-1">السجل</button>
                        <button onClick={() => handleOpenEditModal(m)} className="text-blue-500 hover:underline mx-1">تعديل</button>
                        <button onClick={() => handleDelete(m.id)} className="text-red-500 hover:underline mx-1">حذف</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      
      {isHistoryModalOpen && currentMaterial && <CostHistoryModal material={currentMaterial} suppliers={suppliers} onClose={() => setIsHistoryModalOpen(false)} onAddPurchase={onAddPurchase} />}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()} dir="rtl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditing ? 'تعديل المادة' : 'إضافة مادة جديدة'}</h2>
            <div className="space-y-4">
                <input type="text" placeholder="اسم المادة" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-md" />
                <input type="number" placeholder="حد المخزون المنخفض" value={formData.lowStockThreshold > 0 ? formData.lowStockThreshold : ''} onChange={e => setFormData({...formData, lowStockThreshold: parseInt(e.target.value) || 0})} className="w-full p-2 border rounded-md" />

                {!isEditing && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as MaterialType})} className="w-full p-2 border rounded-md">
                                {Object.values(MaterialType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <select value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value as Unit})} className="w-full p-2 border rounded-md">
                                {Object.values(Unit).map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                        <div className="p-4 border-t mt-4">
                            <h3 className="font-semibold text-lg mb-2">معلومات أول دفعة شراء</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="number" placeholder="الكمية المشتراة" value={formData.quantityPurchased > 0 ? formData.quantityPurchased : ''} onChange={e => setFormData({...formData, quantityPurchased: Number(e.target.value)})} className="p-2 border rounded" />
                                <input type="number" placeholder="تكلفة الوحدة" value={formData.unitCost > 0 ? formData.unitCost : ''} onChange={e => setFormData({...formData, unitCost: Number(e.target.value)})} className="p-2 border rounded" />
                                <select value={formData.supplierId} onChange={e => setFormData({...formData, supplierId: e.target.value})} className="p-2 border rounded col-span-2">
                                    <option value="" disabled>اختر المورد...</option>
                                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <div><label className="text-xs">تاريخ الشراء</label><input type="date" value={formData.purchaseDate} onChange={e => setFormData({...formData, purchaseDate: e.target.value})} className="w-full p-2 border rounded" /></div>
                                <div><label className="text-xs">تاريخ الانتهاء</label><input type="date" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})} className="w-full p-2 border rounded" /></div>
                            </div>
                        </div>
                    </>
                )}
            </div>
            <div className="flex justify-end gap-4 pt-6 mt-4 border-t">
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
              <button type="button" onClick={handleSave} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">حفظ</button>
            </div>
          </div>
        </div>
      )}
      <MaterialMovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        onSave={handleSaveMovement}
        materials={materials}
      />
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف المادة"
        message="هل أنت متأكد من رغبتك في حذف هذه المادة؟ سيتم حذف جميع سجلات الشراء الخاصة بها."
      />
    </div>
  );
};

export default Materials;