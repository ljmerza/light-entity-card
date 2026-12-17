import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { HassEntity } from 'home-assistant-js-websocket';
import { version } from '../package.json';
import { DEFAULT_CONFIG, type LightEntityCardConfig } from './defaults';
import { computeEntityName } from './entity-name';
import type { LovelaceGridOptions } from './lovelace';
import { styles } from './styles';
import type { HomeAssistant } from './types';

type HsValue = [number, number];

console.info(`light-entity-card v${version}`);

const FEATURE_NAMES: Record<string, number> = {
  brightness: 1,
  colorTemp: 2,
  effectList: 4,
  color: 16,
  whiteValue: 128,
};

const CMD_TOGGLE = {
  on: 'turn_on',
  off: 'turn_off',
};

/** Approximate rendered heights (px) used by getCardSize; they mirror styles.ts. */
const SIZE_PX = {
  padding: 32, // ha-card 16px top + bottom
  compactPadding: 5, // .group: padding-top 0, padding-bottom 5px
  header: 40, // header line-height
  slider: 34, // 10px margin-top + slider row
  compactSlider: 24, // .group removes the margin
  colorPicker: 310, // max-width 300px wheel + 10px margin
  effectList: 80, // 10px padding top/bottom + label + 40px select
};

/** Render helpers return an empty html`` when their row is hidden. */
const rendered = (template: TemplateResult): boolean =>
  template.strings.length > 1 || template.strings[0].trim() !== '';

const ENTITY_DOMAINS = ['switch', 'light', 'group'];

/** Labels the old custom editor used; anything missing falls back to HA's generic label. */
const LABELS: Record<string, string> = {
  header: 'Header',
  entity: 'Entity',
  brightness_icon: 'Brightness Icon',
  white_icon: 'White Icon',
  warm_white_icon: 'Warm White Icon',
  temperature_icon: 'Temperature Icon',
  speed_icon: 'Speed Icon',
  intensity_icon: 'Intensity Icon',
  transition: 'Transition (seconds)',
  shorten_cards: 'Shorten Cards',
  persist_features: 'Persist Features',
  brightness: 'Show Brightness',
  color_temp: 'Show Color Temp',
  color_temp_in_kelvin: 'Color Temp in Kelvin',
  white_value: 'Show White Channel',
  warm_white_value: 'Show Warm White',
  speed: 'Show Speed',
  intensity: 'Show Intensity',
  color_picker: 'Show Color Picker',
  effects_list: 'Show Effects List',
  full_width_sliders: 'Full Width Sliders',
  show_slider_percent: 'Show Slider Percent',
  show_brightness_percent: 'Show Brightness %',
  show_color_temp_percent: 'Show Color Temp %',
  hide_header: 'Hide Header',
  show_header_icon: 'Show Header Icon',
  child_card: 'Child Card',
  force_features: 'Force Features',
  consolidate_entities: 'Consolidate Entities',
};

const HELPERS: Record<string, string> = {
  header: 'Leave empty to use the name from Home Assistant.',
  effects_list: 'A custom list of effects or an input_select entity can be set in YAML.',
  show_brightness_percent: 'Overrides Show Slider Percent for the brightness slider.',
  show_color_temp_percent: 'Overrides Show Slider Percent for the color temperature slider.',
};

const iconField = (name: keyof typeof DEFAULT_CONFIG) => ({
  name,
  default: DEFAULT_CONFIG[name],
  selector: { text: {} },
});

const booleanField = (name: string, defaultValue?: boolean) => ({
  name,
  default: defaultValue,
  selector: { boolean: {} },
});

const grid = (schema: Record<string, unknown>[]) => ({ type: 'grid', name: '', schema });

// Shared across all card instances so only one hidden more-info dialog is ever opened per page load.
// Without this, a card recreated by a more-info interceptor (e.g. Browser Mod popup-card) fires
// another more-info event, which recreates the card again — an infinite loop.
let colorPickerLoader: Promise<void> | null = null;

