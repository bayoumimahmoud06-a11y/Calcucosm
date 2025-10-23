import { Material, Recipe, ProductionBatch, Sale, Expense, Supplier, MaterialType, Unit, ExpenseCategory, Tool, ToolCondition, Staff, StaffRateType, WorkLog, Giveaway, GiveawayPurpose, MaterialPurchase } from './types';

export const mockSuppliers: Supplier[] = [
  { id: 'sup1', name: 'Chemicals Co.', contact: 'info@chemicals.com', materialType: MaterialType.RAW },
  { id: 'sup2', name: 'Packaging Pros', contact: 'sales@packpros.com', materialType: MaterialType.PACKAGING },
  { id: 'sup3', name: 'Oils & More', contact: 'contact@oilsandmore.com', materialType: MaterialType.RAW },
];

export const mockMaterials: Material[] = [
  { 
    id: 'mat1', 
    name: 'Coco Glucoside', 
    type: MaterialType.RAW, 
    unit: Unit.G, 
    lowStockThreshold: 200,
    purchases: [
      { id: 'p1', supplierId: 'sup1', purchaseDate: '2023-08-01', quantityPurchased: 500, quantityRemaining: 0, unitCost: 0.14, expiryDate: '2025-08-01' },
      { id: 'p2', supplierId: 'sup1', purchaseDate: '2023-10-01', quantityPurchased: 500, quantityRemaining: 850, unitCost: 0.15, expiryDate: '2025-10-01' },
    ]
  },
  { 
    id: 'mat2', 
    name: 'Essential Oil', 
    type: MaterialType.RAW, 
    unit: Unit.ML, 
    lowStockThreshold: 20,
    purchases: [
      { id: 'p3', supplierId: 'sup3', purchaseDate: '2023-11-05', quantityPurchased: 100, quantityRemaining: 15, unitCost: 2.5, expiryDate: '2024-11-05' }
    ]
  },
  { 
    id: 'mat3', 
    name: 'Glycerin', 
    type: MaterialType.RAW, 
    unit: Unit.G, 
    lowStockThreshold: 500,
    purchases: [
      { id: 'p4', supplierId: 'sup1', purchaseDate: '2023-09-15', quantityPurchased: 2000, quantityRemaining: 2000, unitCost: 0.05, expiryDate: '2025-09-15' }
    ]
  },
  { 
    id: 'mat4', 
    name: '100ml Bottle', 
    type: MaterialType.PACKAGING, 
    unit: Unit.PIECE, 
    lowStockThreshold: 50,
    purchases: [
        { id: 'p5', supplierId: 'sup2', purchaseDate: '2023-07-20', quantityPurchased: 500, quantityRemaining: 200, unitCost: 0.45 },
        { id: 'p6', supplierId: 'sup2', purchaseDate: '2023-11-20', quantityPurchased: 300, quantityRemaining: 255, unitCost: 0.50 },
    ]
  },
  { 
    id: 'mat5', 
    name: 'Label', 
    type: MaterialType.PACKAGING, 
    unit: Unit.PIECE, 
    lowStockThreshold: 100,
    purchases: [
        { id: 'p7', supplierId: 'sup2', purchaseDate: '2023-11-20', quantityPurchased: 1000, quantityRemaining: 450, unitCost: 0.10 }
    ]
  },
  { 
    id: 'mat6', 
    name: 'Shea Butter', 
    type: MaterialType.RAW, 
    unit: Unit.OZ, 
    lowStockThreshold: 8,
    purchases: [
      { id: 'p8', supplierId: 'sup3', purchaseDate: '2024-06-10', quantityPurchased: 32, quantityRemaining: 22, unitCost: 0.80, expiryDate: '2026-06-01' }
    ]
  },
];

