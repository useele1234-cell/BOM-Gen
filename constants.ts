
import { Category, Component, SelectionRule, StarterType } from './types';

export const INITIAL_COMPONENTS: Component[] = [
  // Contactors
  { id: '1', make: 'Schneider', category: Category.CONTACTOR, model: 'LC1D09', rating: 9, poles: 3, ka: 0, price: 1250, type: 'Power', remarks: 'TeSys D' },
  { id: '2', make: 'Schneider', category: Category.CONTACTOR, model: 'LC1D12', rating: 12, poles: 3, ka: 0, price: 1450, type: 'Power', remarks: 'TeSys D' },
  { id: '3', make: 'Schneider', category: Category.CONTACTOR, model: 'LC1D18', rating: 18, poles: 3, ka: 0, price: 1850, type: 'Power', remarks: 'TeSys D' },
  { id: '4', make: 'Schneider', category: Category.CONTACTOR, model: 'LC1D25', rating: 25, poles: 3, ka: 0, price: 2450, type: 'Power', remarks: 'TeSys D' },
  { id: '5', make: 'Siemens', category: Category.CONTACTOR, model: '3RT2015', rating: 7, poles: 3, ka: 0, price: 1100, type: 'Power', remarks: 'Sirus' },
  
  // OLRs
  { id: '6', make: 'Schneider', category: Category.OLR, model: 'LRD01', rating: 0, rangeMin: 0.1, rangeMax: 0.16, poles: 3, ka: 0, price: 950, type: 'Protection', remarks: 'Bimetallic' },
  { id: '7', make: 'Schneider', category: Category.OLR, model: 'LRD12', rating: 0, rangeMin: 7, rangeMax: 10, poles: 3, ka: 0, price: 1150, type: 'Protection', remarks: 'Bimetallic' },
  { id: '8', make: 'Schneider', category: Category.OLR, model: 'LRD14', rating: 0, rangeMin: 12, rangeMax: 18, poles: 3, ka: 0, price: 1350, type: 'Protection', remarks: 'Bimetallic' },
  
  // MCCBs
  { id: '9', make: 'ABB', category: Category.MCCB, model: 'XT1N 160', rating: 16, poles: 3, ka: 25, price: 4500, type: 'Breaker', remarks: 'Tmax XT' },
  { id: '10', make: 'ABB', category: Category.MCCB, model: 'XT1N 160', rating: 25, poles: 3, ka: 25, price: 4800, type: 'Breaker', remarks: 'Tmax XT' },
  { id: '11', make: 'ABB', category: Category.MCCB, model: 'XT1N 160', rating: 63, poles: 3, ka: 25, price: 5500, type: 'Breaker', remarks: 'Tmax XT' },

  // Control
  { id: '12', make: 'L&T', category: Category.PUSH_BUTTON, model: 'Flush Green', rating: 0, poles: 1, ka: 0, price: 180, type: 'Control', remarks: '22.5mm' },
  { id: '13', make: 'L&T', category: Category.PUSH_BUTTON, model: 'Mushroom Red', rating: 0, poles: 1, ka: 0, price: 220, type: 'Control', remarks: 'Emergency' },
  { id: '14', make: 'L&T', category: Category.INDICATOR, model: 'LED Red', rating: 0, poles: 0, ka: 0, price: 120, type: 'Control', remarks: '230V AC' },
  { id: '15', make: 'L&T', category: Category.INDICATOR, model: 'LED Green', rating: 0, poles: 0, ka: 0, price: 120, type: 'Control', remarks: '230V AC' },
];

export const DEFAULT_RULES: SelectionRule[] = [
  { id: 'r1', input: 'FLC', output: Category.CONTACTOR, operator: 'GE', multiplier: 1, description: 'Contactor rating must be >= Full Load Current' },
  { id: 'r2', input: 'FLC', output: Category.OLR, operator: 'RANGE', multiplier: 1, description: 'FLC must fall within OLR min-max range' },
  { id: 'r3', input: 'FLC', output: Category.MCCB, operator: 'GE', multiplier: 1.25, description: 'MCCB rating must be >= 125% of FLC' },
];
