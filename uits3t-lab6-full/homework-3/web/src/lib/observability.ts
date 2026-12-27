import * as Sentry from '@sentry/react';
import { onCLS, onINP, onLCP } from 'web-vitals';

const dsn = import.meta.env.VITE_HW3_SENTRY_DSN;
const apiUrl = import.meta.env.VITE_HW3_API_URL;
export const sentryConfigured = Boolean(dsn);

export function initializeObservability() {
  if (!dsn) return;
  const tracePropagationTargets: Array<string | RegExp> = ['localhost'];
  if (apiUrl) {
    try {
      tracePropagationTargets.push(new URL(apiUrl).origin);
    } catch {
      // Ignore malformed optional API URLs; the local target remains valid.
    }
  }
  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 0.2,
    tracePropagationTargets
  });
}

export function trackCoreWebVitals() {
  if (!sentryConfigured) return;
  onLCP(metric => Sentry.setMeasurement('LCP', metric.value, 'millisecond'));
  onINP(metric => Sentry.setMeasurement('INP', metric.value, 'millisecond'));
  onCLS(metric => Sentry.setMeasurement('CLS', metric.value, 'none'));
}
