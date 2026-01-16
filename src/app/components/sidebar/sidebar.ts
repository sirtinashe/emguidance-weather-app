import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  activeItem: string = 'weather';

  navItems = [
    { id: 'weather', label: 'Weather', icon: '☀️' },
    { id: 'cities', label: 'Cities', icon: '📍' },
    { id: 'map', label: 'Map', icon: '🗺️' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  setActive(itemId: string) {
    this.activeItem = itemId;
  }
}
