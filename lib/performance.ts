/**
 * Performance Optimization Utilities
 * Code splitting, memoization, and performance monitoring
 */

/**
 * Debounce function - delays execution until after calls stop
 */
export function debounce<T extends (...args: never[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function - limits execution frequency
 */
export function throttle<T extends (...args: never[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Lazy load images with Intersection Observer
 */
export function lazyLoadImage(
  img: HTMLImageElement,
  src: string,
  fallback?: string
): void {
  if (!('IntersectionObserver' in window)) {
    img.src = src;
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const image = entry.target as HTMLImageElement;
        image.src = src;
        image.onerror = () => {
          if (fallback) image.src = fallback;
        };
        observer.unobserve(image);
      }
    });
  });

  observer.observe(img);
}

/**
 * Performance monitoring
 */
export class PerformanceMonitor {
  private marks: Map<string, number> = new Map();
  private metrics: Array<{ name: string; duration: number; timestamp: number }> = [];

  mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  measure(name: string, startMark: string, endMark: string): number | null {
    const startTime = this.marks.get(startMark);
    const endTime = this.marks.get(endMark);

    if (startTime !== undefined && endTime !== undefined) {
      const duration = endTime - startTime;
      this.metrics.push({
        name,
        duration,
        timestamp: Date.now(),
      });
      return duration;
    }

    return null;
  }

  getMetrics() {
    return [...this.metrics];
  }

  clear() {
    this.marks.clear();
    this.metrics = [];
  }

  logMetrics() {
    if (process.env.NODE_ENV === 'development') {
      console.group('Performance Metrics');
      this.metrics.forEach((metric) => {
        console.log(`${metric.name}: ${metric.duration.toFixed(2)}ms`);
      });
      console.groupEnd();
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * Batch DOM updates
 */
export function batchDOM(callback: () => void): void {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(callback);
  } else {
    setTimeout(callback, 0);
  }
}

/**
 * Prefetch resources
 */
export function prefetchResource(url: string, type: 'script' | 'style' | 'image' = 'script'): void {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  
  if (type === 'script') {
    link.as = 'script';
  } else if (type === 'style') {
    link.as = 'style';
  } else if (type === 'image') {
    link.as = 'image';
  }

  document.head.appendChild(link);
}

/**
 * Cache manager with TTL
 */
export class CacheManager {
  private cache: Map<string, { value: unknown; expiresAt: number }> = new Map();

  set(key: string, value: unknown, ttlMs: number = 5 * 60 * 1000): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  get(key: string): unknown | null {
    const item = this.cache.get(key);

    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }
}

export const cacheManager = new CacheManager();

/**
 * Memoization decorator for React components
 */
export function memoize<T extends (...args: never[]) => unknown>(
  fn: T,
  resolver?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, unknown>();

  return ((...args: Parameters<T>) => {
    const key = resolver ? resolver(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }

    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}
