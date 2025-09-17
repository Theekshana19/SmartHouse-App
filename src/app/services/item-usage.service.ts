import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "../../environments/environment.development";
import { AuthService } from "./auth.service";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ItemUsageService {
  private apiUrl = `${environment.apiUrl}/api/item-usage`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  logUsage(data: { itemId: string; usedQuantity: number; usedOn: string }): Observable<any> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.post(`${this.apiUrl}/${userId}`, data);
  }

  getUsageLogs(itemId: string): Observable<any[]> {
    const userId = this.authService.currentUserValue?.id;
    return this.http.get<any[]>(`${this.apiUrl}/logs/${itemId}/${userId}`);
  }
}
