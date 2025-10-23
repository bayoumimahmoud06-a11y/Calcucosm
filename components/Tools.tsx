import React, { useState } from 'react';
import { Tool, ToolCondition } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface ToolsProps {
  tools: Tool[];
  onAddTool: (tool: Omit<Tool, 'id'>) => void;
  onUpdateTool: (tool: Tool) => void;
  onDeleteTool: (id: string) => void;
}

const Tools: React.FC<ToolsProps> = ({ tools, onAddTool, onUpdateTool, onDeleteTool }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTool, setCurrentTool] = useState<Tool | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [toolToDelete, setToolToDelete] = useState<string | null>(null);
  
  const initialFormState = { name: '', condition: ToolCondition.GOOD, lastMaintenanceDate: new Date().toISOString().split('T')[0], notes: '' };
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof initialFormState, string>>>({});
  
  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentTool(null);
    setFormData(initialFormState);
    setErrors({});
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (tool: Tool) => {
    setIsEditing(true);
    setCurrentTool(tool);
    setFormData({
        name: tool.name,
        condition: tool.condition,
        lastMaintenanceDate: tool.lastMaintenanceDate,
        notes: tool.notes || '',
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof typeof initialFormState, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'اسم الأداة مطلوب.';
    if (!formData.lastMaintenanceDate) newErrors.lastMaintenanceDate = 'تاريخ الصيانة مطلوب.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSave = () => {
    if (!validate()) return;
    
    if (isEditing && currentTool) {
      onUpdateTool({ ...currentTool, ...formData });
      showSuccessMessage('تم تحديث الأداة بنجاح!');
    } else {
      onAddTool(formData);
      showSuccessMessage('تمت إضافة الأداة بنجاح!');
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setToolToDelete(id);
    setIsConfirmModalOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (toolToDelete) {
      onDeleteTool(toolToDelete);
      showSuccessMessage('تم حذف الأداة بنجاح.');
    }
    setIsConfirmModalOpen(false);
    setToolToDelete(null);
  };
  
  const conditionTranslations: Record<ToolCondition, string> = {
    [ToolCondition.NEW]: 'جديدة',
    [ToolCondition.GOOD]: 'جيدة',
    [ToolCondition.NEEDS_REPAIR]: 'تحتاج صيانة',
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
          <h3 className="text-xl font-bold text-gray-700">إدارة أدوات المختبر</h3>
          <button onClick={handleOpenAddModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            إضافة أداة جديدة
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">اسم الأداة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الحالة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">آخر صيانة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">ملاحظات</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-semibold">{tool.name}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      tool.condition === ToolCondition.GOOD ? 'bg-green-100 text-green-800' :
                      tool.condition === ToolCondition.NEEDS_REPAIR ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {conditionTranslations[tool.condition]}
                    </span>
                  </td>
                  <td className="p-3">{tool.lastMaintenanceDate}</td>
                  <td className="p-3 text-sm text-gray-600">{tool.notes || '-'}</td>
                  <td className="p-3">
                    <button onClick={() => handleOpenEditModal(tool)} className="text-blue-500 hover:underline mx-1">تعديل</button>
                    <button onClick={() => handleDelete(tool.id)} className="text-red-500 hover:underline mx-1">حذف</button>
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
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditing ? 'تعديل الأداة' : 'إضافة أداة جديدة'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم الأداة</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className={`w-full p-2 border rounded-md ${errors.name ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                  <select value={formData.condition} onChange={(e) => setFormData({...formData, condition: e.target.value as ToolCondition})} className="w-full p-2 border border-gray-300 rounded-md">
                    {Object.values(ToolCondition).map(c => <option key={c} value={c}>{conditionTranslations[c]}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ آخر صيانة</label>
                  <input type="date" value={formData.lastMaintenanceDate} onChange={(e) => setFormData({...formData, lastMaintenanceDate: e.target.value})} className={`w-full p-2 border rounded-md ${errors.lastMaintenanceDate ? 'border-red-500' : 'border-gray-300'}`} />
                  {errors.lastMaintenanceDate && <p className="text-red-500 text-xs mt-1">{errors.lastMaintenanceDate}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
                <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="w-full p-2 border border-gray-300 rounded-md" rows={3}></textarea>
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
        title="تأكيد حذف الأداة"
        message="هل أنت متأكد من رغبتك في حذف هذه الأداة؟ لا يمكن التراجع عن هذا الإجراء."
      />
    </div>
  );
};

export default Tools;