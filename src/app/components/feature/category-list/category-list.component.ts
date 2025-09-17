import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Category } from '../../../models/category';
import { CategoryService } from '../../../services/category.service';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})
export class CategoryListComponent implements OnInit {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  loading = false;
  errorMessage = '';
  searchTerm = '';
  
  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }
      this.categoryService.getCategories(u.id)
      .subscribe({
        next: (data) => {
          this.categories = data;
          this.filteredCategories = [...this.categories];
          this.loading = false;
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'An error occurred while loading categories.';
          this.loading = false;
        }
      });
    })
  }
  
  applyFilter(): void {
    if (!this.searchTerm.trim()) {
      this.filteredCategories = [...this.categories];
      return;
    }
    
    const search = this.searchTerm.toLowerCase().trim();
    this.filteredCategories = this.categories.filter(
      category => category.name.toLowerCase().includes(search) || 
                 category.description.toLowerCase().includes(search)
    );
  }
  
  clearFilter(): void {
    this.searchTerm = '';
    this.filteredCategories = [...this.categories];
  }

  navigateToAdd(): void {
    this.router.navigate(['/categories/add']);
  }

  navigateToEdit(id: string): void {
    this.router.navigate([`/categories/edit/${id}`]);
  }

  deleteCategory(id: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this category!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;
        
        this.authService.currentUser.pipe().subscribe((u) => {
          if (!u) {
            this.loading = false;
            this.errorMessage = 'User information is missing. Please log in again.';
            return;
          }
          
          this.categoryService.deleteCategory(id, u.id)
            .subscribe({
              next: () => {
                this.loading = false;
                this.categories = this.categories.filter(category => category.id !== id);
                this.filteredCategories = this.filteredCategories.filter(category => category.id !== id);
                
                Swal.fire(
                  'Deleted!',
                  'Your category has been deleted.',
                  'success'
                );
              },
              error: (error) => {
                this.loading = false;
                this.errorMessage = error.error?.message || 'An error occurred while deleting the category.';
                
                Swal.fire(
                  'Error!',
                  this.errorMessage,
                  'error'
                );
              }
            });
        });
      }
    });
  }

  getContrastColor(bgColor: string): string {
    const hex = bgColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Calculate brightness
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    // Return black or white based on brightness
    return brightness > 128 ? '#000000' : '#FFFFFF';
  }

  generateReport(): void {
    const doc = new jsPDF();
    
    // Set document properties
    doc.setProperties({
      title: 'Categories Report',
      author: 'Category Management System',
      creator: 'Category Management System'
    });

    // Add title
    doc.setFontSize(18);
    doc.text('Categories Report', 14, 20);

    // Prepare table data
    const tableData = this.filteredCategories.map(category => [
      category.name,
      category.description || 'No description',
      // category.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A'
    ]);

    // Add table using autoTable
    autoTable(doc, {
      head: [['Name', 'Description', 'Created At']],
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
      }
    });

    // Add footer with page numbers
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }

    // Save the PDF
    doc.save('categories-report.pdf');
  }
}