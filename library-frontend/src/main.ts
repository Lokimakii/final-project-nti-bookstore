
// MUST be the very first import - it patches async APIs (fetch, setTimeout,
// Promises, etc.) so Angular knows when something happened and can refresh
// the screen. Without this, HTTP responses arrive successfully but the
// screen never updates - which is exactly what was causing "Loading..."
// to hang forever even though the network request had already finished.
import 'zone.js';

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));


