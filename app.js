const looks = {
  work: [
    { title: "温柔通勤，松弛有型", description: "用干净的浅色系和舒适廓形，让忙碌的一天也留有呼吸感。", top: "米白针织开衫", bottom: "燕麦色直筒半裙", accessory: "棕色乐福鞋 + 小方包", colors: ["#eee1cf", "#927765", "#613f38"], tip: "配色不超过三种，今天的高级感就已经完成了一半。", topColor: "#efe1cf", bottomColor: "#8c7161" },
    { title: "干净利落的好状态", description: "线条简洁但不刻板，适合需要专注和表达的工作日。", top: "雾蓝衬衫", bottom: "深灰高腰西裤", accessory: "黑色玛丽珍鞋 + 金属耳饰", colors: ["#aebfc3", "#5b5b60", "#202024"], tip: "上宽下窄或上窄下宽，比例就会看起来更利落。", topColor: "#adbfc2", bottomColor: "#5e5e62" }
  ],
  casual: [
    { title: "周末松弛感，刚好出门", description: "柔软针织与牛仔的组合，舒服、耐看，也很适合拍照。", top: "奶油色短款卫衣", bottom: "浅蓝直筒牛仔裤", accessory: "帆布鞋 + 焦糖色托特包", colors: ["#f2e3cf", "#9eb9cb", "#c28458"], tip: "全身留一个浅色亮点，随性穿也会显得有精神。", topColor: "#f1e1ca", bottomColor: "#9eb7c6" },
    { title: "轻盈随性，舒服第一", description: "不需要费力打扮，质感基础款也能穿出自然的好看。", top: "条纹针织上衣", bottom: "米白阔腿裤", accessory: "德训鞋 + 草编水桶包", colors: ["#d3b28b", "#f5f0e5", "#8a6850"], tip: "露出一点脚踝或手腕，宽松单品也不会显得拖沓。", topColor: "#d4b18b", bottomColor: "#f2ede2" }
  ],
  event: [
    { title: "低调闪耀，适合见面", description: "小小的细节和柔和色彩，让你在聚会里自然成为亮点。", top: "珍珠白方领上衣", bottom: "酒红缎面长裙", accessory: "裸色细跟鞋 + 珍珠耳环", colors: ["#f8f3ea", "#873f45", "#d7bf94"], tip: "有光泽的单品只保留一件，精致感会更恰到好处。", topColor: "#f8f1e7", bottomColor: "#873f45" },
    { title: "带一点法式的浪漫", description: "优雅却不隆重，适合晚餐、朋友聚会和想认真打扮的时刻。", top: "黑色修身针织衫", bottom: "印花伞裙", accessory: "芭蕾平底鞋 + 迷你链条包", colors: ["#292625", "#bd8b83", "#e1cda8"], tip: "上身选纯色，下身用花纹，视觉重点会更清晰。", topColor: "#292625", bottomColor: "#bd8b83" }
  ]
};

const state = { occasion: "work", weather: "cloudy", style: "any", currentIndex: 0 };
const $ = (id) => document.getElementById(id);
const savedKey = "light-outfit-saved";
const wardrobeKey = "light-outfit-wardrobe";
const profileKey = "light-outfit-style-profile";
const categoryLabels = { top: "上装", bottom: "下装", dress: "连衣裙", shoes: "鞋子", bag: "包包", accessory: "配饰" };
const fitGuides = { waist: "突出腰线", legs: "修饰腿部比例", shoulders: "平衡肩部线条", comfort: "舒适优先" };
const styleGuides = {
  simple: { prefix: "简约通勤", note: "用利落基础款收住细节，显得干净而有分寸。" },
  sweet: { prefix: "温柔甜美", note: "选择柔和色彩与一点轻盈细节，让整体更有亲和力。" },
  korean: { prefix: "韩系休闲", note: "保留舒适的松弛廓形，再用小配饰提升完整度。" }
};

