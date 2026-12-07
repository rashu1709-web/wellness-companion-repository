(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const KEY = "wellness-companion-v1";
  const dateKey = () => new Date().toLocaleDateString("en-CA");
  const todayHuman = () => new Date().toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
  const defaults = {daily:{}, water:{}, weights:[], settings:{morning:"07:20",move:"11:00",evening:"21:00",enabled:false}, lastReminder:{}};
  let data;
  try { data = {...defaults,...JSON.parse(localStorage.getItem(KEY) || "{}")}; } catch { data = {...defaults}; }
  data.daily ||= {}; data.water ||= {}; data.weights ||= []; data.settings ||= {...defaults.settings}; data.lastReminder ||= {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e) { console.warn("Local save failed",e); } };
  $("#todayLabel").textContent = todayHuman().toUpperCase();

  // Navigation
  $$(".tab").forEach(btn => btn.addEventListener("click", () => {
    $$(".tab").forEach(b => b.classList.toggle("active", b === btn));
    $$(".panel").forEach(p => p.classList.toggle("active", p.id === btn.dataset.tab));
  }));

  // Daily routine checks are stored by date, so a new day starts unchecked.
  const today = dateKey();
  const daily = data.daily[today] ||= {};
  $$("[data-habit]").forEach(box => {
    box.checked = Boolean(daily[box.dataset.habit]);
    box.addEventListener("change", () => { daily[box.dataset.habit] = box.checked; save(); });
  });
  $("#resetRoutine").addEventListener("click", () => {
    if (!confirm("Reset today's routine checks?")) return;
    $$("[data-habit]").forEach(box => { box.checked = false; daily[box.dataset.habit] = false; });
    save();
  });

  // Water tracker
  const waterNow = () => Number(data.water[today] || 0);
  function renderWater() {
    const n = waterNow();
    $("#waterCount").textContent = n;
    $("#waterMl").textContent = `${n * 250} ml logged`;
    $("#waterFill").style.width = `${Math.min(100,n/8*100)}%`;
  }
  $("#waterPlus").addEventListener("click", () => { data.water[today] = waterNow()+1; save(); renderWater(); });
  $("#waterMinus").addEventListener("click", () => { data.water[today] = Math.max(0,waterNow()-1); save(); renderWater(); });
  renderWater();

  // Weight history
  function renderWeights() {
    const host = $("#weightHistory");
    if (!data.weights.length) { host.innerHTML = '<p class="muted">No weight entries yet.</p>'; return; }
    const items = [...data.weights].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12);
    host.innerHTML = items.map(w => `<div class="history-row"><span>${escapeHtml(w.date)}</span><b>${Number(w.kg).toFixed(1)} kg</b></div>`).join("");
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  $("#weightForm").addEventListener("submit", e => {
    e.preventDefault();
    const kg = Number($("#weightInput").value);
    if (!Number.isFinite(kg) || kg < 20 || kg > 350) { $("#weightStatus").textContent = "Enter a valid weight."; return; }
    data.weights.push({date:today,kg});
    save(); renderWeights(); $("#weightStatus").textContent = `Saved ${kg.toFixed(1)} kg for today.`; $("#weightInput").value = "";
    $("#bmiWeightInput").value = kg;
  });
  $("#clearWeights").addEventListener("click", () => {
    if (!confirm("Permanently clear your weight log on this device? Export first if you need a backup.")) return;
    data.weights=[]; save(); renderWeights(); $("#weightStatus").textContent="Weight log cleared.";
  });
  renderWeights();

  // BMI
  function calculateBMI() {
    const cm = Number($("#heightInput").value), kg = Number($("#bmiWeightInput").value);
    if (!cm || !kg || cm < 80 || cm > 250 || kg < 20 || kg > 350) { $("#bmiResult").textContent="Enter a valid height and weight."; return; }
    const bmi = kg / Math.pow(cm/100,2);
    let category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy weight range" : bmi < 30 ? "Overweight range" : "Obesity range";
    $("#bmiResult").innerHTML = `<div class="bmi-number">${bmi.toFixed(1)}</div><div class="bmi-category">${category}</div><p class="muted">Adult BMI categories are general screening ranges, not a diagnosis.</p>`;
  }
  $("#bmiForm").addEventListener("submit", e => { e.preventDefault(); calculateBMI(); });
  calculateBMI();

  // Settings and notifications. The reminder checker only runs while the app is open.
  $("#reminderMorning").value = data.settings.morning || "07:20";
  $("#reminderMove").value = data.settings.move || "11:00";
  $("#reminderEvening").value = data.settings.evening || "21:00";
  $("#remindersEnabled").checked = Boolean(data.settings.enabled);
  $("#saveSettings").addEventListener("click", async () => {
    data.settings = {morning:$("#reminderMorning").value,move:$("#reminderMove").value,evening:$("#reminderEvening").value,enabled:$("#remindersEnabled").checked};
    if (data.settings.enabled && !("Notification" in window)) {
      $("#settingsStatus").textContent = "Notifications are not supported by this browser.";
      data.settings.enabled = false; $("#remindersEnabled").checked = false;
    } else if (data.settings.enabled && Notification.permission !== "granted") {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { data.settings.enabled = false; $("#remindersEnabled").checked = false; $("#settingsStatus").textContent = "Notification permission was not granted. Settings saved with reminders off."; }
      else $("#settingsStatus").textContent = "Settings saved. Keep the app open for reminder checks.";
    } else $("#settingsStatus").textContent = data.settings.enabled ? "Settings saved. Keep the app open for reminder checks." : "Settings saved. Reminders are off.";
    save();
  });
  $("#testNotification").addEventListener("click", async () => {
    if (!("Notification" in window)) { $("#settingsStatus").textContent="Notifications are not supported by this browser."; return; }
    let permission = Notification.permission;
    if (permission !== "granted") permission = await Notification.requestPermission();
    if (permission === "granted") { new Notification("Wellness Companion", {body:"Your test notification is working."}); $("#settingsStatus").textContent="Test notification sent."; }
    else $("#settingsStatus").textContent="Notification permission was not granted.";
  });
  function checkReminders() {
    if (!data.settings.enabled || !("Notification" in window) || Notification.permission !== "granted") return;
    const now = new Date(), hhmm = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
    const choices = [
      ["morning",data.settings.morning,"Morning routine","Take a moment for your morning routine."],
      ["move",data.settings.move,"Movement break","Try a short, easy movement break."],
      ["evening",data.settings.evening,"Evening routine","Time for your evening routine."]
    ];
    for (const [key,time,title,body] of choices) {
      const marker = `${today}-${key}-${hhmm}`;
      if (time === hhmm && data.lastReminder[key] !== marker) {
        new Notification(title,{body}); data.lastReminder[key]=marker; save();
      }
    }
  }
  checkReminders(); setInterval(checkReminders, 30000);

  // Export uses a user-triggered local download; nothing is uploaded.
  function exportData() {
    const blob = new Blob([JSON.stringify({exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=`wellness-companion-backup-${today}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  $("#exportData").addEventListener("click",exportData);
  $("#exportAll").addEventListener("click",exportData);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("Offline cache unavailable",err)));
  }
})();