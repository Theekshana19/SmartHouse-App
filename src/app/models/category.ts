export interface Category {
    id?: string;
    name: string;
    description: string;
    color: string;
    icon?: string;
  }
  
  export interface CreateCategoryRequest {
    name: string;
    description: string;
    color: string;
    icon?: string;
  }
  
  export interface UpdateCategoryRequest {
    name: string;
    description: string;
    color: string;
    icon?: string;
  }