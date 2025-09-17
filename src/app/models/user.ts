export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    token: string;
    phone?:string;
    address?:string;
  }
  
  export interface UserRegistration extends User {
    password: string;
    confirmPassword?: string;
  }
  
  export interface UserLogin {
    email: string;
    password: string;
  }
  

