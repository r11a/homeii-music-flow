// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { renderListeningTools } from "../src/core/media/listening-tools.js";
import { createHomeiiBaseMusicCard } from "../src/core/base-music-card.js";
const { document } = globalThis;

function setup() {
  const body=document.createElement("div");document.body.replaceChildren(body);
  const card={_state:{menuPage:"recommendations"},_m:en=>en,_esc:String,_iconSvg:()=>"",_imgHtml:()=>"",
    _mediaControlFailureMessage:error=>error.message,_normalizeRecommendationEntry:item=>item,
    _recommendationFolderItems:items=>items.items || items,_flattenNativeRecommendations:()=>[]};
  return {body,card};
}
it("keeps provider-specific shelves separate and Show all fetches the full provider row", async()=>{
  const {body,card}=setup();
  const preview={uri:"a://album/0",media_type:"album",name:"Preview"};
  const folders=[{name:"For you",provider:"a",item_id:"a",items:[preview]}, {name:"For you",provider:"b",item_id:"b",items:[preview]}];
  card._loadRecommendationFolders=async options=>{options?.onUpdate?.(folders);return folders;};
  card._callEngineMaCommand=vi.fn(async()=>Array.from({length:140},(_,index)=>({uri:`a://album/${index}`,media_type:"album",name:`Album ${index}`})));
  await renderListeningTools(card,body,"recommendations");
  expect(body.querySelectorAll(".recommendation-shelf-section")).toHaveLength(2);
  body.querySelector('[data-shelf-show-all]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(card._callEngineMaCommand).toHaveBeenCalledWith("music/recommendations/items",{provider:"a",item_id:"a"});
  expect(body.querySelectorAll(".recommendation-shelf-section")[0].querySelectorAll('[data-media-uri]')).toHaveLength(140);
});
it("renders shelf failures without hiding ready content",async()=>{
  const {body,card}=setup();
  card._loadRecommendationFolders=async()=>[{name:"Broken",provider:"x",item_id:"x",error:"Permission denied",items:[]},{name:"Ready",provider:"y",items:[{uri:"y://album/1",name:"Good",media_type:"album"}]}];
  await renderListeningTools(card,body,"recommendations");
  expect(body.textContent).toContain("Permission denied");expect(body.textContent).toContain("Good");
});

it.each(["2.10.0","2.10.15"])("expands the complete MA %s lazy recommendation response without refetching it",async()=>{
  const {body,card}=setup(),proto=createHomeiiBaseMusicCard({}).prototype;
  const rows=[{provider:"spotify-account",item_id:"for_you",media_type:"folder",name:"For you"}];
  const items=Array.from({length:140},(_,index)=>({uri:`spotify://album/${index}`,media_type:"album",name:`Album ${index}`}));
  card._loadRecommendationFolders=proto._loadRecommendationFolders.bind(card);
  card._callEngineMaCommand=vi.fn(async command=>command==="music/recommendations"?rows:items);
  await renderListeningTools(card,body,"recommendations");
  expect(body.querySelectorAll('[data-media-uri]')).toHaveLength(8);
  expect(card._callEngineMaCommand).toHaveBeenLastCalledWith("music/recommendations/items",{provider:"spotify-account",item_id:"for_you"});
  body.querySelector('[data-shelf-show-all]').click();await new Promise(resolve=>setTimeout(resolve,0));
  expect(body.querySelectorAll('[data-media-uri]')).toHaveLength(140);
  expect(card._callEngineMaCommand).toHaveBeenCalledTimes(2);
});
