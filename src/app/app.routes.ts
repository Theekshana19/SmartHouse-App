import { Routes } from '@angular/router';
import { SignupComponent } from './components/feature/signup/signup.component';
import { LocationAddComponent } from './components/feature/location-add/location-add.component';
import { LocationListComponent } from './components/feature/location-list/location-list.component';
import { LoginComponent } from './components/feature/login/login.component';
import { LocationEditComponent } from './components/feature/location-edit/location-edit.component';
import { HomeComponent } from './components/feature/home/home.component';
import { CategoryListComponent } from './components/feature/category-list/category-list.component';
import { CategoryAddComponent } from './components/feature/category-add/category-add.component';
import { CategoryEditComponent } from './components/feature/category-edit/category-edit.component';
import { UtilityBillListComponent } from './components/feature/utility-bill-list/utility-bill-list.component';
import { UtilityBillFormComponent } from './components/feature/utility-bill-form/utility-bill-form.component';
import { ProfileComponent } from './components/feature/profile/profile.component';
import { ItemListComponent } from './components/feature/item-list/item-list.component';
import { ItemFormComponent } from './components/feature/item-form/item-form.component';
import { ItemDetailComponent } from './components/feature/item-detail/item-detail.component';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: '/home'
    },
    {
        path: 'home',
        component: HomeComponent
    },
    {
        path: '',
        children: [

            {
                path: 'login', component: LoginComponent
            },
            {
                path: 'signup', component: SignupComponent
            }
        ]
    },
    {
        path: 'locations',
        children: [
            { path: '', component: LocationListComponent },
            { path: 'add', component: LocationAddComponent },
            { path: 'edit/:id', component: LocationEditComponent }
        ]
    },
    {
        path: 'categories',
        children: [
            { path: '', component: CategoryListComponent },
            { path: 'add', component: CategoryAddComponent },
            { path: 'edit/:id', component: CategoryEditComponent }
        ]
    },
    {
        path: 'utilitybills',
        children: [
            { path: '', component: UtilityBillListComponent },
            { path: 'add', component: UtilityBillFormComponent },
            { path: 'edit/:id', component: UtilityBillFormComponent }
        ]
    },
    {
        path:'profile',
        component:ProfileComponent
    },
    {
        path: 'items',
        children: [
          {
            path: '',
            component: ItemListComponent
          },
          {
            path: 'add',
            component: ItemFormComponent
          },
          {
            path: 'edit/:id',
            component: ItemFormComponent
          },
          {
            path: ':id',
            component: ItemDetailComponent
          },
          { path: ':id/usage', loadComponent: () => import('./components/feature/item-usage-form/item-usage-form.component').then(m => m.ItemUsageFormComponent) }
        ]
      }
    ];
    

