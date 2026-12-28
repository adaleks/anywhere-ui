/*
 * Public API Surface of anywhere-ui
 */
export * from './lib/providers/config';
export * from './lib/provide-anywhere-ui';
export * from './lib/anywhere-ui.module';
export * from './lib/directives/proxies';
export * from './lib/directives/boolean-value-accessor';
export * from './lib/directives/text-value-accessor';
export * from './lib/directives/select-value-accessor';
export * from './lib/directives/radio-value-accessor';
export * from './lib/directives/number-value-accessor';

// Runtime helpers from the components build the wrappers use (one copy of the
// runtime in the app); they act on the same page-wide state as the ones
// exported by `@anywhere-ui/core`.
export {
  setupConfig,
  adoptStyles,
  setDeviceMode,
  setMobileBreakpoint,
  resolveDeviceMode,
  subscribeDeviceMode,
  toast,
  ToastManager,
  DeviceModeController,
  DEVICE_MODE_ATTRIBUTE,
} from '@anywhere-ui/core/dist/components';
export type {
  AnywhereUIConfig,
  AdoptableStyle,
  DeviceMode,
  ResolvedDeviceMode,
  ToastMessage,
  ToastSeverity,
  MenuItem,
  MenuItemCommandEvent,
} from '@anywhere-ui/core';