function availableLooks() { return looks[state.occasion]; }
function storedJSON(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } }
function styleProfile() { return storedJSON(profileKey, {}); }
function storeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
function compressImage(file) {
  if (!file) return Promise.resolve("");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("图片读取失败"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("图片格式无法使用"));
      image.onload = () => {
        const maxSide = 680;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function adjustedLook() {
  const look = { ...availableLooks()[state.currentIndex % availableLooks().length] };
  if (state.weather === "rainy") look.accessory = `${look.accessory.split(" + ")[0]} + 折叠雨伞`;
  if (state.weather === "cold") look.top = `叠穿：${look.top}`;
  if (styleGuides[state.style]) {
    const guide = styleGuides[state.style];
    look.title = `${guide.prefix} · ${look.title}`;
    look.description = guide.note;
  }
  return look;
}
function addProfileContext(look) {
  const profile = styleProfile();
  if (!profile.fitFocus && !profile.size) return look;
  const detail = [profile.fitFocus ? fitGuides[profile.fitFocus] : "", profile.size ? `常穿 ${profile.size}` : ""].filter(Boolean).join("，");
  return { ...look, description: `${look.description} 已参考你的偏好：${detail}。` };
}
function wardrobeItems() { return storedJSON(wardrobeKey, []); }
function itemLabel(item) { return item.color ? `${item.color} · ${item.name}` : item.name; }
function pickWardrobeItem(items, category, offset) {
  const matches = items.filter((item) => item.category === category);
  return matches.length ? matches[(state.currentIndex + offset) % matches.length] : null;
}
function wardrobeLook(baseLook) {
  const items = wardrobeItems();
  const dress = pickWardrobeItem(items, "dress", 0);
  const top = pickWardrobeItem(items, "top", 0);
  const bottom = pickWardrobeItem(items, "bottom", 1);
  if (!dress && !top && !bottom) return null;

  const shoes = pickWardrobeItem(items, "shoes", 2);
  const bag = pickWardrobeItem(items, "bag", 3);
  const accessory = pickWardrobeItem(items, "accessory", 4);
  const used = [dress || top, bottom, shoes, bag, accessory].filter(Boolean);
  const extras = [shoes, bag, accessory].filter(Boolean).map(itemLabel);
  const look = { ...baseLook, wardrobeUsed: used.map(itemLabel) };
  look.title = `衣橱搭配 · ${baseLook.title}`;
  look.description = `优先使用你已有的 ${used.slice(0, 3).map(itemLabel).join("、")}，让今天的搭配更容易落地。`;
  look.top = dress ? itemLabel(dress) : (top ? itemLabel(top) : baseLook.top);
  look.bottom = dress ? "连衣裙造型" : (bottom ? itemLabel(bottom) : baseLook.bottom);
  look.accessory = extras.length ? extras.join(" + ") : baseLook.accessory;
  return look;
}
function currentLook() { const baseLook = adjustedLook(); return addProfileContext(wardrobeLook(baseLook) || baseLook); }
function renderLook() {
  const look = currentLook();
  $("lookTitle").textContent = look.title;
  $("lookDescription").textContent = look.description;
  $("topItem").textContent = look.top;
  $("bottomItem").textContent = look.bottom;
  $("accessoryItem").textContent = look.accessory;
  $("tipText").textContent = look.tip;
  $("palette").innerHTML = look.colors.map((color) => `<span style="background:${color}"></span>`).join("");
  document.documentElement.style.setProperty("--look-top", look.topColor);
  document.documentElement.style.setProperty("--look-bottom", look.bottomColor);
  document.querySelector(".top-piece").style.background = look.topColor;
  document.querySelector(".bottom-piece").style.background = look.bottomColor;
  $("wardrobeStatus").textContent = look.wardrobeUsed ? `已优先使用你的衣橱：${look.wardrobeUsed.join("、")}` : "录入衣橱单品后，推荐会优先用已有衣物组合。";
  $("saveButton").classList.remove("saved");
  $("saveButton").innerHTML = '<span aria-hidden="true">♡</span> 收藏这套';
}
function selectChoice(container) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");
    if (!button) return;
    container.querySelectorAll(".pill").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    const key = container.id.replace("Choices", "");
    state[key] = button.dataset.value;
    state.currentIndex = 0;
  });
}
["occasionChoices", "weatherChoices", "styleChoices"].forEach((id) => selectChoice($(id)));

