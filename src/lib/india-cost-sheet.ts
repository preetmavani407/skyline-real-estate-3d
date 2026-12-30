export type IndianTaxState = "Gujarat" | "Maharashtra" | "Karnataka";

export interface StateTaxRule {
  state: IndianTaxState;
  stampDutyMalePercent: number;
  stampDutyFemalePercent: number;
  registrationPercent: number;
  registrationCapINR?: number;
  femaleRegistrationWaiver: boolean;
  underConstructionGstPercent: number;
  note: string;
}

export const INDIAN_STATE_TAX_RULES: Record<IndianTaxState, StateTaxRule> = {
  Gujarat: {
    state: "Gujarat",
    stampDutyMalePercent: 4.9,
    stampDutyFemalePercent: 4.9,
    registrationPercent: 1.0,
    femaleRegistrationWaiver: true,
    underConstructionGstPercent: 5.0,
    note: "Gujarat waives the 1% registration fee for sole female buyers (4.9% effective).",
  },
  Maharashtra: {
    state: "Maharashtra",
    stampDutyMalePercent: 6.0,
    stampDutyFemalePercent: 5.0,
    registrationPercent: 1.0,
    registrationCapINR: 30000,
    femaleRegistrationWaiver: false,
    underConstructionGstPercent: 5.0,
    note: "Maharashtra offers a 1% stamp duty concession for female buyers; registration capped at ₹30,000.",
  },
  Karnataka: {
    state: "Karnataka",
    stampDutyMalePercent: 5.0,
    stampDutyFemalePercent: 5.0,
    registrationPercent: 1.0,
    femaleRegistrationWaiver: false,
    underConstructionGstPercent: 5.0,
    note: "Indicative Bengaluru urban residential rate for properties above ₹45 Lakh.",
  },
};

export interface CostSheetInput {
  agreementValue: number;
  state: IndianTaxState;
  isFemaleBuyer: boolean;
  isReadyToMove: boolean;
  floorNumber?: number;
  carpetAreaSqFt?: number;
  floorRiseCharge?: number;
  plcCharge?: number;
  parkingSlots?: number;
  parkingCostPerSlot?: number;
  maintenanceDeposit?: number;
}

export interface CostSheetBreakdown {
  baseValue: number;
  floorRiseCharge: number;
  plcCharge: number;
  parkingCharge: number;
  maintenanceDeposit: number;
  taxableValue: number;
  stampDutyPercent: number;
  stampDutyAmount: number;
  registrationPercent: number;
  registrationAmount: number;
  gstPercent: number;
  gstAmount: number;
  allInTotal: number;
  tokenAmount: number;
  stateNote: string;
  clpSchedule: Array<{
    stage: string;
    percent: number;
    amount: number;
    timing: string;
  }>;
}

export function calculateIndiaCostSheet(input: CostSheetInput): CostSheetBreakdown {
  const rule = INDIAN_STATE_TAX_RULES[input.state] ?? INDIAN_STATE_TAX_RULES.Gujarat;
  const floorRiseCharge = Math.max(0, Math.round(input.floorRiseCharge ?? 0));
  const plcCharge = Math.max(0, Math.round(input.plcCharge ?? 0));
  const parkingSlots = Math.max(0, input.parkingSlots ?? 1);
  const parkingCostPerSlot = Math.max(0, input.parkingCostPerSlot ?? 0);
  const parkingCharge = Math.round(parkingSlots * parkingCostPerSlot);
  const maintenanceDeposit = Math.max(0, Math.round(input.maintenanceDeposit ?? 0));

  const baseValue = Math.max(0, Math.round(input.agreementValue));
  const taxableValue = baseValue + parkingCharge;

  const stampDutyPercent = input.isFemaleBuyer
    ? rule.stampDutyFemalePercent
    : rule.stampDutyMalePercent;
  const stampDutyAmount = Math.round((baseValue * stampDutyPercent) / 100);

  const registrationPercent =
    input.isFemaleBuyer && rule.femaleRegistrationWaiver ? 0 : rule.registrationPercent;
  const rawReg = Math.round((baseValue * registrationPercent) / 100);
  const registrationAmount = rule.registrationCapINR
    ? Math.min(rawReg, rule.registrationCapINR)
    : rawReg;

  const gstPercent = input.isReadyToMove ? 0 : rule.underConstructionGstPercent;
  const gstAmount = Math.round((taxableValue * gstPercent) / 100);

  const allInTotal =
    baseValue +
    parkingCharge +
    maintenanceDeposit +
    stampDutyAmount +
    registrationAmount +
    gstAmount;

  const tokenAmount = Math.min(500000, Math.max(100000, Math.round(baseValue * 0.01)));

  const clpSchedule = [
    {
      stage: "Booking Token & Unit Lock",
      percent: 10,
      amount: Math.round(taxableValue * 0.1),
      timing: "At Reservation",
    },
    {
      stage: "Agreement for Sale (RERA)",
      percent: 15,
      amount: Math.round(taxableValue * 0.15),
      timing: "Within 30 Days",
    },
    {
      stage: "Plinth & Superstructure Slabs",
      percent: 35,
      amount: Math.round(taxableValue * 0.35),
      timing: "Across Slab Casts",
    },
    {
      stage: "Facade, MEP & Interiors",
      percent: 30,
      amount: Math.round(taxableValue * 0.3),
      timing: "Finishing Phase",
    },
    {
      stage: "OC Receipt & Key Handover",
      percent: 10,
      amount: Math.round(taxableValue * 0.1),
      timing: "At Possession",
    },
  ];

  return {
    baseValue,
    floorRiseCharge,
    plcCharge,
    parkingCharge,
    maintenanceDeposit,
    taxableValue,
    stampDutyPercent,
    stampDutyAmount,
    registrationPercent,
    registrationAmount,
    gstPercent,
    gstAmount,
    allInTotal,
    tokenAmount,
    stateNote: rule.note,
    clpSchedule,
  };
}
