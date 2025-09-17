import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CreateUtilityBillRequest,UtilityBill,UpdateUtilityBillRequest } from '../models/utility-bill';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UtilityBillService {
  private apiUrl = `${environment.apiUrl}/api/utilitybills`;

  constructor(
    private http: HttpClient, 
    private authService: AuthService
  ) {}

  getBills(): Observable<UtilityBill[]> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<UtilityBill[]>(`${this.apiUrl}/user/${userId}`);
  }

  getBillById(id: string): Observable<UtilityBill> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<UtilityBill>(`${this.apiUrl}/${id}/${userId}`);
  }


  createBill(billData: CreateUtilityBillRequest, id: string): Observable<UtilityBill> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.post<UtilityBill>(`${this.apiUrl}/${userId}`, billData);
}

  updateBill(id: string, billData: UpdateUtilityBillRequest): Observable<UtilityBill> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.put<UtilityBill>(`${this.apiUrl}/${id}/${userId}`, billData);
  }

  deleteBill(id: string): Observable<boolean> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.delete<boolean>(`${this.apiUrl}/${id}/${userId}`);
  }

  markAsPaid(id: string): Observable<UtilityBill> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.patch<UtilityBill>(`${this.apiUrl}/${id}/${userId}/pay`, { 
      paidDate: new Date() 
    });
  }
}