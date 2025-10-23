import { Material } from './types';

export const getMaterialTotalQuantity = (material: Material): number => {
  return material.purchases.reduce((acc, p) => acc + p.quantityRemaining, 0);
};

export const getMaterialAverageCost = (material: Material): number => {
  const totalQuantity = getMaterialTotalQuantity(material);
  if (totalQuantity === 0) {
    // Return the cost of the last purchase if out of stock, or 0
    return material.purchases[material.purchases.length - 1]?.unitCost || 0;
  }
  const totalValue = material.purchases.reduce((acc, p) => acc + (p.quantityRemaining * p.unitCost), 0);
  return totalValue / totalQuantity;
};