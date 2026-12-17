import { Routes } from '@angular/router';
import { AiAssistant } from '../ai-assistant/ai-assistant/ai-assistant';

export const routes: Routes = [ {
    path: 'ai-food',
    component: AiAssistant,
  },

  {
    path: '',
    redirectTo: 'ai-food',
    pathMatch: 'full',
  },];
