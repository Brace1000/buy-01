import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Media } from '../models/media.model';

@Injectable({
  providedIn: 'root'
})
export class MediaService {
  private readonly API_URL = '/api/media';

  constructor(private http: HttpClient) {}

  uploadMedia(file: File, productId: string): Observable<Media> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('productId', productId);
    return this.http.post<Media>(`${this.API_URL}/upload`, formData);
  }

  getMedia(id: string): Observable<Media> {
    return this.http.get<Media>(`${this.API_URL}/${id}`);
  }

  getProductMedia(productId: string): Observable<Media[]> {
    return this.http.get<Media[]>(`${this.API_URL}/product/${productId}`);
  }

  getMyUploads(): Observable<Media[]> {
    return this.http.get<Media[]>(`${this.API_URL}/my-uploads`);
  }

  deleteMedia(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  getMediaUrl(filename: string): string {
    return `${this.API_URL}/${filename}/download`;
  }
}
