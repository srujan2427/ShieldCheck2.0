/**
 * Incident knowledge base
 * =======================
 * DECLARATIVE PROGRAMMING PARADIGM
 *
 * One object that gathers every declarative data file the incident engine
 * needs. It is injected into `new IncidentResponseAssistant(knowledge)`, so
 * tests can pass a smaller knowledge base and the engine never imports data.
 */

import scenarios, { commonQuestions } from './incidentScenarios.js';
import rules, { LEVEL_BANDS } from './incidentRules.js';
import actions from './recoveryActions.js';
import { evidenceItems, preventionItems } from './incidentGuidance.js';
import { providers, nationalResources, GENERIC_PROVIDER_GUIDANCE } from './supportResources.js';

const incidentKnowledge = Object.freeze({
  scenarios,
  common: commonQuestions,
  rules,
  bands: LEVEL_BANDS,
  actions,
  evidence: evidenceItems,
  prevention: preventionItems,
  providers,
  nationalResources,
  genericGuidance: GENERIC_PROVIDER_GUIDANCE
});

export default incidentKnowledge;