// ha-hs-color-picker is lazy-loaded by HA (only when more-info dialog opens).
// Force it to load by opening a more-info dialog hidden via CSS, then closing it.
const loadColorPicker = (entityId: string): Promise<void> => {
  if (colorPickerLoader) return colorPickerLoader;

  const ha = document.querySelector('home-assistant');
  if (!ha || !ha.shadowRoot) return Promise.resolve();
  const haRoot = ha.shadowRoot;

  colorPickerLoader = (async () => {
    // HA 2026.12+ mirrors the open more-info dialog into the URL (?more-info-entity-id=...) and the
    // close event below keeps it, so a refresh would reopen the dialog. Put the URL back afterwards.
    const urlBefore = `${location.pathname}${location.search}${location.hash}`;

    // Hide the dialog to prevent visible flash
    const hideStyle = document.createElement('style');
    hideStyle.textContent = 'ha-more-info-dialog { display: none !important; }';
    haRoot.appendChild(hideStyle);

    // ignore_popup_card stops Browser Mod from replacing this internal event with a popup-card
    const ev = new CustomEvent('hass-more-info', {
      detail: { entityId, ignore_popup_card: true },
      bubbles: true,
      composed: true,
    });
    ha.dispatchEvent(ev);

    try {
      await Promise.race([
        customElements.whenDefined('ha-hs-color-picker'),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
      ]);
    } catch {
      // Timed out — color picker element not available, continue gracefully
    } finally {
      // Always close the hidden dialog and remove the style
      const closeEv = new CustomEvent('hass-more-info', {
        detail: { entityId: '' },
        bubbles: true,
        composed: true,
      });
      ha.dispatchEvent(closeEv);
      hideStyle.remove();
      const params = new URLSearchParams(location.search);
      if (params.has('more-info-entity-id') && !urlBefore.includes('more-info-entity-id=')) {
        history.replaceState(history.state, '', urlBefore);
      }
    }
  })();

  return colorPickerLoader;
};

/** `value` of the element that fired an event (ha-slider, native select). */
const targetValue = (event: Event): unknown =>
  (event.target as unknown as { value: unknown }).value;

