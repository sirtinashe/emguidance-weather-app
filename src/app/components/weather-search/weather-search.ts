import { Component, EventEmitter, Output, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-weather-search',
  imports: [CommonModule, FormsModule],
  templateUrl: './weather-search.html',
  styleUrl: './weather-search.css',
})
export class WeatherSearch {
  @Output() search = new EventEmitter<string>();
  @Output() stopSearch = new EventEmitter<void>();
  @Input() isLoading: boolean = false;
  
  searchQuery: string = '';
  searchType: 'name' | 'coordinates' = 'name';
  
  getPlaceholder(): string {
    return this.searchType === 'name' 
      ? 'eg Joburg'
      : 'eg 51.5074,-0.1278';
  }
  
  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.search.emit(this.searchQuery.trim());
    }
  }
  
  onStop(): void {
    this.stopSearch.emit();
  }
  
  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.onSearch();
    }
  }

  setQueryAndSearch(query: string): void {
    this.searchQuery = query;
    this.onSearch();
  }
}
