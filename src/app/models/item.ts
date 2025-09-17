export enum ItemStatus {
    Available = 0,
    InUse = 1,
    Maintenance = 2,
    OutOfStock = 3
  }
  
  export interface Item {
    id: string;
    name: string;
    description?: string;
    categoryId: string;
    categoryName?: string;
    locationId: string;
    locationName?: string;
    serialNumber?: string;
    purchaseDate?: Date;
    price?: number;
    status: ItemStatus;
    model?: string;
    manufacturer?: string;
    imageUrl?: string;
    createdAt?: Date;
    updatedAt?: Date;
    lowStockThreshold? : number;
    quantity : number;
    ranOutItemName?: string;
  }
  
  export interface CreateItemRequest {
    name: string;
    description?: string;
    categoryId: string;
    locationId: string;
    serialNumber?: string;
    purchaseDate?: Date;
    price?: number;
    status: ItemStatus;
    model?: string;
    manufacturer?: string;
    imageUrl?: string;
    lowStockThreshold? : number;
    quantity : number;
  }
  
  export interface UpdateItemRequest {
    name?: string;
    description?: string;
    categoryId?: string;
    locationId?: string;
    serialNumber?: string;
    purchaseDate?: Date;
    price?: number;
    status?: ItemStatus;
    model?: string;
    manufacturer?: string;
    imageUrl?: string;
    lowStockThreshold? : number;
    quantity : number;
  }

  export interface ItemUsageLog {
    id?: string;           
    itemId: string;         
    usedQuantity: number;   
    usedOn: string;         
    userId?: string;        
  }

  export interface ItemRunOutLog {
    id: string;           
    itemId: string;         
    quantityBought: number; 
    runOutDate: string;     
    userId?: string;     
    predictedRunOutDate: string;  // ✅ <-- This

  } 