export class LightEntityCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;

  @state() private _config?: LightEntityCardConfig;

  @state() private _colorPickerValues?: Record<string, HsValue>;

  private _firstUpdate = false;

  private _stateObjects: HassEntity[] = [];

  private _shownStateObjects: HassEntity[] = [];

  static get styles() {
    return styles;
  }

  static getConfigForm() {
    return {
      schema: [
        {
          name: 'entity',
          required: true,
          selector: { entity: { domain: ENTITY_DOMAINS } },
        },
        {
          name: 'header',
          selector: { entity_name: {} },
          context: { entity: 'entity' },
        },
        grid([
          iconField('brightness_icon'),
          iconField('white_icon'),
          iconField('warm_white_icon'),
          iconField('temperature_icon'),
          iconField('speed_icon'),
          iconField('intensity_icon'),
          {
            name: 'transition',
            default: DEFAULT_CONFIG.transition,
            selector: { number: { min: 0, step: 0.1, mode: 'box', unit_of_measurement: 's' } },
          },
        ]),
        grid([
          booleanField('shorten_cards', DEFAULT_CONFIG.shorten_cards),
          booleanField('persist_features', DEFAULT_CONFIG.persist_features),
          booleanField('brightness', DEFAULT_CONFIG.brightness),
          booleanField('color_temp', DEFAULT_CONFIG.color_temp),
          booleanField('color_temp_in_kelvin', DEFAULT_CONFIG.color_temp_in_kelvin),
          booleanField('white_value', DEFAULT_CONFIG.white_value),
          booleanField('warm_white_value', DEFAULT_CONFIG.warm_white_value),
          booleanField('speed', DEFAULT_CONFIG.speed),
          booleanField('intensity', DEFAULT_CONFIG.intensity),
          booleanField('color_picker', DEFAULT_CONFIG.color_picker),
          booleanField('effects_list', true),
          booleanField('full_width_sliders', DEFAULT_CONFIG.full_width_sliders),
          booleanField('show_slider_percent', DEFAULT_CONFIG.show_slider_percent),
          booleanField('show_brightness_percent'),
          booleanField('show_color_temp_percent'),
          booleanField('hide_header', DEFAULT_CONFIG.hide_header),
          booleanField('show_header_icon', DEFAULT_CONFIG.show_header_icon),
          booleanField('child_card', DEFAULT_CONFIG.child_card),
          booleanField('force_features', DEFAULT_CONFIG.force_features),
          booleanField('consolidate_entities', DEFAULT_CONFIG.consolidate_entities),
        ]),
      ],
      computeLabel: (schema: { name: string }) => LABELS[schema.name],
      computeHelper: (schema: { name: string }) => HELPERS[schema.name],
    };
  }

  static getStubConfig(hass: HomeAssistant): Pick<LightEntityCardConfig, 'entity'> {
    const ids = Object.keys(hass.states);
    const entity =
      ids.find((id) => id.startsWith('light.')) ?? ids.find((id) => id.startsWith('switch.')) ?? '';
    return { entity };
  }

  async firstUpdated() {
    this._firstUpdate = true;
    if (!this._config) return;

    const needsColorPicker =
      this._config.color_picker !== false && this._config.entity.startsWith('light.');
    if (needsColorPicker && !customElements.get('ha-hs-color-picker')) {
      await loadColorPicker(this._config.entity);
      this.requestUpdate();
    }
  }

  /**
   * checks and saves config of entity
   */
  setConfig(config: Partial<LightEntityCardConfig>): void {
    if (!config.entity) throw Error('entity required.');

    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
    } as LightEntityCardConfig;
  }

  /**
   * Estimated height in 50px units (HA's card-size unit), built from the same render helpers the
   * card uses, so it only counts rows that actually render: card padding, then per shown entity
   * its header, each slider row, the color wheel and the effect list.
   */
  getCardSize(): number {
    if (!this._config || !this.hass || !this.hass.states[this._config.entity]) {
      return 1;
    }

    const config = this._config;
    const entity = this.hass.states[config.entity];
    // `group` is the legacy name of the compact option; both remove the slider row margins.
    const compact = Boolean(config.shorten_cards || config.group);
    const shown = config.consolidate_entities ? [entity] : this.getEntitiesToShow(entity);

    let height = config.child_card ? 0 : compact ? SIZE_PX.compactPadding : SIZE_PX.padding;
    for (const stateObj of shown) {
      if (rendered(this.createHeader(stateObj))) height += SIZE_PX.header;
      const sliders = [
        this.createBrightnessSlider(stateObj),
        this.createSpeedSlider(stateObj),
        this.createIntensitySlider(stateObj),
        this.createColorTemperature(stateObj),
        this.createWhiteValue(stateObj),
        this.createWarmWhiteValue(stateObj),
      ].filter(rendered).length;
      height += sliders * (compact ? SIZE_PX.compactSlider : SIZE_PX.slider);
      if (rendered(this.createColorPicker(stateObj))) height += SIZE_PX.colorPicker;
      if (rendered(this.createEffectList(stateObj))) height += SIZE_PX.effectList;
    }

    return Math.max(1, Math.ceil(height / 50));
  }

  getGridOptions(): LovelaceGridOptions {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  /**
   * check if the given entity is on or off
   */
  isEntityOn(stateObj: HassEntity): boolean {
    return stateObj.state === 'on';
  }

  /**
   * generates a card for each given entiy in the config
   */
  protected render() {
    if (!this._config || !this.hass) return nothing;

    const entity = this.hass.states[this._config.entity];
    if (!entity) {
      return html` <ha-card> ${`Invalid entity: ${this._config.entity}`} </ha-card> `;
    }

    this._stateObjects = this.getEntitiesToShow(entity);

    // need to find what state objects are actually going to be shown
    if (this._config.consolidate_entities) {
      this._shownStateObjects = [entity];
    } else {
      this._shownStateObjects = [...this._stateObjects];
    }

    const templates = this._shownStateObjects.map((stateObj) =>
      this.createEntityTemplate(stateObj),
    );

    const css = `light-entity-card ${this._config.shorten_cards ? ' group' : ''} ${
      this._config.child_card ? ' light-entity-child-card' : ''
    }`;

    return html` <ha-card class="${css}"> ${templates} </ha-card> `;
  }

  /**
   * gets all the entities we need to build this card for
   */
  getEntitiesToShow(entities: HassEntity): HassEntity[] {
    if (entities.attributes.entity_id && Array.isArray(entities.attributes.entity_id))
      return entities.attributes.entity_id
        .map((entityId: string) => this.hass!.states[entityId])
        .filter(Boolean);

    return [entities];
  }

  /**
   * creates an entity's template
   */
  createEntityTemplate(stateObj: HassEntity): TemplateResult {
    const sliderClass = this._config!.full_width_sliders ? 'ha-slider-full-width' : '';

    return html`
      ${this.createHeader(stateObj)}
      <div class="light-entity-card-sliders ${sliderClass}">
        ${this.createBrightnessSlider(stateObj)} ${this.createSpeedSlider(stateObj)}
        ${this.createIntensitySlider(stateObj)} ${this.createColorTemperature(stateObj)}
        ${this.createWhiteValue(stateObj)} ${this.createWarmWhiteValue(stateObj)}
      </div>
      ${this.createColorPicker(stateObj)} ${this.createEffectList(stateObj)}
    `;
  }

  /**
   * creates card header with state toggle for a given entity
   */
  createHeader(stateObj: HassEntity): TemplateResult {
    if (this._config!.hide_header) return html``;
    const title =
      computeEntityName(this.hass, stateObj, this._config!.header) || stateObj.entity_id;

    return html`
      <div class="light-entity-card__header">
        ${this.showHeaderIcon(stateObj)}
        <div class="light-entity-card__title">${title}</div>
        <div class="light-entity-card-toggle">
          <ha-switch
            .checked=${this.isEntityOn(stateObj)}
            @change=${() => this.setToggle(stateObj)}
          ></ha-switch>
        </div>
      </div>
    `;
  }

  showHeaderIcon(stateObj: HassEntity): TemplateResult {
    if (!this._config!.show_header_icon) return html``;

    return html`
      <div class="icon-container">
        <state-badge .stateObj=${stateObj}></state-badge>
      </div>
    `;
  }

  /**
   * creates brightness slider
   */
  createBrightnessSlider(stateObj: HassEntity): TemplateResult {
    if (this._config!.brightness === false) return html``;
    if (this.dontShowFeature('brightness', stateObj)) return html``;

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Brightness">
          <ha-icon icon="hass:${this._config!.brightness_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${stateObj.attributes.brightness || 0}
          @change=${(event: Event) => this._setValue(event, stateObj, 'brightness')}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(stateObj.attributes.brightness, 0, 254, 'brightness')}
      </div>
    `;
  }

  /**
   * creates speed slider
   */
  createSpeedSlider(stateObj: HassEntity): TemplateResult {
    if (this._config!.speed === false) return html``;
    if (this.dontShowFeature('speed', stateObj)) return html``;

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Speed">
          <ha-icon icon="hass:${this._config!.speed_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${stateObj.attributes.speed || 0}
          @change=${(event: Event) => this._setValue(event, stateObj, 'speed')}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(stateObj.attributes.speed, 0, 254)}
      </div>
    `;
  }

  /**
   * creates intensity slider
   */
  createIntensitySlider(stateObj: HassEntity): TemplateResult {
    if (this._config!.intensity === false) return html``;
    if (this.dontShowFeature('intensity', stateObj)) return html``;

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Intensity">
          <ha-icon icon="hass:${this._config!.intensity_icon}"></ha-icon>
        </div>
        <ha-slider
          .value=${stateObj.attributes.intensity || 0}
          @change=${(event: Event) => this._setValue(event, stateObj, 'intensity')}
          min="1"
          max="255"
        ></ha-slider>
        ${this.showPercent(stateObj.attributes.intensity, 0, 254)}
      </div>
    `;
  }

  /**
   * shows slider value label if config is set
   * @param sliderType - 'brightness' or 'color_temp' for per-slider overrides
   */
  showPercent(
    value: unknown,
    min: number,
    max: number,
    sliderType?: 'brightness' | 'color_temp',
  ): TemplateResult {
    const config = this._config!;
    // Per-slider visibility overrides
    if (sliderType === 'brightness' && config.show_brightness_percent !== undefined) {
      if (!config.show_brightness_percent) return html``;
    } else if (sliderType === 'color_temp' && config.show_color_temp_percent !== undefined) {
      if (!config.show_color_temp_percent) return html``;
    } else if (sliderType === 'color_temp' && config.color_temp_in_kelvin) {
      // color_temp_in_kelvin implies showing the value label
    } else if (!config.show_slider_percent) {
      return html``;
    }

    // Show kelvin for color temp if configured (slider value is already in kelvin)
    if (sliderType === 'color_temp' && config.color_temp_in_kelvin) {
      return html` <div class="percent-slider">${value}K</div> `;
    }

    let percent = parseInt(String(((Number(value) - min) * 100) / (max - min)), 10);
    if (isNaN(percent)) percent = 0;

    return html` <div class="percent-slider">${percent}%</div> `;
  }

  /**
   * creates color temperature slider for a given entity
   */
  createColorTemperature(stateObj: HassEntity): TemplateResult {
    if (this._config!.color_temp === false) return html``;
    if (this.dontShowFeature('colorTemp', stateObj)) return html``;

    const attrs = stateObj.attributes;
    // HA 2026.3+ uses kelvin-based attributes; fall back to mireds for older HA
    const usesKelvin = attrs.min_color_temp_kelvin !== undefined;
    const showInKelvin = this._config!.color_temp_in_kelvin;

    if (showInKelvin) {
      // Slider works in kelvin so the native popup shows kelvin values.
      // Kelvin: low=warm, high=cool — slider left=warm, right=cool.
      let minK: number | null;
      let maxK: number | null;
      let kelvin: number | null;
      if (usesKelvin) {
        kelvin = attrs.color_temp_kelvin;
        minK = attrs.min_color_temp_kelvin;
        maxK = attrs.max_color_temp_kelvin;
      } else {
        kelvin = attrs.color_temp ? Math.round(1000000 / attrs.color_temp) : null;
        minK = attrs.max_mireds ? Math.round(1000000 / attrs.max_mireds) : null;
        maxK = attrs.min_mireds ? Math.round(1000000 / attrs.min_mireds) : null;
      }
      if (!minK || !maxK) return html``;
      const midpoint = Math.round((minK + maxK) / 2);
      const currentTemp =
        typeof kelvin === 'number' && Number.isFinite(kelvin) && kelvin > 0 ? kelvin : null;
      const minTemp = minK;
      const maxTemp = maxK;
      const sliderValue = currentTemp || midpoint;
      const label = this.showPercent(sliderValue, minTemp, maxTemp, 'color_temp');

      return html`
        <div class="control light-entity-card-center">
          <div class="icon-container" title="Color Temperature">
            <ha-icon icon="hass:${this._config!.temperature_icon}"></ha-icon>
          </div>
          <ha-slider
            class="light-entity-card-color_temp light-entity-card-color_temp--kelvin"
            min="${minTemp}"
            max="${maxTemp}"
            .value=${sliderValue}
            @change=${(event: Event) => this._setColorTemp(event, stateObj, usesKelvin, true)}
          >
          </ha-slider>
          ${label}
        </div>
      `;
    }

    // Compute mired range for percentage-based slider.
    // Slider works in 0–100 so the native popup shows a percentage value.
    let minMired: number;
    let maxMired: number;
    let currentMired: number | null | undefined;
    if (usesKelvin) {
      const kelvin = attrs.color_temp_kelvin;
      const minK = attrs.min_color_temp_kelvin;
      const maxK = attrs.max_color_temp_kelvin;
      if (!minK || !maxK) return html``;
      currentMired =
        typeof kelvin === 'number' && Number.isFinite(kelvin) && kelvin > 0
          ? Math.round(1000000 / kelvin)
          : null;
      minMired = Math.round(1000000 / maxK);
      maxMired = Math.round(1000000 / minK);
    } else {
      currentMired = attrs.color_temp;
      minMired = attrs.min_mireds;
      maxMired = attrs.max_mireds;
      if (!minMired || !maxMired) return html``;
    }

    const miredRange = maxMired && minMired ? maxMired - minMired : 0;
    const percentValue =
      miredRange > 0 && currentMired != null
        ? Math.round(((currentMired - minMired) / miredRange) * 100)
        : 50;
    const label = this.showPercent(percentValue, 0, 100, 'color_temp');

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Color Temperature">
          <ha-icon icon="hass:${this._config!.temperature_icon}"></ha-icon>
        </div>
        <ha-slider
          class="light-entity-card-color_temp"
          min="0"
          max="100"
          .value=${percentValue}
          @change=${(event: Event) =>
            this._setColorTemp(event, stateObj, usesKelvin, false, minMired, maxMired)}
        >
        </ha-slider>
        ${label}
      </div>
    `;
  }

  /**
   * gets the current white value from entity state
   * supports modern rgbw_color/rgbww_color and legacy white_value
   * @param index - index in the color tuple (3 for white/cool white, 4 for warm white)
   */
  getWhiteValue(stateObj: HassEntity, index = 3): number {
    const rgbwColor = stateObj.attributes.rgbw_color;
    const rgbwwColor = stateObj.attributes.rgbww_color;

    if (rgbwColor && index === 3) return rgbwColor[3] || 0;
    if (rgbwwColor && index < rgbwwColor.length) return rgbwwColor[index] || 0;

    // Legacy fallback
    if (index === 3 && stateObj.attributes.white_value !== undefined) {
      return stateObj.attributes.white_value ?? 0;
    }

    return 0;
  }

  /**
   * creates white value slider for a given entity
   * supports modern RGBW/RGBWW color modes and legacy white_value
   */
  createWhiteValue(stateObj: HassEntity): TemplateResult {
    if (this._config!.white_value === false) return html``;
    if (this.dontShowFeature('whiteValue', stateObj)) return html``;

    const whiteValue = this.getWhiteValue(stateObj, 3);

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="White">
          <ha-icon icon="hass:${this._config!.white_icon}"></ha-icon>
        </div>
        <ha-slider
          max="255"
          .value=${whiteValue}
          @change=${(event: Event) => this._setWhiteValue(event, stateObj, 3)}
        >
        </ha-slider>
        ${this.showPercent(whiteValue, 0, 254)}
      </div>
    `;
  }

  /**
   * creates warm white value slider for RGBWW entities
   */
  createWarmWhiteValue(stateObj: HassEntity): TemplateResult {
    if (this._config!.warm_white_value === false) return html``;
    if (this.dontShowFeature('warmWhiteValue', stateObj)) return html``;

    const warmWhiteValue = this.getWhiteValue(stateObj, 4);

    return html`
      <div class="control light-entity-card-center">
        <div class="icon-container" title="Warm White">
          <ha-icon icon="hass:${this._config!.warm_white_icon}"></ha-icon>
        </div>
        <ha-slider
          max="255"
          .value=${warmWhiteValue}
          @change=${(event: Event) => this._setWhiteValue(event, stateObj, 4)}
        >
        </ha-slider>
        ${this.showPercent(warmWhiteValue, 0, 254)}
      </div>
    `;
  }

  /**
   * sets the white value for RGBW/RGBWW lights using modern color mode API
   * falls back to legacy white_value for older HA installations
   * @param index - 3 for white/cool white, 4 for warm white
   */
  _setWhiteValue(event: Event, stateObj: HassEntity, index: number): void {
    const newValue = parseInt(String(targetValue(event)), 10);
    if (isNaN(newValue)) return;

    const colorModes: string[] = stateObj.attributes.supported_color_modes || [];
    const rgbwColor: number[] | undefined = stateObj.attributes.rgbw_color;
    const rgbwwColor: number[] | undefined = stateObj.attributes.rgbww_color;

    if (colorModes.includes('rgbw') && index === 3) {
      const rgb: number[] = rgbwColor
        ? rgbwColor.slice(0, 3)
        : stateObj.attributes.rgb_color || [255, 255, 255];
      this.callEntityService({ rgbw_color: [rgb[0], rgb[1], rgb[2], newValue] }, stateObj);
    } else if (colorModes.includes('rgbww')) {
      let base: number[];
      if (rgbwwColor) {
        base = rgbwwColor;
      } else if (rgbwColor) {
        base = [rgbwColor[0], rgbwColor[1], rgbwColor[2], rgbwColor[3], 0];
      } else {
        const rgb: number[] = stateObj.attributes.rgb_color || [255, 255, 255];
        base = [rgb[0], rgb[1], rgb[2], 0, 0];
      }
      const newColor = [...base];
      newColor[index] = newValue;
      this.callEntityService({ rgbww_color: newColor }, stateObj);
    } else {
      // Legacy fallback
      this.callEntityService({ white_value: newValue }, stateObj);
    }
  }

  /**
   * creates effect list dropdown for a given entity
   */
  createEffectList(stateObj: HassEntity): TemplateResult {
    const config = this._config!;
    // do we disable effect list always?
    if (config.effects_list === false) return html``;

    // need to check state and persist_features here because if given custom effect list we may
    // want to sho that even if the feature doesn't exist so dont check that part to move forward just persist_features/state
    if (!config.persist_features && !this.isEntityOn(stateObj)) return html``;

    let effectList: string[] = stateObj.attributes.effect_list || [];

    // if we were given a custom list then use that
    if (config.effects_list && Array.isArray(config.effects_list)) {
      effectList = config.effects_list;
    } else if (
      config.effects_list &&
      typeof config.effects_list === 'string' &&
      this.hass!.states[config.effects_list]
    ) {
      // else if given an input_select entity use that as effect list
      const inputSelect = this.hass!.states[config.effects_list];
      effectList = (inputSelect.attributes && inputSelect.attributes.options) || [];
    } else if (this.dontShowFeature('effectList', stateObj)) {
      // finally if no custom list nor feature exists then dont show effect list
      return html``;
    }

    const current = stateObj.attributes.effect;
    const caption = this.hass!.localize('ui.card.light.effect') || 'Effect';

    // The empty option keeps the select blank (like the old ha-select) when the current effect
    // isn't in the list, so picking the first effect still fires a change.
    return html`
      <div class="control light-entity-card-center light-entity-card-effectlist">
        <label>
          ${caption}
          <select @change=${(event: Event) => this.setEffect(event, stateObj)}>
            <option value="" disabled hidden .selected=${!effectList.includes(current)}></option>
            ${effectList.map((effect) => this.createListItem(effect, current))}
          </select>
        </label>
      </div>
    `;
  }

  createListItem(effect: string, current: unknown): TemplateResult {
    return html`<option .value=${effect} .selected=${effect === current}>${effect}</option>`;
  }

  /**
   * creates color picker wheel for a given entity
   */
  createColorPicker(stateObj: HassEntity): TemplateResult {
    if (this._config!.color_picker === false) return html``;
    if (this.dontShowFeature('color', stateObj)) return html``;

    // ha-hs-color-picker uses saturation 0-1, HA uses 0-100
    const haHs: number[] = stateObj.attributes.hs_color || [0, 0];
    const pickerValue = (this._colorPickerValues &&
      this._colorPickerValues[stateObj.entity_id]) || [haHs[0], haHs[1] / 100];

    return html`
      <div class="light-entity-card__color-picker">
        <ha-hs-color-picker
          .value=${pickerValue}
          @cursor-moved=${(e: CustomEvent<{ value: HsValue }>) => {
            this._colorPickerValues = {
              ...this._colorPickerValues,
              [stateObj.entity_id]: e.detail.value,
            };
          }}
          @value-changed=${(e: CustomEvent<{ value?: HsValue }>) =>
            this._onColorPickerChanged(e.detail.value, stateObj)}
        ></ha-hs-color-picker>
      </div>
    `;
  }

  /**
   * do we show a feature or not?
   */
  dontShowFeature(featureName: string, stateObj: HassEntity): boolean {
    // show all feature if this is set to true
    if (this._config!.force_features) return false;

    // WLED support
    if (featureName === 'speed' && 'speed' in stateObj.attributes) return false;
    if (featureName === 'intensity' && 'intensity' in stateObj.attributes) return false;

    // old deprecated way to seeing if supported feature
    // (`x & undefined` is 0 in JS, so `?? 0` keeps the old result for missing values)
    let featureSupported = Boolean(
      (FEATURE_NAMES[featureName] ?? 0) & (stateObj.attributes.supported_features ?? 0),
    );

    // support new color modes https://developers.home-assistant.io/docs/core/entity/light/#color-modes
    const colorModes: string[] = stateObj.attributes.supported_color_modes || [];

    if (!featureSupported) {
      switch (featureName) {
        case 'brightness':
          featureSupported = Object.prototype.hasOwnProperty.call(
            stateObj.attributes,
            'brightness',
          );
          if (!featureSupported) {
            const supportedModes = [
              'hs',
              'rgb',
              'rgbw',
              'rgbww',
              'white',
              'brightness',
              'color_temp',
              'xy',
            ];
            featureSupported =
              [...new Set(colorModes.filter((mode) => supportedModes.includes(mode)))].length > 0;
          }

          break;
        case 'colorTemp':
          if (colorModes) {
            const supportedModes = ['color_temp'];
            featureSupported =
              [...new Set(colorModes.filter((mode) => supportedModes.includes(mode)))].length > 0;
          }
          break;
        case 'effectList':
          featureSupported = Boolean(
            stateObj.attributes.effect_list && stateObj.attributes.effect_list.length,
          );
          break;
        case 'color': {
          const supportedModes = ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'];
          featureSupported =
            [...new Set(colorModes.filter((mode) => supportedModes.includes(mode)))].length > 0;
          break;
        }
        case 'whiteValue':
          featureSupported = Object.prototype.hasOwnProperty.call(
            stateObj.attributes,
            'white_value',
          );
          if (!featureSupported) {
            const supportedModes = ['rgbw', 'rgbww'];
            featureSupported = colorModes.some((mode) => supportedModes.includes(mode));
          }
          break;
        case 'warmWhiteValue': {
          const supportedModes = ['rgbww'];
          featureSupported = colorModes.some((mode) => supportedModes.includes(mode));
          break;
        }
        default:
          featureSupported = false;
          break;
      }
    }

    if (!featureSupported) return true;
    if (!this._config!.persist_features && !this.isEntityOn(stateObj)) return true;
    return false;
  }

  /**
   * change to hs color for a given entity
   */
  _onColorPickerChanged(value: HsValue | undefined, stateObj: HassEntity): void {
    if (this._colorPickerValues) {
      const rest = { ...this._colorPickerValues };
      delete rest[stateObj.entity_id];
      this._colorPickerValues = rest;
    }
    this.setColorPicker(value, stateObj);
  }

  setColorPicker(value: HsValue | undefined, stateObj: HassEntity): void {
    if (!value) return;
    // Convert saturation back from 0-1 to 0-100 for HA
    this.callEntityService({ hs_color: [value[0], value[1] * 100] }, stateObj);
  }

  _setValue(event: Event, stateObj: HassEntity, valueName: string): void {
    const newValue = parseInt(String(targetValue(event)), 10);
    if (isNaN(newValue) || parseInt(stateObj.attributes[valueName], 10) === newValue) return;

    this.callEntityService({ [valueName]: newValue }, stateObj);
  }

  /**
   * handles color temperature slider changes, converting to the correct unit for HA
   * @param usesKelvin - whether the HA entity uses kelvin-based attributes
   * @param sliderInKelvin - whether the slider value is in kelvin
   * @param minMired - min mired value (needed for percentage→mired conversion)
   * @param maxMired - max mired value (needed for percentage→mired conversion)
   */
  _setColorTemp(
    event: Event,
    stateObj: HassEntity,
    usesKelvin: boolean,
    sliderInKelvin: boolean,
    minMired?: number,
    maxMired?: number,
  ): void {
    const rawValue = parseInt(String(targetValue(event)), 10);
    if (isNaN(rawValue)) return;

    if (sliderInKelvin) {
      // Slider value is kelvin
      if (usesKelvin) {
        if (rawValue === parseInt(stateObj.attributes.color_temp_kelvin, 10)) return;
        this.callEntityService({ color_temp_kelvin: rawValue }, stateObj);
      } else {
        const miredValue = Math.round(1000000 / rawValue);
        if (miredValue === parseInt(stateObj.attributes.color_temp, 10)) return;
        this.callEntityService({ color_temp: miredValue }, stateObj);
      }
    } else {
      // Slider value is percentage (0–100), convert back to mireds
      if (
        minMired === undefined ||
        maxMired === undefined ||
        !Number.isFinite(minMired) ||
        !Number.isFinite(maxMired) ||
        maxMired <= minMired
      )
        return;
      const miredValue = Math.round(minMired + (rawValue / 100) * (maxMired - minMired));
      if (usesKelvin) {
        const kelvinValue = Math.round(1000000 / miredValue);
        if (kelvinValue === parseInt(stateObj.attributes.color_temp_kelvin, 10)) return;
        this.callEntityService({ color_temp_kelvin: kelvinValue }, stateObj);
      } else {
        if (miredValue === parseInt(stateObj.attributes.color_temp, 10)) return;
        this.callEntityService({ color_temp: miredValue }, stateObj);
      }
    }
  }

  /**
   * sets the toggle state based on the given entity state
   */
  setToggle(stateObj: HassEntity): void {
    const newState = this.isEntityOn(stateObj) ? CMD_TOGGLE.off : CMD_TOGGLE.on;
    this.callEntityService({}, stateObj, newState);
  }

  /**
   * sets the current effect selected for an entity
   */
  setEffect(event: Event, stateObj: HassEntity): void {
    const effect = targetValue(event);
    if (!effect) return;
    this.callEntityService({ effect }, stateObj);
  }

  /**
   * call light service to update a state of an entity
   */
  callEntityService(payload: Record<string, unknown>, stateObj: HassEntity, state?: string): void {
    if (!this._firstUpdate) return;

    let entityType = stateObj.entity_id.split('.')[0];
    if (entityType === 'group') entityType = 'homeassistant';

    const transition = parseFloat(String(this._config!.transition)) || 0;
    if (transition > 0 && entityType === 'light') {
      payload = { ...payload, transition };
    }

    this.hass!.callService(entityType, state || CMD_TOGGLE.on, {
      entity_id: stateObj.entity_id,
      ...payload,
    });
  }
}

// Guard against the bundle being loaded twice (e.g. a resource added both via HACS and by hand).
if (!customElements.get('light-entity-card')) {
  customElements.define('light-entity-card', LightEntityCard);
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === 'light-entity-card')) {
  window.customCards.push({
    type: 'light-entity-card',
    name: 'Light Entity Card',
    description: 'Control lights and switches',
    preview: true,
    documentationURL: 'https://github.com/ljmerza/light-entity-card',
  });
}

declare global {
  interface HTMLElementTagNameMap {
    'light-entity-card': LightEntityCard;
  }
}
