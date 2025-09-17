import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Item, CreateItemRequest, UpdateItemRequest } from '../models/item';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private apiUrl = `${environment.apiUrl}/api/items`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getItems(): Observable<Item[]> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<Item[]>(`${this.apiUrl}/user/${userId}`);
  }

  getItemById(id: string): Observable<Item> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<Item>(`${this.apiUrl}/${id}/${userId}`);
  }

  createItem(itemData: CreateItemRequest): Observable<Item> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.post<Item>(`${this.apiUrl}/${userId}`, itemData);
  }

  updateItem(id: string, itemData: UpdateItemRequest): Observable<Item> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.put<Item>(`${this.apiUrl}/${id}/${userId}`, itemData);
  }

  deleteItem(id: string): Observable<boolean> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.delete<boolean>(`${this.apiUrl}/${id}/${userId}`);
  }

  getItemsByCategory(categoryId: string): Observable<Item[]> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<Item[]>(`${this.apiUrl}/category/${categoryId}/${userId}`);
  }

  getItemsByLocation(locationId: string): Observable<Item[]> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<Item[]>(`${this.apiUrl}/location/${locationId}/${userId}`);
  }
  
  // logRunOut(data: { itemId: string, quantityBought: number, runOutDate: string }): Observable<any> {
  //   const userId = this.authService.currentUserValue?.id;
  //   return this.http.post(`${this.apiUrl}/RunOutLog/${userId}`, data);
  // }

}