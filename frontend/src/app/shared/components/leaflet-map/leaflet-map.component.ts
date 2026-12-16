import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { formatActivityPrice } from '../../../core/models/activity.helpers';
import { Activity } from '../../../core/models/domain.models';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'dm-leaflet-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #mapContainer
      class="w-full overflow-hidden rounded-2xl border"
      [style.height]="height()"
      style="border-color: var(--dm-border)"
    ></div>
  `,
})
export class LeafletMapComponent implements AfterViewInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly theme = inject(ThemeService);

  readonly mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');

  readonly activities = input<Activity[]>([]);
  readonly centerLat = input<number>(51.5255);
  readonly centerLng = input<number>(-0.0777);
  readonly zoom = input<number>(11);
  readonly height = input<string>('480px');
  readonly pickMode = input<boolean>(false);

  readonly locationPicked = output<{ latitude: number; longitude: number }>();

  private map: L.Map | null = null;
  private tileLayer: L.TileLayer | null = null;
  private markersLayer: L.LayerGroup | null = null;
  private pickMarker: L.CircleMarker | null = null;

  constructor() {
    effect(() => {
      const mode = this.theme.mode();
      if (this.map) {
        this.applyTileLayer(mode);
      }
    });

    effect(() => {
      const items = this.activities();
      const lat = this.centerLat();
      const lng = this.centerLng();
      if (this.map) {
        this.renderMarkers(items, lat, lng);
      }
    });
  }

  ngAfterViewInit(): void {
    const map = L.map(this.mapEl().nativeElement, {
      center: [this.centerLat(), this.centerLng()],
      zoom: this.zoom(),
      scrollWheelZoom: false,
    });

    this.map = map;
    this.markersLayer = L.layerGroup().addTo(map);
    this.applyTileLayer(this.theme.mode());
    this.renderMarkers(this.activities(), this.centerLat(), this.centerLng());

    if (this.pickMode()) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(5));
        const lng = Number(e.latlng.lng.toFixed(5));
        this.setPickMarker(lat, lng);
        this.locationPicked.emit({ latitude: lat, longitude: lng });
      });
    }

    setTimeout(() => map.invalidateSize(), 150);
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = null;
  }

  private applyTileLayer(mode: 'dark' | 'light'): void {
    if (!this.map) return;
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    const url =
      mode === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    this.tileLayer = L.tileLayer(url, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(this.map);
  }

  private renderMarkers(items: Activity[], lat: number, lng: number): void {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();

    if (this.pickMode()) {
      this.setPickMarker(lat, lng);
      this.map.setView([lat, lng], this.zoom());
      return;
    }

    if (items.length === 0) {
      L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: '#6366F1',
        color: '#FFFFFF',
        weight: 2.5,
        fillOpacity: 0.95,
      }).addTo(this.markersLayer);
      this.map.setView([lat, lng], this.zoom());
      return;
    }

    const bounds: L.LatLngTuple[] = [];
    for (const act of items) {
      if (!act.latitude && !act.longitude) continue;
      bounds.push([act.latitude, act.longitude]);
      const isPaid = (act.price ?? 0) > 0;
      const marker = L.circleMarker([act.latitude, act.longitude], {
        radius: 9,
        fillColor: act.isCancelled ? '#F43F5E' : isPaid ? '#F59E0B' : '#6366F1',
        color: '#FFFFFF',
        weight: 2.5,
        fillOpacity: 0.95,
      }).addTo(this.markersLayer);

      // Build popup strictly via DOM nodes + textContent (zero innerHTML / CWE-79 XSS surface)
      const container = document.createElement('div');
      container.style.minWidth = '210px';

      const meta = document.createElement('div');
      meta.style.cssText = 'font-size:11px;font-weight:700;text-transform:uppercase;color:#6366F1;margin-bottom:4px;';
      meta.textContent = `${act.category} · ${formatActivityPrice(act.price, act.currency)}`;

      const title = document.createElement('div');
      title.style.cssText = 'font-weight:700;font-size:14px;line-height:1.3;margin-bottom:4px;';
      title.textContent = act.title;

      const location = document.createElement('div');
      location.style.cssText = 'font-size:12px;opacity:0.75;margin-bottom:10px;';
      location.textContent = `${act.venue}, ${act.city}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset['openId'] = act.id;
      btn.style.cssText = 'width:100%;padding:7px 10px;border-radius:8px;border:none;background:#6366F1;color:#FFFFFF;font-weight:700;font-size:12px;cursor:pointer;';
      btn.textContent = 'Open Event Details →';
      btn.addEventListener('click', () => {
        this.router.navigate(['/activities', act.id]);
      });

      container.append(meta, title, location, btn);
      marker.bindPopup(container);
    }

    if (bounds.length === 1) {
      this.map.setView(bounds[0], 14);
    } else if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [44, 44], maxZoom: 14 });
    }
  }

  private setPickMarker(lat: number, lng: number): void {
    if (!this.map) return;
    if (this.pickMarker) {
      this.pickMarker.setLatLng([lat, lng]);
    } else {
      this.pickMarker = L.circleMarker([lat, lng], {
        radius: 10,
        fillColor: '#10B981',
        color: '#FFFFFF',
        weight: 3,
        fillOpacity: 0.95,
      }).addTo(this.map);
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
