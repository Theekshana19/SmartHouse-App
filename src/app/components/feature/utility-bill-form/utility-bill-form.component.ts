import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { UtilityBillService } from '../../../services/utility-bill.service';
import { UtilityType } from '../../../models/utility-bill';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-utility-bill-form',
  templateUrl: './utility-bill-form.component.html',
  styleUrls: ['./utility-bill-form.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule]
})
export class UtilityBillFormComponent implements OnInit {
  billForm!: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  billId: string | null = null;
  isEditMode = false;
  
  utilityTypes = Object.keys(UtilityType)
    .filter(key => !isNaN(Number(UtilityType[key as keyof typeof UtilityType])))
    .map(key => ({
      value: UtilityType[key as keyof typeof UtilityType],
      label: key
    }));
  
  currencies = ['USD', 'EUR', 'LKR', 'CAD', 'AUD'];

  constructor(
    private formBuilder: FormBuilder,
    private utilityBillService: UtilityBillService,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initForm();
    
    this.route.params.subscribe(params => {
      this.billId = params['id'] || null;
      this.isEditMode = !!this.billId;
      
      if (this.isEditMode && this.billId) {
        this.loadBillData(this.billId);
      }
    });
  }

  get f() { return this.billForm.controls; }

  initForm(): void {
    this.billForm = this.formBuilder.group({
      type: [UtilityType.Electricity, Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      currency: ['LKR', Validators.required],
      billDate: [new Date(), Validators.required],
      dueDate: [new Date(), Validators.required],
      isPaid: [false],
      paidDate: [null],
      description: ['', [Validators.maxLength(500)]],
      providerName: ['', [Validators.maxLength(100)]],
      meterReading: [null],
      consumptionUnits: ['', [Validators.maxLength(50)]]
    });
  }

  loadBillData(id: string): void {
    this.loading = true;
    this.utilityBillService.getBillById(id)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (bill) => {
          this.billForm.patchValue({
            type: bill.type,
            amount: bill.amount,
            currency: bill.currency,
            billDate: this.formatDateForInput(bill.billDate),
            dueDate: this.formatDateForInput(bill.dueDate),
            isPaid: bill.isPaid,
            paidDate: this.formatDateForInput(bill.paidDate),
            description: bill.description || '',
            providerName: bill.providerName || '',
            meterReading: bill.meterReading || null,
            consumptionUnits: bill.consumptionUnits || ''
          });
        },
        error: (err) => {
          this.errorMessage = 'Failed to load bill data. Please try again.';
          console.error(err);
        }
      });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.billForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const billData = {
      type: parseInt(this.f['type'].value),
      amount: this.f['amount'].value,
      currency: this.f['currency'].value,
      billDate: this.f['billDate'].value,
      dueDate: this.f['dueDate'].value,
      isPaid: this.f['isPaid'].value,
      paidDate: this.f['isPaid'].value ? this.f['paidDate'].value : null,
      description: this.f['description'].value,
      providerName: this.f['providerName'].value,
      meterReading: this.f['meterReading'].value,
      consumptionUnits: this.f['consumptionUnits'].value
    };

    this.authService.currentUser.pipe().subscribe((user) => {
      if (!user) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }

      if (this.isEditMode && this.billId) {
        this.utilityBillService.updateBill(this.billId, billData)
          .subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Update Successful!',
                text: 'Your utility bill has been updated.',
                timer: 2000,
                showConfirmButton: false,
                background: '#fff',
                position: 'center'
              });

              setTimeout(() => {
                this.loading = false;
                this.router.navigate(['/utilitybills']);
              }, 2000);
            },
            error: error => {
              this.loading = false;
              this.errorMessage = error.error?.message || 'Failed to update bill. Please try again.';
            }
          });
      } else {
        this.utilityBillService.createBill(billData, user.id)
          .subscribe({
            next: () => {
              Swal.fire({
                icon: 'success',
                title: 'Creation Successful!',
                text: 'Your utility bill has been created.',
                timer: 2000,
                showConfirmButton: false,
                background: '#fff',
                position: 'center'
              });

              setTimeout(() => {
                this.loading = false;
                this.router.navigate(['/utilitybills']);
              }, 2000);
            },
            error: error => {
              this.loading = false;
              this.errorMessage = error.error?.message || 'Failed to create new bill. Please try again.';
            }
          });
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/utilitybills']);
  }

formatDateForInput(dateValue: string | Date | null | undefined): string {
  if (!dateValue) return '';
  
  let date: Date;
  if (typeof dateValue === 'string') {
    date = new Date(dateValue);
  } else if (dateValue instanceof Date) {
    date = dateValue;
  } else {
    return '';
  }
  
  if (isNaN(date.getTime())) return '';
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

}