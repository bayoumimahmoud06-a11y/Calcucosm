import React, { useState, useEffect } from 'react';
import { Material, MaterialMovement, MaterialMovementType } from '../types';
import { getMaterialTotalQuantity } from '../utils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (movement: Omit<MaterialMovement, 'id'>) => void;
  materials: Material[];
}

const MaterialMovementModal: React.FC<Props> = ({ isOpen, onClose, onSave, materials }) => {
  const [materialId, setMaterialId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [type, setType] = useState<MaterialMovementType>(MaterialMovementType.USAGE);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [errors, setErrors] = useState<{ materialId?: string, quantity?: string }>({});

  // Reset form when modal is opened
  useEffect(() => {
    if (isOpen) {
      setMaterialId(materials[0]?.id || '');
      setQuantity(1);
      setType(MaterialMovementType.USAGE);
      setDate(new Date().toISOString().split('T')[0]);
      setErrors({});
    }
  }, [isOpen, materials]);

  const validate = () => {
    const newErrors: { materialId?: string, quantity?: string } = {};
    const selectedMaterial = materials.find(m => m.id === materialId);
    
    if (!materialId) {
      newErrors.materialId = 'يجب اختيار مادة.';
    }

    if (isNaN(quantity) || quantity <= 0) {
      newErrors.quantity = 'يرجى إدخال كمية صحيحة أكبر من صفر.';
    } else if (selectedMaterial && type !== MaterialMovementType.ADDITION) {
      const totalQuantity = getMaterialTotalQuantity(selectedMaterial);
      if (quantity > totalQuantity) {
        newErrors.quantity = `الكمية المدخلة (${quantity}) أكبر من المخزون المتاح (${totalQuantity}).`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Re-validate whenever user changes an input
  useEffect(() => {
    if(isOpen) {
      validate();
    }
  }, [quantity, materialId, type, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave({ materialId, quantity: Number(quantity), type, date });
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-6">تسجيل حركة مادة</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="material" className="block text-sm font-medium text-gray-700 mb-1">
              اختر المادة
            </label>
            <select
              id="material"
              value={materialId}
              onChange={(e) => setMaterialId(e.target.value)}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors ${errors.materialId ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
            >
              <option value="" disabled>-- اختر مادة --</option>
              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name} (المتاح: {getMaterialTotalQuantity(material)} {material.unit})
                </option>
              ))}
            </select>
            {errors.materialId && <p className="text-red-500 text-xs mt-1">{errors.materialId}</p>}
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              نوع الحركة
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as MaterialMovementType)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            >
              <option value={MaterialMovementType.USAGE}>استخدام/تلف</option>
              <option value={MaterialMovementType.EXPIRATION}>انتهاء صلاحية</option>
              <option value={MaterialMovementType.ADDITION}>إضافة (جرد)</option>
            </select>
          </div>
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
              الكمية
            </label>
            <input
              type="number"
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              min="1"
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors ${errors.quantity ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
            />
            {errors.quantity && <p className="text-red-600 text-sm mt-1 font-semibold">{errors.quantity}</p>}
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
              التاريخ
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600 transition-colors"
            >
              حفظ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaterialMovementModal;