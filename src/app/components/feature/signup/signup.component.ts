import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SignupService } from '../../../services/signup.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule,RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss']
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private signupService: SignupService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.signupForm = this.formBuilder.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      address: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  // Validator for password matching
  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    } else {
      const confirmPassErrors = formGroup.get('confirmPassword')?.errors;
      if (confirmPassErrors) {
        delete confirmPassErrors['passwordMismatch'];
        formGroup.get('confirmPassword')?.setErrors(
          Object.keys(confirmPassErrors).length === 0 ? null : confirmPassErrors
        );
      }
    }
    return null;
  }

  get f() { return this.signupForm.controls; }

  onSubmit() {
    this.submitted = true;

    if (this.signupForm.invalid) {
      const firstElementWithError = document.querySelector('.is-invalid');
      if (firstElementWithError) {
        firstElementWithError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    this.loading = true;
    
    const userData = {
      firstName: this.f['firstName'].value,
      lastName: this.f['lastName'].value,
      email: this.f['email'].value,
      phoneNumber: this.f['phoneNumber'].value,
      address: this.f['address'].value,
      password: this.f['password'].value,
      confirmPassword: this.f['confirmPassword'].value
      
    };

    this.signupService.registerUser(userData)
      .subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Registration Successful!',
            text: 'Your account has been created. You can now log in.',
            timer: 2000,
            showConfirmButton: false,
            background: '#fff',
            position: 'center'
          });

          setTimeout(() => {
            this.router.navigate(['/login'], { queryParams: { registered: true } });
          },2000);
        },
        error: (error) => {
          this.errorMessage = error?.error?.message || 'Registration failed. Please try again.';
          this.loading = false;
        }
      });
  }
}