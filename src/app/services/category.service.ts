import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Category, CreateCategoryRequest, UpdateCategoryRequest } from '../models/category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/api/category`;

  constructor(private http: HttpClient) { }


  getCategories(id:string): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/user/${id}`);
  }


  getCategoryById(id: string,userId: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}/${userId}`);
  }


  createCategory(categoryData: CreateCategoryRequest,id: string): Observable<Category> {
    return this.http.post<Category>(`${this.apiUrl}/${id}`, categoryData);
  }


  updateCategory(id: string,userId:string, categoryData: UpdateCategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}/${userId}`, categoryData);
  }


  deleteCategory(id: string,userId: string): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/${id}/${userId}`);
  }


  checkNameExists(name: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/name-exists/${name}`);
  }
}