import { NgZone } from '@angular/core';
import { setupConfig } from '@anywhere-ui/core';
import { defineCustomElements } from '@anywhere-ui/core/loader';

import { Config } from './providers/config';
// import { IonicWindow } from './types/interfaces';
import { raf } from './util/util';

export const appInitialize = (config: Config, doc: Document, zone: NgZone) => {
  return (): any => {
    // const win: IonicWindow | undefined = doc.defaultView as any;
    const win = window;
    if (win && typeof (window as any) !== 'undefined') {
      setupConfig({
        ...config,
        _zoneGate: (h: any) => zone.run(h),
      });

      const aelFn =
        '__zone_symbol__addEventListener' in (doc.body as any)
          ? '__zone_symbol__addEventListener'
          : 'addEventListener';

      // ES2017+ only: the loader has no polyfills to apply any more (no ES5 build)
      return defineCustomElements(win, {
        syncQueue: true,
        raf,
        jmp: (h: any) => zone.runOutsideAngular(h),
        ael(elm, eventName, cb, opts) {
          (elm as any)[aelFn](eventName, cb, opts);
        },
        rel(elm, eventName, cb, opts) {
          elm.removeEventListener(eventName, cb, opts);
        },
      });
    }
  };
};
