import { PREVIEWS } from './format';
import type { Band, Theme } from './types';

function BandSelect({
  band,
  disabled,
  onBand,
}: Readonly<{ band: Band; disabled: boolean; onBand: (band: Band) => void }>) {
  return (
    <label>
      <span>Preview size</span>
      <select
        value={band}
        disabled={disabled}
        onChange={(event) => onBand(event.target.value as Band)}
      >
        {PREVIEWS.map((item) => (
          <option key={item.band} value={item.band}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ThemeSelect({
  themeValue,
  onTheme,
}: Readonly<{ themeValue: Theme; onTheme: (theme: Theme) => void }>) {
  return (
    <label>
      <span>Preview theme</span>
      <select
        value={themeValue}
        onChange={(event) => onTheme(event.target.value as Theme)}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}

export function PreviewToolbar({
  band,
  themeValue,
  disabled,
  onBand,
  onTheme,
}: Readonly<{
  band: Band;
  themeValue: Theme;
  disabled: boolean;
  onBand: (band: Band) => void;
  onTheme: (theme: Theme) => void;
}>) {
  return (
    <div className="insights-preview-toolbar">
      <BandSelect band={band} disabled={disabled} onBand={onBand} />
      <ThemeSelect themeValue={themeValue} onTheme={onTheme} />
      <div className="insights-legend">
        <span className="insights-legend-gradient" aria-hidden="true" />
        <span>Lower → higher intensity</span>
      </div>
    </div>
  );
}
