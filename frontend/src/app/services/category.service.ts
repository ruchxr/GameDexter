import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
    private selectedCategorySource = new BehaviorSubject<string>('All');
    selectedCategory$ = this.selectedCategorySource.asObservable();

    setCategory(category:string){
      this.selectedCategorySource.next(category);
    }
}
