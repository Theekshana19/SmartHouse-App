import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ItemService } from '../../../services/item.service';
import { Item } from '../../../models/item';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-usage-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './item-usage-form.component.html',
  styleUrls: ['./item-usage-form.component.scss']
})
export class ItemUsageFormComponent {
  usageForm: FormGroup;
  items: Item[] = [];

  constructor(
    private fb: FormBuilder,
    private itemService: ItemService,
    private http: HttpClient
  ) {
    this.usageForm = this.fb.group({
      itemId: ['', Validators.required],
      usedQuantity: [null, [Validators.required, Validators.min(0.01)]],
      usedOn: [new Date().toISOString().substring(0, 10), Validators.required]
    });

    this.loadItems();
  }

  loadItems(): void {
    this.itemService.getItems().subscribe({
      next: (data) => this.items = data,
      error: () => Swal.fire('Error', 'Failed to load items', 'error')
    });
  }

  onSubmit(): void {
    if (this.usageForm.invalid) {
      this.usageForm.markAllAsTouched();
      return;
    }

    const usageData = this.usageForm.value;
    this.http.post('/api/item-usage', usageData).subscribe({
      next: () => {
        Swal.fire('Success', 'Usage logged successfully', 'success');
        this.usageForm.reset({
          itemId: '',
          usedQuantity: null,
          usedOn: new Date().toISOString().substring(0, 10)
        });
      },
      error: () => Swal.fire('Error', 'Failed to log usage', 'error')
    });
  }
}
