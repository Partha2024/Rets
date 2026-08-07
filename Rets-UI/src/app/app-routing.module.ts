import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'create-split',
    loadChildren: () => import('./create-split/create-split.module').then( m => m.CreateSplitPageModule)
  },
  {
    path: 'create-split',
    loadComponent: () => import('./create-split/create-split.page').then(m => m.CreateSplitPage)
  },
  {
    path: 'start-workout',
    loadChildren: () => import('./start-workout/start-workout.module').then( m => m.StartWorkoutPageModule)
  },
  {
    path: 'home-page',
    loadChildren: () => import('./home-page/home-page.module').then( m => m.HomePagePageModule)
  },
  {
    path: 'workout-session/:sessionId',
    loadChildren: () => import('./workout-session-details/workout-session-details.module').then( m => m.WorkoutSessionDetailsPageModule)
  },
  {
    path: 'splits-page',
    loadChildren: () => import('./splits-page/splits-page.module').then( m => m.SplitsPagePageModule)
  },
  {
    path: 'profile-page',
    loadChildren: () => import('./profile-page/profile-page.module').then( m => m.ProfilePagePageModule)
  },
  {
    path: 'reorder-exercises',
    loadChildren: () => import('./reorder-exercises/reorder-exercises.module').then( m => m.ReorderExercisesPageModule)
  },
  {
    path: 'exercise-details',
    loadChildren: () => import('./exercise-details/exercise-details.module').then( m => m.ExerciseDetailsPageModule)
  },
  {
    path: 'water-reminder',
    loadChildren: () => import('./water-reminder/water-reminder.module').then( m => m.WaterReminderPageModule)
  },  {
    path: 'water-reminder',
    loadChildren: () => import('./water-reminder/water-reminder.module').then( m => m.WaterReminderPageModule)
  }

];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
