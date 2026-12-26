import { useState } from 'react';
import Hotbar from './Hotbar.jsx';

const DEFAULT_STATE = {
  fps: true,
  coords: true,
  potions: true,
  armor: true,
  keystrokes: true,
  cps: true,
};

const WIDGETS = [
  { id: 'fps', label: 'FPS counter' },
  { id: 'keystrokes', label: 'Keystrokes' },
  { id: 'cps', label: 'CPS counter' },
  { id: 'coords', label: 'Coordinates' },
  { id: 'armor', label: 'Armor status' },
  { id: 'potions', label: 'Potion timer' },
];

function GameHud({ widgets }) {
  const cls = (id) => `ghud ghud--${id} ${widgets[id] ? '' : 'is-off'}`;

  return (
    <div className="game-view" aria-hidden="true">
      <div className="game-sky" />
      <span className="game-sun" />
      <span className="game-cloud game-cloud--a" />
      <span className="game-cloud game-cloud--b" />
      <span className="game-cloud game-cloud--c" />

      <div className="game-mountain game-mountain--back" />
      <div className="game-mountain game-mountain--front" />

      <div className={cls('fps')}>
        <span className="ghud__label">FPS</span>
        <strong>212</strong>
        <span className="ghud__trend">+184%</span>
      </div>

      <div className={cls('coords')}>
        <span className="ghud__label">XYZ</span>
        <span>128 / 64 / -304</span>
      </div>

      <div className={cls('potions')}>
        <i className="ghud__potion-dot" />
        <span>Speed II</span>
        <b>01:24</b>
      </div>

      <div className={cls('armor')}>
        <span className="ghud__label">Armor</span>
        <span className="ghud__pips">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>

      <div className={cls('keystrokes')}>
        <div className="ghud-keys">
          <span>W</span>
          <span>A</span>
          <span>S</span>
          <span>D</span>
          <span className="ghud-keys__space">Space</span>
        </div>
      </div>

      <div className={cls('cps')}>
        <strong>12</strong>
        <span className="ghud__label">CPS</span>
      </div>

      <div className="game-hotbar">
        <Hotbar compact />
      </div>
    </div>
  );
}

export default function HudCustomizer() {
  const [widgets, setWidgets] = useState(DEFAULT_STATE);
  const activeCount = WIDGETS.filter((widget) => widgets[widget.id]).length;
  const isDefault = WIDGETS.every((widget) => widgets[widget.id] === DEFAULT_STATE[widget.id]);

  const toggle = (id) => {
    setWidgets((current) => ({ ...current, [id]: !current[id] }));
  };

  return (
    <article className="hud-card" data-reveal="left">
      <div className="hud-copy">
        <span className="eyebrow eyebrow--light">
          <span className="eyebrow__num">Live demo</span>
          HUD editor
        </span>
        <h3 className="hud-copy__title">
          Move it. Hide it.
          <br />
          <em>Make it yours.</em>
        </h3>
        <p className="hud-copy__text">
          Flip a widget on or off and watch it appear in the preview. That is how it feels in-game too: instant,
          visual, and no menus to dig through.
        </p>

        <div className="hud-toggles" role="group" aria-label="Choose visible HUD widgets">
          {WIDGETS.map((widget) => {
            const on = widgets[widget.id];
            return (
              <button
                key={widget.id}
                type="button"
                className={`hud-toggle ${on ? 'is-on' : ''}`}
                onClick={() => toggle(widget.id)}
                aria-pressed={on}
              >
                <span className="hud-toggle__switch">
                  <i />
                </span>
                {widget.label}
              </button>
            );
          })}
        </div>

        <div className="hud-copy__foot">
          <span className="hud-status" aria-live="polite">
            <i className={activeCount > 0 ? 'is-on' : ''} />
            {activeCount} of {WIDGETS.length} widgets visible
          </span>
          <button type="button" className="hud-reset" onClick={() => setWidgets(DEFAULT_STATE)} disabled={isDefault}>
            Reset layout
          </button>
        </div>
      </div>

      <div className="hud-preview">
        <div className="game-window">
          <div className="game-window__bar">
            <span className="game-window__title">
              <i>F</i>
              FLX / preview
            </span>
            <span className="game-window__meta">Minecraft 1.21.4</span>
          </div>
          <GameHud widgets={widgets} />
        </div>
        <span className="hud-preview__sticker">
          <i />
          Live preview
        </span>
      </div>
    </article>
  );
}
