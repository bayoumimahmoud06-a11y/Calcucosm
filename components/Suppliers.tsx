import React, { useState } from 'react';
import { Supplier, MaterialType } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface SuppliersProps {
  suppliers: Supplier[];
  onAdd: (supplier: Omit<Supplier, 'id'>) => void;
  onUpdate: (supplier: Supplier) => void;
  onDelete: (id: string) => void;
}

const Suppliers: React.FC<SuppliersProps> = ({ suppliers, onAdd, onUpdate, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState<Supplier | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState<string | null>(null);
  
  const initialFormState = { name: '', contact: '', materialType: MaterialType.RAW };
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof initialFormState, string>>>({});
  
  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentSupplier(null);
    setFormData(initialFormState);
    setErrors({});
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (supplier: Supplier) => {
    setIsEditing(true);
    setCurrentSupplier(supplier);
    setFormData({
      name: supplier.name,
      contact: supplier.contact,
      materialType: supplier.materialType,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof typeof initialFormState, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'اسم المورد مطلوب.';
    if (!formData.contact.trim()) newErrors.contact = 'معلومات الاتصال مطلوبة.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSave = () => {
    if (!validate()) return;
    
    if (isEditing && currentSupplier) {
      onUpdate({ ...currentSupplier, ...formData });
      showSuccessMessage('تم تحديث المورد بنجاح!');
    } else {
      onAdd(formData);
      showSuccessMessage('تمت إضافة المورد بنجاح!');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setSupplierToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (supplierToDelete) {
      onDelete(supplierToDelete);
      showSuccessMessage('تم حذف المورد بنجاح.');
    }
    setIsConfirmModalOpen(false);
    setSupplierToDelete(null);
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
          <h3 className="text-xl font-bold text-gray-700">إدارة الموردين</h3>
          <button onClick={handleOpenAddModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            إضافة مورد جديد
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">اسم المورد</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الاتصال</th>
                <th className="p-3 font-semibold text-sm text-gray-600">نوع المواد</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-semibold">{supplier.name}</td>
                  <td className="p-3">{supplier.contact}</td>
                  <td className="p-3">{supplier.materialType}</td>
                  <td className="p-3">
                    <button onClick={() => handleOpenEditModal(supplier)} className="text-blue-500 hover:underline mx-1">تعديل</button>
                    <button onClick={() => handleDelete(supplier.id)} className="text-red-500 hover:underline mx-1">حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditing ? 'تعديل المورد' : 'إضافة مورد جديد'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم المورد</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className={`w-full p-2 border rounded-md ${errors.name ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">معلومات الاتصال</label>
                <input type="text" value={formData.contact} onChange={(e) => setFormData({...formData, contact: e.target.value})} className={`w-full p-2 border rounded-md ${errors.contact ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.contact && <p className="text-red-500 text-xs mt-1">{errors.contact}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">نوع المواد</label>
                <select value={formData.materialType} onChange={(e) => setFormData({...formData, materialType: e.target.value as MaterialType})} className="w-full p-2 border border-gray-300 rounded-md">
                  {Object.values(MaterialType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-4 pt-6">
              <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
              <button type="button" onClick={handleSave} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">حفظ</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف المورد"
        message="هل أنت متأكد من رغبتك في حذف هذا المورد؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </div>
  );
};

export default Suppliers;