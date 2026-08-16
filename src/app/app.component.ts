import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Uber App';
  activeTab: 'ride' | 'driver' | 'wallet' | 'history' = 'ride';

  setTab(tab: 'ride' | 'driver' | 'wallet' | 'history') {
    this.activeTab = tab;
  }
}
