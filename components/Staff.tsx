import React, { useState } from 'react';
import { Staff as StaffType, WorkLog, StaffRateType, ProductionBatch, Recipe, Expense, ExpenseCategory } from '../types';
import ConfirmationModal from './ConfirmationModal';

interface StaffProps {
  staff: StaffType[];
  workLogs: WorkLog[];
  batches: ProductionBatch[];
  recipes: Recipe[];
  onAddStaff: (staffMember: Omit<StaffType, 'id'>) => void;
  onUpdateStaff: (staffMember: StaffType) => void;
  onDeleteStaff: (id: string) => void;
  onAddWorkLog: (log: Omit<WorkLog, 'id'>) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const Staff: React.FC<StaffProps> = ({ staff, workLogs, batches, recipes, onAddStaff, onUpdateStaff, onDeleteStaff, onAddWorkLog, onAddExpense }) => {
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentStaff, setCurrentStaff] = useState<StaffType | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState<string | null>(null);
  const [logType, setLogType] = useState<'production' | 'general'>('production');

  const initialStaffState = { name: '', role: '', rate: 0, rateType: StaffRateType.HOURLY };
  const [newStaff, setNewStaff] = useState(initialStaffState);
  
  const initialLogState = { 
    staffId: '', 
    date: new Date().toISOString().split('T')[0], 
    unitsWorked: 0, 
    batchId: '' 
  };
  const [newLog, setNewLog] = useState(initialLogState);
  
  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setCurrentStaff(null);
    setNewStaff(initialStaffState);
    setIsStaffModalOpen(true);
  };

  const handleOpenEditModal = (staffMember: StaffType) => {
    setIsEditing(true);
    setCurrentStaff(staffMember);
    setNewStaff({
      name: staffMember.name,
      role: staffMember.role,
      rate: staffMember.rate,
      rateType: staffMember.rateType,
    });
    setIsStaffModalOpen(true);
  };
  
  const handleOpenLogModal = () => {
    setNewLog({...initialLogState, staffId: staff[0]?.id || ''});
    setIsLogModalOpen(true);
  };

  const handleSaveStaff = () => {
    if (!newStaff.name.trim() || newStaff.rate <= 0) {
        alert('يرجى إدخال اسم الموظف وأجر صحيح.');
        return;
    }
    if (isEditing && currentStaff) {
      onUpdateStaff({ ...currentStaff, ...newStaff });
      showSuccessMessage('تم تحديث بيانات الموظف بنجاح!');
    } else {
      onAddStaff(newStaff);
      showSuccessMessage('تمت إضافة الموظف بنجاح!');
    }
    setIsStaffModalOpen(false);
  };

  const handleDeleteStaff = (id: string) => {
    setStaffToDelete(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDeleteStaff = () => {
    if (staffToDelete) {
      onDeleteStaff(staffToDelete);
      showSuccessMessage('تم حذف الموظف بنجاح.');
    }
    setIsConfirmModalOpen(false);
    setStaffToDelete(null);
  };

  const handleSaveLog = () => {
    const staffMember = staff.find(s => s.id === newLog.staffId);
    if (!staffMember || newLog.unitsWorked <= 0) {
        alert('يرجى اختيار موظف وإدخال عدد وحدات عمل صحيح.');
        return;
    }
    const cost = staffMember.rate * newLog.unitsWorked;

    if (logType === 'production') {
        if (!newLog.batchId) {
            alert('يرجى اختيار دفعة إنتاج لربط العمل بها.');
            return;
        }
        onAddWorkLog({ ...newLog, cost });
        showSuccessMessage('تم تسجيل العمل وربطه بالإنتاج بنجاح!');
    } else { // logType === 'general'
        onAddExpense({
            category: ExpenseCategory.WAGES,
            amount: cost,
            date: newLog.date,
            description: `أجور ${staffMember.name} - ${newLog.unitsWorked} ${staffMember.rateType}`,
        });
        showSuccessMessage('تم تسجيل أجور العمل كمصروف عام بنجاح!');
    }
    setIsLogModalOpen(false);
  };
  
  const getStaffName = (id: string) => staff.find(s => s.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
       {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md shadow-sm" role="alert">
          <p className="font-bold">نجاح</p>
          <p>{successMessage}</p>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-700">الموظفون</h3>
            <button onClick={handleOpenAddModal} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
              إضافة
            </button>
          </div>
          <div className="space-y-3">
             {staff.map(s => (
                <div key={s.id} className="p-3 bg-gray-50 rounded-lg border">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold text-gray-800">{s.name}</p>
                            <p className="text-sm text-gray-600">{s.role}</p>
                            <p className="text-xs text-gray-500">{s.rate} ج.م / {s.rateType}</p>
                        </div>
                        <div className="flex flex-col items-end text-sm flex-shrink-0">
                            <button onClick={() => handleOpenEditModal(s)} className="text-blue-500 hover:underline font-medium">تعديل</button>
                            <button onClick={() => handleDeleteStaff(s.id)} className="text-red-500 hover:underline mt-1 font-medium">حذف</button>
                        </div>
                    </div>
                </div>
             ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
           <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-700">سجل العمل والتكاليف</h3>
            <button onClick={handleOpenLogModal} className="bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors">
              تسجيل عمل
            </button>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-right">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-3 font-semibold text-sm text-gray-600">الموظف</th>
                        <th className="p-3 font-semibold text-sm text-gray-600">التاريخ</th>
                        <th className="p-3 font-semibold text-sm text-gray-600">الوحدات</th>
                        <th className="p-3 font-semibold text-sm text-gray-600">التكلفة</th>
                    </tr>
                </thead>
                <tbody>
                    {workLogs.map(log => (
                        <tr key={log.id} className="border-b hover:bg-gray-50">
                            <td className="p-3">{getStaffName(log.staffId)}</td>
                            <td className="p-3">{log.date}</td>
                            <td className="p-3">{log.unitsWorked}</td>
                            <td className="p-3">{log.cost.toFixed(2)} ج.م</td>
                        </tr>
                    ))}
                </tbody>
             </table>
          </div>
        </div>
      </div>
      
      {/* Add/Edit Staff Modal */}
      {isStaffModalOpen && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsStaffModalOpen(false)}>
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">{isEditing ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}</h2>
              <div className="space-y-4">
                <input type="text" placeholder="اسم الموظف" value={newStaff.name} onChange={e => setNewStaff({...newStaff, name: e.target.value})} className="w-full p-2 border rounded-md" />
                <input type="text" placeholder="الدور الوظيفي" value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value})} className="w-full p-2 border rounded-md" />
                <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="الأجر" value={newStaff.rate > 0 ? newStaff.rate : ''} onChange={e => setNewStaff({...newStaff, rate: Number(e.target.value)})} className="w-full p-2 border rounded-md" />
                    <select value={newStaff.rateType} onChange={e => setNewStaff({...newStaff, rateType: e.target.value as StaffRateType})} className="w-full p-2 border rounded-md">
                        {Object.values(StaffRateType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-6"><button onClick={() => setIsStaffModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg">إلغاء</button><button onClick={handleSaveStaff} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg">{isEditing ? 'حفظ التعديلات' : 'حفظ'}</button></div>
            </div>
         </div>
      )}
      
      {/* Add Log Modal */}
      {isLogModalOpen && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsLogModalOpen(false)}>
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">تسجيل ساعات عمل</h2>
              <div className="space-y-4">
                 <div className="flex border border-gray-200 rounded-lg p-1">
                    <button onClick={() => setLogType('production')} className={`w-1/2 p-2 rounded-md text-sm font-semibold transition-colors ${logType === 'production' ? 'bg-teal-500 text-white' : 'bg-transparent text-gray-600'}`}>
                        ربط بإنتاج
                    </button>
                    <button onClick={() => setLogType('general')} className={`w-1/2 p-2 rounded-md text-sm font-semibold transition-colors ${logType === 'general' ? 'bg-teal-500 text-white' : 'bg-transparent text-gray-600'}`}>
                        مصروف عام
                    </button>
                 </div>
                 
                 <select value={newLog.staffId} onChange={e => setNewLog({...newLog, staffId: e.target.value})} className="w-full p-2 border rounded-md border-gray-300">
                    <option value="" disabled>اختر موظف...</option>
                    {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                 </select>

                 {logType === 'production' && (
                    <select value={newLog.batchId} onChange={e => setNewLog({...newLog, batchId: e.target.value})} className="w-full p-2 border rounded-md border-gray-300">
                        <option value="">اختر دفعة إنتاج...</option>
                        {batches.map(batch => {
                            const recipe = recipes.find(r => r.id === batch.recipeId);
                            return <option key={batch.id} value={batch.id}>{recipe?.name} ({batch.batchCode})</option>
                        })}
                    </select>
                 )}

                 <input type="date" value={newLog.date} onChange={e => setNewLog({...newLog, date: e.target.value})} className="w-full p-2 border rounded-md border-gray-300" />
                 <input type="number" placeholder="عدد الوحدات (ساعة/يوم)" value={newLog.unitsWorked > 0 ? newLog.unitsWorked : ''} onChange={e => setNewLog({...newLog, unitsWorked: Number(e.target.value)})} className="w-full p-2 border rounded-md border-gray-300" />
              </div>
              <div className="flex justify-end gap-4 pt-6"><button onClick={() => setIsLogModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg">إلغاء</button><button onClick={handleSaveLog} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg">حفظ</button></div>
            </div>
         </div>
      )}
       <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDeleteStaff}
        title="تأكيد حذف الموظف"
        message="هل أنت متأكد من رغبتك في حذف هذا الموظف؟ سيتم الاحتفاظ بسجلات العمل المرتبطة به."
      />
    </div>
  );
};

export default Staff;