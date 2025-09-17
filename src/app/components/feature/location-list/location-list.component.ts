import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LocationService } from '../../../services/location.service';
import { Location, LocationType } from '../../../models/location';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-location-list',
  templateUrl: './location-list.component.html',
  styleUrls: ['./location-list.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class LocationListComponent implements OnInit {
  locations: Location[] = [];
  loading = false;
  errorMessage = '';

  filteredLocations: Location[] = [];
  searchTerm = '';
  selectedType = -1; 

  constructor(
    private locationService: LocationService,
    private router: Router,
    private authService: AuthService
  ) { }


  ngOnInit(): void {
    this.loadLocations();
  }

  loadLocations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.authService.currentUser.pipe().subscribe((u) => {
      if (!u) {
        this.loading = false;
        this.errorMessage = 'User information is missing. Please log in again.';
        return;
      }
      this.locationService.getLocations(u.id)
        .subscribe({
          next: (data) => {
            this.locations = data;
            this.filteredLocations = [...this.locations];
            this.loading = false;
          },
          error: (error) => {
            this.errorMessage = error.error?.message || 'An error occurred while loading locations.';
            this.loading = false;
          }
        });
    })
  }

  getLocationTypeName(type: LocationType): string {
    return LocationType[type];
  }

  navigateToAdd(): void {
    this.router.navigate(['/locations/add']);
  }

  navigateToEdit(id: string): void {
    this.router.navigate([`/locations/edit/${id}`]);
  }


  deleteLocation(id: string): void {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.currentUser.pipe().subscribe((u) => {
          if (!u) {
            this.loading = false;
            this.errorMessage = 'User information is missing. Please log in again.';
            return;
          }

          this.locationService.deleteLocation(id, u.id)
            .subscribe({
              next: () => {
                Swal.fire({
                  title: "Deleted!",
                  text: "Your location has been deleted.",
                  icon: "success"
                });

                this.locations = this.locations.filter(location => location.id !== id);
                this.filteredLocations = this.filteredLocations.filter(location => location.id !== id);
              },
              error: (error) => {
                this.errorMessage = error.error?.message || 'An error occurred while deleting the location.';

                Swal.fire({
                  title: "Error!",
                  text: this.errorMessage,
                  icon: "error"
                });
              }
            });
        });
      }
    });
  }
  applyFilters(): void {
    this.filteredLocations = this.locations.filter(location => {
      const matchesSearch = this.searchTerm === '' ||
        location.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        location.description.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesType = this.selectedType === -1 || location.type === this.selectedType;

      return matchesSearch && matchesType;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedType = -1;
    this.filteredLocations = [...this.locations];
  }

  generateReport(): void {
    const doc = new jsPDF();
    
    doc.setProperties({
      title: 'Locations Report',
      author: 'Location Management System',
      creator: 'Location Management System'
    });

    doc.setFontSize(18);
    doc.text('Locations Report', 14, 20);

    const tableData = this.filteredLocations.map(location => [
      location.name,
      this.getLocationTypeName(location.type),
      location.description || 'No description',
      // location.createdAt ? new Date(location.createdAt).toLocaleDateString() : 'N/A'
    ]);

    autoTable(doc, {
      head: [['Name', 'Type', 'Description', 'Created At']],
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

    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }
    doc.save('locations-report.pdf');
  }
}