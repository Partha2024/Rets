import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EditWorkoutSessionPage } from './edit-workout-session.page';

const routes: Routes = [
  {
    path: '',
    component: EditWorkoutSessionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EditWorkoutSessionPageRoutingModule {}
