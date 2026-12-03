import type { LovelaceCardConfig } from './types';

/** Options that have a default value. Every key here is honoured by the card. */
export interface LightEntityCardOptions {
  shorten_cards: boolean;
  consolidate_entities: boolean;
  child_card: boolean;
  hide_header: boolean;
  show_header_icon: boolean;
  /** A plain string, or a structured name (HA 2026.4+). Empty means "use HA's name". */
  header: string | unknown[];

  persist_features: boolean;
  brightness: boolean;
  color_temp: boolean;
  white_value: boolean;
  warm_white_value: boolean;
  color_picker: boolean;
  /** `false` hides it, an array is a custom list, a string is an input_select entity id. */
  effects_list: boolean | string | string[];
  speed: boolean;
  intensity: boolean;

  force_features: boolean;

  show_slider_percent: boolean;
  full_width_sliders: boolean;
  color_temp_in_kelvin: boolean;
  /** Seconds; parsed with parseFloat so YAML strings keep working. */
  transition: number | string;

  brightness_icon: string;
  white_icon: string;
  warm_white_icon: string;
  temperature_icon: string;
  speed_icon: string;
  intensity_icon: string;
}

export interface LightEntityCardConfig extends LovelaceCardConfig, LightEntityCardOptions {
  entity: string;
  /** Per-slider overrides of show_slider_percent; undefined means "follow show_slider_percent". */
  show_brightness_percent?: boolean;
  show_color_temp_percent?: boolean;
  /** Legacy: only scales getCardSize. */
  group?: boolean;
}

export const DEFAULT_CONFIG: LightEntityCardOptions = {
  shorten_cards: false,
  consolidate_entities: false,
  child_card: false,
  hide_header: false,
  show_header_icon: false,
  header: '',

  persist_features: false,
  brightness: true,
  color_temp: true,
  white_value: true,
  warm_white_value: true,
  color_picker: true,
  effects_list: true,
  speed: true,
  intensity: true,

  force_features: false,

  show_slider_percent: false,
  full_width_sliders: false,
  color_temp_in_kelvin: false,
  transition: 0,

  brightness_icon: 'weather-sunny',
  white_icon: 'file-word-box',
  warm_white_icon: 'weather-sunset',
  temperature_icon: 'thermometer',
  speed_icon: 'speedometer',
  intensity_icon: 'transit-connection-horizontal',
};
