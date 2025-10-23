import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Materials from './components/Materials';
import Recipes from './components/Recipes';
import Production from './components/Production';
import FinishedProducts from './components/FinishedProducts';
import Sales from './components/Sales';
import Giveaways from './components/Giveaways';
import Expenses from './components/Expenses';
import Suppliers from './components/Suppliers';
import Staff from './components/Staff';
import Tools from './components/Tools';
import Reports from './components/Reports';
import { Page, Material, Recipe, ProductionBatch, Sale, Expense, Supplier, Tool, Staff as StaffType, WorkLog, Giveaway, MaterialMovement, MaterialPurchase, Unit } from './types';
import { mockMaterials, mockRecipes, mockBatches, mockSales, mockExpenses, mockSuppliers, mockTools, mockStaff, mockWorkLogs, mockGiveaways } from './constants';
import { getMaterialTotalQuantity } from './utils';


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('Dashboard');
  const [language, setLanguage] = useState<'en' | 'ar'>('ar');

  // State Management
  const [materials, setMaterials] = useState<Material[]>(mockMaterials);
  const [recipes, setRecipes] = useState<Recipe[]>(mockRecipes);
  const [batches, setBatches] = useState<ProductionBatch[]>(mockBatches);
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [tools, setTools] = useState<Tool[]>(mockTools);
  const [staff, setStaff] = useState<StaffType[]>(mockStaff);
  const [workLogs, setWorkLogs] = useState<WorkLog[]>(mockWorkLogs);
  const [giveaways, setGiveaways] = useState<Giveaway[]>(mockGiveaways);
  const [materialMovements, setMaterialMovements] = useState<MaterialMovement[]>([]);

  // Derived State
  const expiringSoonMaterials = useMemo(() => {
    const today = new Date();
    const threshold = new Date();
    threshold.setDate(today.getDate() + 15); // 15 days from now
    const expiring: {materialName: string, expiryDate: string, quantityRemaining: number, unit: Unit}[] = [];
    materials.forEach(m => {
        m.purchases.forEach(p => {
            if (p.expiryDate && new Date(p.expiryDate) <= threshold && new Date(p.expiryDate) >= today) {
                expiring.push({ 
                    materialName: m.name, 
                    expiryDate: p.expiryDate,
                    quantityRemaining: p.quantityRemaining,
                    unit: m.unit
                });
            }
        });
    });
    return expiring.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  }, [materials]);
  
  const lowStockMaterials = useMemo(() => {
    return materials.filter(m => {
        const totalQuantity = getMaterialTotalQuantity(m);
        return totalQuantity < m.lowStockThreshold;
    });
  }, [materials]);

  // Handlers
  const handleProduceBatch = (data: { recipeId: string; producedQuantity: number; productionDate: string }) => {
    const recipe = recipes.find(r => r.id === data.recipeId);
    if (!recipe) return { success: false, message: 'الوصفة غير موجودة.' };

    const requiredItems = [...recipe.rawMaterials, ...recipe.packagingMaterials];
    const materialsCopy = JSON.parse(JSON.stringify(materials));
    let totalCost = 0;

    for (const item of requiredItems) {
      const materialIndex = materialsCopy.findIndex((m: Material) => m.id === item.materialId);
      if (materialIndex === -1) return { success: false, message: `المادة ${item.materialId} غير موجودة.` };
      
      const material = materialsCopy[materialIndex];
      let requiredQuantity = item.quantity * data.producedQuantity;
      const totalAvailable = getMaterialTotalQuantity(material);

      if (totalAvailable < requiredQuantity) {
        return { success: false, message: `مخزون غير كافٍ من ${material.name}.` };
      }
      
      // FIFO Logic
      material.purchases.sort((a: MaterialPurchase, b: MaterialPurchase) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
      
      for (const purchase of material.purchases) {
        if (requiredQuantity <= 0) break;
        
        const quantityToDeduct = Math.min(requiredQuantity, purchase.quantityRemaining);
        
        totalCost += quantityToDeduct * purchase.unitCost;
        purchase.quantityRemaining -= quantityToDeduct;
        requiredQuantity -= quantityToDeduct;
      }
    }

    setMaterials(materialsCopy);
    
    const newBatch: ProductionBatch = {
      id: `batch${batches.length + 1}`,
      batchCode: `LAB${new Date().getFullYear()}-${String(batches.length + 1).padStart(2, '0')}`,
      recipeId: data.recipeId,
      producedQuantity: data.producedQuantity,
      productionDate: data.productionDate,
      totalCost: totalCost,
      costPerUnit: data.producedQuantity > 0 ? totalCost / data.producedQuantity : 0,
      stock: data.producedQuantity,
    };
    setBatches(prev => [...prev, newBatch]);

    return { success: true, message: 'تم إنتاج الدفعة بنجاح!' };
  };

  const handleRecordSale = (sale: Omit<Sale, 'id'>) => {
    const batchIndex = batches.findIndex(b => b.id === sale.batchId);
    if (batchIndex === -1) return;

    const updatedBatches = [...batches];
    const batch = updatedBatches[batchIndex];

    if (batch.stock < sale.quantity) {
      // This should be validated in the form, but double-check here.
      alert('الكمية المباعة أكبر من المخزون.');
      return;
    }

    updatedBatches[batchIndex] = { ...batch, stock: batch.stock - sale.quantity };
    setBatches(updatedBatches);
    
    const newSale: Sale = { ...sale, id: `sale${sales.length + 1}`};
    setSales(prev => [...prev, newSale]);
  };
  
  const handleRecordGiveaway = (giveaway: Omit<Giveaway, 'id'>) => {
    const batchIndex = batches.findIndex(b => b.id === giveaway.batchId);
    if (batchIndex === -1) return;

    const updatedBatches = [...batches];
    const batch = updatedBatches[batchIndex];

    if (batch.stock < giveaway.quantity) {
      alert('الكمية أكبر من المخزون.');
      return;
    }

    updatedBatches[batchIndex] = { ...batch, stock: batch.stock - giveaway.quantity };
    setBatches(updatedBatches);
    
    const newGiveaway: Giveaway = { ...giveaway, id: `give${giveaways.length + 1}`};
    setGiveaways(prev => [...prev, newGiveaway]);
  };

  const handleAddExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = { ...expense, id: `exp${expenses.length + 1}`};
    setExpenses(prev => [...prev, newExpense]);
  };
  
   const handleAddTool = (tool: Omit<Tool, 'id'>) => {
    const newTool: Tool = { ...tool, id: `tool${tools.length + 1}` };
    setTools(prev => [...prev, newTool]);
  };

  const handleUpdateTool = (updatedTool: Tool) => {
    setTools(prev => prev.map(t => t.id === updatedTool.id ? updatedTool : t));
  };
  
  const handleDeleteTool = (id: string) => {
    setTools(prev => prev.filter(t => t.id !== id));
  };

  const handleAddMaterial = (materialData: Omit<Material, 'id' | 'purchases'>, firstPurchase: Omit<MaterialPurchase, 'id'>) => {
    const newPurchase: MaterialPurchase = {
      ...firstPurchase,
      id: `p${Date.now()}`,
      quantityRemaining: firstPurchase.quantityPurchased
    };
    const newMaterial: Material = { 
      ...materialData, 
      id: `mat${materials.length + 1}`,
      purchases: [newPurchase]
    };
    setMaterials(prev => [...prev, newMaterial]);
  };
  const handleUpdateMaterial = (updatedMaterial: Pick<Material, 'id' | 'name' | 'lowStockThreshold'>) => {
    setMaterials(prev => prev.map(m => m.id === updatedMaterial.id ? { ...m, name: updatedMaterial.name, lowStockThreshold: updatedMaterial.lowStockThreshold } : m));
  };
  const handleDeleteMaterial = (id: string) => {
    setMaterials(prev => prev.filter(m => m.id !== id));
  };
  const handleAddPurchase = (materialId: string, purchaseData: Omit<MaterialPurchase, 'id' | 'quantityRemaining'>) => {
    const newPurchase: MaterialPurchase = {
      ...purchaseData,
      id: `p${Date.now()}`,
      quantityRemaining: purchaseData.quantityPurchased,
    };
    setMaterials(prev => prev.map(m => 
      m.id === materialId ? { ...m, purchases: [...m.purchases, newPurchase] } : m
    ));
  };

  const handleAddMaterialMovement = (movement: Omit<MaterialMovement, 'id'>) => {
    const newMovement: MaterialMovement = { ...movement, id: `mov${materialMovements.length + 1}` };
    setMaterialMovements(prev => [newMovement, ...prev]);
  
    setMaterials(prevMaterials => {
      const materialIndex = prevMaterials.findIndex(m => m.id === movement.materialId);
      if (materialIndex === -1) return prevMaterials;
  
      const updatedMaterials = JSON.parse(JSON.stringify(prevMaterials));
      const material = updatedMaterials[materialIndex];
  
      if (movement.type === 'Addition') {
        const newPurchase: MaterialPurchase = {
          id: `p${Date.now()}`,
          purchaseDate: movement.date,
          quantityPurchased: movement.quantity,
          quantityRemaining: movement.quantity,
          unitCost: material.purchases[material.purchases.length - 1]?.unitCost || 0, // Assume last cost
          supplierId: material.purchases[material.purchases.length - 1]?.supplierId || '',
        };
        material.purchases.push(newPurchase);
      } else { // For 'USAGE' or 'EXPIRATION'
        let remainingToDeduct = movement.quantity;
        // Use FIFO logic to be consistent with production deductions
        material.purchases.sort((a: MaterialPurchase, b: MaterialPurchase) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
        for (const purchase of material.purchases) {
          if (remainingToDeduct <= 0) break;
          const deductAmount = Math.min(remainingToDeduct, purchase.quantityRemaining);
          purchase.quantityRemaining -= deductAmount;
          remainingToDeduct -= deductAmount;
        }
      }
      return updatedMaterials;
    });
  };
  
  const handleAddRecipe = (recipe: Omit<Recipe, 'id'>) => {
    const newRecipe: Recipe = { ...recipe, id: `rec${recipes.length + 1}` };
    setRecipes(prev => [...prev, newRecipe]);
  };
  const handleUpdateRecipe = (updatedRecipe: Recipe) => {
    setRecipes(prev => prev.map(r => r.id === updatedRecipe.id ? updatedRecipe : r));
  };
  const handleDeleteRecipe = (id: string) => {
    setRecipes(prev => prev.filter(r => r.id !== id));
  };
  
  const handleAddSupplier = (supplier: Omit<Supplier, 'id'>) => {
    const newSupplier: Supplier = { ...supplier, id: `sup${suppliers.length + 1}` };
    setSuppliers(prev => [...prev, newSupplier]);
  };
  
  const handleUpdateSupplier = (updatedSupplier: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === updatedSupplier.id ? updatedSupplier : s));
  };
  
  const handleDeleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };
  
  const handleAddStaff = (staffMember: Omit<StaffType, 'id'>) => {
    const newStaff: StaffType = { ...staffMember, id: `staff${staff.length + 1}`};
    setStaff(prev => [...prev, newStaff]);
  };
  const handleUpdateStaff = (updatedStaff: StaffType) => {
    setStaff(prev => prev.map(s => s.id === updatedStaff.id ? updatedStaff : s));
  };
  const handleDeleteStaff = (id: string) => {
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  const handleAddWorkLog = (log: Omit<WorkLog, 'id'>) => {
    const newLog: WorkLog = { ...log, id: `work${workLogs.length + 1}`};
    setWorkLogs(prev => [newLog, ...prev]);

    // If work log is tied to a batch, update the batch cost.
    if (newLog.batchId) {
        const batchIndex = batches.findIndex(b => b.id === newLog.batchId);
        if (batchIndex > -1) {
            const updatedBatches = [...batches];
            const batch = updatedBatches[batchIndex];
            const newTotalCost = batch.totalCost + newLog.cost;
            const newCostPerUnit = batch.producedQuantity > 0 ? newTotalCost / batch.producedQuantity : 0;
            
            updatedBatches[batchIndex] = {
                ...batch,
                totalCost: newTotalCost,
                costPerUnit: newCostPerUnit,
            };
            setBatches(updatedBatches);
        }
    }
  };
  
  const renderPage = () => {
    switch (currentPage) {
      case 'Dashboard':
        return <Dashboard materials={materials} sales={sales} expenses={expenses} expiringSoonMaterials={expiringSoonMaterials} lowStockMaterials={lowStockMaterials} setCurrentPage={setCurrentPage} />;
      case 'Materials':
        return <Materials materials={materials} suppliers={suppliers} materialMovements={materialMovements} onAdd={handleAddMaterial} onUpdate={handleUpdateMaterial} onDelete={handleDeleteMaterial} onAddMovement={handleAddMaterialMovement} onAddPurchase={handleAddPurchase} />;
      case 'Recipes':
        return <Recipes recipes={recipes} materials={materials} onAddRecipe={handleAddRecipe} onUpdateRecipe={handleUpdateRecipe} onDeleteRecipe={handleDeleteRecipe} />;
      case 'Production':
        return <Production batches={batches} recipes={recipes} materials={materials} onProduceBatch={handleProduceBatch} />;
      case 'Finished Products':
        return <FinishedProducts batches={batches} recipes={recipes} />;
      case 'Sales':
        return <Sales sales={sales} batches={batches} recipes={recipes} onRecordSale={handleRecordSale} />;
      case 'Giveaways':
        return <Giveaways giveaways={giveaways} batches={batches} recipes={recipes} onRecordGiveaway={handleRecordGiveaway} />;
      case 'Expenses':
        return <Expenses expenses={expenses} onAddExpense={handleAddExpense} />;
      case 'Suppliers':
        return <Suppliers suppliers={suppliers} onAdd={handleAddSupplier} onUpdate={handleUpdateSupplier} onDelete={handleDeleteSupplier} />;
      case 'Staff':
        return <Staff staff={staff} workLogs={workLogs} batches={batches} recipes={recipes} onAddStaff={handleAddStaff} onUpdateStaff={handleUpdateStaff} onDeleteStaff={handleDeleteStaff} onAddWorkLog={handleAddWorkLog} onAddExpense={handleAddExpense} />;
      case 'Tools':
        return <Tools tools={tools} onAddTool={handleAddTool} onUpdateTool={handleUpdateTool} onDeleteTool={handleDeleteTool} />;
      case 'Reports':
        return <Reports sales={sales} expenses={expenses} batches={batches} recipes={recipes} giveaways={giveaways} />;
      default:
        return <Dashboard materials={materials} sales={sales} expenses={expenses} expiringSoonMaterials={expiringSoonMaterials} lowStockMaterials={lowStockMaterials} setCurrentPage={setCurrentPage} />;
    }
  };

  const pageTitles = {
    Dashboard: { en: 'Dashboard', ar: 'لوحة التحكم' },
    Materials: { en: 'Materials', ar: 'إدارة المواد' },
    Recipes: { en: 'Recipes', ar: 'إدارة الوصفات' },
    Production: { en: 'Production', ar: 'إدارة الإنتاج' },
    'Finished Products': { en: 'Finished Products', ar: 'المنتجات الجاهزة' },
    Sales: { en: 'Sales', ar: 'إدارة المبيعات' },
    Giveaways: { en: 'Giveaways', ar: 'الهدايا والعينات' },
    Expenses: { en: 'Expenses', ar: 'إدارة المصروفات' },
    Suppliers: { en: 'Suppliers', ar: 'إدارة الموردين' },
    Staff: { en: 'Staff', ar: 'الموظفون والتكاليف' },
    Tools: { en: 'Tools', ar: 'إدارة الأدوات' },
    Reports: { en: 'Reports & Analytics', ar: 'الحسابات والتقارير' },
  };

  return (
    <div className={`flex h-screen bg-gray-100 ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} language={language} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={pageTitles[currentPage][language]} language={language} setLanguage={setLanguage} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;