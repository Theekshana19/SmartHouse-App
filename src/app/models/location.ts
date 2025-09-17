export enum LocationType {
    Room = 0,
    Floor = 1,
    Building = 2,
    Outdoor = 3,
    Other = 4
  }
  
  export interface Location {
    id?: string;
    name: string;
    description: string;
    type: LocationType;
  }
  
  export interface CreateLocationRequest {
    name: string;
    description: string;
    type: LocationType;
  }
  
  export interface UpdateLocationRequest {
    name: string;
    description: string;
    type: LocationType;
  }