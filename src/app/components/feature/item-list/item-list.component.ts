import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ItemService } from '../../../services/item.service';
import { Item, ItemStatus } from '../../../models/item';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ItemRanoutUsageService ,ItemRunOutLog} from '../../../services/item-ranout-usage.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule]
})
export class ItemListComponent implements OnInit {
  items: Item[] = [];
  filteredItems: Item[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  statusFilter = 'all';
  categoryFilter = 'all';
  locationFilter = 'all';
  sortBy = 'name';
  sortDirection = 'asc';

 // ✅ Holds prediction logs by itemId
   runOutLogs: { [itemId: string]: ItemRunOutLog[] } = {};
  ItemStatus = ItemStatus;

  
  categories: { id: string, name: string }[] = [];
  locations: { id: string, name: string }[] = [];
  
  constructor(
    private itemService: ItemService,
    private itemRanoutUsageService: ItemRanoutUsageService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.loading = true;
    this.error = '';
  
    this.itemService.getItems().subscribe({
      next: (data) => {
        this.items = data;
        this.extractFilterOptions();
        this.applyFilters();
        this.loading = false;
  
        this.items.forEach(item => this.loadRunOutLogs(item.id)); // ✅ moved here
      },
      error: (err) => {
        this.error = 'Failed to load items. Please try again.';
        console.error(err);
        this.loading = false;
      }
    });
  }
  

  loadRunOutLogs(itemId: string): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;

    this.itemRanoutUsageService.getRunOutLogs(itemId, userId).subscribe({
      next: (logs) => {
        this.runOutLogs[itemId] = logs;
      },
      error: (err) => {
        console.error('Failed to load logs for item ' + itemId, err);
      }
    });
  }

  getDaysLeft(predictedDate: string): number {
    const today = new Date();
    const target = new Date(predictedDate);
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  }
  
  extractFilterOptions(): void {
    const categoryMap = new Map<string, string>();
    this.items.forEach(item => {
      if (item.categoryId && item.categoryName) {
        categoryMap.set(item.categoryId, item.categoryName);
      }
    });
    this.categories = Array.from(categoryMap).map(([id, name]) => ({ id, name }));
    
    const locationMap = new Map<string, string>();
    this.items.forEach(item => {
      if (item.locationId && item.locationName) {
        locationMap.set(item.locationId, item.locationName);
      }
    });
    this.locations = Array.from(locationMap).map(([id, name]) => ({ id, name }));
  }
  
  applyFilters(): void {
    let result = [...this.items];
    
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      result = result.filter(item => 
        item.name.toLowerCase().includes(term) ||
        (item.description && item.description.toLowerCase().includes(term)) ||
        (item.serialNumber && item.serialNumber.toLowerCase().includes(term)) ||
        (item.model && item.model.toLowerCase().includes(term)) ||
        (item.manufacturer && item.manufacturer.toLowerCase().includes(term)) ||
        (item.lowStockThreshold && item.lowStockThreshold.toString().includes(term))

      );
    }
    
    if (this.statusFilter !== 'all') {
      const statusValue = parseInt(this.statusFilter);
      result = result.filter(item => item.status === statusValue);
    }
    
    if (this.categoryFilter !== 'all') {
      result = result.filter(item => item.categoryId === this.categoryFilter);
    }
    
    if (this.locationFilter !== 'all') {
      result = result.filter(item => item.locationId === this.locationFilter);
    }
    
    result = this.sortItems(result);
    
