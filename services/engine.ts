
import { Category, Component, ProjectInput, BOMItem, SelectionRule, StarterType } from '../types';

/**
 * Calculates Full Load Current (FLC) for a motor.
 * Approximation: 1 kW ~ 1.9A at 415V 3-Phase.
 */
export function calculateFLC(kW: number, voltage: number, phase: number): number {
  if (phase === 1) {
    return (kW * 1000) / (voltage * 0.8); // Simple single phase approximation
  }
  // Standard 3-phase calculation
  return (kW * 1000) / (Math.sqrt(3) * voltage * 0.85); 
}

export function generateBOM(
  project: ProjectInput,
  components: Component[],
  rules: SelectionRule[]
): BOMItem[] {
  const flc = calculateFLC(project.motorKW, project.voltage, project.phase);
  const bom: BOMItem[] = [];

  // 1. Power Components Selection
  const categoriesToSelect = [Category.CONTACTOR, Category.OLR, Category.MCCB];
  
  categoriesToSelect.forEach(cat => {
    const rule = rules.find(r => r.output === cat);
    if (!rule) return;

    let targetValue = flc * rule.multiplier;
    let selected: Component | undefined;

    if (cat === Category.OLR) {
      // OLR uses range matching
      selected = components.find(c => 
        c.category === cat && 
        c.rangeMin !== undefined && c.rangeMax !== undefined &&
        flc >= c.rangeMin && flc <= c.rangeMax
      );
    } else {
      // Others use rating matching (>= target)
      const matches = components
        .filter(c => c.category === cat && c.rating >= targetValue)
        .sort((a, b) => a.rating - b.rating); // Pick the closest one
      selected = matches[0];
    }

    if (selected) {
      bom.push({
        id: crypto.randomUUID(),
        item: `${cat} for ${project.motorKW}kW Motor`,
        make: selected.make,
        model: selected.model,
        qty: project.quantity,
        unitPrice: selected.price,
        total: selected.price * project.quantity,
        category: cat
      });
    }
  });

  // 2. Add Standard Accessories (Control Components)
  const accessories = [
    { cat: Category.PUSH_BUTTON, name: 'Start Push Button', model: 'Flush Green' },
    { cat: Category.PUSH_BUTTON, name: 'Stop Push Button', model: 'Mushroom Red' },
    { cat: Category.INDICATOR, name: 'ON Lamp', model: 'LED Green' },
    { cat: Category.INDICATOR, name: 'OFF Lamp', model: 'LED Red' }
  ];

  accessories.forEach(acc => {
    const component = components.find(c => c.category === acc.cat && c.model === acc.model);
    if (component) {
      bom.push({
        id: crypto.randomUUID(),
        item: acc.name,
        make: component.make,
        model: component.model,
        qty: project.quantity,
        unitPrice: component.price,
        total: component.price * project.quantity,
        category: acc.cat
      });
    }
  });

  return bom;
}
