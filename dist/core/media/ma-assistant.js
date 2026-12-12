import {safeWebUrl,maTargetId} from "./ma-capabilities.js";

// HA remains the MCP client and owns tokens/tool grants. The card uses its existing Assist transport.
export async function renderMaAssistant(card,body,{t,current,player}) {
  const mcp=card._state.maCapabilities?.mcp || {};
  const ready=card._state.maCapabilities?.features?.mcp===true;
  const agents=card._voiceAssistantAgentOptions?.() || [];
  const endpoint=safeWebUrl(mcp.endpoint_url || mcp.url);
  body.innerHTML=`<section class="ma-feature-page"><div class="ma-feature-row"><strong>Music Assistant MCP</strong><span>${ready?t("MCP provider detected","ספק MCP זוהה"):t("MCP provider not detected","ספק MCP לא זוהה")}</span></div><p class="ma-feature-note">${t("Use your configured Home Assistant conversation agent to search and control music with MA tools. Detection here confirms a configured MCP provider, not server health or an agent's tool access.","העוזר המוגדר ב־Home Assistant יכול לחפש ולשלוט במוזיקה באמצעות כלי MA. זיהוי הספק מעיד על הגדרתו, ולא מאשר את תקינות השרת או את גישת העוזר לכלים.")}</p><details class="smart-settings"><summary>${t("Connect Assist to Music Assistant","חיבור Assist ל־Music Assistant")}</summary><ol><li>${t("In Home Assistant → Settings → Devices & services, confirm the discovered Music Assistant MCP integration, or add Model Context Protocol Client using the MA MCP endpoint.","ב־Home Assistant ← הגדרות ← מכשירים ושירותים, אשר את אינטגרציית MCP של MA שהתגלתה, או הוסף Model Context Protocol Client עם כתובת MCP של MA.")}</li><li>${t("Enable the MA tools for your conversation agent. Keep only the permissions you want it to have.","הפעל את כלי MA עבור העוזר שלך, עם ההרשאות הרצויות בלבד.")}</li><li>${t("Choose that agent below. Your request includes the selected player; check the result on the player.","בחר את העוזר למטה. הבקשה כוללת את הנגן הנבחר; בדוק את התוצאה בנגן.")}</li></ol>${endpoint?`<label>${t("Public MCP endpoint","כתובת MCP ציבורית")}<input readonly value="${card._esc(endpoint)}"></label>`:""}<div class="ma-feature-actions"><a class="chip-btn" href="/config/integrations">${t("Open integrations","פתיחת אינטגרציות")}</a><a class="chip-btn" href="https://www.home-assistant.io/integrations/mcp/" target="_blank" rel="noopener noreferrer">${t("Setup guide","מדריך הגדרה")}</a></div></details><form class="smart-settings"><label>${t("Conversation agent","עוזר שיחה")}<select name="agent" required><option value="">${t("Choose an agent","בחר עוזר")}</option>${agents.filter(a=>a.value).map(a=>`<option value="${card._esc(a.value)}" ${a.value===card._voiceAssistantAgentId?.()?"selected":""}>${card._esc(a.label||a.name||a.value)}</option>`).join("")}</select></label><p>${t("Player","נגן")}: <strong>${card._esc(card._selectedPlayerName())}</strong></p><label>${t("Your request","הבקשה שלך")}<textarea name="request" required maxlength="2000" rows="3" placeholder="${t("Find something mellow for this evening","מצא מוזיקה רגועה לערב")}"></textarea></label><button type="submit">${t("Send to Assist","שליחה ל־Assist")}</button><p role="status" aria-live="polite"></p></form></section>`;
  const health=document.createElement("p");
  health.className="ma-mcp-health";health.setAttribute("data-mcp-health","");health.setAttribute("role","status");health.setAttribute("aria-live","polite");
  health.dataset.state="checking";health.textContent=card._m("Checking the MA connection…","בודק את החיבור ל־MA…");
  body.querySelector("section").prepend(health);
  void Promise.resolve().then(()=>card._homeiiEngineCommand("mcp/status",{}, {timeoutMs:20000})).then(result=>{
    if(!current()||!health.isConnected)return;
    const messages={
      ready:[`MA connected · ${Number(result.tool_count)||0} tools. Agent access is configured in HA.`,`MA מחובר · ${Number(result.tool_count)||0} כלים. גישת העוזר מוגדרת ב־HA.`],
      timeout:["MA did not finish its MCP response. Try again shortly.","MA לא השלים את תשובת MCP. נסה שוב בעוד מעט."],
      authentication_required:["Check the MA token and MCP permissions.","יש לבדוק את הטוקן והרשאות MCP ב־MA."],
      invalid_response:["MA returned an incomplete MCP response.","MA החזיר תשובת MCP לא תקינה."],
      unreachable:["Cannot reach the MA MCP server.","שרת MCP של MA אינו נגיש."],
      manual_setup:["Custom MCP endpoint · complete setup in HA.","כתובת MCP מותאמת · יש להשלים הגדרה ב־HA."],
    };
    health.dataset.state=result.status==="ready"?"ready":"warning";
    health.textContent=card._m(...(messages[result.status]||["MCP connection needs setup.","נדרשת הגדרה לחיבור MCP."]));
  }).catch(()=>{if(current()&&health.isConnected){health.dataset.state="warning";health.textContent=card._m("MCP status unavailable. Check the Engine connection.","מצב MCP אינו זמין. בדוק את חיבור המנוע.");}});
  const form=body.querySelector("form"),status=form.querySelector('[role="status"]');
  form.onsubmit=async event=>{
    event.preventDefault();event.stopPropagation();const button=form.querySelector('button');
    if(button.disabled||!current()||!form.elements.agent.value)return;
    const request=form.elements.request.value.trim();if(!request)return;
    const native=maTargetId(card);if(!native){status.textContent=card._m("Choose an available MA player first.","בחר תחילה נגן MA זמין.");return;}
    button.disabled=true;status.textContent=card._m("Waiting for the assistant…","ממתין לתשובת העוזר…");
    try {
      const result=await card._callHomeAssistantWs({type:"conversation/process",agent_id:form.elements.agent.value,
        language:card._voiceAssistantAssistLanguage?.() || card._hass?.language || "en",
        text:`${request}\nSelected Music Assistant player: ${card._selectedPlayerName()} (player_id: ${native}; Home Assistant entity: ${player}). Use this player unless my request explicitly names another.`}, {timeoutMs:60000});
      if(!current())return;
      const speech=card._assistResponseSpeech(result);
      status.textContent=speech || card._m("Assist responded without text. Check the player for the result.","Assist השיב ללא טקסט. בדוק את התוצאה בנגן.");
      if(result?.response?.response_type==="error")status.setAttribute("role","alert");
    } catch(error){if(current())status.textContent=card._mediaControlFailureMessage(error);}
    finally{button.disabled=false;}
  };
}
