import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ItemService } from '../../../services/item.service';
import { Item, ItemStatus } from '../../../models/item';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-detail',
  templateUrl: './item-detail.component.html',
  styleUrls: ['./item-detail.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class ItemDetailComponent implements OnInit {
  item: Item | null = null;
  loading = false;
  errorMessage = '';
  
  constructor(
    private itemService: ItemService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadItemData();
  }
  
  loadItemData(): void {
    this.loading = true;
    const itemId = this.route.snapshot.paramMap.get('id');
    
    if (!itemId) {
      this.errorMessage = 'Item ID is missing';
      this.loading = false;
      return;
    }
    
    this.itemService.getItemById(itemId).subscribe({
      next: (data) => {
        this.item = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load item', err);
        this.errorMessage = 'Failed to load item details. Please try again.';
        this.loading = false;
      }
    });
  }
  
  getStatusLabel(status: ItemStatus): string {
    switch (status) {
      case ItemStatus.Available:
        return 'Available';
      case ItemStatus.InUse:
        return 'In Use';
      case ItemStatus.Maintenance:
        return 'Maintenance';
      case ItemStatus.OutOfStock:
        return 'OutOfStock';
      default:
        return 'Unknown';
    }
  }
  
  getStatusClass(status: ItemStatus): string {
    switch (status) {
      case ItemStatus.Available:
        return 'bg-green-100 text-green-800';
      case ItemStatus.InUse:
        return 'bg-blue-100 text-blue-800';
      case ItemStatus.Maintenance:
        return 'bg-yellow-100 text-yellow-800';
      case ItemStatus.OutOfStock:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
  
  formatDate(date: Date | string | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  }
  
  formatCurrency(value: number | undefined): string {
    if (value === undefined || value === null) return 'N/A';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }
  
  editItem(): void {
    if (this.item) {
      this.router.navigate(['/items/edit', this.item.id]);
    }
  }
  
  deleteItem(): void {
    if (!this.item) return;
    
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed && this.item) {
        this.loading = true;
        
        this.itemService.deleteItem(this.item.id!).subscribe({
          next: () => {
            Swal.fire(
              'Deleted!',
              'Item has been deleted.',
              'success'
            );
            this.router.navigate(['/items']);
          },
          error: (err) => {
            console.error('Failed to delete item', err);
            Swal.fire(
              'Error!',
              'Failed to delete item.',
              'error'
            );
            this.loading = false;
          }
        });
      }
    });
  }
  
  goBack(): void {
    this.router.navigate(['/items']);
  }
}