export const mockRecipes: Recipe[] = [
  {
    id: 'rec1',
    name: 'Face Wash 100ml',
    unitOutput: 1,
    outputUnit: Unit.PIECE,
    rawMaterials: [
      { materialId: 'mat1', quantity: 20 },
      { materialId: 'mat2', quantity: 1 },
      { materialId: 'mat3', quantity: 5 },
    ],
    packagingMaterials: [
      { materialId: 'mat4', quantity: 1 },
      { materialId: 'mat5', quantity: 1 },
    ],
    notes: 'Mix ingredients gently. Avoid creating too much foam during the mixing process. Let it sit for 24 hours before packaging.',
  },
];

export const mockBatches: ProductionBatch[] = [
  { id: 'batch1', batchCode: 'LAB2024-01', recipeId: 'rec1', producedQuantity: 100, productionDate: '2024-01-15', costPerUnit: 4.15, totalCost: 415, stock: 83 },
  { id: 'batch2', batchCode: 'LAB2024-02', recipeId: 'rec1', producedQuantity: 50, productionDate: '2024-03-10', costPerUnit: 4.15, totalCost: 207.5, stock: 35 },
];

export const mockSales: Sale[] = [
  { id: 'sale1', batchId: 'batch1', quantity: 10, salePricePerUnit: 12, saleDate: '2024-02-01' },
  { id: 'sale2', batchId: 'batch1', quantity: 5, salePricePerUnit: 12, saleDate: '2024-02-15' },
  { id: 'sale3', batchId: 'batch2', quantity: 10, salePricePerUnit: 12.5, saleDate: '2024-03-20' },
];

export const mockExpenses: Expense[] = [
  { id: 'exp1', category: ExpenseCategory.UTILITIES, amount: 50, date: '2024-01-31', description: 'Electricity Bill' },
  { id: 'exp2', category: ExpenseCategory.MARKETING_ADVERTISING, amount: 100, date: '2024-02-05', description: 'Social Media Ads' },
  { id: 'exp4', category: ExpenseCategory.UTILITIES, amount: 55, date: '2024-02-29', description: 'Electricity Bill' },
  { id: 'exp5', category: ExpenseCategory.SHIPPING, amount: 30, date: '2024-03-12', description: 'Shipping supplies' },
];

export const mockTools: Tool[] = [
  { id: 'tool1', name: 'Digital Scale (500g)', condition: ToolCondition.GOOD, lastMaintenanceDate: '2024-05-01', notes: 'Calibrated last month.' },
  { id: 'tool2', name: 'Hand Mixer', condition: ToolCondition.NEEDS_REPAIR, lastMaintenanceDate: '2023-11-15', notes: 'Motor is making a strange noise.' },
  { id: 'tool3', name: 'Set of Glass Beakers', condition: ToolCondition.NEW, lastMaintenanceDate: '2024-07-20', notes: 'Purchased a new set of 10.' },
];

export const mockStaff: Staff[] = [
  { id: 'staff1', name: 'أحمد علي', role: 'مساعد مختبر', rate: 25, rateType: StaffRateType.HOURLY },
  { id: 'staff2', name: 'فاطمة الزهراء', role: 'صيدلانية مسؤولة', rate: 300, rateType: StaffRateType.DAILY },
];

export const mockWorkLogs: WorkLog[] = [
    { id: 'work1', staffId: 'staff1', date: '2024-03-25', unitsWorked: 8, cost: 200 },
    { id: 'work2', staffId: 'staff2', date: '2024-03-28', unitsWorked: 1, cost: 300 },
    { id: 'work3', staffId: 'staff1', date: '2024-02-15', unitsWorked: 6, cost: 150 },
];

export const mockGiveaways: Giveaway[] = [
  { id: 'give1', batchId: 'batch1', quantity: 2, purpose: GiveawayPurpose.INFLUENCER, date: '2024-03-05' },
  { id: 'give2', batchId: 'batch2', quantity: 5, purpose: GiveawayPurpose.PROMOTION, date: '2024-03-22' },
];