import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment'; // Adjust the path if needed
import { Observable } from 'rxjs';
import { ItemRunOutLog } from '../models/item';

export interface CreateRunOutLogRequest {
  itemId: string;
  quantityBought: number;
  runOutDate: string; // Use ISO string format: '2025-05-08'
}

@Injectable({
  providedIn: 'root'
})
export class ItemRanoutUsageService {

  private apiUrl = `${environment.apiUrl}/api/RunOutLog`;

  constructor(private http: HttpClient) {}


  logRunOut(data: CreateRunOutLogRequest, userId: string): Observable<ItemRunOutLog> {
    return this.http.post<ItemRunOutLog>(`${this.apiUrl}/${userId}`, data);
  }
  getRunOutLogs(itemId: string, userId: string): Observable<ItemRunOutLog[]> {
    return this.http.get<ItemRunOutLog[]>(`${this.apiUrl}/logs/${itemId}/${userId}`);
  }
}

export type { ItemRunOutLog };
