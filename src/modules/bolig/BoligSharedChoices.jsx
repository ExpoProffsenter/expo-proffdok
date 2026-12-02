import React, {useEffect, useRef, useState} from "react";

export function useBoligSharedChoices(portal, setDraft, clearReview) {
  const revision = useRef(null);
  const edited = useRef(false);
  const [remoteChanged, setRemoteChanged] = useState(false);
  const [dirty, setDirty] = useState(false);
  const saved = portal?.choice_draft;
  const enabled = portal?.choice_draft_enabled === true;

  function accept(value, menuVersion) {
    revision.current = value?.revision ?? null;
    edited.current = false;
    setDirty(false);
    setRemoteChanged(false);
    if (!value) return;
    setDraft(current => ({
      ...current, offer_ids: value.offer_ids, offer_id: value.offer_ids[0] ?? "",
      menu_version: menuVersion, confirmed: false,
    }));
    clearReview(null);
  }

  useEffect(() => {
    if (!enabled || (saved?.revision ?? null) === revision.current) return;
    if (edited.current && saved) setRemoteChanged(true);
    else accept(saved, portal.menu_version);
  }, [enabled, saved?.revision]);

  return {
    enabled, saved, remoteChanged, dirty, revision: revision.current,
    markEdited() { edited.current = true; setDirty(true); },
    accept,
    useSaved() { accept(saved, portal.menu_version); },
    payload(draft) {
      return {
        offer_ids: draft.offer_ids, menu_version: portal.menu_version,
        changes_revision: portal.changes_revision, draft_revision: revision.current,
      };
    },
  };
}

export default function BoligSharedChoices({shared, disabled, closed, onSave, onRefresh}) {
  if (!shared.enabled) return null;
  return <div className="bolig-choice-draft">
    {shared.saved && <p role="status"><strong>{shared.dirty ? "Du har endringer som ikke er lagret" : "Lagret – ikke bestilt"}</strong>
      {shared.saved.menu_changed && " · Valgmenyen er oppdatert. Kontroller avkrysningene og prisene."}
    </p>}
    {shared.remoteChanged ? <>
      <p role="alert">Valgene er lagret fra en annen enhet. Åpne de lagrede valgene før du fortsetter.</p>
      <button type="button" disabled={disabled} onClick={shared.useSaved}>Åpne sist lagrede valg</button>
    </> : !closed && <>
      <button type="button" disabled={disabled} onClick={onSave}>Lagre valg til senere</button>
      <button type="button" disabled={disabled} onClick={onRefresh}>Oppdater lagrede valg</button>
    </>}
  </div>;
}
