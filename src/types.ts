import type {
  HassEntities,
  HassConfig,
  Auth,
  Connection,
  HassServices,
} from 'home-assistant-js-websocket';
import type { LovelaceCardConfig } from './lovelace';

export type { LovelaceCardConfig };

/** Subset of HA's `hass` object that cards rely on. Extend as needed; not a promised HA API. */
export interface HomeAssistant {
  auth: Auth;
  connection: Connection;
  states: HassEntities;
  services: HassServices;
  config: HassConfig;
  language: string;
  themes: { darkMode?: boolean } & Record<string, unknown>;
  callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<unknown>;
  callWS<T>(msg: { type: string } & Record<string, unknown>): Promise<T>;
  formatEntityState?(stateObj: unknown, state?: string): string;
  formatEntityName?(stateObj: unknown, ...args: unknown[]): string;
  localize(key: string, ...args: unknown[]): string;
}