function savedLooks() { return JSON.parse(localStorage.getItem(savedKey) || "[]"); }
function updateSavedCount() { $("savedCount").textContent = savedLooks().length; }
function saveCurrent() {
  const look = currentLook();
  const list = savedLooks();
  if (!list.some((item) => item.title === look.title && item.top === look.top)) list.unshift(look);
  localStorage.setItem(savedKey, JSON.stringify(list));
  $("saveButton").classList.add("saved");
  $("saveButton").innerHTML = '<span aria-hidden="true">♥</span> 已收藏';
  updateSavedCount(); renderSaved();
}
function renderSaved() {
  const list = savedLooks();
  $("savedList").innerHTML = list.length ? list.map((look, index) => `<article class="saved-item"><h3>${look.title}</h3><p>${look.top} · ${look.bottom}<br>${look.accessory}</p><button type="button" data-remove="${index}">移除</button></article>`).join("") : '<p class="empty">还没有收藏的搭配。<br>遇到喜欢的方案就把它留住吧。</p>';
}
function togglePanel(open) { $("savedPanel").classList.toggle("open", open); $("overlay").classList.toggle("open", open); $("savedPanel").setAttribute("aria-hidden", String(!open)); }
function escapeHTML(value) { return value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]); }
function renderWardrobe() {
  const items = wardrobeItems();
  $("wardrobeCount").textContent = items.length;
  $("wardrobeList").innerHTML = items.length
    ? items.map((item) => `<article class="wardrobe-item">${item.image ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" />` : ""}<span class="wardrobe-item-info"><b>${escapeHTML(item.name)}</b><small>${categoryLabels[item.category]}${item.color ? ` · ${escapeHTML(item.color)}` : ""}</small></span><button type="button" data-remove-wardrobe="${item.id}" aria-label="移除${escapeHTML(item.name)}">×</button></article>`).join("")
    : '<p class="wardrobe-empty">衣橱还是空的，先加入一件最常穿的上装试试吧。</p>';
}
function renderProfile() {
  const profile = styleProfile();
  $("height").value = profile.height || "";
  $("size").value = profile.size || "";
  $("fitFocus").value = profile.fitFocus || "";
  $("inspirationUrl").value = profile.inspirationUrl || "";
  const hasReference = Boolean(profile.selfie || profile.inspirationUrl);
  $("referenceBoard").hidden = !hasReference;
  $("selfiePreview").parentElement.hidden = !profile.selfie;
  $("inspirationPreview").parentElement.hidden = !profile.inspirationUrl;
  if (profile.selfie) $("selfiePreview").src = profile.selfie;
  if (profile.inspirationUrl) $("inspirationPreview").src = profile.inspirationUrl;
  const details = [profile.height ? `${profile.height}cm` : "", profile.size ? `尺码 ${profile.size}` : "", profile.fitFocus ? fitGuides[profile.fitFocus] : ""].filter(Boolean);
  $("profileStatus").textContent = details.length ? `已保存：${details.join(" · ")}。本地版会将这些资料写入推荐说明；照片仅作为你的本地参考。` : "填写身材资料或添加参考图后，推荐会更贴近你的偏好。";
}

$("recommendButton").addEventListener("click", () => { renderLook(); $("recommendation").scrollIntoView({ behavior: "smooth", block: "center" }); });
$("refreshButton").addEventListener("click", () => { state.currentIndex += 1; renderLook(); });
$("saveButton").addEventListener("click", saveCurrent);
$("savedButton").addEventListener("click", () => togglePanel(true));
$("closeSaved").addEventListener("click", () => togglePanel(false));
$("overlay").addEventListener("click", () => togglePanel(false));
$("savedList").addEventListener("click", (event) => { const index = event.target.dataset.remove; if (index === undefined) return; const list = savedLooks(); list.splice(Number(index), 1); localStorage.setItem(savedKey, JSON.stringify(list)); updateSavedCount(); renderSaved(); });
$("wardrobeForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = $("itemName").value.trim();
  if (!name) return;
  let image = "";
  try { image = await compressImage($("itemImage").files[0]); }
  catch { $("profileStatus").textContent = "衣物图片读取失败，请换一张图片再试。"; return; }
  const items = wardrobeItems();
  items.unshift({ id: String(Date.now()), name, category: $("itemCategory").value, color: $("itemColor").value.trim(), image });
  if (!storeJSON(wardrobeKey, items)) { $("profileStatus").textContent = "浏览器本地空间不足，暂时无法保存这张图片；可清除不需要的衣物照片后重试。"; return; }
  event.target.reset(); state.currentIndex = 0; renderWardrobe(); renderLook();
});
$("wardrobeList").addEventListener("click", (event) => {
  const id = event.target.dataset.removeWardrobe;
  if (!id) return;
  storeJSON(wardrobeKey, wardrobeItems().filter((item) => item.id !== id));
  renderWardrobe(); renderLook();
});
$("profileForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const previous = styleProfile();
  let selfie = previous.selfie || "";
  try { selfie = $("selfieUpload").files[0] ? await compressImage($("selfieUpload").files[0]) : selfie; }
  catch { $("profileStatus").textContent = "参考照读取失败，请换一张图片再试。"; return; }
  const profile = { height: $("height").value.trim(), size: $("size").value.trim(), fitFocus: $("fitFocus").value, selfie, inspirationUrl: $("inspirationUrl").value.trim() };
  if (!storeJSON(profileKey, profile)) { $("profileStatus").textContent = "浏览器本地空间不足，暂时无法保存参考照；可清除图片后重试。"; return; }
  $("selfieUpload").value = ""; renderProfile(); renderLook();
});
$("clearProfile").addEventListener("click", () => { localStorage.removeItem(profileKey); $("profileForm").reset(); renderProfile(); renderLook(); });

renderProfile(); renderWardrobe(); renderLook(); updateSavedCount(); renderSaved();
