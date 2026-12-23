import { subscribe } from './state.js';
import { renderHeader } from './render/header.js';
import { renderSettings } from './render/settings.js';
import { bindEvents } from './events.js';
import { renderClassroom } from './render/classroom.js';
import { updateFirstGroupPlan } from './plan.js';
import { renderSummary } from './render/summary.js';


subscribe(renderHeader);
subscribe(renderSettings);
subscribe(renderClassroom);
subscribe(renderSummary);

renderHeader();
renderSettings();
bindEvents();
renderClassroom();
updateFirstGroupPlan();