export function savedSpeakerGroupShortcutsHtml(card) {
  if (!card._state.engineCapabilities?.saved_speaker_groups || card._isHotelMode?.() || card._pinnedPlayersExclusive?.()) return "";
  return `<section class="group-volume-card saved-speaker-group-shortcuts" data-saved-speaker-groups hidden>
    <strong>${card._esc(card._m("Saved speaker groups", "קבוצות רמקולים שמורות"))}</strong>
    <div data-saved-speaker-group-list></div>
    <p role="status" data-saved-speaker-group-status></p>
  </section>`;
}

export function savedSpeakerGroupsHtml(card, owner, members, connectedRow = "") {
  if (!card._state.engineCapabilities?.saved_speaker_groups || card._isHotelMode?.()) return connectedRow;
  const text = (en, he) => card._esc(card._m(en, he));
  const canSave = card._hass?.user?.is_admin === true && owner && members.length > 1;
  const activeGroup = canSave && connectedRow ? `<div class="active-speaker-group">
    ${connectedRow}
    <button type="button" class="chip-btn" data-open-group-save aria-label="${text("Save current group", "שמור קבוצה נוכחית")}">
      ${card._iconSvg("bookmark")} ${text("Save", "שמירה")}
    </button>
  </div>` : connectedRow;
  return `${activeGroup}<details class="group-volume-card saved-speaker-groups" data-saved-speaker-groups>
    <summary>${text("Saved speaker groups", "קבוצות רמקולים שמורות")}</summary>
    ${canSave ? `<form class="saved-speaker-group-form" data-save-speaker-group>
      <label>${text("Group name", "שם הקבוצה")}<input name="name" dir="auto" maxlength="120" required></label>
      ${card._state.engineCapabilities?.saved_speaker_volumes ? `<label><input type="checkbox" name="saveLevels"> ${text("Remember speaker volumes","שמירת עוצמה לכל רמקול")}</label>` : ""}
      <button type="submit" class="chip-btn">${text("Save current group", "שמור קבוצה נוכחית")}</button>
    </form>` : ""}
    <div data-saved-speaker-group-list></div>
    <p role="status" data-saved-speaker-group-status></p>
  </details>`;
}

