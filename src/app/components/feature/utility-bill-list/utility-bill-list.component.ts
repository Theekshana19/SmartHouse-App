import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { UtilityBillService } from '../../../services/utility-bill.service';
import { UtilityBill, UtilityType } from '../../../models/utility-bill';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-utility-bill-list',
  templateUrl: './utility-bill-list.component.html',
  styleUrls: ['./utility-bill-list.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule]
})
export class UtilityBillListComponent implements OnInit {
  bills: UtilityBill[] = [];
  filteredBills: UtilityBill[] = [];
  loading = false;
  error = '';
  searchControl = new FormControl('');
  activeFilter: 'all' | 'upcoming' | 'pastDue' | 'paid' = 'all';

  constructor(
    private utilityBillService: UtilityBillService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadBills();
    this.searchControl.valueChanges.subscribe(searchTerm => {
      this.applyFilters(this.activeFilter, searchTerm || '');
    });
  }

  loadBills(): void {
    this.loading = true;
    this.error = '';

    this.utilityBillService.getBills()
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (data) => {
          this.bills = data.sort((a, b) =>
            new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
          );
          this.filteredBills = [...this.bills];
          this.applyFilters(this.activeFilter, this.searchControl.value || '');
        },
        error: (err) => {
          this.error = 'Failed to load utility bills. Please try again.';
          console.error(err);
        }
      });
  }

  setFilter(filter: 'all' | 'upcoming' | 'pastDue' | 'paid'): void {
    this.activeFilter = filter;
    this.applyFilters(filter, this.searchControl.value || '');
  }

  applyFilters(filter: string, searchTerm: string): void {
    let statusFiltered = this.bills;

    switch (filter) {
      case 'upcoming':
        statusFiltered = this.bills.filter(bill => !bill.isPaid && !this.isPastDue(bill.dueDate));
        break;
      case 'pastDue':
        statusFiltered = this.bills.filter(bill => this.isPastDue(bill.dueDate));
        break;
      case 'paid':
        statusFiltered = this.bills.filter(bill => bill.isPaid);
        break;
      default:
        break;
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      this.filteredBills = statusFiltered.filter(bill =>
        this.getUtilityTypeLabel(bill.type).toLowerCase().includes(term) ||
        (bill.providerName && bill.providerName.toLowerCase().includes(term)) ||
        bill.amount.toString().includes(term) ||
        new Date(bill.dueDate).toLocaleDateString().toLowerCase().includes(term) ||
        (bill.description && bill.description.toLowerCase().includes(term))
      );
    } else {
      this.filteredBills = statusFiltered;
    }
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  navigateToAdd(): void {
    this.router.navigate(['/utilitybills/add']);
  }

  navigateToEdit(id: string): void {
    if (!id) return;
    this.router.navigate(['/utilitybills/edit', id]);
  }

  deleteBill(id: string): void {
    if (!id) return;
    Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        this.utilityBillService.deleteBill(id)
          .pipe(finalize(() => this.loading = false))
          .subscribe({
            next: () => {
              this.loadBills();
              Swal.fire(
                'Deleted!',
                'The bill has been deleted.',
                'success'
              );
            },
            error: (err) => {
              this.error = 'Failed to delete bill. Please try again.';
              console.error(err);
              Swal.fire(
                'Error!',
                'There was an issue deleting the bill. Please try again later.',
                'error'
              );
            }
          });
      }
    });
  }
  

  markAsPaid(id: string): void {
    if (!id) return;

    this.loading = true;
    this.utilityBillService.markAsPaid(id)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: () => {
          this.loadBills();
        },
        error: (err) => {
          this.error = 'Failed to mark bill as paid. Please try again.';
          console.error(err);
        }
      });
  }

  getUtilityTypeLabel(type: UtilityType): string {
    return UtilityType[type];
  }

  isPastDue(dueDate: Date): boolean {
    return new Date(dueDate) < new Date() && !this.isPaidBill(dueDate);
  }

  isPaidBill(dueDate: Date): boolean {
    const bill = this.bills.find(b => new Date(b.dueDate).getTime() === new Date(dueDate).getTime());
    return bill ? bill.isPaid : false;
  }

  getDueDateClass(bill: UtilityBill): string {
    if (bill.isPaid) {
      return 'paid';
    }
    return new Date(bill.dueDate) < new Date() ? 'past-due' : 'upcoming';
  }

  viewBillDetails(bill: UtilityBill): void {
    const details = `
      <div class="text-left">
        <p><strong>Type:</strong> ${this.getUtilityTypeLabel(bill.type)}</p>
        <p><strong>Provider:</strong> ${bill.providerName || 'N/A'}</p>
        <p><strong>Amount:</strong> ${bill.amount} ${bill.currency}</p>
        <p><strong>Bill Date:</strong> ${new Date(bill.billDate).toLocaleDateString()}</p>
        <p><strong>Due Date:</strong> ${new Date(bill.dueDate).toLocaleDateString()}</p>
        <p><strong>Status:</strong> ${bill.isPaid ? 'Paid' : (this.isPastDue(bill.dueDate) ? 'Past Due' : 'Upcoming')}</p>
        ${bill.isPaid && bill.paidDate ? `<p><strong>Paid on:</strong> ${new Date(bill.paidDate).toLocaleDateString()}</p>` : ''}
        ${bill.description ? `<p><strong>Description:</strong> ${bill.description}</p>` : ''}
        ${bill.meterReading ? `<p><strong>Meter Reading:</strong> ${bill.meterReading}${bill.consumptionUnits ? ' ' + bill.consumptionUnits : ''}</p>` : ''}
      </div>
    `;
  
    Swal.fire({
      title: 'Utility Bill Details',
      html: details,
      icon: 'success',
      width: '500px',
      background: '#fff',
      confirmButtonText: 'Close',
      confirmButtonColor: '#4285f4',
      showClass: {
        popup: `animate__animated animate__fadeInUp animate__faster`
      },
      hideClass: {
        popup: `animate__animated animate__fadeOutDown animate__faster`
      }
    });
  }

  togglePaidDetails(bill: UtilityBill): void {
    if (bill.isPaid && bill.paidDate) {
      const paidDate = new Date(bill.paidDate);
      const formattedDate = paidDate.toLocaleDateString();
      alert(`Paid on: ${formattedDate}`);
    }
  }

  getTotalDue(): number {
    return this.bills
      .filter(bill => !bill.isPaid)
      .reduce((sum, bill) => sum + bill.amount, 0);
  }

  getPastDueCount(): number {
    return this.bills.filter(bill => this.isPastDue(bill.dueDate)).length;
  }

  getUpcomingCount(): number {
    return this.bills.filter(bill => !bill.isPaid && !this.isPastDue(bill.dueDate)).length;
  }

  isActiveFilter(filter: string): boolean {
    return this.activeFilter === filter;
  }

  openFilterModal(): void {
    alert('Advanced filtering options would appear here!');
  }

  generateReport(): void {
    const doc = new jsPDF();
    
    doc.setProperties({
      title: 'Utility Bills Report',
      author: 'Utility Bill Management System',
      creator: 'Utility Bill Management System'
    });

    doc.setFontSize(18);
    doc.text('Utility Bills Report', 14, 20);

    const tableData = this.filteredBills.map(bill => [
      this.getUtilityTypeLabel(bill.type),
      bill.providerName || 'N/A',
      `${bill.amount.toFixed(2)} ${bill.currency}`,
      new Date(bill.billDate).toLocaleDateString(),
      new Date(bill.dueDate).toLocaleDateString(),
      bill.isPaid ? 'Paid' : (this.isPastDue(bill.dueDate) ? 'Past Due' : 'Upcoming'),
      bill.description || 'N/A'
    ]);

    autoTable(doc, {
      head: [['Type', 'Provider', 'Amount', 'Bill Date', 'Due Date', 'Status', 'Description']],
      body: tableData,
      startY: 30,
      theme: 'grid',
      headStyles: {
        fillColor: [66, 139, 202],
        textColor: [255, 255, 255]
      },
      styles: {
        fontSize: 10,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 25 },
        2: { cellWidth: 20 },
        3: { cellWidth: 20 },
        4: { cellWidth: 20 },
        5: { cellWidth: 20 },
        6: { cellWidth: 45 } 
      }
    });

    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }

    doc.save('utility-bills-report.pdf');
  }

}