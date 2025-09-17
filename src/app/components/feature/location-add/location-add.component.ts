import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LocationService } from '../../../services/location.service';
import { LocationType } from '../../../models/location';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-location-add',
  templateUrl: './location-add.component.html',
  styleUrls: ['./location-add.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule]
})
export class LocationAddComponent implements OnInit {
  locationForm!: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  locationTypes = Object.keys(LocationType)
    .filter(key => !isNaN(Number(LocationType[key as keyof typeof LocationType])))
    .map(key => ({
      value: LocationType[key as keyof typeof LocationType],
      label: key
    }));

  constructor(
    private formBuilder: FormBuilder,
    private locationService: LocationService,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initForm();
  }

  get f() { return this.locationForm.controls; }

  initForm(): void {
    this.locationForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      type: [LocationType.Room, [Validators.required]]
    });
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.locationForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const locationData = {
      name: this.f['name'].value,
      description: this.f['description'].value,
      type: parseInt(this.f['type'].value)
    };

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }

      this.locationService.createLocation(locationData, u.id)
        .subscribe({
          next: () => {

            Swal.fire({
              icon: 'success',
              title: 'Creation Successful!',
              text: 'Your Location has been created.',
              timer: 2000,
              showConfirmButton: false,
              background: '#fff',
              position: 'center'
            });

            setTimeout(() => {
              this.loading = false;
              this.router.navigate(['/locations']);
            },2000);
          },
          error: error => {
            this.loading = false;
            this.errorMessage = error.error?.message || 'An error occurred while creating the location.';
          }
        });
    });


  }

  cancel(): void {
    this.router.navigate(['/locations']);
  }
}