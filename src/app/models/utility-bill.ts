// src/app/models/utility-bill.model.ts

export enum UtilityType {
    Electricity = 0,
    Water = 1,
    Gas = 2,
    Internet = 3,
    Phone = 4,
    Other = 5
  }
  
  export interface UtilityBill {
    id?: string;
    type: UtilityType;
    amount: number;
    currency: string;
    billDate: Date;
    dueDate: Date;
    isPaid: boolean;
    paidDate?: Date;
    description?: string;
    providerName?: string;
    meterReading?: number;
    consumptionUnits?: string; 
    createdAt: Date;
    updatedAt?: Date;
  }
  
  export interface CreateUtilityBillRequest {
    type: UtilityType;
    amount: number;
    currency: string;
    billDate: Date;
    dueDate: Date;
    isPaid: boolean;
    paidDate?: Date;
    description?: string;
    providerName?: string;
    meterReading?: number;
    consumptionUnits?: string;
  }
  
  export interface UpdateUtilityBillRequest {
    type?: UtilityType;
    amount?: number;
    currency?: string;
    billDate?: Date;
    dueDate?: Date;
    isPaid?: boolean;
    paidDate?: Date;
    description?: string;
    providerName?: string;
    meterReading?: number;
    consumptionUnits?: string;
  }