import { subscribe } from './state.js';
import { renderHeader } from './render/header.js';
import { renderSettings } from './render/settings.js';
import { bindEvents } from './events.js';

subscribe(renderHeader);
subscribe(renderSettings);

renderHeader();
renderSettings();
bindEvents();