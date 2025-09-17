import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { CategoryService } from '../../../services/category.service';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-category-edit',
  templateUrl: './category-edit.component.html',
  styleUrls: ['./category-edit.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class CategoryEditComponent implements OnInit {
  categoryForm!: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  categoryId: string = '';

  // Predefined colors for category
  predefinedColors: string[] = [
    '#4169E1', // Royal Blue
    '#1E90FF', // Dodger Blue
    '#32CD32', // Lime Green
    '#FF8C00', // Dark Orange
    '#DC143C', // Crimson
    '#9370DB', // Medium Purple
    '#20B2AA', // Light Sea Green
    '#FF6347', // Tomato
    '#4682B4', // Steel Blue
    '#2E8B57'  // Sea Green
  ];

  // SVG path icons
  iconOptions: { name: string, path: string }[] = [
    { name: 'Light', path: 'M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6A4.997 4.997 0 0 1 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z' },
    { name: 'Thermostat', path: 'M15 13V5c0-1.66-1.34-3-3-3S9 3.34 9 5v8c-1.21.91-2 2.37-2 4 0 2.76 2.24 5 5 5s5-2.24 5-5c0-1.63-.79-3.09-2-4zm-4-8c0-.55.45-1 1-1s1 .45 1 1h-2z' },
    { name: 'Security', path: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z' },
    { name: 'Entertainment', path: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L22 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z' },
    { name: 'Water', path: 'M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8zm0 18c-3.35 0-6-2.57-6-6.2 0-2.34 1.95-5.44 6-9.14 4.05 3.7 6 6.79 6 9.14 0 3.63-2.65 6.2-6 6.2zm-4-8c0 2.2 1.79 4 4 4 .5 0 .97-.09 1.4-.25-.27-.68-.4-1.43-.4-2.25 0-1.25.35-2.23.9-3.05-1.09-.6-1.9-1.73-1.9-3.05 0-.39.06-.78.18-1.14C10.82 7.42 9.34 8.88 8 10c0 0 0 2 0 2z' },
    { name: 'Kitchen', path: 'M18 2.01 6 2c-1.1 0-2 .89-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.11-.9-1.99-2-1.99zM18 20H6v-9.02h12V20zm0-11H6V4h12v5zM8 5h2v3H8zm0 7h2v5H8z' },
    { name: 'Bedroom', path: 'M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V7H1v10h22v-6c0-2.21-1.79-4-4-4z' },
    { name: 'Garden', path: 'M12 22c4.97 0 9-4.03 9-9-4.97 0-9 4.03-9 9zM5.6 10.25c0 1.38 1.12 2.5 2.5 2.5.53 0 1.01-.16 1.42-.44l-.02.19c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5l-.02-.19c.4.28.89.44 1.42.44 1.38 0 2.5-1.12 2.5-2.5 0-1-.59-1.85-1.43-2.25.84-.4 1.43-1.25 1.43-2.25 0-1.38-1.12-2.5-2.5-2.5-.53 0-1.01.16-1.42.44l.02-.19C14.5 2.12 13.38 1 12 1S9.5 2.12 9.5 3.5l.02.19c-.4-.28-.89-.44-1.42-.44-1.38 0-2.5 1.12-2.5 2.5 0 1 .59 1.85 1.43 2.25-.84.4-1.43 1.25-1.43 2.25zM12 5.5c1.38 0 2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5S9.5 9.38 9.5 8s1.12-2.5 2.5-2.5zM3 13c0 4.97 4.03 9 9 9 0-4.97-4.03-9-9-9z' }
  ];

  selectedColor: string = '';
  selectedIcon: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private categoryService: CategoryService,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.categoryId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.categoryId) {
      this.router.navigate(['/categories']);
      return;
    }

    this.loadCategory();
  }

  get f() { return this.categoryForm.controls; }

  initForm(): void {
    this.categoryForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
      description: ['', [Validators.maxLength(200)]],
      color: ['', [Validators.required]],
      icon: ['']
    });
  }

  loadCategory(): void {
    this.loading = true;

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }
      this.categoryService.getCategoryById(this.categoryId, u.id)
        .subscribe({
          next: (category) => {
            this.selectedColor = category.color;
            this.selectedIcon = category.icon || '';

            this.categoryForm.patchValue({
              name: category.name,
              description: category.description,
              color: category.color,
              icon: category.icon
            });

            this.loading = false;
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'An error occurred while loading the category.';
            this.loading = false;
          }
        });
    })
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.f['color'].setValue(color);
  }

  selectIcon(path: string): void {
    this.selectedIcon = path;
    this.f['icon'].setValue(path);
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.categoryForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const categoryData = {
      name: this.f['name'].value,
      description: this.f['description'].value,
      color: this.f['color'].value,
      icon: this.f['icon'].value
    };

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }
      this.categoryService.updateCategory(this.categoryId, u.id, categoryData)
        .subscribe({
          next: () => {
            Swal.fire({
              title: "Do you want to save the changes?",
              showDenyButton: true,
              showCancelButton: true,
              confirmButtonText: "Save",
              denyButtonText: `Don't save`
            }).then((result) => {
              if (result.isConfirmed) {
                Swal.fire("Saved!", "", "success").then(() => {
                  this.loading = false;
                  this.router.navigate(['/categories']);
                });
              } else if (result.isDenied) {
                Swal.fire("Changes are not saved", "", "info").then(() => {
                  this.loading = false;
                  this.router.navigate(['/categories']);
                });
              } else {
                this.loading = false;
              }
            });
          },
          error: error => {
            this.loading = false;
            this.errorMessage = error.error?.message || 'An error occurred while updating the category.';
          }
        });
    })
  }

  cancel(): void {
    this.router.navigate(['/categories']);
  }
}