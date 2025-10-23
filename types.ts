export type Page = 'Dashboard' | 'Materials' | 'Recipes' | 'Production' | 'Finished Products' | 'Sales' | 'Giveaways' | 'Expenses' | 'Suppliers' | 'Staff' | 'Tools' | 'Reports';

export enum MaterialType {
  RAW = 'Raw Material',
  PACKAGING = 'Packaging',
}

export enum Unit {
    G = 'g',
    ML = 'ml',
    PIECE = 'piece',
    KG = 'kg',
    L = 'l',
    OZ = 'oz',
    LB = 'lb',
    FLOZ = 'fl oz',
}

export interface MaterialPurchase {
  id: string;
  supplierId: string;
  purchaseDate: string;
  quantityPurchased: number;
  quantityRemaining: number;
  unitCost: number;
  expiryDate?: string;
}

export interface Material {
  id: string;
  name: string;
  type: MaterialType;
  unit: Unit;
  lowStockThreshold: number;
  purchases: MaterialPurchase[];
}


export interface RecipeMaterial {
  materialId: string;
  quantity: number;
}

export interface Recipe {
  id: string;
  name: string;
  unitOutput: number;
  outputUnit: Unit;
  rawMaterials: RecipeMaterial[];
  packagingMaterials: RecipeMaterial[];
  notes?: string;
}

export interface ProductionBatch {
  id: string;
  batchCode: string;
  recipeId: string;
  producedQuantity: number;
  productionDate: string;
  costPerUnit: number;
  totalCost: number;
  stock: number;
}

export interface Sale {
  id:string;
  batchId: string;
  quantity: number;
  salePricePerUnit: number;
  saleDate: string;
}

export enum ExpenseCategory {
  UTILITIES = 'فواتير (كهرباء, مياه)',
  SHIPPING = 'شحن وتوصيل',
  WAGES = 'أجور ومكافآت',
  MARKETING_ADVERTISING = 'تسويق وإعلان',
  RENT = 'إيجار',
  SUPPLIES_CONSUMABLES = 'مستلزمات (أدوات, مواد استهلاكية)',
  PACKAGING_SERVICES = 'خدمات تغليف (طباعة, تغليف)',
  OTHER = 'مصروفات أخرى',
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  description: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  materialType: MaterialType;
}

export enum MaterialMovementType {
  ADDITION = 'Addition',
  USAGE = 'Usage',
  EXPIRATION = 'Expiration',
}

export interface MaterialMovement {
  id: string;
  materialId: string;
  type: MaterialMovementType;
  quantity: number;
  date: string;
  notes?: string;
}

export enum ToolCondition {
  NEW = 'New',
  GOOD = 'Good',
  NEEDS_REPAIR = 'Needs Repair',
}

export interface Tool {
  id: string;
  name: string;
  condition: ToolCondition;
  lastMaintenanceDate: string;
  notes?: string;
}

export enum GiveawayPurpose {
  TEST = 'تجربة',
  INFLUENCER = 'مؤثرين',
  GIFT = 'هدية',
  PROMOTION = 'عرض ترويجي',
}

export interface Giveaway {
  id: string;
  batchId: string;
  quantity: number;
  purpose: GiveawayPurpose;
  date: string;
}

export enum StaffRateType {
  HOURLY = 'بالساعة',
  DAILY = 'باليوم',
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  rate: number;
  rateType: StaffRateType;
}

export interface WorkLog {
  id: string;
  staffId: string;
  date: string;
  unitsWorked: number;
  cost: number;
  batchId?: string;
}

export type CostingMethod = 'FIFO' | 'LIFO' | 'Average';