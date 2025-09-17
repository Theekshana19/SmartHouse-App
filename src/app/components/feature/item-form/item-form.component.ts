import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ItemService } from '../../../services/item.service';
import { CategoryService } from '../../../services/category.service';
import { LocationService } from '../../../services/location.service';
import { ItemStatus, CreateItemRequest, UpdateItemRequest } from '../../../models/item';
import Swal from 'sweetalert2';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-item-form',
  templateUrl: './item-form.component.html',
  styleUrls: ['./item-form.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule]
})
export class ItemFormComponent implements OnInit {
  itemForm: FormGroup;
  isEditMode = false;
  loading = false;
  itemId: string | null = null;
  errorMessage = '';
  categories: any[] = [];
  locations: any[] = [];
  
  ItemStatus = ItemStatus;
  
  constructor(
    private formBuilder: FormBuilder,
    private itemService: ItemService,
    private categoryService: CategoryService,
    private locationService: LocationService,
    private route: ActivatedRoute,
    private router: Router,
    private authService:AuthService
  ) {
    this.itemForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadLocations();
    
    this.route.params.subscribe(params => {
      this.itemId = params['id'] || null;
      this.isEditMode = !!this.itemId;
      
      if (this.isEditMode && this.itemId) {
        this.loadItemData(this.itemId);
      }
    });
  }
  
  createForm(): FormGroup {
    return this.formBuilder.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      categoryId: ['', [Validators.required]],
      locationId: ['', [Validators.required]],
      serialNumber: ['', [Validators.maxLength(50)]],
      purchaseDate: [null],
      price: [null, [Validators.min(0)]],
      status: [ItemStatus.Available, [Validators.required]],
      model: ['', [Validators.maxLength(100)]],
      manufacturer: ['', [Validators.maxLength(100)]],
      imageUrl: [''],
      lowStockThreshold: [null, [Validators.min(0)]],
      quantity: [null, [Validators.min(0), Validators.required]]
    });
  }
  
  loadCategories(): void {
    const userId = this.authService.currentUserValue?.id;
    
    if (!userId) {
      this.errorMessage = 'User information is missing. Please log in again.';
      return;
    }
    
    this.categoryService.getCategories(userId).subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.errorMessage = 'Failed to load categories. Some features may not work properly.';
      }
    });
  }
  
  loadLocations(): void {

    const userId = this.authService.currentUserValue?.id;

    if (!userId) {
      this.errorMessage = 'User information is missing. Please log in again.';
      return;
    }

    this.locationService.getLocations(userId).subscribe({
      next: (data) => {
        this.locations = data;
      },
      error: (err) => {
        console.error('Failed to load locations', err);
        this.errorMessage = 'Failed to load locations. Some features may not work properly.';
      }
    });
  }
  
  loadItemData(id: string): void {
    this.loading = true;
    
    this.itemService.getItemById(id).subscribe({
      next: (item) => {
        this.itemForm.patchValue({
          name: item.name,
          description: item.description || '',
          categoryId: item.categoryId,
          locationId: item.locationId,
          serialNumber: item.serialNumber || '',
          purchaseDate: item.purchaseDate ? this.formatDateForInput(item.purchaseDate) : null,
          price: item.price || null,
          status: Number(item.status),
          model: item.model || '',
          manufacturer: item.manufacturer || '',
          imageUrl: item.imageUrl || '',
          lowStockThreshold: item.lowStockThreshold || null,
          quantity: item.quantity || null
        });
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load item data', err);
        this.errorMessage = 'Failed to load item data. Please try again.';
        this.loading = false;
      }
    });
  }
  
  formatDateForInput(date: string | Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  onSubmit(): void {
    if (this.itemForm.invalid) {
      Object.keys(this.itemForm.controls).forEach(key => {
        this.itemForm.get(key)?.markAsTouched();
      });
      return;
    }
    
    this.loading = true;
    
    const formValue = this.itemForm.value;
    formValue.quantity = parseFloat(formValue.quantity);
    
    if (this.isEditMode && this.itemId) {
      const updateData: UpdateItemRequest = {
        name: formValue.name,
        description: formValue.description,
        categoryId: formValue.categoryId,
        locationId: formValue.locationId,
        serialNumber: formValue.serialNumber,
        purchaseDate: formValue.purchaseDate ? new Date(formValue.purchaseDate) : undefined,
        price: formValue.price,
        status: Number(formValue.status),
        model: formValue.model,
        manufacturer: formValue.manufacturer,
        imageUrl: formValue.imageUrl,
        lowStockThreshold: formValue.lowStockThreshold,
        quantity: formValue.quantity
      };
      
      this.itemService.updateItem(this.itemId, updateData).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Item Updated',
            text: 'Item has been updated successfully',
            timer: 2000,
            showConfirmButton: false
          });
          
          this.router.navigate(['/items']);
        },
        error: (err) => {
          console.error('Failed to update item', err);
          this.errorMessage = err.error?.message || 'Failed to update item. Please try again.';
          this.loading = false;
        }
      });
    } else {
      const createData: CreateItemRequest = {
        name: formValue.name,
        description: formValue.description,
        categoryId: formValue.categoryId,
        locationId: formValue.locationId,
        serialNumber: formValue.serialNumber,
        purchaseDate: formValue.purchaseDate ? new Date(formValue.purchaseDate) : undefined,
        price: formValue.price,
        status: Number(formValue.status),
        model: formValue.model,
        manufacturer: formValue.manufacturer,
        imageUrl: formValue.imageUrl,
        lowStockThreshold: formValue.lowStockThreshold,
        quantity: formValue.quantity
      };
      
      this.itemService.createItem(createData).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Item Created',
            text: 'Item has been created successfully',
            timer: 2000,
            showConfirmButton: false
          });
          
          this.router.navigate(['/items']);
        },
        error: (err) => {
          console.error('Failed to create item', err);
          this.errorMessage = err.error?.message || 'Failed to create item. Please try again.';
          this.loading = false;
        }
      });
    }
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
  
  onCancel(): void {
    this.router.navigate(['/items']);
  }
  
  get f() { return this.itemForm.controls; }
}