import { kshmsToolsHelp as labels } from '../../../supabase/functions/_shared/product-help.mjs';

// Stable screen IDs preserve existing drafts, reminders and deep links.
export function kshmsNavigationGroups({canManage=false,pendingCount=0,personalOnly=false}={}) {
 if(personalOnly)return [{label:'Mine rutiner',items:[['personal','Min personalhåndbok'],['reading',`Les og bekreft (${pendingCount})`]]}];
 return [
  {label:'Daglig arbeid',items:[['deviations',labels.deviations],['sja',labels.sja],['rounds',labels.rounds],['risk',labels.risk],['progress',labels.progress]]},
  {label:'Mine rutiner',items:[['reading',`Les og bekreft (${pendingCount})`],['personal','Min personalhåndbok'],['organization','Organisasjonskart']]},
  ...(canManage?[{label:'Forvaltning',items:[['handbook','Håndbok'],['checklists','Sjekklistesentral'],['followup','Oppfølging og revisjon'],['extract','Dokumentuttrekk'],['setup','Oppstart og tilgang']]}]:[]),
 ];
}
