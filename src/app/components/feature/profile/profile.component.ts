import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { User } from '../../../models/user';
import { UtilityBillService } from '../../../services/utility-bill.service';
import { LocationService } from '../../../services/location.service';
import { ItemService } from '../../../services/item.service';
import Swal from 'sweetalert2';

interface UserStats {
  totalBills: number;
  totalLocations: number;
  totalDevices: number;
  joinedDate: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  loading = true;
  error = '';
  updateForm: FormGroup;
  isEditing = false;
  updateSuccess = false;
  updateError = '';
  stats: UserStats = {
    totalBills: 0,
    totalLocations: 0,
    totalDevices: 0,
    joinedDate: ''
  };

  constructor(
    private authService: AuthService,
    private utilityBillService: UtilityBillService,
    private locationService: LocationService,
    private itemService: ItemService,
    private fb: FormBuilder
  ) {
    this.updateForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern('^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$')]],
      address: ['']
    });
  }

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    this.authService.currentUser.subscribe({
      next: (userData) => {
        console.log('User Data:', userData);
        this.loading = false;
        if (userData) {
          this.user = userData;
          this.updateForm.patchValue({
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            phone: userData.phone || '',
            address: userData.address || ''
          });
          this.loadUserStats();
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = 'Failed to load profile data';
        console.error(err);
      }
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.updateForm.patchValue({
        firstName: this.user?.firstName,
        lastName: this.user?.lastName,
        email: this.user?.email,
        phone: this.user?.phone || '',
        address: this.user?.address || ''
      });
    }
  }

  onSubmit(): void {
    if (this.updateForm.invalid || !this.user?.id) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid Form',
        text: 'Please fill out the form correctly before submitting.',
        confirmButtonText: 'OK',
      });
      return;
    }
  
    this.loading = true;
  
    this.authService.updateProfile(this.user.id, this.updateForm.value).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.loading = false;
        this.isEditing = false;
  
        // Show success alert using SweetAlert2
        Swal.fire({
          icon: 'success',
          title: 'Profile Updated',
          text: 'Your profile has been successfully updated!',
          showConfirmButton: false,
          timer: 3000, // Auto-close after 3 seconds
        });
      },
      error: (err) => {
        this.loading = false;
  
        // Show error alert using SweetAlert2
        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: 'Failed to update profile. Please try again.',
          confirmButtonText: 'OK',
        });
  
        console.error(err);
      },
    });
  }
  
  loadUserStats(): void {
    if (!this.user?.id) return;
    
    const userId = this.user.id;
    
    // Load utility bills
    this.utilityBillService.getBills().subscribe({
      next: (bills) => {
        this.stats.totalBills = bills.length;
      },
      error: (err) => {
        console.error('Error loading bills:', err);
      }
    });

    // Load locations
    this.locationService.getLocations(userId).subscribe({
      next: (locations) => {
        this.stats.totalLocations = locations.length;
      },
      error: (err) => {
        console.error('Error loading locations:', err);
      }
    });

    // Load devices
    this.itemService.getItems().subscribe({
      next: (items) => {
        this.stats.totalDevices = items.length;
      },
      error: (err) => {
        console.error('Error loading devices:', err);
      }
    });
  }

  getInitials(): string {
    if (!this.user) return '';
    return (this.user.firstName?.charAt(0) || '') + (this.user.lastName?.charAt(0) || '');
  }

  getRandomColor(): string {
    if (!this.user?.id) return '#4285f4';
    
    const colors = [
      '#4285f4', // blue
      '#ea4335', // red
      '#fbbc05', // yellow
      '#34a853', // green
      '#8e44ad', // purple
      '#e67e22', // orange
      '#16a085', // teal
      '#d81b60'  // pink
    ];
    
    const hash = this.hashCode(this.user.id);
    return colors[Math.abs(hash) % colors.length];
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0; 
    }
    return hash;
  }
}