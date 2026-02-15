
export enum Category {
  MCCB = 'MCCB',
  MCB = 'MCB',
  CONTACTOR = 'CONTACTOR',
  OLR = 'OLR',
  CABLE = 'CABLE',
  TERMINAL = 'TERMINAL',
  PUSH_BUTTON = 'PUSH_BUTTON',
  INDICATOR = 'INDICATOR',
  SELECTOR_SWITCH = 'SELECTOR_SWITCH',
  TIMER = 'TIMER',
  RELAY = 'RELAY'
}

export enum StarterType {
  DOL = 'DOL',
  STAR_DELTA = 'STAR_DELTA',
  VFD = 'VFD',
  SOFT_STARTER = 'SOFT_STARTER'
}

export interface Component {
  id: string;
  make: string;
  category: Category;
  model: string;
  rating: number; // For contactors/MCCBs (Amps)
  rangeMin?: number; // For OLR
  rangeMax?: number; // For OLR
  poles: number;
  ka: number;
  price: number;
  type: string;
  remarks: string;
}

export interface ProjectInput {
  name: string;
  motorKW: number;
  voltage: number;
  phase: number;
  starterType: StarterType;
  quantity: number;
  controlVoltage: number;
  panelType: string;
}

export interface BOMItem {
  id: string;
  item: string;
  make: string;
  model: string;
  qty: number;
  unitPrice: number;
  total: number;
  category: Category;
  locked?: boolean;
}

export interface SelectionRule {
  id: string;
  input: string;
  output: Category;
  operator: 'GE' | 'LE' | 'RANGE' | 'MATCH';
  multiplier: number;
  description: string;
}