    this.filteredItems = result;
  }
  
  sortItems(items: Item[]): Item[] {
    return items.sort((a, b) => {
      let comparison = 0;
      
      switch (this.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'category':
          comparison = (a.categoryName || '').localeCompare(b.categoryName || '');
          break;
        case 'location':
          comparison = (a.locationName || '').localeCompare(b.locationName || '');
          break;
        case 'status':
          comparison = a.status - b.status;
          break;
        case 'price':
          const priceA = a.price || 0;
          const priceB = b.price || 0;
          comparison = priceA - priceB;
          break;
        case 'date':
          const dateA = a.purchaseDate ? new Date(a.purchaseDate).getTime() : 0;
          const dateB = b.purchaseDate ? new Date(b.purchaseDate).getTime() : 0;
          comparison = dateA - dateB;
          break;
        case 'quantity':
          const quantityA = a.quantity || 0;
          const quantityB = b.quantity || 0;
          comparison = quantityA - quantityB;
          break;
        case 'lowStockThreshold':
          const thresholdA = a.lowStockThreshold || 0;
          const thresholdB = b.lowStockThreshold || 0;
          comparison = thresholdA - thresholdB;
          break;
      }
      
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }
  
  updateSort(field: string): void {
    if (this.sortBy === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortDirection = 'asc';
    }
    
    this.applyFilters();
  }
  
  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.categoryFilter = 'all';
    this.locationFilter = 'all';
    this.applyFilters();
  }
  
  deleteItem(id: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        
        this.itemService.deleteItem(id).subscribe({
          next: () => {
            Swal.fire(
              'Deleted!',
              'Item has been deleted.',
              'success'
            );
            this.loadItems();
          },
          error: (err) => {
            Swal.fire(
              'Error!',
              'Failed to delete item.',
              'error'
            );
            console.error(err);
            this.loading = false;
          }
        });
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

 

  generateReport(): void {
    const doc = new jsPDF({ orientation: 'landscape' });  // Landscape for better width
    const margin = 14;
    
    doc.setProperties({
      title: 'Items Report',
      author: 'Item Management System',
      creator: 'Item Management System'
    });
  
    doc.setFontSize(18);
    const pageWidth = doc.internal.pageSize.getWidth();
    const text = 'Items Report';
    const textWidth = doc.getTextWidth(text);
    const centerX = (pageWidth - textWidth) / 2;
    doc.text(text, centerX, 15); // Center title
  
    const tableData = this.filteredItems.map(item => [
      item.name || '',
      item.categoryName || 'N/A',
      item.locationName || 'N/A',
      this.getStatusLabel(item.status) || '',
      item.serialNumber || 'N/A',
      item.model || 'N/A',
      item.manufacturer || 'N/A',
      item.price ? `$${item.price.toFixed(2)}` : 'N/A',
      item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : 'N/A',
      item.quantity || 0,
      item.lowStockThreshold || 0
    ]);
  
    autoTable(doc, {
      startY: 22,
      margin: { left: margin, right: margin },
      head: [[
        'Name', 'Category', 'Location', 'Status',
        'Serial Number', 'Model', 'Manufacturer',
        'Price', 'Purchase Date', 'Quantity', 'Low Stock'
      ]],
      body: tableData,
      theme: 'striped',
      styles: {
        fontSize: 9,
        cellPadding: 2,
        valign: 'middle'
      },
      headStyles: {
        fillColor: [66, 139, 202],
        textColor: 255,
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 30, halign: 'left' },   // Name
        1: { cellWidth: 30, halign: 'left' },   // Category
        2: { cellWidth: 30, halign: 'left' },   // Location
        3: { cellWidth: 20, halign: 'center' }, // Status
        4: { cellWidth: 30, halign: 'left' },   // Serial Number
        5: { cellWidth: 25, halign: 'left' },   // Model
        6: { cellWidth: 30, halign: 'left' },   // Manufacturer
        7: { cellWidth: 20, halign: 'right' },  // Price
        8: { cellWidth: 25, halign: 'center' }, // Purchase Date
        9: { cellWidth: 20, halign: 'right' },  // Quantity
        10:{ cellWidth: 20, halign: 'right' }   // Low Stock
      }
    });
  
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - margin,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'right' }
      );
    }
  
    doc.save('items-report.pdf');
  }

  openRanOutModal(item: Item): void {
    const runOutDate = new Date().toISOString().substring(0, 10); // Default today
    Swal.fire({
      title: `Log Run-Out for ${item.name}`,
      html:
        `<input id="runOutDate" type="date" class="swal2-input" value="${runOutDate}">` +
        `<input id="quantityBought" type="number" step="0.1" class="swal2-input" placeholder="Quantity Last Bought">`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Save & Predict',
      preConfirm: () => {
        const quantity = parseFloat((document.getElementById('quantityBought') as HTMLInputElement).value);
        const date = (document.getElementById('runOutDate') as HTMLInputElement).value;
  
        if (isNaN(quantity) || quantity <= 0 || !date) {
          Swal.showValidationMessage('Please enter a valid quantity and date.');
          return null;
        }
        return { itemId: item.id, quantityBought: quantity, runOutDate: date };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.submitRunOutLog(result.value);
      }
    });
  }

  // submitRunOutLog(data: { itemId: string, quantityBought: number, runOutDate: string }): void {
  //   const userId = this.authService.currentUserValue?.id;
  //   if (!userId) {
  //     console.error('User ID not found. Cannot log run-out.');
  //     Swal.fire('Error', 'User not authenticated.', 'error');
  //     return;
  //   }
  
  //   this.itemRanoutUsageService.logRunOut(data, userId).subscribe({
  //     next: (res) => {
  //       Swal.fire('Logged!', 'Run-out event has been recorded.', 'success');
  //       this.loadItems(); // Refresh item list
  //     },
  //     error: (err) => {
  //       console.error(err);
  //       Swal.fire('Error', 'Failed to log run-out.', 'error');
  //     }
  //   });
  // }
  

  submitRunOutLog(data: { itemId: string, quantityBought: number, runOutDate: string }): void {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) {
      console.error('User ID not found. Cannot log run-out.');
      Swal.fire('Error', 'User not authenticated.', 'error');
      return;
    }

    this.itemRanoutUsageService.logRunOut(data, userId).subscribe({
      next: (res) => {
        Swal.fire('Logged!', 'Run-out event has been recorded.', 'success');
        this.loadItems();
        
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Error', 'Failed to log run-out.', 'error');
      }
    });
  }
  
}