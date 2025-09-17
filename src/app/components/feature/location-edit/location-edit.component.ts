import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { LocationService } from '../../../services/location.service';
import { LocationType } from '../../../models/location';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-location-edit',
  templateUrl: './location-edit.component.html',
  styleUrls: ['./location-edit.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule]
})
export class LocationEditComponent implements OnInit {
  locationForm!: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  locationId: string = '';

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
    private route: ActivatedRoute,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.locationId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.locationId) {
      this.router.navigate(['/locations']);
      return;
    }

    this.loadLocation();
  }

  get f() { return this.locationForm.controls; }

  initForm(): void {
    this.locationForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      type: [LocationType.Room, [Validators.required]]
    });
  }

  loadLocation(): void {
    this.loading = true;

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }
      this.locationService.getLocationById(this.locationId, u.id)
        .subscribe({
          next: (location) => {
            this.locationForm.patchValue({
              name: location.name,
              description: location.description,
              type: location.type
            });
            this.loading = false;
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'An error occurred while loading the location.';
            this.loading = false;
          }
        });
    })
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
      this.locationService.updateLocation(this.locationId, u.id, locationData)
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
                  this.router.navigate(['/locations']);
                });
              } else if (result.isDenied) {
                Swal.fire("Changes are not saved", "", "info").then(() => {
                  this.loading = false;
                  this.router.navigate(['/locations']);
                });
              } else {
                this.loading = false;
              }
            });
            
          },
          error: error => {
            this.loading = false;
            this.errorMessage = error.error?.message || 'An error occurred while updating the location.';
          }
        });
    })

  }
  cancel(): void {
    this.router.navigate(['/locations']);
  }
}