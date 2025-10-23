import React, { useState } from 'react';
import { Expense, ExpenseCategory } from '../types';

interface ExpensesProps {
  expenses: Expense[];
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const Expenses: React.FC<ExpensesProps> = ({ expenses, onAddExpense }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const initialExpenseState = { description: '', category: ExpenseCategory.OTHER, amount: 0, date: new Date().toISOString().split('T')[0] };
  const [newExpense, setNewExpense] = useState(initialExpenseState);
  const [errors, setErrors] = useState<Partial<Record<keyof Omit<Expense, 'id'>, string>>>({});

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };
  
  const validate = () => {
    const newErrors: Partial<Record<keyof Omit<Expense, 'id'>, string>> = {};
    if (!newExpense.description) newErrors.description = 'الوصف مطلوب.';
    if (newExpense.amount <= 0) newErrors.amount = 'المبلغ يجب أن يكون أكبر من صفر.';
    if (!newExpense.date) newErrors.date = 'التاريخ مطلوب.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddExpense = () => {
    if (!validate()) return;
    onAddExpense(newExpense);
    setIsModalOpen(false);
    setNewExpense(initialExpenseState);
    showSuccessMessage('تم إضافة المصروف بنجاح!');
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
          <h3 className="text-xl font-bold text-gray-700">إدارة المصروفات</h3>
          <button onClick={() => { setErrors({}); setNewExpense(initialExpenseState); setIsModalOpen(true); }} className="bg-teal-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-600 transition-colors">
            إضافة مصروف
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 font-semibold text-sm text-gray-600">الوصف</th>
                <th className="p-3 font-semibold text-sm text-gray-600">الفئة</th>
                <th className="p-3 font-semibold text-sm text-gray-600">المبلغ</th>
                <th className="p-3 font-semibold text-sm text-gray-600">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{expense.description}</td>
                  <td className="p-3">{expense.category}</td>
                  <td className="p-3">{expense.amount.toFixed(2)} ج.م</td>
                  <td className="p-3">{expense.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()} dir="rtl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">إضافة مصروف جديد</h2>
            <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                <input type="text" value={newExpense.description} onChange={(e) => setNewExpense({...newExpense, description: e.target.value})} className={`w-full p-2 border rounded-md ${errors.description ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
                <select value={newExpense.category} onChange={(e) => setNewExpense({...newExpense, category: e.target.value as ExpenseCategory})} className="w-full p-2 border border-gray-300 rounded-md">
                  {Object.values(ExpenseCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ</label>
                <input type="number" step="0.01" value={newExpense.amount > 0 ? newExpense.amount : ''} onChange={(e) => setNewExpense({...newExpense, amount: parseFloat(e.target.value) || 0})} className={`w-full p-2 border rounded-md ${errors.amount ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
                <input type="date" value={newExpense.date} onChange={(e) => setNewExpense({...newExpense, date: e.target.value})} className={`w-full p-2 border rounded-md ${errors.date ? 'border-red-500' : 'border-gray-300'}`} />
                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
              </div>
              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-200 text-gray-700 font-bold py-2 px-6 rounded-lg hover:bg-gray-300">إلغاء</button>
                <button type="submit" onClick={handleAddExpense} className="bg-teal-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-600">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;