export function bindSavedSpeakerGroups(card, body) {
  const section = body.querySelector("[data-saved-speaker-groups]");
  if (!section) return;
  const shortcut = section.tagName === "SECTION";
  const list = section.querySelector("[data-saved-speaker-group-list]");
  const status = section.querySelector("[data-saved-speaker-group-status]");
  const text = (en, he) => card._m(en, he);
  const command = (action, data = {}) => card._homeiiEngineCommand("scenes", { action, kind: "speaker_group", ...data }, { required: true, timeoutMs: 12000 });
  const playerName = id => {
    const player = card._playerByEntityId(id);
    return player ? card._playerDisplayName(player) : id;
  };
  let listRevision = 0;
  const refresh = async () => {
    const revision = ++listRevision;
    const presets = await command("list");
    if (revision !== listRevision) return;
    if (shortcut) {
      section.hidden = !presets.length;
      list.innerHTML = presets.map(preset => `<button type="button" class="chip-btn" dir="auto" data-recall-speaker-group="${card._esc(preset.id)}">${card._esc(preset.name)}${preset.levels ? " · " + card._esc(text("With volume","כולל עוצמה")) : ""}</button>`).join("");
      return;
    }
    const admin = card._hass?.user?.is_admin === true;
    list.innerHTML = presets.map(preset => `<article class="saved-speaker-group-row">
      <div><strong dir="auto">${card._esc(preset.name)}${preset.levels ? " · " + card._esc(text("With volume","כולל עוצמה")) : ""}</strong><small dir="auto">${card._esc([preset.player, ...preset.members].map(playerName).join(" · "))}</small></div>
      <button type="button" class="chip-btn" data-recall-speaker-group="${card._esc(preset.id)}">${card._esc(text("Recall", "הפעל קבוצה"))}</button>
      ${admin ? `<button type="button" class="chip-btn" data-delete-speaker-group="${card._esc(preset.id)}" aria-label="${card._esc(`${text("Delete", "מחק")}: ${preset.name}`)}">${card._esc(text("Delete", "מחק"))}</button>` : ""}
    </article>`).join("") || `<p>${card._esc(text("No saved groups yet.", "אין עדיין קבוצות שמורות."))}</p>`;
  };
  let busy = false;
  const perform = async (work, control) => {
    if (busy) return;
    busy = true;
    ++listRevision;
    if (control) control.disabled = true;
    section.setAttribute("aria-busy", "true");
    status.textContent = "";
    try {
      await work();
    } catch (error) {
      status.textContent = card._mediaControlFailureMessage(error);
    } finally {
      busy = false;
      if (control) control.disabled = false;
      section.removeAttribute("aria-busy");
    }
  };
  if (shortcut) void perform(refresh);
  else section.addEventListener("toggle", () => {
    if (!section.open || busy) return;
    // Loading presets must not block a save or overwrite its newer result.
    const loading = refresh();
    const revision = listRevision;
    void loading.catch(error => {
      if (revision === listRevision) status.textContent = card._mediaControlFailureMessage(error);
    });
  });
  body.querySelector("[data-open-group-save]")?.addEventListener("click", () => {
    section.open = true;
    const input = section.querySelector('input[name="name"]');
    input.focus({ preventScroll: true });
    input.form.scrollIntoView?.({ block: "nearest" });
  });
  section.querySelector("form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    void perform(async () => {
      const selected = card._state.selectedPlayer;
      const owner = card._currentSpeakerGroupOwnerId(selected) || selected;
      const members = card._currentSpeakerGroupMemberIds(owner).filter(id => id !== owner);
      await command("save", { name: form.elements.name.value, player: owner, members, ...(form.elements.saveLevels?.checked ? {save_levels:true} : {}) });
      form.reset();
      await refresh();
      status.textContent = text("Group saved", "הקבוצה נשמרה");
    }, form.querySelector("button"));
  });
  list.addEventListener("click", event => {
    const button = event.target.closest("[data-recall-speaker-group],[data-delete-speaker-group]");
    if (!button) return;
    void perform(async () => {
      if (button.dataset.deleteSpeakerGroup) {
        await command("delete", { scene_id: button.dataset.deleteSpeakerGroup });
        await refresh();
        return;
      }
      const result = await command("run", { scene_id: button.dataset.recallSpeakerGroup });
      const missing = result.missing.map(playerName).join(", ");
      const incompatible = result.incompatible.map(playerName).join(", ");
      if (result.members.length) {
        const expected = [result.owner, ...result.members];
        const confirmation = await card._waitForSpeakerGroupConfirmation(result.owner, expected);
        if (!confirmation.ok) throw new Error(text("Music Assistant did not confirm the group.", "Music Assistant לא אישר את הקבוצה."));
      }
      const warnings = [
        result.volume_failed?.length && `${text("Volume not restored","העוצמה לא שוחזרה")}: ${result.volume_failed.map(playerName).join(", ")}`,
        missing && `${text("Unavailable speakers", "רמקולים לא זמינים")}: ${missing}`,
        incompatible && `${text("Cannot sync", "לא ניתן לסנכרן")}: ${incompatible}`,
      ].filter(Boolean);
      const connected = [result.owner, ...result.members].map(playerName).join(", ");
      const joined = shortcut ? `${text("Connected speakers", "רמקולים מחוברים")}: ${connected}` : "";
      const message = [joined, ...warnings].filter(Boolean).join(" · ") || text("Group recalled", "הקבוצה הופעלה");
      card._toast(message);
      status.textContent = message;
      if (["group", "group_volume"].includes(card._state.menuPage) && card._state.selectedPlayer !== result.owner) card._selectPlayer(result.owner, true);
    }, button);
  });
}
