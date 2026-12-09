import { subscribe } from './state.js';
import { renderHeader } from './render/header.js';

subscribe(renderHeader);
renderHeader();

