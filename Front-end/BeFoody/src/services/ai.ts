import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

  export class AiService {

  private http = inject(HttpClient);

  askFoodAI(question: string): Observable<any> {

    return this.http.post(
      'http://localhost:3000/rag/ask',
      { question }
    );

  }

}

