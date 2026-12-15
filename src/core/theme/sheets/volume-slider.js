const volumeInputs = ".card input:is(#volSlider, .volume-slider, .player-mini-volume, .compact-volume-slider)";

const volumeTrack = `
  height:var(--volume-rail);
  border:0;
  border-radius:999px;
  background:
    linear-gradient(180deg,#0002,transparent 50%,#fff1),
    linear-gradient(to right,var(--ma-accent) var(--vol-pct,50%),var(--volume-well) var(--vol-pct,50%));
  box-shadow:inset 0 2px 4px #0004,0 1px 0 #ffffff24;
`;

const volumeHandle = `
  appearance:none;
  box-sizing:border-box;
  width:var(--volume-grip-width);
  height:var(--volume-grip-height);
  border:1px solid #ffffff42;
  border-top-color:#ffffffb8;
  border-radius:var(--volume-grip-radius);
  background:
    var(--volume-notch) calc(50% - 5px) center / 1px 37% no-repeat,
    var(--volume-notch) center / 1px 37% no-repeat,
    var(--volume-notch) calc(50% + 5px) center / 1px 37% no-repeat,
    linear-gradient(155deg,color-mix(in srgb,var(--ma-accent) 38%,white),color-mix(in srgb,var(--ma-accent) 90%,white));
  box-shadow:inset 0 1px 1px #ffffff70,inset 0 -1px 1px #0001,0 3px 7px #0005,0 1px 2px #0002;
`;

// Keep the native range hit area and value mapping. Only its painted parts change.
export const volumeSliderStyles = `
  ${volumeInputs} {
    --volume-rail:13px;
    --volume-grip-width:36.5px;
    --volume-grip-height:29px;
    --volume-grip-radius:11px;
    --volume-well:rgba(0,0,0,.28);
    --volume-notch:linear-gradient(#23180ea8,#23180ea8);
    appearance:none;
    direction:ltr;
    background:transparent;
  }
  .card.theme-light input:is(#volSlider,.volume-slider,.player-mini-volume,.compact-volume-slider) {
    --volume-well:rgba(45,49,56,.14);
  }
  ${volumeInputs}:is(.player-mini-volume,.compact-volume-slider) {
    --volume-rail:10px;
    --volume-grip-width:30px;
    --volume-grip-height:24px;
    --volume-grip-radius:9px;
  }
  ${volumeInputs}::-webkit-slider-runnable-track { ${volumeTrack} }
  ${volumeInputs}::-moz-range-track { ${volumeTrack} }
  ${volumeInputs}::-moz-range-progress { background:transparent; }
  ${volumeInputs}::-webkit-slider-thumb {
    ${volumeHandle}
    margin-top:calc((var(--volume-rail) - var(--volume-grip-height)) / 2);
  }
  ${volumeInputs}::-moz-range-thumb { ${volumeHandle} }
  ${volumeInputs}:focus-visible { outline:2px solid var(--ma-accent); outline-offset:2px; border-radius:10px; }
  ${volumeInputs}:active { cursor:grabbing; }
`;
