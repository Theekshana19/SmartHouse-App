import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { Location, CreateLocationRequest, UpdateLocationRequest } from '../models/location'
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private apiUrl = `${environment.apiUrl}/api/locations`;

  constructor(private http: HttpClient,private authService:AuthService) { }


  getLocations(id:string): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.apiUrl}/user/${id}`);
  }


  getLocationById(id: string,userId: string): Observable<Location> {
    return this.http.get<Location>(`${this.apiUrl}/${id}/${userId}`);
  }


  createLocation(locationData: CreateLocationRequest,id:string): Observable<Location> {
    console.log("Id s here", id)
    return this.http.post<Location>(`${this.apiUrl}/${id}`, locationData);
  }


  updateLocation(id: string,userId: string,locationData: UpdateLocationRequest): Observable<Location> {
    return this.http.put<Location>(`${this.apiUrl}/${id}/${userId}`, locationData);
  }


  deleteLocation(id: string,userId: string): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/${id}/${userId}`);
  }


  checkNameExists(name: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/name-exists/${name}`);
  }
}