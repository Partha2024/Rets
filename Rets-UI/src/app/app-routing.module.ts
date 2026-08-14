import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'create-split',
    loadChildren: () => import('./Split/create-split/create-split.module').then( m => m.CreateSplitPageModule)
  },
  {
    path: 'create-split',
    loadComponent: () => import('./Split/create-split/create-split.page').then(m => m.CreateSplitPage)
  },
  {
    path: 'start-workout',
    loadChildren: () => import('./Workout/start-workout/start-workout.module').then( m => m.StartWorkoutPageModule)
  },
  {
    path: 'home-page',
    loadChildren: () => import('./Home/home-page/home-page.module').then( m => m.HomePagePageModule)
  },
  {
    path: 'workout-session/:sessionId',
    loadChildren: () => import('./Home/workout-session-details/workout-session-details.module').then( m => m.WorkoutSessionDetailsPageModule)
  },
  {
    path: 'splits-page',
    loadChildren: () => import('./Split/splits-page/splits-page.module').then( m => m.SplitsPagePageModule)
  },
  {
    path: 'profile-page',
    loadChildren: () => import('./Profile/profile-page/profile-page.module').then( m => m.ProfilePagePageModule)
  },
  {
    path: 'reorder-exercises',
    loadChildren: () => import('./Split/reorder-exercises/reorder-exercises.module').then( m => m.ReorderExercisesPageModule)
  },
  {
    path: 'exercise-details',
    loadChildren: () => import('./Profile/exercise-details/exercise-details.module').then( m => m.ExerciseDetailsPageModule)
  },
  {
    path: 'water-reminder',
    loadChildren: () => import('./Profile/water-reminder/water-reminder.module').then( m => m.WaterReminderPageModule)
  },
  {
    path: 'edit-workout-session',
    loadChildren: () => import('./Home/edit-workout-session/edit-workout-session.module').then( m => m.EditWorkoutSessionPageModule)
  }


];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
