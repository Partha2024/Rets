import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { SplitService, Split } from '../services/split.service';
import {
  AlertController,
  RefresherCustomEvent,
  ToastController,
  NavController,
  LoadingController,
} from '@ionic/angular';
import type { OverlayEventDetail } from '@ionic/core';
import { addIcons } from 'ionicons';
import { addCircleOutline, ellipsisVertical, syncOutline, trashOutline, swapVerticalOutline } from 'ionicons/icons';

@Component({
  selector: 'app-splits-page',
  templateUrl: './splits-page.page.html',
  styleUrls: ['./splits-page.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SplitsPagePage implements OnInit {
  splits: Split[] = [];

  isLoading: boolean = true;
  isRefreshing: boolean = false;

  constructor(
    private router: Router,
    private splitService: SplitService,
    private toastController: ToastController,
    private alertController: AlertController,
    private navCtrl: NavController,
    private loadingController: LoadingController,
    private cdr: ChangeDetectorRef
  ) {addIcons({ addCircleOutline, ellipsisVertical, syncOutline, trashOutline, swapVerticalOutline });}

  loadSplits(): void {
    this.splitService.getSplits().subscribe({
      next: (data) => {
        this.splits = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error loading exercises:', err);
        this.cdr.markForCheck();
      },
    });
  }

  ngOnInit(): void {
    this.loadSplits();
  }

  ionViewWillEnter() {
    const savedSplits = localStorage.getItem('splits');
    if (savedSplits) {
      this.splits = JSON.parse(savedSplits);
    }
  }

  onAddClick(event: Event) {
    event.stopPropagation();
    this.router.navigate(['/create-split']);
  }

  getActionSheetButtons(splitId: number | undefined) {
    return [
      {
        text: 'Edit Split',
        role: 'editSplit',
        icon: 'sync-outline',
        handler: () => {
          this.handleEditClick(splitId);
        },
        data: { action: 'replace' },
      },
      {
        text: 'Delete Split',
        role: 'destructive',
        icon: 'trash-outline',
        data: { action: 'delete' },
      },
      {
        text: 'Reorder Exercise',
        role: 'reorder',
        icon: 'swap-vertical-outline',
        data: {
          action: 'reorder',
        },
        handler: () => {
          this.navCtrl.navigateForward('/reorder-exercises', {
            queryParams: { split_id: splitId },
          });
        },
      },
      {
        text: 'Cancel',
        role: 'cancel',
        data: {
          action: 'cancel',
        },
      },
    ];
  }

  async presentDeleteAlert(
    event: CustomEvent<OverlayEventDetail>,
    splitId: number | undefined,
  ) {
    const alert = await this.alertController.create({
      header: 'Are you sure?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          cssClass: 'alert-button-confirm',
          handler: () => {
            this.handleDeleteClick(event, splitId);
          },
        },
      ],
    });
    await alert.present();
  }

  editActionHandler(
    event: CustomEvent<OverlayEventDetail>,
    splitId: number | undefined,
  ) {
    if (event.detail.role === 'destructive') {
      this.presentDeleteAlert(event, splitId);
    }
  }

  async handleDeleteClick(
    event: CustomEvent<OverlayEventDetail>,
    split_id: number | undefined,
  ) {
    if (event.detail.role === 'destructive' && split_id !== undefined) {
      const loading = await this.loadingController.create({
        message: 'Deleting Split',
        spinner: 'crescent',
      });
      await loading.present();
      this.splitService.deleteSplit(split_id).subscribe({
        next: () => {
          setTimeout(async () => {
            const toast = await this.toastController.create({
              message: 'Split deleted successfully.',
              duration: 3000,
              color: 'success',
              position: 'bottom',
              swipeGesture: 'vertical',
            });
            await toast.present();
          }, 1000);
          this.loadSplits();
        },
        error: (err: any) => {
          console.error('Error deleting split:', err);
        },
        complete: async () => {
          await loading.dismiss();
        },
      });
    }
  }

  async handleEditClick(split_id: number | undefined) {
    this.router.navigate(['/create-split'], {
      queryParams: { split_id: split_id },
    });
  }

  handleStartWorkoutClick(split_id: number | undefined) {
    this.router.navigate(['/start-workout'], {
      queryParams: { split_id: split_id },
    });
  }

  doRefresh(event: RefresherCustomEvent) {
    this.isRefreshing = true;
    setTimeout(() => {
      window.location.reload();
      this.isRefreshing = false;
      event.target.complete();
    }, 1000);
  }
}
