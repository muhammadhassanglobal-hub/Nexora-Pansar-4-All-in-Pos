/* ============================================================================
 * NEXORA PANSAAR v3.1 — BUILT-IN OFFLINE PHONE ENGINE (Android APK + Desktop)
 * Automatically activates persistent localStorage database when no PC server
 * is reachable (e.g. standalone Android APK), so Branches, Products, Billing,
 * Khata, Nuskhas & Shift Z-Reports work 100% offline right on the phone!
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__NEXORA_ENGINE_LOADED) return;
  window.__NEXORA_ENGINE_LOADED = true;

  const memStore = {};
  window.__safeStorage = {
    getItem(k) {
      try { return window.localStorage.getItem(k); } catch (_) { return k in memStore ? memStore[k] : null; }
    },
    setItem(k, v) {
      memStore[k] = String(v);
      try { window.localStorage.setItem(k, String(v)); } catch (_) {}
    },
    removeItem(k) {
      delete memStore[k];
      try { window.localStorage.removeItem(k); } catch (_) {}
    }
  };

  function openDialog(mode, message) {
    return new Promise((resolve) => {
      const modal = document.getElementById("preview-dialog-modal");
      if (!modal) return resolve(mode === "prompt" ? null : true);
      const title = document.getElementById("preview-dialog-title");
      const msg = document.getElementById("preview-dialog-msg");
      const inp = document.getElementById("preview-dialog-input");
      const okBtn = document.getElementById("preview-dialog-ok");
      const cancelBtn = document.getElementById("preview-dialog-cancel");
      const closeBtn = document.getElementById("preview-dialog-close");
      title.textContent = mode === "prompt" ? "Enter Value" : "Confirm Action";
      msg.textContent = message;
      inp.value = "";
      inp.classList.toggle("hidden", mode !== "prompt");
      modal.classList.remove("hidden");
      if (mode === "prompt") setTimeout(() => inp.focus(), 30);
      const cleanup = (val) => {
        modal.classList.add("hidden");
        okBtn.onclick = cancelBtn.onclick = closeBtn.onclick = inp.onkeydown = null;
        resolve(val);
      };
      okBtn.onclick = () => cleanup(mode === "prompt" ? inp.value : true);
      cancelBtn.onclick = () => cleanup(mode === "prompt" ? null : false);
      closeBtn.onclick = () => cleanup(mode === "prompt" ? null : false);
      inp.onkeydown = (e) => { if (e.key === "Enter") okBtn.click(); };
    });
  }
  window.__uiConfirm = (msg) => openDialog("confirm", msg);
  window.__uiPrompt = (msg) => openDialog("prompt", msg);

  const DB_KEY = "nexora_pansaar_offline_db_v3";
  const today = new Date();
  const addDays = (d) => new Date(today.getTime() + d * 86400000).toISOString().slice(0, 10);
  const isoNow = () => new Date().toISOString();
  const makeCode = (prefix) => `${prefix}-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;

  function createDefaultDB() {
    return {
      nextId: 100,
      settings: {
        shop_name: "My Pansar Store",
        shop_urdu_name: "میرا پنسار سٹور",
        shop_address: "Main Bazar",
        shop_phone: "", 
        receipt_footer: "Shukriya! Allah aapko shifa ata farmaye.",
        slow_stock_days: 30,
        sync_email: "",
        sync_cloud_url: "",
        last_synced_at: ""
      },
      branches: [
        { id: 1, name: "Main Pansar Store", address: "Main Bazar", phone: "", tax_number: "NTN-PANSAAR-001" },
        { id: 2, name: "Central Warehouse / Bulk Herbal Store", address: "Akbari Mandi Wholesale Herbs Market, Lahore", phone: "0301-7654321", tax_number: "NTN-PANSAAR-002" }
      ],
      users: [
        { id: 1, username: "admin", full_name: "Store Admin Owner", role: "admin", branch_id: 1, is_active: true },
        { id: 2, username: "manager", full_name: "Tariq Operations Manager", role: "manager", branch_id: 1, is_active: true },
        { id: 3, username: "cashier", full_name: "Bilal Counter Cashier", role: "cashier", branch_id: 1, is_active: true }
      ],
      products: [
        { id: 1, sku: "PNS-KLJ-001", barcode: "896100100101", name: "Kalonji (Black Seed)", urdu_name: "کلونجی", alias_names: "kalonji,black seed,nigella sativa", category: "Seeds & Tukhm", item_type: "loose_weight", unit: "kg", base_unit_factor: 1000, rack_location: "Rack A-01", brand_or_origin: "Desi / Multan", batch_no: "BCH-KLJ-26A", expiry_date: addDays(365), cost_price: 1250, sale_price: 1800, tax_rate: 0, low_stock_alert: 3, is_active: true, branch_stocks: { 1: 8.5, 2: 25.0 } },
        { id: 2, sku: "PNS-ASG-002", barcode: "896100100102", name: "Asgandh Nagori (Ashwagandha)", urdu_name: "اسگندھ ناگوری", alias_names: "asgandh,ashwagandha,nagori root", category: "Jari Booti (Herbs)", item_type: "loose_weight", unit: "kg", base_unit_factor: 1000, rack_location: "Rack A-04", brand_or_origin: "Nagor / Premium Root", batch_no: "BCH-ASG-26B", expiry_date: addDays(180), cost_price: 1900, sale_price: 2600, tax_rate: 0, low_stock_alert: 2, is_active: true, branch_stocks: { 1: 4.25, 2: 12.0 } },
        { id: 3, sku: "PNS-ZAF-003", barcode: "896100100103", name: "Irani Zafran (Saffron)", urdu_name: "ایرانی زعفران", alias_names: "zafran,saffron,kesar,super negin", category: "Spices & Masalay", item_type: "tola_precious", unit: "tola", base_unit_factor: 11.664, rack_location: "Vault V-01", brand_or_origin: "Mashhad, Iran", batch_no: "BCH-ZAF-26V", expiry_date: addDays(365), cost_price: 7800, sale_price: 9800, tax_rate: 0, low_stock_alert: 2, is_active: true, branch_stocks: { 1: 6.5, 2: 15.0 } },
        { id: 4, sku: "PNS-HNY-004", barcode: "896100100104", name: "Pure Sidr Honey (Beri Shehad)", urdu_name: "خالص بیری شہد", alias_names: "shehad,beri honey,sidr honey", category: "Honey & Murabba", item_type: "loose_weight", unit: "kg", base_unit_factor: 1000, rack_location: "Shelf H-02", brand_or_origin: "Karak / Chakwal Raw", batch_no: "BCH-HNY-26H", expiry_date: addDays(700), cost_price: 2600, sale_price: 3600, tax_rate: 0, low_stock_alert: 3, is_active: true, branch_stocks: { 1: 10.0, 2: 20.0 } },
        { id: 5, sku: "PNS-RBS-005", barcode: "896100100105", name: "Roghan Badam Shirin 120ml", urdu_name: "روغن بادام شیریں", alias_names: "roghan badam,almond oil,hamdard", category: "Roghan & Oils", item_type: "packed_unit", unit: "bottle", base_unit_factor: 1, rack_location: "Shelf O-03", brand_or_origin: "Hamdard", batch_no: "HMD-RBS-882", expiry_date: addDays(180), cost_price: 620, sale_price: 820, tax_rate: 0, low_stock_alert: 6, is_active: true, branch_stocks: { 1: 18, 2: 30 } },
        { id: 6, sku: "PNS-BDM-006", barcode: "896100100106", name: "Kagzi Badam Giri (Almond Kernels)", urdu_name: "کاغذی بادام گری", alias_names: "badam,almond,dry fruit", category: "Dry Fruits & Nuts", item_type: "loose_weight", unit: "kg", base_unit_factor: 1000, rack_location: "Rack D-01", brand_or_origin: "Quetta Grade-A", batch_no: "BCH-BDM-26D", expiry_date: addDays(180), cost_price: 2300, sale_price: 2950, tax_rate: 0, low_stock_alert: 3, is_active: true, branch_stocks: { 1: 7.5, 2: 18.0 } },
        { id: 7, sku: "PNS-BZR-007", barcode: "896100100107", name: "Hamdard Sharbat Bazoori Motadil", urdu_name: "شربت بزوری معتدل", alias_names: "sharbat bazoori,hamdard,unani syrup", category: "Unani Medicines", item_type: "packed_unit", unit: "bottle", base_unit_factor: 1, rack_location: "Shelf U-05", brand_or_origin: "Hamdard", batch_no: "HMD-BZR-410", expiry_date: addDays(20), cost_price: 340, sale_price: 450, tax_rate: 0, low_stock_alert: 5, is_active: true, branch_stocks: { 1: 14, 2: 24 } },
        { id: 8, sku: "PNS-ISB-008", barcode: "896100100108", name: "Isabgol Husk", urdu_name: "چھلکا اسپغول", alias_names: "isabgol,ispaghol,psyllium husk", category: "Jari Booti (Herbs)", item_type: "loose_weight", unit: "kg", base_unit_factor: 1000, rack_location: "Rack B-02", brand_or_origin: "Premium 98% White", batch_no: "BCH-ISB-26F", expiry_date: addDays(365), cost_price: 2100, sale_price: 2800, tax_rate: 0, low_stock_alert: 2, is_active: true, branch_stocks: { 1: 5.0, 2: 15.0 } }
      ],
      nuskhas: [
        {
          id: 1, code: "NSK-HZM-01", name: "Digestive & Gas Relief Powder", urdu_name: "سفوف ہاضم خاص", category: "Safuf", default_mixing_fee: 100,
          instructions: "Take 1 teaspoon with lukewarm water twice daily after meals.", is_active: true,
          items: [
            { product_id: 1, product_name: "Kalonji (Black Seed)", qty_in_product_unit: 0.1, display_weight_label: "100g" },
            { product_id: 8, product_name: "Isabgol Husk", qty_in_product_unit: 0.1, display_weight_label: "100g" }
          ]
        },
        {
          id: 2, code: "NSK-TQT-02", name: "Vitality & Immunity Herbal Blend", urdu_name: "معجون طاقت و قوت", category: "Majoon", default_mixing_fee: 250,
          instructions: "Take 1 small teaspoon every morning with warm milk.", is_active: true,
          items: [
            { product_id: 2, product_name: "Asgandh Nagori (Ashwagandha)", qty_in_product_unit: 0.1, display_weight_label: "100g" },
            { product_id: 6, product_name: "Kagzi Badam Giri (Almond Kernels)", qty_in_product_unit: 0.15, display_weight_label: "150g" },
            { product_id: 4, product_name: "Pure Sidr Honey (Beri Shehad)", qty_in_product_unit: 0.25, display_weight_label: "250g" },
            { product_id: 3, product_name: "Irani Zafran (Saffron)", qty_in_product_unit: 0.25, display_weight_label: "0.25 Tola" }
          ]
        }
      ],
      customers: [
        { id: 1, name: "Walk-in Customer", phone: "", address: "Counter Sale", customer_type: "Walk-in", credit_limit: 0, khata_balance: 0 },
        { id: 2, name: "Haji Muhammad Akram", phone: "0300-4455667", address: "Model Town, Lahore", customer_type: "Regular", credit_limit: 25000, khata_balance: 3200 },
        { id: 3, name: "Dr. Tariq Mahmood (Herbal Clinic Wholesale)", phone: "0321-8899001", address: "Ichhra Bazar, Lahore", customer_type: "Hakeem_Wholesale", credit_limit: 150000, khata_balance: 14500 }
      ],
      suppliers: [
        { id: 1, name: "Mian Rashid Herbal Traders", company: "Akbari Mandi Wholesale Herbs", phone: "0333-4123456", specialty: "Jari Booti, Seeds, Dry Fruits & Zafran", payable_balance: 42000 },
        { id: 2, name: "Salman Unani Agency", company: "Hamdard & Qarshi Distributor", phone: "0302-9988776", specialty: "Unani Medicines, Sharbat, Roghan & Majoon", payable_balance: 18500 }
      ],
      purchases: [],
      transfers: [],
      sales: [],
      expenses: [],
      shifts: [
        {
          id: 1, branch_id: 1, branch_name: "Main Herbal Store & Apothecary",
          opened_by: "Store Admin Owner", closed_by: "", opening_cash: 0,
          cash_sales: 0, other_sales: 0, cash_expenses: 0, expected_cash: 0,
          actual_cash: 0, difference: 0, bills_count: 0, status: "open",
          note: "Auto-opened shift", opened_at: isoNow(), closed_at: null
        }
      ],
      auditLogs: [
        { id: 1, actor: "admin", action: "OFFLINE_READY", details: "Nexora Pansaar offline phone database initialized.", created_at: isoNow() }
      ]
    };
  }

  function loadDB() {
    try {
      const raw = window.__safeStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.branches) && parsed.branches.length) return parsed;
      }
    } catch (_) {}
    const fresh = createDefaultDB();
    fresh._updatedAt = 0;
    try { window.__safeStorage.setItem(DB_KEY, JSON.stringify(fresh)); } catch (_) {}
    return fresh;
  }

  const FB_CFG_KEY = "nexora_fb_config_v1";
  const DEVICE_ID = window.__safeStorage.getItem("nexora_device_id") || (() => {
    const id = "dev_" + Math.random().toString(36).slice(2, 10);
    window.__safeStorage.setItem("nexora_device_id", id);
    return id;
  })();

  const DEFAULT_FB_URL = "https://nexora-pansar-default-rtdb.asia-southeast1.firebasedatabase.app";
  const DEFAULT_FB_CFG = {
    url: DEFAULT_FB_URL,
    email: "",
    pin: "",
    code: "",
    enabled: false
  };
  function emailToShopCode(email, pin = "") {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) return "";
    const base = cleanEmail.replace(/@/g, "_at_").replace(/[^a-z0-9_-]/g, "_");
    const cleanPin = String(pin || "").trim().replace(/[^a-zA-Z0-9]/g, "");
    return cleanPin ? `${base}__${cleanPin}` : base;
  }
  function getFbConfig() {
    try {
      const raw = window.__safeStorage.getItem(FB_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && ("enabled" in parsed)) {
          if (!parsed.url) parsed.url = DEFAULT_FB_URL;
          return parsed;
        }
      }
      return { ...DEFAULT_FB_CFG };
    } catch (_) {
      return { ...DEFAULT_FB_CFG };
    }
  }
  function setFbConfig(cfg) {
    window.__safeStorage.setItem(FB_CFG_KEY, JSON.stringify(cfg));
  }
  function fbEndpoint(cfg, suffix = ".json") {
    if (!cfg || !cfg.url || !cfg.code) return "";
    const base = String(cfg.url).trim().replace(/\/+$/, "");
    const safeCode = String(cfg.code).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!base.startsWith("https://") || !safeCode) return "";
    return `${base}/nexora_shops/${safeCode}${suffix}`;
  }

  let fbPushTimer = null;
  let fbDirty = false;
  let fbBusy = false;

  function updateFbStatusUI(text, isLive = false) {
    const st = document.getElementById("fb-sync-status");
    if (st) {
      st.textContent = text;
      st.style.color = isLive ? "#4ade80" : "";
    }
    const topBtn = document.getElementById("topbar-sync-btn");
    if (topBtn && getFbConfig().enabled) {
      topBtn.textContent = isLive ? "🔥 Live Sync: ON" : "🔥 Sync: Reconnecting...";
    }
  }

  async function pushDBToFirebase(manual = false) {
    const cfg = getFbConfig();
    const url = fbEndpoint(cfg, ".json");
    if (!url || (!cfg.enabled && !manual)) return false;
    if (!origFetch) return false;
    try {
      fbBusy = true;
      DB._updatedAt = Date.now();
      DB._deviceId = DEVICE_ID;
      window.__safeStorage.setItem(DB_KEY, JSON.stringify(DB));
      const res = await origFetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(DB),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // Also mirror a privacy-safe public_catalog for the Umer Pansar Store website
      try {
        const pubUrl = fbEndpoint(cfg, "/public_catalog.json");
        if (pubUrl) {
          const publicCatalog = {
            updated_at: Date.now(),
            shop_name: DB.settings?.shop_name || "Umer Pansar Store",
            shop_urdu_name: DB.settings?.shop_urdu_name || "عمر پنسار سٹور",
            shop_address: DB.settings?.shop_address || "Chowk Azam",
            shop_phone: DB.settings?.shop_phone || "",
            receipt_footer: DB.settings?.receipt_footer || "Shukriya! Allah aapko shifa ata farmaye.",
            products: (DB.products || []).filter((p) => p.is_active !== false).map((p) => {
              const totalStock = Object.values(p.branch_stocks || {}).reduce((a, b) => a + Number(b || 0), 0);
              return {
                id: p.id,
                sku: p.sku || "",
                name: p.name,
                urdu_name: p.urdu_name || "",
                alias_names: p.alias_names || "",
                brand_or_origin: p.brand_or_origin || "",
                category: p.category || "General",
                item_type: p.item_type || "loose_weight",
                unit: p.unit || "kg",
                sale_price: Number(p.sale_price || 0),
                stock_qty: Number(totalStock.toFixed(4))
              };
            })
          };
          origFetch(pubUrl, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(publicCatalog),
          }).catch(() => {});
        }
      } catch (_) {}
      fbDirty = false;
      updateFbStatusUI(`🔥 Firebase Live Sync Active — Pushed at ${new Date().toLocaleTimeString()}`, true);
      return true;
    } catch (err) {
      fbDirty = true;
      updateFbStatusUI(`⚠️ Offline / Firebase error (${err.message}). Auto-retry when online.`, false);
      return false;
    } finally {
      fbBusy = false;
    }
  }

  async function pullDBFromFirebase(force = false) {
    const cfg = getFbConfig();
    if (!cfg.enabled && !force) return false;
    const tsUrl = fbEndpoint(cfg, "/_updatedAt.json");
    const fullUrl = fbEndpoint(cfg, ".json");
    if (!tsUrl || !origFetch || fbBusy) return false;
    try {
      // If we have unsynced local writes from being offline, push them first
      if (fbDirty && !force) {
        await pushDBToFirebase(false);
        return false;
      }
      if (!force) {
        const tsRes = await origFetch(tsUrl);
        if (!tsRes.ok) return false;
        const remoteTs = await tsRes.json();
        if (!remoteTs || Number(remoteTs) <= Number(DB._updatedAt || 0)) {
          updateFbStatusUI(`🔥 Firebase Live Sync Active (${cfg.code})`, true);
          return false;
        }
      }
      const res = await origFetch(fullUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remoteData = await res.json();
      if (!remoteData || !Array.isArray(remoteData.branches)) {
        if (force) return false;
        return false;
      }
      // Replace DB in place cleanly
      Object.keys(DB).forEach((k) => delete DB[k]);
      Object.assign(DB, remoteData);
      window.__safeStorage.setItem(DB_KEY, JSON.stringify(DB));
      updateFbStatusUI(`🔥 Live Synced from other device at ${new Date().toLocaleTimeString()}`, true);
      if (typeof window.__nexoraRefreshUI === "function") {
        window.__nexoraRefreshUI();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function scheduleFirebasePush() {
    const cfg = getFbConfig();
    if (!cfg.enabled || !fbEndpoint(cfg)) return;
    fbDirty = true;
    clearTimeout(fbPushTimer);
    fbPushTimer = setTimeout(() => { pushDBToFirebase(false); }, 350);
  }

  window.__nexoraFirebase = {
    getConfig: getFbConfig,
    async connect(email, pin = "", customUrl = "") {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanPin = String(pin || "").trim();
      const cleanUrl = String(customUrl || DEFAULT_FB_URL).trim().replace(/\/+$/, "");
      const cleanCode = emailToShopCode(cleanEmail, cleanPin);
      if (!cleanCode) {
        throw new Error("Sahi Gmail address likhein (maslan yourstore@gmail.com)");
      }
      if (!cleanUrl.startsWith("https://") || (!cleanUrl.includes("firebaseio.com") && !cleanUrl.includes("firebasedatabase.app"))) {
        throw new Error("Valid Firebase Realtime Database URL darj karein.");
      }
      const cfg = { url: cleanUrl, email: cleanEmail, pin: cleanPin, code: cleanCode, enabled: true };
      setFbConfig(cfg);
      // Check if cloud already has data for this Gmail
      const pulled = await pullDBFromFirebase(true);
      if (!pulled) {
        const pushed = await pushDBToFirebase(true);
        if (!pushed) {
          setFbConfig({ url: cleanUrl, email: cleanEmail, pin: cleanPin, code: cleanCode, enabled: false });
          throw new Error("Live Sync connect nahi ho saka. Internet aur Firebase Rules check karein.");
        }
        return "pushed";
      }
      return "pulled";
    },
    pushNow: () => pushDBToFirebase(true),
    pullNow: () => pullDBFromFirebase(true),
    async fetchOnlineOrders() {
      const cfg = getFbConfig();
      const url = fbEndpoint(cfg, "/online_orders.json");
      if (!url || !origFetch) return [];
      try {
        const res = await origFetch(url);
        if (!res.ok) return [];
        const data = await res.json();
        if (!data || typeof data !== "object") return [];
        return Object.entries(data)
          .map(([key, val]) => ({ _key: key, ...(val || {}) }))
          .sort((a, b) => Number(b.created_ts || 0) - Number(a.created_ts || 0));
      } catch (_) {
        return [];
      }
    },
    async updateOnlineOrder(orderKey, patch) {
      const cfg = getFbConfig();
      const url = fbEndpoint(cfg, `/online_orders/${encodeURIComponent(orderKey)}.json`);
      if (!url || !origFetch) return false;
      try {
        const res = await origFetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        return res.ok;
      } catch (_) {
        return false;
      }
    },
    disconnect() {
      const cfg = getFbConfig();
      cfg.enabled = false;
      setFbConfig(cfg);
      updateFbStatusUI("Firebase Sync: Disconnected (Offline Phone Mode)", false);
      const topBtn = document.getElementById("topbar-sync-btn");
      if (topBtn) topBtn.textContent = "☁️ Gmail Sync";
    },
  };

  function saveDB(db, skipPush = false) {
    db._updatedAt = Date.now();
    db._deviceId = DEVICE_ID;
    try { window.__safeStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (_) {}
    if (!skipPush) scheduleFirebasePush();
  }

  const DB = loadDB();
  const uid = () => { DB.nextId = (DB.nextId || 100) + 1; return DB.nextId; };

  function expiryInfo(expStr) {
    if (!expStr) return { days: null, status: "none" };
    const diff = Math.round((new Date(expStr) - new Date(new Date().toISOString().slice(0, 10))) / 86400000);
    if (diff < 0) return { days: diff, status: "expired" };
    if (diff <= 30) return { days: diff, status: "expiring_30" };
    if (diff <= 60) return { days: diff, status: "expiring_60" };
    return { days: diff, status: "ok" };
  }

  function serializeProduct(p, branchId) {
    const totalStock = Object.values(p.branch_stocks || {}).reduce((a, b) => a + Number(b || 0), 0);
    const bStock = branchId ? Number((p.branch_stocks || {})[branchId] || 0) : totalStock;
    const exp = expiryInfo(p.expiry_date);
    return {
      ...p,
      stock_qty: Number(totalStock.toFixed(4)),
      branch_stock: Number(bStock.toFixed(4)),
      days_to_expiry: exp.days,
      expiry_status: exp.status,
      is_low_stock: totalStock <= p.low_stock_alert,
      is_slow_stock: false,
      days_since_last_sale: 0,
      last_sold_at: isoNow(),
      updated_at: isoNow()
    };
  }

  function serializeNuskha(n) {
    let est = Number(n.default_mixing_fee || 0);
    const items = (n.items || []).map((it) => {
      const p = DB.products.find((x) => x.id === it.product_id);
      const unit_price = p ? Number(p.sale_price) : 0;
      const line_est = Number((unit_price * Number(it.qty_in_product_unit)).toFixed(2));
      est += line_est;
      return { ...it, unit: p ? p.unit : "kg", sale_price: unit_price, estimated_price: line_est };
    });
    return { ...n, estimated_total: Number(est.toFixed(2)), items };
  }

  function computeShiftLive(sh) {
    if (sh.status === "closed") return sh;
    const openTs = new Date(sh.opened_at).getTime();
    const relSales = DB.sales.filter((s) => s.status === "completed" && s.branch_id === sh.branch_id && new Date(s.created_at).getTime() >= openTs);
    let cashSales = 0, otherSales = 0;
    for (const s of relSales) {
      const net = Math.max(0, Number(s.paid_amount || 0) - Number(s.change_amount || 0));
      if (String(s.payment_method || "Cash").toLowerCase().startsWith("cash")) cashSales += net;
      else otherSales += net;
    }
    const cashExp = DB.expenses.filter((e) => new Date(e.created_at).getTime() >= openTs).reduce((a, e) => a + Number(e.amount || 0), 0);
    return {
      ...sh,
      cash_sales: Number(cashSales.toFixed(2)),
      other_sales: Number(otherSales.toFixed(2)),
      cash_expenses: Number(cashExp.toFixed(2)),
      expected_cash: Number((Number(sh.opening_cash || 0) + cashSales - cashExp).toFixed(2)),
      bills_count: relSales.length
    };
  }

  function jsonRes(data, status = 200) {
    return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  }

  function handleOfflineApi(urlStr, init = {}) {
    const u = new URL(urlStr, "http://local.offline");
    const path = u.pathname;
    const method = (init.method || "GET").toUpperCase();
    let body = {};
    if (init.body && typeof init.body === "string") {
      try { body = JSON.parse(init.body); } catch (_) {}
    }

    if (path === "/api/auth/me") return jsonRes(DB.users[0]);
    if (path === "/api/auth/login") return jsonRes({ token: "offline-token", user: DB.users[0] });
    if (path === "/api/auth/logout") return jsonRes({ message: "Logged out" });
    if (path === "/api/settings" && method === "GET") return jsonRes(DB.settings);
    if (path === "/api/settings" && method === "PUT") { Object.assign(DB.settings, body); saveDB(DB); return jsonRes(DB.settings); }

    if (path === "/api/branches" && method === "GET") return jsonRes(DB.branches);
    if (path === "/api/branches" && method === "POST") {
      const b = { id: uid(), name: body.name, address: body.address || "", phone: body.phone || "", tax_number: body.tax_number || "" };
      DB.branches.push(b); saveDB(DB); return jsonRes(b, 201);
    }
    if (path === "/api/branches/stock") {
      const rows = DB.products.filter((x) => x.is_active).map((p) => {
        const stocks = {}; let total = 0;
        for (const b of DB.branches) { const q = Number((p.branch_stocks || {})[b.id] || 0); stocks[b.name] = q; total += q; }
        return { product_id: p.id, sku: p.sku, name: p.name, unit: p.unit, rack_location: p.rack_location, total_stock: Number(total.toFixed(4)), branch_stocks: stocks };
      });
      return jsonRes({ branches: DB.branches, rows });
    }
    if (path === "/api/transfers" && method === "GET") return jsonRes(DB.transfers);
    if (path === "/api/transfers" && method === "POST") {
      const p = DB.products.find((x) => x.id === Number(body.product_id));
      const fb = DB.branches.find((x) => x.id === Number(body.from_branch_id));
      const tb = DB.branches.find((x) => x.id === Number(body.to_branch_id));
      if (!p || !fb || !tb) return jsonRes({ detail: "Invalid branch or product" }, 400);
      const qty = Number(body.qty);
      if ((p.branch_stocks[fb.id] || 0) < qty) return jsonRes({ detail: "Insufficient stock in source branch" }, 400);
      p.branch_stocks[fb.id] = Number(((p.branch_stocks[fb.id] || 0) - qty).toFixed(4));
      p.branch_stocks[tb.id] = Number(((p.branch_stocks[tb.id] || 0) + qty).toFixed(4));
      const tr = { id: uid(), transfer_no: makeCode("TRF"), from_branch: fb.name, to_branch: tb.name, product_name: p.name, qty, unit: p.unit, transferred_by: "Store Admin Owner", note: body.note || "", created_at: isoNow() };
      DB.transfers.unshift(tr); saveDB(DB); return jsonRes(tr, 201);
    }

    if (path === "/api/products" && method === "GET") {
      const branchId = u.searchParams.get("branch_id") ? Number(u.searchParams.get("branch_id")) : null;
      const q = (u.searchParams.get("search") || "").toLowerCase();
      let list = DB.products.filter((x) => x.is_active);
      if (q) list = list.filter((x) => `${x.name} ${x.urdu_name} ${x.sku} ${x.barcode} ${x.alias_names} ${x.rack_location}`.toLowerCase().includes(q));
      return jsonRes(list.map((p) => serializeProduct(p, branchId)));
    }
    if (path === "/api/products" && method === "POST") {
      const bId = Number(body.branch_id || 1);
      const p = {
        id: uid(), sku: body.sku, barcode: body.barcode, name: body.name, urdu_name: body.urdu_name || "",
        alias_names: body.alias_names || "", category: body.category || "Jari Booti (Herbs)",
        item_type: body.item_type || "loose_weight", unit: body.unit || "kg", base_unit_factor: Number(body.base_unit_factor || 1000),
        rack_location: body.rack_location || "", brand_or_origin: body.brand_or_origin || "", batch_no: body.batch_no || "",
        expiry_date: body.expiry_date || "", cost_price: Number(body.cost_price || 0), sale_price: Number(body.sale_price || 0),
        tax_rate: Number(body.tax_rate || 0), low_stock_alert: Number(body.low_stock_alert || 1), is_active: true,
        branch_stocks: { [bId]: Number(body.stock_qty || 0) }
      };
      DB.products.unshift(p); saveDB(DB); return jsonRes(serializeProduct(p, bId), 201);
    }
    const prodMatch = path.match(/^\/api\/products\/(\d+)$/);
    if (prodMatch && method === "PUT") {
      const p = DB.products.find((x) => x.id === Number(prodMatch[1]));
      if (!p) return jsonRes({ detail: "Not found" }, 404);
      Object.assign(p, body);
      if (body.stock_qty !== undefined) p.branch_stocks[Number(body.branch_id || 1)] = Number(body.stock_qty);
      saveDB(DB); return jsonRes(serializeProduct(p, Number(body.branch_id || 1)));
    }
    if (prodMatch && method === "DELETE") {
      const p = DB.products.find((x) => x.id === Number(prodMatch[1]));
      if (p) p.is_active = false;
      saveDB(DB); return jsonRes({ message: "Archived" });
    }

    if (path === "/api/nuskhas" && method === "GET") return jsonRes(DB.nuskhas.filter((x) => x.is_active).map(serializeNuskha));
    if (path === "/api/nuskhas" && method === "POST") {
      const items = (body.items || []).map((it) => {
        const p = DB.products.find((x) => x.id === Number(it.product_id));
        return { product_id: Number(it.product_id), product_name: p ? p.name : "Herb", qty_in_product_unit: Number(it.qty_in_product_unit), display_weight_label: it.display_weight_label || "" };
      });
      const n = { id: uid(), code: body.code, name: body.name, urdu_name: body.urdu_name || "", category: body.category || "Safuf", default_mixing_fee: Number(body.default_mixing_fee || 0), instructions: body.instructions || "", is_active: true, items };
      DB.nuskhas.unshift(n); saveDB(DB); return jsonRes(serializeNuskha(n), 201);
    }
    const nuskhaMatch = path.match(/^\/api\/nuskhas\/(\d+)$/);
    if (nuskhaMatch && method === "PUT") {
      const n = DB.nuskhas.find((x) => x.id === Number(nuskhaMatch[1]));
      if (!n) return jsonRes({ detail: "Not found" }, 404);
      Object.assign(n, body);
      if (body.items) {
        n.items = body.items.map((it) => {
          const p = DB.products.find((x) => x.id === Number(it.product_id));
          return { product_id: Number(it.product_id), product_name: p ? p.name : "Herb", qty_in_product_unit: Number(it.qty_in_product_unit), display_weight_label: it.display_weight_label || "" };
        });
      }
      saveDB(DB); return jsonRes(serializeNuskha(n));
    }
    if (nuskhaMatch && method === "DELETE") {
      const n = DB.nuskhas.find((x) => x.id === Number(nuskhaMatch[1]));
      if (n) n.is_active = false;
      saveDB(DB); return jsonRes({ message: "Deleted" });
    }

    if (path === "/api/customers" && method === "GET") return jsonRes(DB.customers);
    if (path === "/api/customers" && method === "POST") {
      const c = { id: uid(), name: body.name, phone: body.phone || "", address: body.address || "", customer_type: body.customer_type || "Regular", credit_limit: Number(body.credit_limit || 0), khata_balance: Number(body.khata_balance || 0) };
      DB.customers.push(c); saveDB(DB); return jsonRes(c, 201);
    }
    const custPayMatch = path.match(/^\/api\/customers\/(\d+)\/payment$/);
    if (custPayMatch && method === "POST") {
      const c = DB.customers.find((x) => x.id === Number(custPayMatch[1]));
      if (!c) return jsonRes({ detail: "Not found" }, 404);
      c.khata_balance = Math.max(0, Number((c.khata_balance - Number(body.amount || 0)).toFixed(2)));
      saveDB(DB); return jsonRes(c);
    }

    if (path === "/api/suppliers" && method === "GET") return jsonRes(DB.suppliers);
    if (path === "/api/suppliers" && method === "POST") {
      const s = { id: uid(), name: body.name, company: body.company || "", phone: body.phone || "", specialty: body.specialty || "", payable_balance: Number(body.payable_balance || 0) };
      DB.suppliers.push(s); saveDB(DB); return jsonRes(s, 201);
    }
    const supPayMatch = path.match(/^\/api\/suppliers\/(\d+)\/payment$/);
    if (supPayMatch && method === "POST") {
      const s = DB.suppliers.find((x) => x.id === Number(supPayMatch[1]));
      if (!s) return jsonRes({ detail: "Not found" }, 404);
      s.payable_balance = Math.max(0, Number((s.payable_balance - Number(body.amount || 0)).toFixed(2)));
      saveDB(DB); return jsonRes(s);
    }
    if (path === "/api/purchases" && method === "GET") return jsonRes(DB.purchases);
    if (path === "/api/purchases" && method === "POST") {
      const sup = DB.suppliers.find((x) => x.id === Number(body.supplier_id));
      const br = DB.branches.find((x) => x.id === Number(body.branch_id)) || DB.branches[0];
      let total = 0;
      const items = (body.items || []).map((it) => {
        const p = DB.products.find((x) => x.id === Number(it.product_id));
        const qty = Number(it.qty); const uc = Number(it.unit_cost);
        const lt = Number((qty * uc).toFixed(2)); total += lt;
        if (p) {
          p.branch_stocks[br.id] = Number(((p.branch_stocks[br.id] || 0) + qty).toFixed(4));
          if (it.batch_no) p.batch_no = it.batch_no;
          if (it.expiry_date) p.expiry_date = it.expiry_date;
        }
        return { product_name: p ? p.name : "Item", qty, unit: p ? p.unit : "kg", unit_cost: uc, line_total: lt };
      });
      const paid = Number(body.paid_amount || 0);
      const due = Math.max(0, Number((total - paid).toFixed(2)));
      if (sup) {
        sup.payable_balance = body.include_previous_balance !== false
          ? Math.max(0, Number((sup.payable_balance + total - paid).toFixed(2)))
          : Number((sup.payable_balance + due).toFixed(2));
      }
      const po = { id: uid(), po_no: makeCode("PO"), supplier_name: sup ? sup.name : "", branch_name: br ? br.name : "", created_by: "Store Admin Owner", total_amount: total, paid_amount: paid, due_amount: due, status: "received", note: body.note || "", created_at: isoNow(), items };
      DB.purchases.unshift(po); saveDB(DB); return jsonRes(po, 201);
    }

    if (path === "/api/sales" && method === "GET") return jsonRes(DB.sales);
    if (path === "/api/sales" && method === "POST") {
      const br = DB.branches.find((x) => x.id === Number(body.branch_id)) || DB.branches[0];
      let cust = body.customer_id ? DB.customers.find((x) => x.id === Number(body.customer_id)) : null;
      const typedName = String(body.customer_name || "").trim();
      const typedPhone = String(body.customer_phone || "").trim();
      if (!cust && typedName && typedName.toLowerCase() !== "walk-in customer") {
        cust = DB.customers.find((c) => c.name.toLowerCase() === typedName.toLowerCase());
        if (!cust) {
          cust = { id: uid(), name: typedName, phone: typedPhone, address: "", customer_type: "Regular", credit_limit: 0, khata_balance: 0 };
          DB.customers.push(cust);
        } else if (typedPhone && !cust.phone) {
          cust.phone = typedPhone;
        }
      }
      if (!cust) cust = DB.customers[0];

      let sub = 0, cost = 0;
      const items = (body.items || []).map((it) => {
        const p = DB.products.find((x) => x.id === Number(it.product_id));
        const qty = Number(it.qty);
        const up = it.unit_price != null ? Number(it.unit_price) : Number(p.sale_price);
        const lt = Number((qty * up).toFixed(2));
        sub += lt; cost += Number((qty * Number(p.cost_price)).toFixed(2));
        p.branch_stocks[br.id] = Math.max(0, Number(((p.branch_stocks[br.id] || 0) - qty).toFixed(4)));
        return { product_id: p.id, product_name: p.name, urdu_name: p.urdu_name || "", barcode: p.barcode, qty, unit_label: it.unit_label || p.unit, unit_price: up, cost_price: p.cost_price, tax_rate: 0, line_total: lt, is_nuskha_component: !!it.is_nuskha_component };
      });
      const fee = Number(body.grinding_mixing_fee || 0);
      const disc = Number(body.discount || 0);
      const grand = Math.max(0, Number((sub + fee - disc).toFixed(2)));
      const isNamed = cust && cust.name !== "Walk-in Customer";
      const existingKhata = isNamed ? Number(cust.khata_balance || 0) : 0;
      const prevBal = (body.include_previous_balance !== false && isNamed) ? existingKhata : 0;
      const totalPayable = Number((grand + prevBal).toFixed(2));
      let paid = Number(body.paid_amount || 0);
      if (paid === 0 && !String(body.payment_method || "Cash").toLowerCase().startsWith("credit") && !String(body.payment_method || "Cash").toLowerCase().startsWith("khata")) paid = totalPayable;
      const balDue = Math.max(0, Number((totalPayable - paid).toFixed(2)));
      const change = Math.max(0, Number((paid - totalPayable).toFixed(2)));
      if (isNamed) {
        const nextKhata = body.include_previous_balance !== false ? balDue : Number((existingKhata + balDue).toFixed(2));
        if (cust.credit_limit > 0 && nextKhata > cust.credit_limit && nextKhata > existingKhata) {
          return jsonRes({ detail: `Credit limit exceeded for ${cust.name} (Limit: Rs. ${cust.credit_limit})` }, 400);
        }
        cust.khata_balance = nextKhata;
      }
      const sale = {
        id: uid(), invoice_no: makeCode("INV"), branch_id: br.id, branch_name: br.name, cashier_name: "Store Admin Owner",
        customer_id: cust.id, customer_name: typedName || cust.name, customer_phone: typedPhone || cust.phone || "",
        subtotal: sub, grinding_mixing_fee: fee, discount: disc, tax_total: 0, grand_total: grand, total_cost: cost, profit: Number((grand - cost).toFixed(2)),
        payment_method: body.payment_method || "Cash", previous_balance: prevBal, paid_amount: paid, balance_due: balDue, change_amount: change,
        status: "completed", note: body.note || "", created_at: isoNow(), items
      };
      DB.sales.unshift(sale); saveDB(DB);
      return jsonRes(sale, 201);
    }
    const retMatch = path.match(/^\/api\/sales\/(\d+)\/return$/);
    if (retMatch && method === "POST") {
      const s = DB.sales.find((x) => x.id === Number(retMatch[1]));
      if (!s) return jsonRes({ detail: "Not found" }, 404);
      s.status = "returned";
      for (const it of s.items) {
        const p = DB.products.find((x) => x.id === it.product_id);
        if (p) p.branch_stocks[s.branch_id] = Number(((p.branch_stocks[s.branch_id] || 0) + Number(it.qty)).toFixed(4));
      }
      const c = DB.customers.find((x) => x.id === s.customer_id);
      if (c && c.name !== "Walk-in Customer") {
        const adj = Math.min(s.grand_total, s.balance_due, c.khata_balance);
        c.khata_balance = Math.max(0, Number((c.khata_balance - adj).toFixed(2)));
      }
      saveDB(DB); return jsonRes({ message: "Returned", status: "returned" });
    }

    if (path === "/api/expenses" && method === "GET") return jsonRes(DB.expenses);
    if (path === "/api/expenses" && method === "POST") {
      const e = { id: uid(), category: body.category, amount: Number(body.amount), note: body.note || "", created_at: isoNow() };
      DB.expenses.unshift(e); saveDB(DB); return jsonRes(e, 201);
    }
    const expMatch = path.match(/^\/api\/expenses\/(\d+)$/);
    if (expMatch && method === "DELETE") {
      DB.expenses = DB.expenses.filter((x) => x.id !== Number(expMatch[1]));
      saveDB(DB); return jsonRes({ message: "Deleted" });
    }

    if (path === "/api/dashboard") {
      const comp = DB.sales.filter((s) => s.status === "completed");
      const rev = comp.reduce((a, s) => a + s.grand_total, 0);
      const cost = comp.reduce((a, s) => a + s.total_cost, 0);
      const exp = DB.expenses.reduce((a, e) => a + e.amount, 0);
      const serProds = DB.products.filter((p) => p.is_active).map((p) => serializeProduct(p, null));
      const low = serProds.filter((p) => p.is_low_stock).map((p) => ({ product_id: p.id, sku: p.sku, name: p.name, urdu_name: p.urdu_name, rack_location: p.rack_location, stock_qty: p.stock_qty, low_stock_alert: p.low_stock_alert, unit: p.unit }));
      const expiry = serProds.filter((p) => ["expired", "expiring_30", "expiring_60"].includes(p.expiry_status)).map((p) => ({ product_id: p.id, sku: p.sku, name: p.name, urdu_name: p.urdu_name, batch_no: p.batch_no, rack_location: p.rack_location, stock_qty: p.stock_qty, unit: p.unit, expiry_date: p.expiry_date, days_to_expiry: p.days_to_expiry, status: p.expiry_status }));
      return jsonRes({
        total_revenue: rev, total_cost: cost, total_expenses: exp, net_profit: Number((rev - cost - exp).toFixed(2)),
        customer_khata_receivable: DB.customers.reduce((a, c) => a + c.khata_balance, 0),
        supplier_payable: DB.suppliers.reduce((a, s) => a + s.payable_balance, 0),
        low_stock_count: low.length, slow_stock_count: 0, slow_stock_days: DB.settings.slow_stock_days,
        expiring_count: expiry.length, sales_count: comp.length,
        today_revenue: rev, today_profit: Number((rev - cost - exp).toFixed(2)), today_expenses: exp, today_bills: comp.length,
        expiry_alerts: expiry, low_stock_alerts: low, slow_stock_alerts: []
      });
    }
    if (path === "/api/reports/product-sales") {
      const q = (url.searchParams.get("q") || "").trim().toLowerCase();
      const cat = (url.searchParams.get("category") || "").trim();
      const period = url.searchParams.get("period") || "30d";
      const startParam = url.searchParams.get("start_date") || "";
      const endParam = url.searchParams.get("end_date") || "";

      const now = new Date();
      const todayStr = new Date(now.getTime() + 5 * 3600000).toISOString().slice(0, 10); // PKT
      const inPeriod = (isoStr) => {
        if (!isoStr || period === "all") return true;
        const dStr = new Date(new Date(isoStr).getTime() + 5 * 3600000).toISOString().slice(0, 10);
        if (period === "today") return dStr === todayStr;
        if (period === "7d") {
          const cut = new Date(now.getTime() + 5 * 3600000 - 6 * 86400000).toISOString().slice(0, 10);
          return dStr >= cut;
        }
        if (period === "30d") {
          const cut = new Date(now.getTime() + 5 * 3600000 - 29 * 86400000).toISOString().slice(0, 10);
          return dStr >= cut;
        }
        if (period === "custom") {
          if (startParam && dStr < startParam) return false;
          if (endParam && dStr > endParam) return false;
          return true;
        }
        return true;
      };

      const map = {};
      for (const s of DB.sales.filter((x) => x.status === "completed" && inPeriod(x.created_at))) {
        for (const it of (s.items || [])) {
          const prod = DB.products.find((p) => p.id === it.product_id) || {};
          const pCat = prod.category || it.category || "General";
          const pName = it.product_name || prod.name || "Item";
          const pUrdu = it.urdu_name || prod.urdu_name || "";
          if (cat && pCat !== cat) continue;
          if (q) {
            const hay = `${pName} ${pUrdu} ${prod.alias_names || ""} ${pCat} ${prod.sku || ""}`.toLowerCase();
            if (!hay.includes(q)) continue;
          }
          if (!map[it.product_id]) {
            map[it.product_id] = {
              product_id: it.product_id,
              name: pName,
              urdu_name: pUrdu,
              category: pCat,
              unit: it.unit_label || prod.unit || "",
              qty_sold: 0,
              bills_count: 0,
              total_sales: 0,
              total_cost: 0,
              profit: 0,
              margin_pct: 0
            };
          }
          const qty = Number(it.qty || it.quantity || 0);
          const lineSales = Number(it.line_total || 0);
          const unitCost = Number(it.cost_price ?? prod.cost_price ?? 0);
          const lineCost = Number((qty * unitCost).toFixed(2));
          map[it.product_id].qty_sold = Number((map[it.product_id].qty_sold + qty).toFixed(4));
          map[it.product_id].bills_count += 1;
          map[it.product_id].total_sales = Number((map[it.product_id].total_sales + lineSales).toFixed(2));
          map[it.product_id].total_cost = Number((map[it.product_id].total_cost + lineCost).toFixed(2));
          map[it.product_id].profit = Number((map[it.product_id].total_sales - map[it.product_id].total_cost).toFixed(2));
          map[it.product_id].margin_pct = map[it.product_id].total_sales > 0
            ? Number(((map[it.product_id].profit / map[it.product_id].total_sales) * 100).toFixed(1))
            : 0;
        }
      }
      const products = Object.values(map).sort((a, b) => b.profit - a.profit);
      const totQty = Number(products.reduce((a, r) => a + r.qty_sold, 0).toFixed(4));
      const totSales = Number(products.reduce((a, r) => a + r.total_sales, 0).toFixed(2));
      const totCost = Number(products.reduce((a, r) => a + r.total_cost, 0).toFixed(2));
      const totProfit = Number((totSales - totCost).toFixed(2));
      const totMargin = totSales > 0 ? Number(((totProfit / totSales) * 100).toFixed(1)) : 0;
      return jsonRes({
        totals: { qty_sold: totQty, total_sales: totSales, total_cost: totCost, total_profit: totProfit, margin_pct: totMargin },
        products
      });
    }

    if (path === "/api/shifts/current" && method === "GET") {
      const bId = u.searchParams.get("branch_id") ? Number(u.searchParams.get("branch_id")) : null;
      const openSh = DB.shifts.find((s) => s.status === "open" && (!bId || s.branch_id === bId));
      return jsonRes({ active_shift: openSh ? computeShiftLive(openSh) : null });
    }
    if (path === "/api/shifts/open" && method === "POST") {
      const bId = Number(body.branch_id || 1);
      if (DB.shifts.find((s) => s.status === "open" && s.branch_id === bId)) return jsonRes({ detail: "A shift is already open for this branch." }, 400);
      const br = DB.branches.find((x) => x.id === bId) || DB.branches[0];
      const sh = { id: uid(), branch_id: bId, branch_name: br.name, opened_by: "Store Admin Owner", closed_by: "", opening_cash: Number(body.opening_cash || 0), cash_sales: 0, other_sales: 0, cash_expenses: 0, expected_cash: Number(body.opening_cash || 0), actual_cash: 0, difference: 0, bills_count: 0, status: "open", note: body.note || "", opened_at: isoNow(), closed_at: null };
      DB.shifts.unshift(sh); saveDB(DB); return jsonRes(computeShiftLive(sh), 201);
    }
    if (path === "/api/shifts/close" && method === "POST") {
      const bId = Number(body.branch_id || 1);
      const idx = DB.shifts.findIndex((s) => s.status === "open" && s.branch_id === bId);
      if (idx === -1) return jsonRes({ detail: "No open shift found." }, 404);
      const live = computeShiftLive(DB.shifts[idx]);
      const actual = Number(body.actual_cash || 0);
      const closed = { ...live, actual_cash: actual, difference: Number((actual - live.expected_cash).toFixed(2)), closed_by: "Store Admin Owner", status: "closed", closed_at: isoNow(), note: body.note ? `${live.note ? live.note + " | " : ""}${body.note}` : live.note };
      DB.shifts[idx] = closed; saveDB(DB); return jsonRes(closed);
    }
    if (path === "/api/shifts" && method === "GET") {
      const bId = u.searchParams.get("branch_id") ? Number(u.searchParams.get("branch_id")) : null;
      return jsonRes(DB.shifts.filter((s) => !bId || s.branch_id === bId).map(computeShiftLive));
    }

    if (path === "/api/users" && method === "GET") return jsonRes(DB.users);
    if (path === "/api/audit-logs") return jsonRes(DB.auditLogs);
    if (path === "/api/sync/export") return jsonRes({ app: "Nexora Pansaar", exported_at: isoNow(), settings: DB.settings, products: DB.products, customers: DB.customers, suppliers: DB.suppliers, expenses: DB.expenses });
    if (path === "/api/sync/import") return jsonRes({ synced_products: (body.products || []).length, synced_customers: (body.customers || []).length, last_synced_at: isoNow() });

    return jsonRes({ message: "OK" });
  }

  // Initial bootstrap sync on app launch: pull existing cloud data first, or seed cloud if empty
  setTimeout(async () => {
    const cfg = getFbConfig();
    if (!cfg.enabled || !fbEndpoint(cfg) || !origFetch) return;
    try {
      const tsRes = await origFetch(fbEndpoint(cfg, "/_updatedAt.json"));
      if (tsRes.ok) {
        const remoteTs = await tsRes.json();
        if (remoteTs && Number(remoteTs) > Number(DB._updatedAt || 0)) {
          await pullDBFromFirebase(true);
        } else if (!remoteTs) {
          await pushDBToFirebase(true);
        } else {
          updateFbStatusUI(`🔥 Firebase Live Sync Active (${cfg.code})`, true);
        }
      }
    } catch (_) {}
  }, 1000);

  // Auto-poll Firebase every 4 seconds when Live Sync is enabled
  setInterval(() => {
    if (!document.hidden && getFbConfig().enabled) {
      pullDBFromFirebase(false);
    }
  }, 4000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && getFbConfig().enabled) {
      pullDBFromFirebase(false);
    }
  });

  // Smart fetch wrapper: works with live PC server if reachable, otherwise auto-runs Offline Phone DB!
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  let offlineForced = (
    location.protocol === "file:" ||
    location.protocol === "capacitor:" ||
    (location.hostname === "localhost" && !location.port) ||
    !origFetch
  );

  window.fetch = async function (input, init = {}) {
    const urlStr = typeof input === "string" ? input : input.url;
    if (!urlStr.includes("/api/")) {
      return origFetch ? origFetch(input, init) : jsonRes({ detail: "Not found" }, 404);
    }
    if (offlineForced) {
      return handleOfflineApi(urlStr, init);
    }
    try {
      const res = await origFetch(input, init);
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json") && res.status >= 400) {
        offlineForced = true;
        return handleOfflineApi(urlStr, init);
      }
      return res;
    } catch (_) {
      offlineForced = true;
      return handleOfflineApi(urlStr, init);
    }
  };
})();

(() => {
  "use strict";

  // -------------------- STATE --------------------
  const state = {
    token: window.__safeStorage.getItem("pansaar_token") || "",
    serverUrl: (window.__safeStorage.getItem("pansaar_server_url") || "").replace(/\/+$/, ""),
    user: null,
    branches: [],
    activeBranchId: null,
    products: [],
    formulas: [],
    customers: [],
    suppliers: [],
    purchases: [],
    sales: [],
    transfers: [],
    expenses: [],
    auditLogs: [],
    staff: [],
    dashboard: null,
    settings: { shop_name: "Main Herbal Store & Apothecary", shop_urdu_name: "", shop_address: "", shop_phone: "", receipt_footer: "Shukriya!", slow_stock_days: 30 },
    lastProdReport: null,
    cart: [],
    posCategory: "All",
    invFilter: "all",
    weightModalProduct: null,
    barcodeModalProduct: null,
    activeReceiptSale: null,
  };

  // -------------------- HELPERS --------------------
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const fmtRs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
  const fmtQty = (n) => {
    const num = Number(n || 0);
    return Number.isInteger(num) ? String(num) : num.toFixed(3).replace(/\.?0+$/, "");
  };

  function formatWeightDisplay(qty, unit, itemType) {
    const q = Number(qty || 0);
    if (unit === "kg" && q > 0 && q < 1) {
      return `${Math.round(q * 1000)}g`;
    }
    if (unit === "liter" && q > 0 && q < 1) {
      return `${Math.round(q * 1000)}ml`;
    }
    if (itemType === "tola_precious" || unit === "tola") {
      return `${fmtQty(q)} Tola`;
    }
    return `${fmtQty(q)} ${unit || ""}`.trim();
  }

  function normalizePkPhone(phone) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("03") && digits.length === 11) {
      return "92" + digits.slice(1);
    }
    if (digits.startsWith("0092")) {
      return digits.slice(2);
    }
    if (digits.startsWith("3") && digits.length === 10) {
      return "92" + digits;
    }
    return digits;
  }

  function openWhatsApp(phone, text) {
    const norm = normalizePkPhone(phone);
    const encoded = encodeURIComponent(text);
    const url = norm ? `https://wa.me/${norm}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    window.open(url, "_blank", "noopener");
  }

  function toast(msg, isError = false) {
    const el = document.createElement("div");
    el.className = `toast${isError ? " error" : ""}`;
    el.textContent = msg;
    $("toast-container").appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function apiBase() {
    return state.serverUrl || "";
  }

  async function api(path, options = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (state.token) {
      headers["Authorization"] = `Bearer ${state.token}`;
    }
    const res = await fetch(`${apiBase()}${path}`, { ...options, headers });
    if (res.status === 401) {
      handleForceLogout("Session expired. Please sign in again.");
      throw new Error("Unauthorized");
    }
    const ct = res.headers.get("content-type") || "";
    const data = ct.includes("application/json") ? await res.json() : await res.text();
    if (!res.ok) {
      const msg = typeof data === "object" && data.detail ? data.detail : `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  function openModal(id) {
    $(id).classList.remove("hidden");
  }

  function closeModal(id) {
    $(id).classList.add("hidden");
  }

  function triggerPrint(bodyClass) {
    document.body.classList.remove("print-receipt", "print-barcode", "print-nuskha");
    if (bodyClass) document.body.classList.add(bodyClass);
    setTimeout(() => {
      window.print();
      setTimeout(() => document.body.classList.remove("print-receipt", "print-barcode", "print-nuskha"), 500);
    }, 100);
  }

  // -------------------- CODE39 OFFLINE SVG BARCODE GENERATOR --------------------
  const CODE39_MAP = {
    "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn",
    "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw",
    "8": "wnnwnnwnn", "9": "nnwwnnwnn", "A": "wnnnnwnnw", "B": "nnwnnwnnw",
    "C": "wnwnnwnnn", "D": "nnnnwwnnw", "E": "wnnnwwnnn", "F": "nnwnwwnnn",
    "G": "nnnnnwwnw", "H": "wnnnnwwnn", "I": "nnwnnwwnn", "J": "nnnnwwwnn",
    "K": "wnnnnnnww", "L": "nnwnnnnww", "M": "wnwnnnnwn", "N": "nnnnwnnww",
    "O": "wnnnwnnwn", "P": "nnwnwnnwn", "Q": "nnnnnnwww", "R": "wnnnnnwwn",
    "S": "nnwnnnwwn", "T": "nnnnwnwwn", "U": "wwnnnnnnw", "V": "nwwnnnnnw",
    "W": "wwwnnnnnn", "X": "nwnnwnnnw", "Y": "wwnnwnnnn", "Z": "nwwnwnnnn",
    "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "$": "nwnwnwnnn",
    "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn", "*": "nwnnwnwnn",
  };

  function generateCode39SVG(rawText) {
    const clean = String(rawText || "000000")
      .toUpperCase()
      .replace(/[^0-9A-Z\-\.\ \$\/\+%]/g, "");
    const encoded = `*${clean}*`;
    const narrow = 1.6;
    const wide = 4.0;
    const height = 42;
    let x = 6;
    const rects = [];

    for (let i = 0; i < encoded.length; i++) {
      const pattern = CODE39_MAP[encoded[i]] || CODE39_MAP["0"];
      for (let j = 0; j < pattern.length; j++) {
        const w = pattern[j] === "w" ? wide : narrow;
        if (j % 2 === 0) {
          rects.push(`<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${height}" fill="#000"/>`);
        }
        x += w;
      }
      x += narrow; // inter-character gap
    }
    const totalW = Math.ceil(x + 6);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${height}" width="${totalW}" height="${height}">${rects.join("")}</svg>`;
  }

  // -------------------- AUTH & BOOTSTRAP --------------------
  function handleForceLogout(_msg) { return; }
  function _unusedLogoutOld() {
    state.token = "";
    state.user = null;
    window.__safeStorage.removeItem("pansaar_token");
    $("app-shell").classList.add("hidden");
    $("login-overlay").classList.remove("hidden");
    if (msg) {
      $("login-error").textContent = msg;
      $("login-error").classList.remove("hidden");
    }
  }

  function applyRolePermissions() { switchTab("pos"); }
  function _unusedPermsOld() {
    const role = state.user?.role || "cashier";
    $("user-badge").textContent = `${state.user.full_name} (${role.toUpperCase()})`;

    document.querySelectorAll("#tab-nav .tab-btn").forEach((btn) => {
      const roles = (btn.dataset.roles || "").split(",");
      btn.classList.toggle("hidden", !roles.includes(role));
    });

    document.querySelectorAll(".admin-only").forEach((el) => {
      el.classList.toggle("hidden", role !== "admin");
    });
    document.querySelectorAll(".mgr-admin-only").forEach((el) => {
      el.classList.toggle("hidden", !["admin", "manager"].includes(role));
    });

    switchTab("pos");
  }

  async function bootstrapApp() {
    try {
      state.user = await api("/api/auth/me");
      $("app-shell").classList.remove("hidden");
      applyRolePermissions();

      state.settings = await api("/api/settings");
      applyStoreSettingsUI();
      state.branches = await api("/api/branches");
      const branchSel = $("active-branch-select");
      branchSel.innerHTML = state.branches
        .map((b) => `<option value="${b.id}">${esc(b.name)}</option>`)
        .join("");
      state.activeBranchId = state.user.branch_id || (state.branches[0] ? state.branches[0].id : null);
      if (state.activeBranchId) branchSel.value = String(state.activeBranchId);

      const savedOwnerWa = window.__safeStorage.getItem("pansaar_owner_wa") || "";
      if ($("owner-wa-phone")) $("owner-wa-phone").value = savedOwnerWa;

      await Promise.all([loadProducts(), loadCustomers(), loadNuskhas()]);
      renderPOSCategories();
      renderPOSGrid();
      renderCart();
      $("pos-search-input").focus();
    } catch (err) {
      handleForceLogout(err.message === "Unauthorized" ? "" : err.message);
    }
  }


  function applyStoreSettingsUI() {
    const s = state.settings || {};
    const name = s.shop_name || "Main Herbal Store & Apothecary";
    if ($("topbar-shop-name")) $("topbar-shop-name").textContent = `🏪 ${name}`;
    document.title = `${name} — Nexora Pansaar v3.0`;
    const syncBtn = $("topbar-sync-btn");
    if (syncBtn) {
      syncBtn.textContent = s.sync_email ? `☁️ ${s.sync_email}` : "☁️ Gmail Sync";
    }
    const lastEl = $("ss-last-synced");
    if (lastEl) {
      lastEl.textContent = s.last_synced_at
        ? `Last synced: ${new Date(s.last_synced_at).toLocaleString()}`
        : "Last synced: Never";
    }
  }

  function openStoreSettingsModal() {
    const s = state.settings || {};
    $("ss-shop-name").value = s.shop_name || "";
    $("ss-shop-urdu").value = s.shop_urdu_name || "";
    $("ss-shop-address").value = s.shop_address || "";
    $("ss-shop-phone").value = s.shop_phone || "";
    $("ss-footer").value = s.receipt_footer || "";
    $("ss-slow-days").value = String(s.slow_stock_days || 30);
    if ($("ss-sync-email")) $("ss-sync-email").value = s.sync_email || "";
    if ($("ss-sync-url")) $("ss-sync-url").value = s.sync_cloud_url || "";
    openModal("store-settings-modal");
  }

  // -------------------- DATA LOADERS --------------------
  async function loadProducts() {
    const q = state.activeBranchId ? `?branch_id=${state.activeBranchId}` : "";
    state.products = await api(`/api/products${q}`);
  }

  async function loadNuskhas() {
    state.nuskhas = await api("/api/nuskhas");
  }

  function findTypedCustomer() {
    const name = ($("pos-cust-name")?.value || "").trim().toLowerCase();
    const phone = ($("pos-cust-phone")?.value || "").trim();
    if (!name && !phone) return null;
    return (
      state.customers.find((c) => name && c.name.toLowerCase() === name) ||
      state.customers.find((c) => phone && c.phone && c.phone.replace(/\D/g, "") === phone.replace(/\D/g, "")) ||
      null
    );
  }

  async function loadCustomers() {
    state.customers = await api("/api/customers");
    const dl = $("pos-cust-datalist");
    if (dl) {
      dl.innerHTML = state.customers
        .filter((c) => c.name !== "Walk-in Customer")
        .map((c) => `<option value="${esc(c.name)}">${esc(c.phone || "")}${c.khata_balance > 0 ? ` — Due: ${fmtRs(c.khata_balance)}` : ""}</option>`)
        .join("");
    }
  }

  async function loadSales() {
    state.sales = await api("/api/sales");
    renderSalesTable();
  }

  async function loadPurchasesAndSuppliers() {
    const [sup, po] = await Promise.all([api("/api/suppliers"), api("/api/purchases")]);
    state.suppliers = sup;
    state.purchases = po;
    renderSuppliersTable();
    renderPurchasesTable();
  }

  async function loadBranchesAndTransfers() {
    const [matrixData, transfers] = await Promise.all([api("/api/branches/stock"), api("/api/transfers")]);
    state.transfers = transfers;
    renderBranchMatrix(matrixData);
    renderTransfersTable();
  }

  async function loadReportsTab() {
    const [dash, exps, logs] = await Promise.all([
      api("/api/dashboard"),
      api("/api/expenses"),
      api("/api/audit-logs"),
    ]);
    state.dashboard = dash;
    state.expenses = exps;
    state.auditLogs = logs;
    renderDashboard();
    renderExpensesTable();
    renderAuditLogs();
    await runProductSalesReport();
  }

  async function loadStaffTab() {
    state.staff = await api("/api/users");
    renderStaffTable();
  }

  // -------------------- TAB NAVIGATION --------------------
  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));

    if (tabName === "pos") {
      loadProducts().then(() => {
        renderPOSCategories();
        renderPOSGrid();
      });
    } else if (tabName === "inventory") {
      loadProducts().then(renderInventoryTable);
    } else if (tabName === "formulas") {
      Promise.all([loadProducts(), loadNuskhas()]).then(renderNuskhaCards);
    } else if (tabName === "purchases") {
      Promise.all([loadProducts(), loadPurchasesAndSuppliers()]);
    } else if (tabName === "branches") {
      loadBranchesAndTransfers();
    } else if (tabName === "customers") {
      loadCustomers().then(renderCustomersTable);
    } else if (tabName === "balances") {
      loadCustomers().then(renderBalancesTable);
    } else if (tabName === "sales") {
      loadSales();
    } else if (tabName === "reports") {
      loadReportsTab();
    } else if (tabName === "staff") {
      loadStaffTab();
    }
  }

  // -------------------- TAB 1: POS BILLING --------------------
  function renderPOSCategories() {
    const cats = ["All", ...new Set(state.products.map((p) => p.category))];
    $("pos-cat-pills").innerHTML = cats
      .map(
        (c) =>
          `<button class="pill${state.posCategory === c ? " active" : ""}" data-pos-cat="${esc(c)}">${esc(c)}</button>`
      )
      .join("");
  }

  function renderPOSGrid() {
    const q = $("pos-search-input").value.trim().toLowerCase();
    const filtered = state.products.filter((p) => {
      if (state.posCategory !== "All" && p.category !== state.posCategory) return false;
      if (!q) return true;
      const hay = `${p.barcode} ${p.sku} ${p.name} ${p.urdu_name} ${p.alias_names} ${p.rack_location} ${p.category}`.toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      $("pos-product-grid").innerHTML = `<div class="muted" style="grid-column:1/-1;padding:24px;text-align:center;">No matching herbs or Unani items found.</div>`;
      return;
    }

    $("pos-product-grid").innerHTML = filtered
      .map((p) => {
        const low = p.branch_stock <= p.low_stock_alert;
        const nearExp = p.expiry_status === "expired" || p.expiry_status === "expiring_30";
        const alertClass = low || nearExp ? " alert-red" : "";
        const expTag =
          p.expiry_status === "expired"
            ? `<span class="badge-red">EXPIRED</span>`
            : p.expiry_status === "expiring_30"
            ? `<span class="badge-red">Exp ${p.days_to_expiry}d</span>`
            : "";
        return `
          <div class="prod-card${alertClass}" data-prod-id="${p.id}">
            <div class="prod-card-top">
              <span class="rack-badge">📍 ${esc(p.rack_location || "Main")}</span>
              <span class="type-badge">${esc(p.item_type === "packed_unit" ? "Packed" : p.unit)}</span>
            </div>
            <div class="prod-name">${esc(p.name)}</div>
            <div class="prod-urdu urdu">${esc(p.urdu_name)}</div>
            <div class="prod-price">${fmtRs(p.sale_price)} <small>/${esc(p.unit)}</small></div>
            <div class="prod-meta">
              <span class="${low ? "badge-red" : ""}">Stock: ${fmtQty(p.branch_stock)} ${esc(p.unit)}</span>
              ${expTag}
            </div>
          </div>`;
      })
      .join("");
  }

  function handleProductClick(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    if (prod.branch_stock <= 0) {
      toast(`Out of stock in selected branch for ${prod.name}`, true);
      return;
    }
    if (["loose_weight", "liquid_ml", "tola_precious"].includes(prod.item_type)) {
      openWeightModal(prod);
    } else {
      addToCart(prod, 1, `1 ${prod.unit}`, false);
    }
  }

  // Smart Weight & Amount Modal (Tolai Calculator)
  function openWeightModal(prod) {
    state.weightModalProduct = prod;
    $("wm-title").textContent = `${prod.name} ${prod.urdu_name ? `(${prod.urdu_name})` : ""}`;
    $("wm-subtitle").textContent = `${fmtRs(prod.sale_price)} per ${prod.unit} • Rack: ${prod.rack_location || "N/A"}`;
    $("wm-avail-stock").textContent = `${fmtQty(prod.branch_stock)} ${prod.unit}`;

    let presets = [];
    if (prod.item_type === "tola_precious" || prod.unit === "tola") {
      $("wm-weight-label").textContent = "Enter Weight (in Tola)";
      $("wm-weight-help").textContent = "1 Tola = 11.664g";
      presets = [
        { label: "0.25 Tola", qty: 0.25, disp: "0.25 Tola" },
        { label: "0.5 Tola", qty: 0.5, disp: "0.5 Tola" },
        { label: "1 Tola", qty: 1, disp: "1 Tola" },
        { label: "2 Tola", qty: 2, disp: "2 Tola" },
      ];
    } else if (prod.item_type === "liquid_ml") {
      $("wm-weight-label").textContent = prod.unit === "liter" ? "Enter Volume (in ml)" : "Enter Volume (in ml)";
      $("wm-weight-help").textContent = prod.unit === "liter" ? "1000 ml = 1 Liter" : "Direct ml";
      const factor = prod.unit === "liter" ? 1000 : 1;
      presets = [
        { label: "50 ml", qty: 50 / factor, disp: "50ml" },
        { label: "100 ml", qty: 100 / factor, disp: "100ml" },
        { label: "250 ml", qty: 250 / factor, disp: "250ml" },
        { label: "500 ml", qty: 500 / factor, disp: "500ml" },
        { label: "1000 ml (1L)", qty: 1000 / factor, disp: "1000ml" },
      ];
    } else {
      $("wm-weight-label").textContent = prod.unit === "kg" ? "Enter Weight (in Grams)" : `Enter Weight (${prod.unit})`;
      $("wm-weight-help").textContent = prod.unit === "kg" ? "1000g = 1 KG (250g = 1 Pao)" : "Direct unit";
      const factor = prod.unit === "kg" ? 1000 : 1;
      presets = [
        { label: "10g", qty: 10 / factor, disp: "10g" },
        { label: "25g", qty: 25 / factor, disp: "25g" },
        { label: "50g", qty: 50 / factor, disp: "50g" },
        { label: "100g", qty: 100 / factor, disp: "100g" },
        { label: "250g", qty: 250 / factor, disp: "250g" },
        { label: "500g", qty: 500 / factor, disp: "500g" },
        { label: "1000g (1 KG)", qty: 1000 / factor, disp: "1 KG" },
      ];
    }

    $("wm-presets").innerHTML = presets
      .map(
        (pr) =>
          `<button type="button" class="wm-preset-btn" data-preset-qty="${pr.qty}" data-preset-disp="${esc(pr.disp)}">${esc(pr.label)}</button>`
      )
      .join("");

    $("wm-weight-input").value = "";
    $("wm-rupees-input").value = "";
    $("wm-calc-qty").textContent = "0";
    $("wm-calc-price").textContent = "Rs. 0";
    openModal("weight-modal");
    $("wm-rupees-input").focus();
  }

  function updateWeightModalFromWeight() {
    const prod = state.weightModalProduct;
    if (!prod) return;
    const raw = parseFloat($("wm-weight-input").value);
    if (!raw || raw <= 0) {
      $("wm-calc-qty").textContent = "0";
      $("wm-calc-price").textContent = "Rs. 0";
      return;
    }
    const qtyInUnit = prod.unit === "kg" || prod.unit === "liter" ? raw / 1000 : raw;
    const price = qtyInUnit * prod.sale_price;
    $("wm-rupees-input").value = price.toFixed(0);
    $("wm-calc-qty").textContent = formatWeightDisplay(qtyInUnit, prod.unit, prod.item_type);
    $("wm-calc-price").textContent = fmtRs(price);
  }

  function updateWeightModalFromRupees() {
    const prod = state.weightModalProduct;
    if (!prod || prod.sale_price <= 0) return;
    const rs = parseFloat($("wm-rupees-input").value);
    if (!rs || rs <= 0) {
      $("wm-calc-qty").textContent = "0";
      $("wm-calc-price").textContent = "Rs. 0";
      return;
    }
    const qtyInUnit = rs / prod.sale_price;
    const displayInput = prod.unit === "kg" || prod.unit === "liter" ? qtyInUnit * 1000 : qtyInUnit;
    $("wm-weight-input").value = displayInput.toFixed(prod.unit === "kg" || prod.unit === "liter" ? 1 : 3);
    $("wm-calc-qty").textContent = formatWeightDisplay(qtyInUnit, prod.unit, prod.item_type);
    $("wm-calc-price").textContent = fmtRs(rs);
  }

  function addToCart(prod, qty, unitLabel, isNuskha = false) {
    const q = Math.round(Number(qty) * 10000) / 10000;
    if (q <= 0) return;

    const existing = state.cart.find((c) => c.product_id === prod.id && c.is_nuskha_component === isNuskha);
    const totalInCart = state.cart
      .filter((c) => c.product_id === prod.id)
      .reduce((acc, c) => acc + c.qty, 0);

    if (totalInCart + q > prod.branch_stock + 1e-5) {
      toast(`Only ${fmtQty(prod.branch_stock)} ${prod.unit} available in this branch.`, true);
      return;
    }

    if (existing) {
      existing.qty = Math.round((existing.qty + q) * 10000) / 10000;
      existing.unit_label = formatWeightDisplay(existing.qty, prod.unit, prod.item_type);
    } else {
      state.cart.push({
        product_id: prod.id,
        name: prod.name,
        urdu_name: prod.urdu_name || "",
        unit: prod.unit,
        item_type: prod.item_type,
        qty: q,
        unit_label: unitLabel || formatWeightDisplay(q, prod.unit, prod.item_type),
        unit_price: prod.sale_price,
        tax_rate: prod.tax_rate || 0,
        max_stock: prod.branch_stock,
        is_nuskha_component: isNuskha,
      });
    }
    renderCart();
  }

  function renderCart() {
    const box = $("pos-cart-items");
    if (!state.cart.length) {
      box.innerHTML = `<div class="muted" style="padding:20px;text-align:center;">Cart is empty. Click an herb or scan a barcode.</div>`;
    } else {
      box.innerHTML = state.cart
        .map((c, idx) => {
          const lineTotal = c.qty * c.unit_price * (1 + (c.tax_rate || 0) / 100);
          return `
            <div class="cart-item">
              <div>
                <div class="ci-title">${esc(c.name)} ${c.is_nuskha_component ? '<span class="status-pill pill-gold">Formula</span>' : ""}</div>
                <div class="ci-sub">${esc(c.unit_label)} × ${fmtRs(c.unit_price)}/${esc(c.unit)} = <strong>${fmtRs(lineTotal)}</strong></div>
              </div>
              <div class="ci-actions">
                <input type="number" class="ci-qty" data-cart-idx="${idx}" value="${c.qty}" step="0.01" min="0.001" max="${c.max_stock}" />
                <button class="btn btn-danger btn-xs" data-remove-idx="${idx}">✕</button>
              </div>
            </div>`;
        })
        .join("");
    }
    recalcCartTotals();
  }

  function recalcCartTotals() {
    let subtotal = 0;
    let tax = 0;
    state.cart.forEach((c) => {
      const sub = c.qty * c.unit_price;
      subtotal += sub;
      tax += sub * ((c.tax_rate || 0) / 100);
    });
    const grinding = Math.max(0, parseFloat($("pos-grinding-fee").value) || 0);
    const discount = Math.max(0, parseFloat($("pos-discount").value) || 0);
    const grand = Math.max(0, subtotal + grinding + tax - discount);

    const selCust = findTypedCustomer();
    const hasPrev = selCust && selCust.name !== "Walk-in Customer" && Number(selCust.khata_balance || 0) > 0;
    const prevRow = $("pos-prev-bal-row");
    const incPrev = $("pos-include-prev-bal") ? $("pos-include-prev-bal").checked : true;
    const prevBal = hasPrev ? Number(selCust.khata_balance || 0) : 0;

    if (prevRow) {
      prevRow.classList.toggle("hidden", !hasPrev);
      $("pos-prev-bal-amount").textContent = fmtRs(prevBal);
    }

    const totalPayable = grand + (incPrev ? prevBal : 0);

    $("pos-subtotal").textContent = fmtRs(subtotal);
    $("pos-tax").textContent = fmtRs(tax);
    $("pos-grinding-display").textContent = fmtRs(grinding);
    $("pos-grand-total").textContent = fmtRs(grand);
    if ($("pos-total-payable")) $("pos-total-payable").textContent = fmtRs(totalPayable);

    const paidRaw = $("pos-paid-amount").value;
    const method = $("pos-payment-method").value;
    const paid = paidRaw === "" ? (method.startsWith("Credit") ? 0 : totalPayable) : Math.max(0, parseFloat(paidRaw) || 0);
    const balanceDue = Math.max(0, totalPayable - paid);
    const change = Math.max(0, paid - totalPayable);

    if ($("pos-balance-due")) $("pos-balance-due").textContent = fmtRs(balanceDue);
    $("pos-change-amount").textContent = fmtRs(change);
    return { subtotal, tax, grinding, discount, grand, prevBal: incPrev ? prevBal : 0, totalPayable, paid, balanceDue };
  }

  async function completeCheckout() {
    if (!state.cart.length) {
      toast("Cart is empty!", true);
      return;
    }
    const { grinding, discount, grand } = recalcCartTotals();
    const method = $("pos-payment-method").value;
    const paidRaw = $("pos-paid-amount").value;
    const { totalPayable } = recalcCartTotals();
    const paid = paidRaw === "" ? (method.startsWith("Credit") ? 0 : totalPayable) : parseFloat(paidRaw) || 0;

    try {
      const sale = await api("/api/sales", {
        method: "POST",
        body: JSON.stringify({
          branch_id: Number(state.activeBranchId),
          customer_id: findTypedCustomer()?.id || null,
          customer_name: ($("pos-cust-name")?.value || "").trim(),
          customer_phone: ($("pos-cust-phone")?.value || "").trim(),
          grinding_mixing_fee: grinding,
          discount,
          payment_method: method,
          paid_amount: paid,
          include_previous_balance: $("pos-include-prev-bal") ? $("pos-include-prev-bal").checked : true,
          note: $("pos-note").value.trim(),
          items: state.cart.map((c) => ({
            product_id: c.product_id,
            qty: c.qty,
            unit_label: c.unit_label,
            unit_price: c.unit_price,
            is_nuskha_component: c.is_nuskha_component,
          })),
        }),
      });
      state.cart = [];
      $("pos-grinding-fee").value = "0";
      $("pos-discount").value = "0";
      $("pos-paid-amount").value = "";
      $("pos-note").value = "";
      if ($("pos-cust-name")) $("pos-cust-name").value = "";
      if ($("pos-cust-phone")) $("pos-cust-phone").value = "";
      renderCart();
      await Promise.all([loadProducts(), loadCustomers()]);
      renderPOSGrid();
      toast(`Bill ${sale.invoice_no} completed!`);
      openReceiptModal(sale);
    } catch (err) {
      toast(err.message, true);
    }
  }

  // -------------------- 80MM THERMAL RECEIPT & WHATSAPP BILL --------------------
  function openReceiptModal(sale) {
    state.activeReceiptSale = sale;
    const dt = sale.created_at ? new Date(sale.created_at).toLocaleString() : "";
    const rows = sale.items
      .map(
        (it) => `
        <tr>
          <td>
            <strong>${esc(it.product_name)}</strong>
            ${it.urdu_name ? `<div class="urdu" style="font-size:12px;">${esc(it.urdu_name)}</div>` : ""}
            <small>${esc(it.unit_label)} @ ${fmtRs(it.unit_price)}</small>
          </td>
          <td class="r-num">${fmtRs(it.line_total)}</td>
        </tr>`
      )
      .join("");

    $("receipt-print-area").innerHTML = `
      <h4>${esc(state.settings.shop_name || sale.branch_name || "Nexora Pansaar")}</h4>
      ${state.settings.shop_urdu_name ? `<div class="rc-center urdu" style="font-size:13px;">${esc(state.settings.shop_urdu_name)}</div>` : ""}
      <div class="rc-center">${esc(state.settings.shop_address || sale.branch_address || "")}</div>
      <div class="rc-center">${esc(state.settings.shop_phone || sale.branch_phone || "")}</div>
      <hr />
      <div><strong>Inv:</strong> ${esc(sale.invoice_no)}</div>
      <div><strong>Date:</strong> ${esc(dt)}</div>
      <div><strong>Cashier:</strong> ${esc(sale.cashier_name)}</div>
      <div><strong>Customer:</strong> ${esc(sale.customer_name)}</div>
      <hr />
      <table><tbody>${rows}</tbody></table>
      <hr />
      <table>
        <tr><td>Subtotal</td><td class="r-num">${fmtRs(sale.subtotal)}</td></tr>
        ${sale.grinding_mixing_fee > 0 ? `<tr><td>Grinding / Mixing</td><td class="r-num">${fmtRs(sale.grinding_mixing_fee)}</td></tr>` : ""}
        ${sale.tax_total > 0 ? `<tr><td>Tax</td><td class="r-num">${fmtRs(sale.tax_total)}</td></tr>` : ""}
        ${sale.discount > 0 ? `<tr><td>Discount</td><td class="r-num">-${fmtRs(sale.discount)}</td></tr>` : ""}
        <tr><td><strong>CURRENT BILL</strong></td><td class="r-num"><strong>${fmtRs(sale.grand_total)}</strong></td></tr>
        ${sale.previous_balance > 0 ? `<tr><td>Previous Balance Due</td><td class="r-num">${fmtRs(sale.previous_balance)}</td></tr>` : ""}
        ${sale.previous_balance > 0 ? `<tr><td><strong>TOTAL PAYABLE</strong></td><td class="r-num"><strong>${fmtRs(sale.grand_total + sale.previous_balance)}</strong></td></tr>` : ""}
        <tr><td>Paid (${esc(sale.payment_method)})</td><td class="r-num">${fmtRs(sale.paid_amount)}</td></tr>
        ${sale.balance_due > 0 ? `<tr><td><strong>BALANCE DUE</strong></td><td class="r-num"><strong>${fmtRs(sale.balance_due)}</strong></td></tr>` : ""}
        ${sale.change_amount > 0 ? `<tr><td>Change Return</td><td class="r-num">${fmtRs(sale.change_amount)}</td></tr>` : ""}
      </table>
      ${sale.note ? `<hr /><div><strong>Dosage / Note:</strong> ${esc(sale.note)}</div>` : ""}
      <hr />
      <div class="rc-center">${esc(state.settings.receipt_footer || "Shukriya!")}<br/>Powered by Nexora Pansaar v3.0</div>
    `;
    openModal("receipt-modal");
  }

  function shareReceiptWhatsApp(downloadOnly = false) {
    const s = state.activeReceiptSale;
    if (!s) return;
    const canvas = buildReceiptCanvas(s);
    shareCanvasAsWhatsAppImage(canvas, `${s.invoice_no}.png`, downloadOnly === true);
    return;
  }
  function _unusedWaText() {
    const lines = [
      `🏪 *${state.settings.shop_name || s.branch_name || "Nexora Pansaar"}*`,
      `Invoice: *${s.invoice_no}*`,
      `Customer: ${s.customer_name}`,
      `Date: ${s.created_at ? new Date(s.created_at).toLocaleString() : ""}`,
      `--------------------`,
      ...s.items.map(
        (it) => `• ${it.product_name}${it.urdu_name ? ` (${it.urdu_name})` : ""} — ${it.unit_label} = ${fmtRs(it.line_total)}`
      ),
      `--------------------`,
    ];
    if (s.grinding_mixing_fee > 0) lines.push(`Grinding/Mixing Fee: ${fmtRs(s.grinding_mixing_fee)}`);
    if (s.discount > 0) lines.push(`Discount: -${fmtRs(s.discount)}`);
    lines.push(`*Grand Total: ${fmtRs(s.grand_total)}*`);
    lines.push(`Payment: ${s.payment_method} (Paid: ${fmtRs(s.paid_amount)})`);
    if (s.note) lines.push(`Dosage/Note: ${s.note}`);
    lines.push(`Thank you for your business! 🌿`);
    openWhatsApp(s.customer_phone || "", lines.join("\n"));
  }

  // -------------------- NUSKHA POS SELECTOR & CUSTOM MIX --------------------
  function openNuskhaPosModal() {
    const sel = $("npos-select");
    sel.innerHTML = state.nuskhas
      .map((n) => `<option value="${n.id}">${esc(n.code)} — ${esc(n.name)} (${esc(n.urdu_name)})</option>`)
      .join("");
    $("npos-multiplier").value = "1";
    updateNuskhaPosPreview();

    $("custom-mix-rows").innerHTML = "";
    addCustomMixRow();
    openModal("nuskha-pos-modal");
  }

  function updateNuskhaPosPreview() {
    const nid = Number($("npos-select").value);
    const mult = Math.max(0.5, parseFloat($("npos-multiplier").value) || 1);
    const formula = state.nuskhas.find((n) => n.id === nid);
    if (!formula) {
      $("npos-preview").innerHTML = `<div class="muted">No saved Formula templates available.</div>`;
      return;
    }
    $("npos-mixing-fee").value = String(Math.round(formula.default_mixing_fee * mult));
    const itemsHtml = formula.items
      .map((it) => {
        const scaledQty = Math.round(it.qty_in_product_unit * mult * 10000) / 10000;
        return `<div>• ${esc(it.product_name)}: <strong>${formatWeightDisplay(scaledQty, it.unit, it.item_type)}</strong> (${fmtRs(scaledQty * it.unit_sale_price)})</div>`;
      })
      .join("");
    $("npos-preview").innerHTML = `
      <div><strong>${esc(formula.name)}</strong> <span class="urdu">${esc(formula.urdu_name)}</span> (${esc(formula.category)})</div>
      <div style="margin:6px 0;">${itemsHtml}</div>
      <div class="muted">Dosage: ${esc(formula.instructions || "Use as directed")}</div>
    `;
  }

  function loadSavedNuskhaToCart() {
    const nid = Number($("npos-select").value);
    const mult = Math.max(0.5, parseFloat($("npos-multiplier").value) || 1);
    const fee = Math.max(0, parseFloat($("npos-mixing-fee").value) || 0);
    const formula = state.nuskhas.find((n) => n.id === nid);
    if (!formula) return;

    let addedCount = 0;
    formula.items.forEach((it) => {
      const prod = state.products.find((p) => p.id === it.product_id);
      if (!prod) return;
      const qty = Math.round(it.qty_in_product_unit * mult * 10000) / 10000;
      addToCart(prod, qty, formatWeightDisplay(qty, prod.unit, prod.item_type), true);
      addedCount++;
    });

    const curFee = parseFloat($("pos-grinding-fee").value) || 0;
    $("pos-grinding-fee").value = String(curFee + fee);
    if (formula.instructions && !$("pos-note").value.trim()) {
      $("pos-note").value = `${formula.name}: ${formula.instructions}`;
    }
    recalcCartTotals();
    closeModal("nuskha-pos-modal");
    toast(`Loaded Formula '${formula.name}' (${addedCount} herbs) into bill!`);
  }

  function addCustomMixRow() {
    const row = document.createElement("div");
    row.className = "dyn-row";
    const opts = state.products
      .map((p) => `<option value="${p.id}">${esc(p.name)} (${esc(p.unit)} - ${fmtRs(p.sale_price)})</option>`)
      .join("");
    row.innerHTML = `
      <select class="cm-prod">${opts}</select>
      <input type="number" class="cm-qty" step="0.001" min="0.001" placeholder="Qty (e.g. 0.05 kg)" />
      <input type="text" class="cm-label" placeholder="Label (50g)" />
      <button type="button" class="btn btn-danger btn-xs cm-del">✕</button>
    `;
    row.querySelector(".cm-del").addEventListener("click", () => row.remove());
    $("custom-mix-rows").appendChild(row);
  }

  function loadCustomMixToCart() {
    const rows = document.querySelectorAll("#custom-mix-rows .dyn-row");
    let count = 0;
    rows.forEach((r) => {
      const pid = Number(r.querySelector(".cm-prod").value);
      const qty = parseFloat(r.querySelector(".cm-qty").value);
      const lbl = r.querySelector(".cm-label").value.trim();
      const prod = state.products.find((p) => p.id === pid);
      if (prod && qty > 0) {
        addToCart(prod, qty, lbl || formatWeightDisplay(qty, prod.unit, prod.item_type), true);
        count++;
      }
    });
    const fee = Math.max(0, parseFloat($("npos-mixing-fee").value) || 0);
    if (fee > 0) {
      $("pos-grinding-fee").value = String((parseFloat($("pos-grinding-fee").value) || 0) + fee);
      recalcCartTotals();
    }
    if (count > 0) {
      closeModal("nuskha-pos-modal");
      toast(`Added ${count} custom mix herbs to bill.`);
    } else {
      toast("Enter at least one valid herb quantity.", true);
    }
  }

  // -------------------- TAB 2: INVENTORY & BARCODE STICKERS --------------------
  function renderInventoryTable() {
    const q = $("inv-search-input").value.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (state.invFilter === "low_stock" && !p.is_low_stock) return false;
      if (state.invFilter === "slow_stock" && !p.is_slow_stock) return false;
      if (state.invFilter === "expiring_30" && p.expiry_status !== "expiring_30") return false;
      if (state.invFilter === "expired" && p.expiry_status !== "expired") return false;
      if (state.invFilter === "loose" && p.item_type === "packed_unit") return false;
      if (state.invFilter === "packed" && p.item_type !== "packed_unit") return false;
      if (!q) return true;
      const hay = `${p.sku} ${p.barcode} ${p.name} ${p.urdu_name} ${p.category} ${p.brand_or_origin} ${p.rack_location}`.toLowerCase();
      return hay.includes(q);
    });

    $("inventory-tbody").innerHTML = list
      .map((p) => {
        const expBadge =
          p.expiry_status === "expired"
            ? `<span class="status-pill pill-red">EXPIRED (${esc(p.expiry_date)})</span>`
            : p.expiry_status === "expiring_30"
            ? `<span class="status-pill pill-gold">Exp ${p.days_to_expiry}d (${esc(p.expiry_date)})</span>`
            : `<span class="muted">${esc(p.expiry_date || "—")}</span>`;
        return `
          <tr>
            <td><strong>${esc(p.sku)}</strong><br/><small class="muted">${esc(p.barcode)}</small></td>
            <td><strong>${esc(p.name)}</strong><br/><span class="urdu" style="color:#a7f3d0;">${esc(p.urdu_name)}</span></td>
            <td>${esc(p.category)}<br/><small class="muted">${esc(p.item_type)} (${esc(p.unit)})</small></td>
            <td><span class="rack-badge">${esc(p.rack_location || "—")}</span><br/><small class="muted">${esc(p.brand_or_origin)}</small></td>
            <td><small>${esc(p.batch_no || "—")}</small><br/>${expBadge}</td>
            <td class="num">${p.cost_price !== null ? fmtRs(p.cost_price) : "—"}</td>
            <td class="num"><strong>${fmtRs(p.sale_price)}</strong>/${esc(p.unit)}</td>
            <td class="num ${p.is_low_stock ? "badge-red" : ""}">${fmtQty(p.stock_qty)} ${esc(p.unit)}${p.is_slow_stock ? `<br/><span class="status-pill pill-gold">Slow (${p.days_since_last_sale !== null ? p.days_since_last_sale + "d" : "Never"})</span>` : ""}</td>
            <td>
              <div class="btn-group">
                <button class="btn btn-secondary btn-xs" data-bc-id="${p.id}">🏷️ Barcode</button>
                <button class="btn btn-secondary btn-xs" data-edit-prod="${p.id}">Edit</button>
                <button class="btn btn-danger btn-xs" data-del-prod="${p.id}">Archive</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");
  }

  function openProductModal(prod = null) {
    $("pm-title").textContent = prod ? `Edit: ${prod.name}` : "Add Herb / Product";
    $("pm-id").value = prod ? prod.id : "";
    $("pm-sku").value = prod ? prod.sku : `PNS-${Math.floor(1000 + Math.random() * 9000)}`;
    $("pm-barcode").value = prod ? prod.barcode : `8961${Math.floor(10000000 + Math.random() * 89999999)}`;
    $("pm-rack").value = prod ? prod.rack_location : "";
    $("pm-name").value = prod ? prod.name : "";
    $("pm-urdu").value = prod ? prod.urdu_name : "";
    $("pm-alias").value = prod ? prod.alias_names : "";
    $("pm-category").value = prod ? prod.category : "Jari Booti (Herbs)";
    $("pm-item-type").value = prod ? prod.item_type : "loose_weight";
    $("pm-unit").value = prod ? prod.unit : "kg";
    $("pm-brand").value = prod ? prod.brand_or_origin : "";
    $("pm-batch").value = prod ? prod.batch_no : "";
    $("pm-expiry").value = prod ? prod.expiry_date : "";
    $("pm-cost").value = prod && prod.cost_price !== null ? prod.cost_price : 0;
    $("pm-sale").value = prod ? prod.sale_price : 0;
    $("pm-tax").value = prod ? prod.tax_rate : 0;
    $("pm-stock").value = prod ? prod.stock_qty : 0;
    $("pm-alert").value = prod ? prod.low_stock_alert : 1;
    openModal("product-modal");
  }

  function openBarcodeModal(prodId) {
    const prod = state.products.find((p) => p.id === prodId);
    if (!prod) return;
    state.barcodeModalProduct = prod;
    $("bc-store-name").value = state.settings.shop_name || "Nexora Pansaar";
    $("bc-copies").value = "6";
    renderBarcodeStickers();
    openModal("barcode-modal");
  }

  function renderBarcodeStickers() {
    const p = state.barcodeModalProduct;
    if (!p) return;
    const copies = Math.min(60, Math.max(1, parseInt($("bc-copies").value, 10) || 1));
    const storeName = $("bc-store-name").value.trim() || "PansaarPOS Dawakhana";
    const svg = generateCode39SVG(p.barcode);
    const sticker = `
      <div class="barcode-sticker">
        <div class="bs-store">${esc(storeName)}</div>
        <div class="bs-name">${esc(p.name)}</div>
        ${p.urdu_name ? `<div class="bs-urdu urdu">${esc(p.urdu_name)}</div>` : ""}
        <div class="bs-meta">Rack: ${esc(p.rack_location || "N/A")} ${p.expiry_date ? `| Exp: ${esc(p.expiry_date)}` : ""}</div>
        ${svg}
        <div class="bs-code">${esc(p.barcode)}</div>
        <div class="bs-price">${fmtRs(p.sale_price)} / ${esc(p.unit)}</div>
      </div>`;
    $("barcode-print-area").innerHTML = Array(copies).fill(sticker).join("");
  }

  // -------------------- TAB 3: NUSKHA FORMULAS --------------------
  function renderNuskhaCards() {
    if (!state.nuskhas.length) {
      $("nuskha-cards-grid").innerHTML = `<div class="muted">No Formula formulas saved yet.</div>`;
      return;
    }
    $("nuskha-cards-grid").innerHTML = state.nuskhas
      .map((n) => {
        const ings = n.items
          .map(
            (it) =>
              `<li><span>${esc(it.product_name)}</span><strong>${esc(it.display_weight_label)} (${fmtRs(it.line_sale)})</strong></li>`
          )
          .join("");
        return `
          <div class="nuskha-card">
            <div class="nuskha-card-head">
              <div>
                <span class="status-pill pill-gold">${esc(n.code)} • ${esc(n.category)}</span>
                <h3 style="margin-top:4px;">${esc(n.name)}</h3>
                <div class="urdu" style="color:#a7f3d0;font-size:15px;">${esc(n.urdu_name)}</div>
              </div>
              <div class="btn-group">
                <button class="btn btn-secondary btn-xs" data-edit-nuskha="${n.id}">Edit</button>
                <button class="btn btn-danger btn-xs" data-del-nuskha="${n.id}">✕</button>
              </div>
            </div>
            <ul class="nuskha-ing-list">${ings}</ul>
            <div class="muted"><strong>Dosage:</strong> ${esc(n.instructions || "—")}</div>
            <div class="nuskha-pricing">
              <span>Mixing Fee: <strong>${fmtRs(n.default_mixing_fee)}</strong></span>
              <span>Suggested Retail: <strong style="color:var(--gold);">${fmtRs(n.suggested_retail_price)}</strong></span>
              ${n.total_cost !== null ? `<span>Cost: <strong>${fmtRs(n.total_cost)}</strong> | Profit: <strong style="color:var(--primary);">${fmtRs(n.estimated_profit)}</strong></span>` : ""}
            </div>
            <div class="btn-group">
              <button class="btn btn-primary btn-sm" data-load-nuskha-pos="${n.id}">⚖️ Load into POS</button>
              <button class="btn btn-secondary btn-sm" data-print-nuskha="${n.id}">🏷️ Print Jar Label</button>
            </div>
          </div>`;
      })
      .join("");
  }

  function addNuskhaFormItemRow(item = null) {
    const row = document.createElement("div");
    row.className = "dyn-row";
    const opts = state.products
      .map(
        (p) =>
          `<option value="${p.id}"${item && item.product_id === p.id ? " selected" : ""}>${esc(p.name)} (${esc(p.unit)})</option>`
      )
      .join("");
    row.innerHTML = `
      <select class="nf-item-prod">${opts}</select>
      <input type="number" class="nf-item-qty" step="0.001" min="0.001" value="${item ? item.qty_in_product_unit : ""}" placeholder="Qty (e.g. 0.1)" required />
      <input type="text" class="nf-item-lbl" value="${esc(item ? item.display_weight_label : "")}" placeholder="Display (100g)" />
      <button type="button" class="btn btn-danger btn-xs nf-item-del">✕</button>
    `;
    row.querySelector(".nf-item-del").addEventListener("click", () => row.remove());
    $("nf-items-container").appendChild(row);
  }

  function openNuskhaFormModal(formula = null) {
    $("nfm-title").textContent = formula ? `Edit Formula: ${formula.name}` : "New Formula Formula";
    $("nf-id").value = formula ? formula.id : "";
    $("nf-code").value = formula ? formula.code : `NSK-${Math.floor(100 + Math.random() * 900)}`;
    $("nf-name").value = formula ? formula.name : "";
    $("nf-urdu").value = formula ? formula.urdu_name : "";
    $("nf-category").value = formula ? formula.category : "Safuf";
    $("nf-fee").value = formula ? formula.default_mixing_fee : 100;
    $("nf-instructions").value = formula ? formula.instructions : "";
    $("nf-items-container").innerHTML = "";
    if (formula && formula.items.length) {
      formula.items.forEach((it) => addNuskhaFormItemRow(it));
    } else {
      addNuskhaFormItemRow();
    }
    openModal("nuskha-form-modal");
  }

  function openNuskhaLabelModal(formulaId) {
    const n = state.nuskhas.find((x) => x.id === formulaId);
    if (!n) return;
    const activeBr = state.branches.find((b) => b.id === Number(state.activeBranchId));
    $("nuskha-label-print-area").innerHTML = `
      <div style="text-align:center;font-weight:800;font-size:13px;color:#0f5132;">🌿 ${esc(activeBr ? activeBr.name : "PansaarPOS Dawakhana")}</div>
      <div style="text-align:center;font-weight:700;font-size:15px;margin-top:4px;">${esc(n.name)}</div>
      <div class="urdu" style="text-align:center;font-size:16px;">${esc(n.urdu_name)}</div>
      <hr style="margin:6px 0;border:none;border-top:1px dashed #333;" />
      <div><strong>Ingredients:</strong></div>
      <ul style="padding-left:16px;margin:4px 0;">
        ${n.items.map((it) => `<li>${esc(it.product_name)} — <strong>${esc(it.display_weight_label)}</strong></li>`).join("")}
      </ul>
      <hr style="margin:6px 0;border:none;border-top:1px dashed #333;" />
      <div><strong>Dosage & Usage Instructions:</strong><br/>${esc(n.instructions || "Use as directed by your practitioner.")}</div>
      <div style="margin-top:6px;font-size:10px;text-align:center;color:#444;">Prepared Fresh: ${new Date().toLocaleDateString()} | Code: ${esc(n.code)}</div>
    `;
    openModal("nuskha-label-modal");
  }

  // -------------------- TAB 4: PURCHASES & SUPPLIERS --------------------
  function renderSuppliersTable() {
    $("suppliers-tbody").innerHTML = state.suppliers
      .map(
        (s) => `
        <tr>
          <td><strong>${esc(s.name)}</strong><br/><small class="muted">${esc(s.company)}</small></td>
          <td>${esc(s.phone || "—")}</td>
          <td>${esc(s.specialty || "—")}</td>
          <td class="num ${s.payable_balance > 0 ? "badge-warn" : ""}"><strong>${fmtRs(s.payable_balance)}</strong></td>
          <td><button class="btn btn-gold btn-xs" data-pay-sup="${s.id}">Pay Supplier</button></td>
        </tr>`
      )
      .join("");
  }

  function renderPurchasesTable() {
    $("purchases-tbody").innerHTML = state.purchases
      .map(
        (po) => `
        <tr>
          <td><strong>${esc(po.po_no)}</strong><br/><small class="muted">${po.created_at ? new Date(po.created_at).toLocaleDateString() : ""}</small></td>
          <td>${esc(po.supplier_name)}</td>
          <td>${esc(po.branch_name)}</td>
          <td>${po.items.map((i) => `${esc(i.product_name)} (${fmtQty(i.qty)} ${esc(i.unit)})`).join(", ")}</td>
          <td class="num">${fmtRs(po.total_amount)}</td>
          <td class="num">${fmtRs(po.paid_amount)}</td>
          <td class="num ${po.due_amount > 0 ? "badge-warn" : ""}">${fmtRs(po.due_amount)}</td>
        </tr>`
      )
      .join("");
  }

  function addPoItemRow() {
    const row = document.createElement("div");
    row.className = "po-dyn-row";
    const opts = state.products
      .map((p) => `<option value="${p.id}" data-cost="${p.cost_price || 0}">${esc(p.name)} (${esc(p.unit)})</option>`)
      .join("");
    row.innerHTML = `
      <select class="po-prod">${opts}</select>
      <input type="number" class="po-qty" step="0.001" min="0.001" placeholder="Qty" required />
      <input type="number" class="po-cost" step="0.01" min="0" placeholder="Unit Cost" required />
      <input type="text" class="po-batch" placeholder="Batch No" />
      <input type="date" class="po-expiry" />
      <button type="button" class="btn btn-danger btn-xs po-del">✕</button>
    `;
    const sel = row.querySelector(".po-prod");
    const costInp = row.querySelector(".po-cost");
    costInp.value = sel.selectedOptions[0]?.dataset.cost || "0";
    sel.addEventListener("change", () => {
      costInp.value = sel.selectedOptions[0]?.dataset.cost || "0";
    });
    row.querySelector(".po-del").addEventListener("click", () => row.remove());
    $("po-items-container").appendChild(row);
  }

  function openPoModal() {
    $("po-supplier").innerHTML = state.suppliers
      .map((s) => `<option value="${s.id}">${esc(s.name)} — ${esc(s.company)}</option>`)
      .join("");
    $("po-branch").innerHTML = state.branches
      .map((b) => `<option value="${b.id}">${esc(b.name)}</option>`)
      .join("");
    $("po-paid").value = "0";
    $("po-note").value = "";
    $("po-items-container").innerHTML = "";
    addPoItemRow();
    openModal("po-modal");
  }

  // -------------------- TAB 5: BRANCHES & TRANSFERS --------------------
  function renderBranchMatrix(data) {
    const branches = data.branches || [];
    $("branch-matrix-thead").innerHTML = `
      <tr>
        <th>Product &amp; Rack</th>
        ${branches.map((b) => `<th class="num">${esc(b.name)}</th>`).join("")}
        <th class="num">Total Stock</th>
      </tr>`;

    $("branch-matrix-tbody").innerHTML = (data.matrix || [])
      .map(
        (r) => `
        <tr>
          <td><strong>${esc(r.name)}</strong> <span class="urdu">${esc(r.urdu_name)}</span><br/><small class="muted">${esc(r.rack_location)} • ${esc(r.unit)}</small></td>
          ${branches.map((b) => `<td class="num">${fmtQty(r.branch_stocks[String(b.id)] || 0)} ${esc(r.unit)}</td>`).join("")}
          <td class="num"><strong>${fmtQty(r.total_stock)} ${esc(r.unit)}</strong></td>
        </tr>`
      )
      .join("");
  }

  function renderTransfersTable() {
    $("transfers-tbody").innerHTML = state.transfers
      .map(
        (t) => `
        <tr>
          <td><strong>${esc(t.transfer_no)}</strong></td>
          <td>${t.created_at ? new Date(t.created_at).toLocaleString() : ""}</td>
          <td>${esc(t.product_name)}</td>
          <td>${esc(t.from_branch_name)} → <strong>${esc(t.to_branch_name)}</strong></td>
          <td class="num"><strong>${fmtQty(t.qty)} ${esc(t.unit)}</strong></td>
          <td>${esc(t.transferred_by)}</td>
          <td>${esc(t.note)}</td>
        </tr>`
      )
      .join("");
  }

  function openTransferModal() {
    const bOpts = state.branches.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join("");
    $("tr-from").innerHTML = bOpts;
    $("tr-to").innerHTML = bOpts;
    if (state.branches.length > 1) {
      $("tr-from").value = String(state.branches[1].id);
      $("tr-to").value = String(state.branches[0].id);
    }
    $("tr-product").innerHTML = state.products
      .map((p) => `<option value="${p.id}">${esc(p.name)} (${esc(p.unit)})</option>`)
      .join("");
    $("tr-qty").value = "";
    $("tr-note").value = "";
    openModal("transfer-modal");
  }

  // -------------------- TAB 6: CUSTOMERS & KHATA --------------------
  function renderCustomersTable() {
    const canManage = state.user && ["admin", "manager"].includes(state.user.role);
    $("customers-tbody").innerHTML = state.customers
      .map((c) => {
        const typeClass =
          c.customer_type === "Hakeem_Wholesale" ? "pill-gold" : c.customer_type === "Regular" ? "pill-blue" : "pill-green";
        return `
          <tr>
            <td><strong>${esc(c.name)}</strong></td>
            <td><span class="status-pill ${typeClass}">${esc(c.customer_type)}</span></td>
            <td>${esc(c.phone || "—")}</td>
            <td>${esc(c.address || "—")}</td>
            <td class="num">${fmtRs(c.credit_limit)}</td>
            <td class="num ${c.khata_balance > 0 ? "badge-red" : ""}"><strong>${fmtRs(c.khata_balance)}</strong></td>
            <td>
              <div class="btn-group">
                ${canManage && c.khata_balance > 0 ? `<button class="btn btn-primary btn-xs" data-recv-cust="${c.id}">Receive Payment</button>` : ""}
                ${c.khata_balance > 0 ? `<button class="btn btn-success btn-xs" data-wa-khata="${c.id}">📲 WA Reminder</button>` : ""}
              </div>
            </td>
          </tr>`;
      })
      .join("");
  }


  // -------------------- CANVAS PNG IMAGE GENERATOR FOR WHATSAPP --------------------
  function buildReportCanvas(title, subtitle, lines, footer) {
    const width = 760;
    const pad = 34;
    const lineH = 30;
    const height = Math.max(360, 175 + lines.length * lineH + 75);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    // Dark emerald branded card background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#0b1713");
    bgGrad.addColorStop(1, "#0f241d");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Outer border
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, width - 24, height - 24);

    // Header bar
    ctx.fillStyle = "#10b981";
    ctx.fillRect(28, 28, width - 56, 86);
    ctx.fillStyle = "#041c13";
    ctx.font = "bold 28px Segoe UI, Arial, sans-serif";
    ctx.fillText(title, pad + 14, 68);
    ctx.font = "16px Segoe UI, Arial, sans-serif";
    ctx.fillText(subtitle, pad + 14, 96);

    // Lines
    let y = 152;
    lines.forEach((ln) => {
      if (ln.type === "divider") {
        ctx.strokeStyle = "rgba(167, 243, 208, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pad, y - 10);
        ctx.lineTo(width - pad, y - 10);
        ctx.stroke();
        y += 12;
        return;
      }
      ctx.font = ln.bold ? "bold 20px Segoe UI, Arial, sans-serif" : "18px Segoe UI, Arial, sans-serif";
      ctx.fillStyle = ln.color || (ln.bold ? "#ffffff" : "#d1fae5");
      ctx.fillText(String(ln.left || ""), pad, y);
      if (ln.right !== undefined && ln.right !== "") {
        ctx.textAlign = "right";
        ctx.fillStyle = ln.rightColor || ln.color || (ln.bold ? "#fcd34d" : "#a7f3d0");
        ctx.fillText(String(ln.right), width - pad, y);
        ctx.textAlign = "left";
      }
      y += lineH;
    });

    // Footer
    ctx.fillStyle = "#8fa99e";
    ctx.font = "14px Segoe UI, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(footer || "Powered by Nexora Pansaar v3.0", width / 2, height - 30);
    ctx.textAlign = "left";
    return canvas;
  }

  function buildWhatsAppBillUrl(sale) {
    const s = sale || state.activeReceiptSale;
    const rawPhone = (s && s.customer_phone) ? String(s.customer_phone).replace(/\D/g, "") : "";
    const normPhone = rawPhone.startsWith("0") ? "92" + rawPhone.slice(1) : rawPhone;
    const shop = state.settings.shop_name || (s && s.branch_name) || "Nexora Pansaar";
    const text = s
      ? `${shop}\nInvoice: ${s.invoice_no}\nCustomer: ${s.customer_name || "Walk-in"}\nTotal Bill: ${fmtRs(s.grand_total)}\nPaid: ${fmtRs(s.paid_amount)}${s.balance_due > 0 ? `\nBalance Due: ${fmtRs(s.balance_due)}` : ""}\nThank you!`
      : `${shop} — Receipt`;
    const enc = encodeURIComponent(text);
    return normPhone ? `https://wa.me/${normPhone}?text=${enc}` : `https://wa.me/?text=${enc}`;
  }

  async function shareCanvasAsWhatsAppImage(canvas, filename, downloadOnly = false) {
    const dataUrl = canvas.toDataURL("image/png");
    const base64Data = dataUrl.split(",")[1];
    const capPlugins = (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;

    // 1. Native Android APK (Capacitor Filesystem + Share plugins) — opens WhatsApp / Share Sheet WITH actual white PNG image!
    if (capPlugins && capPlugins.Filesystem && (downloadOnly || capPlugins.Share)) {
      try {
        const dir = downloadOnly ? "DOCUMENTS" : "CACHE";
        const written = await capPlugins.Filesystem.writeFile({
          path: filename,
          data: base64Data,
          directory: dir,
        });
        if (downloadOnly) {
          toast(`Bill image saved in Documents: ${filename}`);
          return;
        }
        if (capPlugins.Share && written && written.uri) {
          await capPlugins.Share.share({
            title: filename.replace(/\.png$/i, ""),
            text: `${state.settings.shop_name || "Nexora Pansaar"} — Bill ${filename.replace(/\.png$/i, "")}`,
            files: [written.uri],
            dialogTitle: "Send Bill Image on WhatsApp",
          });
          return;
        }
      } catch (capErr) {
        // If user cancelled share sheet, don't fallback
        if (capErr && /cancel/i.test(String(capErr.message || capErr))) return;
      }
    }

    // 2. Web Share API (Mobile Chrome / Safari)
    return new Promise((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return resolve();
        const file = new File([blob], filename, { type: "image/png" });

        if (!downloadOnly && navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: filename.replace(/\.png$/i, ""),
            });
            toast("Image shared! Choose WhatsApp from the menu.");
            return resolve();
          } catch (_) {}
        }

        // 3. Desktop / Fallback: download PNG + actually open WhatsApp!
        try {
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        } catch (_) {}

        if (downloadOnly) {
          toast(`Saved image: ${filename}`);
        } else {
          const waUrl = buildWhatsAppBillUrl(state.activeReceiptSale);
          toast(`Opening WhatsApp... (${filename} saved)`);
          const w = window.open(waUrl, "_blank");
          if (!w) window.location.href = waUrl;
        }
        resolve();
      }, "image/png");
    });
  }

  function buildReceiptCanvas(sale) {
    // Crisp 2x DPI White-Page Thermal Receipt matching 80mm layout for WhatsApp image sharing
    const scale = 2;
    const W = 400;
    const padX = 24;
    const contentW = W - padX * 2;
    const mono = '"Courier New", Courier, monospace';
    const urduFont = '15px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Segoe UI", sans-serif';

    const shopName = state.settings.shop_name || sale.branch_name || "Nexora Pansaar";
    const shopUrdu = state.settings.shop_urdu_name || "";
    const shopAddr = state.settings.shop_address || sale.branch_address || "";
    const shopPhone = state.settings.shop_phone || sale.branch_phone || "";
    const footerMsg = state.settings.receipt_footer || "Shukriya! Allah aapko shifa ata farmaye.";
    const dt = sale.created_at ? new Date(sale.created_at).toLocaleString() : new Date().toLocaleString();

    // Pre-calculate exact height dynamically
    const items = sale.items || [];
    let H = 36; // top padding
    H += 26; // shop name
    if (shopUrdu) H += 26;
    if (shopAddr) H += 20;
    if (shopPhone) H += 20;
    H += 18; // divider
    H += 4 * 21; // Inv, Date, Cashier, Customer
    H += 18; // divider
    items.forEach((it) => {
      H += 22; // item name + price
      if (it.urdu_name) H += 22;
      H += 20; // qty @ rate
      H += 6;
    });
    H += 16; // divider
    H += 24; // Subtotal
    if (sale.grinding_mixing_fee > 0) H += 22;
    if (sale.tax_total > 0) H += 22;
    if (sale.discount > 0) H += 22;
    H += 26; // CURRENT BILL
    if (sale.previous_balance > 0) H += 48; // Prev bal + Total Payable
    H += 24; // Paid
    if (sale.balance_due > 0) H += 24;
    if (sale.change_amount > 0) H += 22;
    if (sale.note) H += 38;
    H += 22; // divider
    H += 22; // footer line 1
    H += 22; // powered by
    H += 28; // bottom padding

    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // Subtle dark outer frame + crisp pure white rounded receipt card
    ctx.fillStyle = "#0d1512";
    ctx.fillRect(0, 0, W, H);
    const cardM = 10;
    const r = 12;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cardM + r, cardM);
    ctx.lineTo(W - cardM - r, cardM);
    ctx.quadraticCurveTo(W - cardM, cardM, W - cardM, cardM + r);
    ctx.lineTo(W - cardM, H - cardM - r);
    ctx.quadraticCurveTo(W - cardM, H - cardM, W - cardM - r, H - cardM);
    ctx.lineTo(cardM + r, H - cardM);
    ctx.quadraticCurveTo(cardM, H - cardM, cardM, H - cardM - r);
    ctx.lineTo(cardM, cardM + r);
    ctx.quadraticCurveTo(cardM, cardM, cardM + r, cardM);
    ctx.closePath();
    ctx.fill();

    const drawDash = (yPos) => {
      ctx.save();
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padX, yPos);
      ctx.lineTo(W - padX, yPos);
      ctx.stroke();
      ctx.restore();
    };

    let y = 40;
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.font = `700 17px ${mono}`;
    ctx.fillText(shopName, W / 2, y, contentW);
    y += 24;

    if (shopUrdu) {
      ctx.font = urduFont;
      ctx.fillText(shopUrdu, W / 2, y, contentW);
      y += 24;
    }
    ctx.font = `400 12px ${mono}`;
    ctx.fillStyle = "#1f2937";
    if (shopAddr) {
      ctx.fillText(shopAddr, W / 2, y, contentW);
      y += 18;
    }
    if (shopPhone) {
      ctx.fillText(shopPhone, W / 2, y, contentW);
      y += 18;
    }

    y += 6;
    drawDash(y);
    y += 20;

    // Meta lines
    ctx.textAlign = "left";
    ctx.fillStyle = "#000000";
    const drawMeta = (label, val) => {
      ctx.font = `700 13px ${mono}`;
      ctx.fillText(label, padX, y);
      const lw = ctx.measureText(label + " ").width;
      ctx.font = `400 13px ${mono}`;
      ctx.fillText(String(val || ""), padX + lw, y, contentW - lw);
      y += 20;
    };
    drawMeta("Inv:", sale.invoice_no);
    drawMeta("Date:", dt);
    drawMeta("Cashier:", sale.cashier_name);
    drawMeta("Customer:", sale.customer_name || "Walk-in Customer");

    y += 4;
    drawDash(y);
    y += 20;

    // Items
    items.forEach((it) => {
      ctx.textAlign = "left";
      ctx.fillStyle = "#000000";
      ctx.font = `700 13px ${mono}`;
      ctx.fillText(String(it.product_name || ""), padX, y, contentW - 95);
      ctx.textAlign = "right";
      ctx.font = `400 13px ${mono}`;
      ctx.fillText(fmtRs(it.line_total), W - padX, y);
      y += 20;

      if (it.urdu_name) {
        ctx.textAlign = "right";
        ctx.font = urduFont;
        ctx.fillStyle = "#111827";
        ctx.fillText(it.urdu_name, W - padX - 80, y, contentW - 80);
        y += 20;
      }
      ctx.textAlign = "left";
      ctx.font = `400 11px ${mono}`;
      ctx.fillStyle = "#374151";
      ctx.fillText(`${it.unit_label || it.qty} @ ${fmtRs(it.unit_price)}`, padX, y, contentW);
      y += 20;
    });

    y += 2;
    drawDash(y);
    y += 20;

    // Totals
    const drawTotalRow = (label, val, bold = false) => {
      ctx.fillStyle = "#000000";
      ctx.font = `${bold ? "700" : "400"} 13.5px ${mono}`;
      ctx.textAlign = "left";
      ctx.fillText(label, padX, y);
      ctx.textAlign = "right";
      ctx.fillText(val, W - padX, y);
      y += bold ? 24 : 21;
    };

    drawTotalRow("Subtotal", fmtRs(sale.subtotal));
    if (sale.grinding_mixing_fee > 0) drawTotalRow("Grinding / Mixing", fmtRs(sale.grinding_mixing_fee));
    if (sale.tax_total > 0) drawTotalRow("Tax", fmtRs(sale.tax_total));
    if (sale.discount > 0) drawTotalRow("Discount", `-${fmtRs(sale.discount)}`);
    drawTotalRow("CURRENT BILL", fmtRs(sale.grand_total), true);
    if (sale.previous_balance > 0) {
      drawTotalRow("Previous Balance Due", fmtRs(sale.previous_balance));
      drawTotalRow("TOTAL PAYABLE", fmtRs(sale.grand_total + sale.previous_balance), true);
    }
    drawTotalRow(`Paid (${sale.payment_method || "Cash"})`, fmtRs(sale.paid_amount));
    if (sale.balance_due > 0) drawTotalRow("BALANCE DUE", fmtRs(sale.balance_due), true);
    if (sale.change_amount > 0) drawTotalRow("Change Return", fmtRs(sale.change_amount));

    if (sale.note) {
      y += 4;
      drawDash(y);
      y += 18;
      ctx.textAlign = "left";
      ctx.fillStyle = "#111827";
      ctx.font = `700 12px ${mono}`;
      ctx.fillText(`Note: ${sale.note}`, padX, y, contentW);
      y += 18;
    }

    y += 4;
    drawDash(y);
    y += 20;

    ctx.textAlign = "center";
    ctx.fillStyle = "#111827";
    ctx.font = `400 12px ${mono}`;
    ctx.fillText(footerMsg, W / 2, y, contentW);
    y += 19;
    ctx.font = `700 12px ${mono}`;
    ctx.fillText("Powered by Nexora Pansaar v3.0", W / 2, y, contentW);

    return canvas;
  }

  // -------------------- DEDICATED BALANCE DUE LEDGER --------------------
  function renderBalancesTable() {
    const q = ($("bal-search-input")?.value || "").trim().toLowerCase();
    const owing = state.customers.filter((c) => {
      if (Number(c.khata_balance || 0) <= 0) return false;
      if (!q) return true;
      return `${c.name} ${c.phone} ${c.address}`.toLowerCase().includes(q);
    });
    const totalDue = owing.reduce((acc, c) => acc + Number(c.khata_balance || 0), 0);
    if ($("bal-kpi-total")) $("bal-kpi-total").textContent = fmtRs(totalDue);
    if ($("bal-kpi-count")) $("bal-kpi-count").textContent = String(owing.length);

    $("balances-tbody").innerHTML = owing.length
      ? owing
          .map(
            (c) => `
          <tr>
            <td><strong>${esc(c.name)}</strong></td>
            <td><span class="status-pill pill-gold">${esc(c.customer_type)}</span></td>
            <td>${esc(c.phone || "—")}</td>
            <td>${esc(c.address || "—")}</td>
            <td class="num">${fmtRs(c.credit_limit)}</td>
            <td class="num badge-red"><strong>${fmtRs(c.khata_balance)}</strong></td>
            <td>
              <div class="btn-group">
                <button class="btn btn-primary btn-xs" data-bal-pay="${c.id}">Receive Payment</button>
                <button class="btn btn-secondary btn-xs" data-bal-bill="${c.id}">🧾 New Bill (+Bal)</button>
                <button class="btn btn-success btn-xs" data-bal-wa-img="${c.id}">📲 Reminder Image</button>
              </div>
            </td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="7" class="muted" style="text-align:center;padding:24px;">All customer accounts are settled! No pending balances.</td></tr>`;
  }

  // -------------------- TAB 7: SALES & RETURNS --------------------
  function renderSalesTable() {
    const canReturn = state.user && ["admin", "manager"].includes(state.user.role);
    $("sales-tbody").innerHTML = state.sales
      .map(
        (s) => `
        <tr>
          <td><strong>${esc(s.invoice_no)}</strong></td>
          <td>${s.created_at ? new Date(s.created_at).toLocaleString() : ""}</td>
          <td>${esc(s.cashier_name)}<br/><small class="muted">${esc(s.branch_name)}</small></td>
          <td>${esc(s.customer_name)}</td>
          <td>${esc(s.payment_method)}</td>
          <td class="num">${fmtRs(s.grinding_mixing_fee)}</td>
          <td class="num"><strong>${fmtRs(s.grand_total)}</strong></td>
          <td><span class="status-pill ${s.status === "completed" ? "pill-green" : "pill-red"}">${esc(s.status)}</span></td>
          <td>
            <div class="btn-group">
              <button class="btn btn-secondary btn-xs" data-reprint-sale="${s.id}">🖨️ Print / WA</button>
              ${canReturn && s.status === "completed" ? `<button class="btn btn-danger btn-xs" data-return-sale="${s.id}">↩ Return</button>` : ""}
            </div>
          </td>
        </tr>`
      )
      .join("");
  }

  // -------------------- TAB 8: REPORTS, PROFIT CALCULATOR, EXPIRY & EXCEL --------------------
  function renderDashboard() {
    const d = state.dashboard;
    if (!d) return;
    $("kpi-revenue").textContent = fmtRs(d.total_revenue);
    $("kpi-profit").textContent = fmtRs(d.net_profit);
    $("kpi-khata").textContent = fmtRs(d.customer_khata_receivable);
    $("kpi-payable").textContent = fmtRs(d.supplier_payable);
    $("kpi-low-stock").textContent = String(d.low_stock_count);
    $("kpi-slow-stock").textContent = String(d.slow_stock_count || 0);
    $("kpi-expiring").textContent = String(d.expiring_count);
    if ($("slow-days-label")) $("slow-days-label").textContent = String(d.slow_stock_days || 30);

    $("expiry-alerts-tbody").innerHTML = d.expiry_alerts.length
      ? d.expiry_alerts
          .map(
            (a) => `
          <tr>
            <td><strong>${esc(a.name)}</strong> <span class="urdu">${esc(a.urdu_name)}</span></td>
            <td>${esc(a.batch_no || "—")}</td>
            <td>${esc(a.rack_location || "—")}</td>
            <td class="num">${fmtQty(a.stock_qty)} ${esc(a.unit)}</td>
            <td>${esc(a.expiry_date)}</td>
            <td><span class="status-pill ${a.status === "expired" ? "pill-red" : "pill-gold"}">${a.status === "expired" ? `EXPIRED (${Math.abs(a.days_to_expiry)}d ago)` : `In ${a.days_to_expiry} days`}</span></td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="6" class="muted" style="text-align:center;">No batches expiring within 60 days.</td></tr>`;

    $("low-stock-alerts-tbody").innerHTML = (d.low_stock_alerts || []).length
      ? d.low_stock_alerts
          .map(
            (a) => `
          <tr>
            <td><strong>${esc(a.name)}</strong> <span class="urdu">${esc(a.urdu_name)}</span></td>
            <td>${esc(a.rack_location || "—")}</td>
            <td class="num badge-red"><strong>${fmtQty(a.stock_qty)} ${esc(a.unit)}</strong></td>
            <td class="num">${fmtQty(a.low_stock_alert)} ${esc(a.unit)}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4" class="muted" style="text-align:center;">All items are above minimum stock levels.</td></tr>`;

    $("slow-stock-alerts-tbody").innerHTML = (d.slow_stock_alerts || []).length
      ? d.slow_stock_alerts
          .map(
            (a) => `
          <tr>
            <td><strong>${esc(a.name)}</strong> <span class="urdu">${esc(a.urdu_name)}</span></td>
            <td>${esc(a.rack_location || "—")}</td>
            <td class="num">${fmtQty(a.stock_qty)} ${esc(a.unit)}</td>
            <td><span class="status-pill pill-gold">${a.days_since_last_sale !== null ? `${a.days_since_last_sale} days ago` : "Never Sold"}</span></td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4" class="muted" style="text-align:center;">No slow-moving stock detected.</td></tr>`;
  }

  async function runProductSalesReport() {
    const params = new URLSearchParams();
    const q = $("rep-prod-q").value.trim();
    const cat = $("rep-prod-cat").value;
    const period = $("rep-prod-period").value;
    if (q) params.set("q", q);
    if (cat) params.set("category", cat);
    params.set("period", period);
    if (period === "custom") {
      if ($("rep-start-date").value) params.set("start_date", $("rep-start-date").value);
      if ($("rep-end-date").value) params.set("end_date", $("rep-end-date").value);
    }

    const rep = await api(`/api/reports/product-sales?${params.toString()}`);
    state.lastProdReport = rep;
    $("rep-tot-qty").textContent = fmtQty(rep.totals.qty_sold);
    $("rep-tot-sales").textContent = fmtRs(rep.totals.total_sales);
    $("rep-tot-cost").textContent = fmtRs(rep.totals.total_cost);
    $("rep-tot-profit").textContent = fmtRs(rep.totals.total_profit);
    $("rep-tot-margin").textContent = `${rep.totals.margin_pct}%`;

    $("rep-prod-tbody").innerHTML = rep.products.length
      ? rep.products
          .map(
            (r) => `
          <tr>
            <td><strong>${esc(r.name)}</strong> <span class="urdu">${esc(r.urdu_name)}</span></td>
            <td>${esc(r.category)}</td>
            <td class="num">${fmtQty(r.qty_sold)} ${esc(r.unit)}</td>
            <td class="num">${r.bills_count}</td>
            <td class="num">${fmtRs(r.total_sales)}</td>
            <td class="num">${fmtRs(r.total_cost)}</td>
            <td class="num badge-green"><strong>${fmtRs(r.profit)}</strong></td>
            <td class="num">${r.margin_pct}%</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="8" class="muted" style="text-align:center;">No completed sales found for this filter.</td></tr>`;
  }

  function renderExpensesTable() {
    $("expenses-tbody").innerHTML = state.expenses
      .map(
        (e) => `
        <tr>
          <td>${e.created_at ? new Date(e.created_at).toLocaleDateString() : ""}</td>
          <td>${esc(e.category)}</td>
          <td class="num"><strong>${fmtRs(e.amount)}</strong></td>
          <td>${esc(e.note)}</td>
          <td><button class="btn btn-danger btn-xs" data-del-exp="${e.id}">✕</button></td>
        </tr>`
      )
      .join("");
  }

  function renderAuditLogs() {
    $("audit-tbody").innerHTML = state.auditLogs
      .map(
        (l) => `
        <tr>
          <td><small>${l.created_at ? new Date(l.created_at).toLocaleString() : ""}</small></td>
          <td><strong>${esc(l.actor)}</strong></td>
          <td><span class="status-pill pill-blue">${esc(l.action)}</span></td>
          <td><small>${esc(l.details)}</small></td>
        </tr>`
      )
      .join("");
  }

  async function downloadExcelReport() {
    try {
      const res = await fetch(`${apiBase()}/api/export/excel`, {
        headers: { Authorization: `Bearer ${state.token}` },
      });
      if (!res.ok) throw new Error("Failed to export Excel report.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `NexoraPOS_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast("6-sheet Excel report downloaded!");
    } catch (err) {
      toast(err.message, true);
    }
  }

  // -------------------- TAB 9: STAFF & ROLES --------------------
  function renderStaffTable() {
    $("staff-tbody").innerHTML = state.staff
      .map(
        (u) => `
        <tr>
          <td><strong>${esc(u.username)}</strong></td>
          <td>${esc(u.full_name)}</td>
          <td><span class="status-pill ${u.role === "admin" ? "pill-gold" : u.role === "manager" ? "pill-blue" : "pill-green"}">${esc(u.role)}</span></td>
          <td>${esc(u.branch_name || "All")}</td>
          <td><span class="status-pill ${u.is_active ? "pill-green" : "pill-red"}">${u.is_active ? "Active" : "Disabled"}</span></td>
          <td>
            ${
              u.id === state.user.id
                ? `<span class="muted">Current Admin</span>`
                : `<button class="btn btn-secondary btn-xs" data-toggle-staff="${u.id}">${u.is_active ? "Disable" : "Enable"}</button>`
            }
          </td>
        </tr>`
      )
      .join("");
  }

  // -------------------- EVENT BINDINGS --------------------
  function bindEvents() {

    $("open-store-settings-btn")?.addEventListener("click", openStoreSettingsModal);
    $("store-settings-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        state.settings = await api("/api/settings", {
          method: "PUT",
          body: JSON.stringify({
            shop_name: $("ss-shop-name").value.trim(),
            shop_urdu_name: $("ss-shop-urdu").value.trim(),
            shop_address: $("ss-shop-address").value.trim(),
            shop_phone: $("ss-shop-phone").value.trim(),
            receipt_footer: $("ss-footer").value.trim(),
            slow_stock_days: parseInt($("ss-slow-days").value, 10) || 30,
            sync_email: $("ss-sync-email")?.value.trim() || "",
            sync_cloud_url: $("ss-sync-url")?.value.trim() || "",
          }),
        });
        applyStoreSettingsUI();
        closeModal("store-settings-modal");
        toast("Shop Name & Settings saved!");
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Login form
    if ($("login-server-url")) $("login-server-url").value = state.serverUrl;
    $("login-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      $("login-error").classList.add("hidden");
      const rawUrl = $("login-server-url").value.trim().replace(/\/+$/, "");
      state.serverUrl = rawUrl;
      window.__safeStorage.setItem("pansaar_server_url", rawUrl);

      try {
        const data = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            username: $("login-username").value.trim(),
            password: $("login-password").value,
          }),
        });
        state.token = data.access_token;
        window.__safeStorage.setItem("pansaar_token", state.token);
        $("login-password").value = "";
        await bootstrapApp();
      } catch (err) {
        $("login-error").textContent = err.message;
        $("login-error").classList.remove("hidden");
      }
    });

    // Logout
    $("logout-btn")?.addEventListener("click", async () => {
      try {
        await api("/api/auth/logout", { method: "POST" });
      } catch (_) {}
      handleForceLogout("");
    });

    // Branch selector
    $("active-branch-select")?.addEventListener("change", async (e) => {
      state.activeBranchId = Number(e.target.value);
      state.cart = [];
      await loadProducts();
      renderPOSGrid();
      renderCart();
      toast("Switched active branch.");
    });

    // Tab clicks
    $("tab-nav")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (btn) switchTab(btn.dataset.tab);
    });

    // Modal close buttons
    document.body.addEventListener("click", (e) => {
      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) closeModal(closeBtn.dataset.close);
    });

    // POS Search & Enter barcode add
    $("pos-search-input")?.addEventListener("input", renderPOSGrid);
    $("pos-search-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = $("pos-search-input").value.trim().toLowerCase();
        if (!val) return;
        const exact = state.products.find(
          (p) => p.barcode.toLowerCase() === val || p.sku.toLowerCase() === val
        );
        if (exact) {
          e.preventDefault();
          handleProductClick(exact.id);
          $("pos-search-input").value = "";
          renderPOSGrid();
        }
      }
    });

    // POS category pills & product grid click
    $("pos-cat-pills")?.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-pos-cat]");
      if (!pill) return;
      state.posCategory = pill.dataset.posCat;
      renderPOSCategories();
      renderPOSGrid();
    });

    $("pos-product-grid")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-prod-id]");
      if (card) handleProductClick(Number(card.dataset.prodId));
    });

    // Weight modal events
    $("wm-presets")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-preset-qty]");
      if (!btn || !state.weightModalProduct) return;
      addToCart(state.weightModalProduct, parseFloat(btn.dataset.presetQty), btn.dataset.presetDisp, false);
      closeModal("weight-modal");
    });
    $("wm-weight-input")?.addEventListener("input", updateWeightModalFromWeight);
    $("wm-rupees-input")?.addEventListener("input", updateWeightModalFromRupees);
    $("wm-add-btn")?.addEventListener("click", () => {
      const prod = state.weightModalProduct;
      if (!prod) return;
      const rawW = parseFloat($("wm-weight-input").value);
      if (!rawW || rawW <= 0) {
        toast("Enter a valid weight or Rupee amount.", true);
        return;
      }
      const qtyInUnit = prod.unit === "kg" || prod.unit === "liter" ? rawW / 1000 : rawW;
      addToCart(prod, qtyInUnit, formatWeightDisplay(qtyInUnit, prod.unit, prod.item_type), false);
      closeModal("weight-modal");
    });

    // Cart editing & checkout
    $("pos-cart-items")?.addEventListener("input", (e) => {
      const inp = e.target.closest("[data-cart-idx]");
      if (!inp) return;
      const idx = Number(inp.dataset.cartIdx);
      const val = parseFloat(inp.value);
      if (val > 0 && state.cart[idx]) {
        const capped = Math.min(val, state.cart[idx].max_stock);
        state.cart[idx].qty = Math.round(capped * 10000) / 10000;
        state.cart[idx].unit_label = formatWeightDisplay(
          state.cart[idx].qty,
          state.cart[idx].unit,
          state.cart[idx].item_type
        );
        recalcCartTotals();
      }
    });
    $("pos-cart-items")?.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove-idx]");
      if (!rm) return;
      state.cart.splice(Number(rm.dataset.removeIdx), 1);
      renderCart();
    });
    $("clear-cart-btn")?.addEventListener("click", () => {
      state.cart = [];
      renderCart();
    });
    ["pos-grinding-fee", "pos-discount", "pos-paid-amount"].forEach((id) =>
      $(id).addEventListener("input", recalcCartTotals)
    );
    $("pos-checkout-btn")?.addEventListener("click", completeCheckout);
    $("pos-quick-add-cust-btn")?.addEventListener("click", () => openModal("customer-modal"));

    // Formula POS selector
    $("open-nuskha-pos-btn")?.addEventListener("click", openNuskhaPosModal);
    $("npos-select")?.addEventListener("change", updateNuskhaPosPreview);
    $("npos-multiplier")?.addEventListener("input", updateNuskhaPosPreview);
    $("npos-load-saved-btn")?.addEventListener("click", loadSavedNuskhaToCart);
    $("add-custom-mix-row-btn")?.addEventListener("click", addCustomMixRow);
    $("npos-load-custom-btn")?.addEventListener("click", loadCustomMixToCart);

    // Receipt print & WA
    $("receipt-print-btn")?.addEventListener("click", () => triggerPrint("print-receipt"));
    $("receipt-wa-btn")?.addEventListener("click", shareReceiptWhatsApp);

    // Barcode print
    $("bc-refresh-btn")?.addEventListener("click", renderBarcodeStickers);
    $("bc-copies")?.addEventListener("input", renderBarcodeStickers);
    $("bc-print-btn")?.addEventListener("click", () => triggerPrint("print-barcode"));

    // Formula jar label print
    $("nuskha-label-print-btn")?.addEventListener("click", () => triggerPrint("print-nuskha"));

    // Keyboard shortcuts: F2, F4, F6, F8
    document.addEventListener("keydown", (e) => {
      if ($("login-overlay") && $("login-overlay").classList.contains("hidden") === false) return;
      if (e.key === "F2") {
        e.preventDefault();
        switchTab("pos");
        $("pos-search-input").focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        state.cart = [];
        renderCart();
      } else if (e.key === "F6") {
        e.preventDefault();
        openNuskhaPosModal();
      } else if (e.key === "F8") {
        e.preventDefault();
        completeCheckout();
      }
    });

    // Inventory tab events
    $("inv-search-input")?.addEventListener("input", renderInventoryTable);
    $("inv-filter-pills")?.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-filter]");
      if (!pill) return;
      state.invFilter = pill.dataset.filter;
      document.querySelectorAll("#inv-filter-pills .pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderInventoryTable();
    });
    $("open-add-product-btn")?.addEventListener("click", () => openProductModal(null));
    $("inventory-tbody")?.addEventListener("click", async (e) => {
      const bc = e.target.closest("[data-bc-id]");
      if (bc) return openBarcodeModal(Number(bc.dataset.bcId));
      const ed = e.target.closest("[data-edit-prod]");
      if (ed) {
        const prod = state.products.find((p) => p.id === Number(ed.dataset.editProd));
        if (prod) openProductModal(prod);
        return;
      }
      const dl = e.target.closest("[data-del-prod]");
      if (dl && await window.__uiConfirm("Archive this herb/product?")) {
        try {
          await api(`/api/products/${dl.dataset.delProd}`, { method: "DELETE" });
          await loadProducts();
          renderInventoryTable();
          toast("Product archived.");
        } catch (err) {
          toast(err.message, true);
        }
      }
    });

    $("product-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = $("pm-id").value;
      const body = {
        sku: $("pm-sku").value.trim(),
        barcode: $("pm-barcode").value.trim(),
        name: $("pm-name").value.trim(),
        urdu_name: $("pm-urdu").value.trim(),
        alias_names: $("pm-alias").value.trim(),
        category: $("pm-category").value,
        item_type: $("pm-item-type").value,
        unit: $("pm-unit").value,
        rack_location: $("pm-rack").value.trim(),
        brand_or_origin: $("pm-brand").value.trim(),
        batch_no: $("pm-batch").value.trim(),
        expiry_date: $("pm-expiry").value,
        cost_price: parseFloat($("pm-cost").value) || 0,
        sale_price: parseFloat($("pm-sale").value) || 0,
        tax_rate: parseFloat($("pm-tax").value) || 0,
        stock_qty: parseFloat($("pm-stock").value) || 0,
        low_stock_alert: parseFloat($("pm-alert").value) || 1,
        branch_id: Number(state.activeBranchId),
      };
      try {
        if (id) {
          await api(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(body) });
        } else {
          await api("/api/products", { method: "POST", body: JSON.stringify(body) });
        }
        closeModal("product-modal");
        await loadProducts();
        renderInventoryTable();
        renderPOSGrid();
        toast("Product saved.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Formula tab events
    $("open-add-nuskha-btn")?.addEventListener("click", () => openNuskhaFormModal(null));
    $("nf-add-item-btn")?.addEventListener("click", () => addNuskhaFormItemRow(null));
    $("nuskha-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = $("nf-id").value;
      const items = [];
      document.querySelectorAll("#nf-items-container .dyn-row").forEach((r) => {
        const pid = Number(r.querySelector(".nf-item-prod").value);
        const qty = parseFloat(r.querySelector(".nf-item-qty").value);
        const lbl = r.querySelector(".nf-item-lbl").value.trim();
        if (pid && qty > 0) items.push({ product_id: pid, qty_in_product_unit: qty, display_weight_label: lbl });
      });
      const body = {
        code: $("nf-code").value.trim(),
        name: $("nf-name").value.trim(),
        urdu_name: $("nf-urdu").value.trim(),
        category: $("nf-category").value,
        default_mixing_fee: parseFloat($("nf-fee").value) || 0,
        instructions: $("nf-instructions").value.trim(),
        items,
      };
      try {
        if (id) {
          await api(`/api/nuskhas/${id}`, { method: "PUT", body: JSON.stringify(body) });
        } else {
          await api("/api/nuskhas", { method: "POST", body: JSON.stringify(body) });
        }
        closeModal("nuskha-form-modal");
        await loadNuskhas();
        renderNuskhaCards();
        toast("Formula formula saved.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("nuskha-cards-grid")?.addEventListener("click", async (e) => {
      const ld = e.target.closest("[data-load-nuskha-pos]");
      if (ld) {
        const n = state.nuskhas.find((x) => x.id === Number(ld.dataset.loadFormulaPos));
        if (!n) return;
        n.items.forEach((it) => {
          const p = state.products.find((pr) => pr.id === it.product_id);
          if (p) addToCart(p, it.qty_in_product_unit, it.display_weight_label, true);
        });
        $("pos-grinding-fee").value = String((parseFloat($("pos-grinding-fee").value) || 0) + n.default_mixing_fee);
        if (n.instructions) $("pos-note").value = `${n.name}: ${n.instructions}`;
        switchTab("pos");
        recalcCartTotals();
        toast(`Loaded '${n.name}' into POS!`);
        return;
      }
      const pr = e.target.closest("[data-print-nuskha]");
      if (pr) return openNuskhaLabelModal(Number(pr.dataset.printFormula));
      const ed = e.target.closest("[data-edit-nuskha]");
      if (ed) {
        const n = state.nuskhas.find((x) => x.id === Number(ed.dataset.editFormula));
        if (n) openNuskhaFormModal(n);
        return;
      }
      const dl = e.target.closest("[data-del-nuskha]");
      if (dl && await window.__uiConfirm("Delete this Formula?")) {
        try {
          await api(`/api/nuskhas/${(dl.dataset.delNuskha || dl.dataset.delFormula)}`, { method: "DELETE" });
          await loadNuskhas();
          renderNuskhaCards();
          toast("Formula removed.");
        } catch (err) {
          toast(err.message, true);
        }
      }
    });

    // Purchases & Suppliers events
    $("open-add-supplier-btn")?.addEventListener("click", () => openModal("supplier-modal"));
    $("supplier-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/suppliers", {
          method: "POST",
          body: JSON.stringify({
            name: $("sup-name").value.trim(),
            company: $("sup-company").value.trim(),
            phone: $("sup-phone").value.trim(),
            specialty: $("sup-specialty").value.trim(),
            payable_balance: parseFloat($("sup-payable").value) || 0,
          }),
        });
        closeModal("supplier-modal");
        $("supplier-form").reset();
        await loadPurchasesAndSuppliers();
        toast("Supplier added.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("suppliers-tbody")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-pay-sup]");
      if (!btn) return;
      const amtStr = await window.__uiPrompt("Enter payment amount (Rs.) to pay supplier:");
      const amt = parseFloat(amtStr);
      if (!amt || amt <= 0) return;
      try {
        await api(`/api/suppliers/${btn.dataset.paySup}/payment`, {
          method: "POST",
          body: JSON.stringify({ amount: amt, note: "Supplier settlement" }),
        });
        await loadPurchasesAndSuppliers();
        toast("Supplier payment recorded.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("open-new-po-btn")?.addEventListener("click", openPoModal);
    $("po-add-row-btn")?.addEventListener("click", addPoItemRow);
    $("po-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const items = [];
      document.querySelectorAll("#po-items-container .po-dyn-row").forEach((r) => {
        const pid = Number(r.querySelector(".po-prod").value);
        const qty = parseFloat(r.querySelector(".po-qty").value);
        const cost = parseFloat(r.querySelector(".po-cost").value);
        const batch = r.querySelector(".po-batch").value.trim();
        const exp = r.querySelector(".po-expiry").value;
        if (pid && qty > 0) items.push({ product_id: pid, qty, unit_cost: cost || 0, batch_no: batch, expiry_date: exp });
      });
      try {
        await api("/api/purchases", {
          method: "POST",
          body: JSON.stringify({
            supplier_id: Number($("po-supplier").value),
            branch_id: Number($("po-branch").value),
            paid_amount: parseFloat($("po-paid").value) || 0,
            note: $("po-note").value.trim(),
            items,
          }),
        });
        closeModal("po-modal");
        await Promise.all([loadProducts(), loadPurchasesAndSuppliers()]);
        toast("Purchase Order received and stock updated!");
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Branches & Transfers events
    $("open-add-branch-btn")?.addEventListener("click", () => openModal("branch-modal"));
    $("branch-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/branches", {
          method: "POST",
          body: JSON.stringify({
            name: $("br-name").value.trim(),
            address: $("br-address").value.trim(),
            phone: $("br-phone").value.trim(),
            tax_number: $("br-tax").value.trim(),
          }),
        });
        closeModal("branch-modal");
        $("branch-form").reset();
        state.settings = await api("/api/settings");
      applyStoreSettingsUI();
      state.branches = await api("/api/branches");
        $("active-branch-select").innerHTML = state.branches.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join("");
        await loadBranchesAndTransfers();
        toast("Branch created.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("open-transfer-btn")?.addEventListener("click", openTransferModal);
    $("transfer-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/transfers", {
          method: "POST",
          body: JSON.stringify({
            from_branch_id: Number($("tr-from").value),
            to_branch_id: Number($("tr-to").value),
            product_id: Number($("tr-product").value),
            qty: parseFloat($("tr-qty").value),
            note: $("tr-note").value.trim(),
          }),
        });
        closeModal("transfer-modal");
        await Promise.all([loadProducts(), loadBranchesAndTransfers()]);
        toast("Stock transferred successfully!");
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Customers & Khata events
    $("open-add-customer-btn")?.addEventListener("click", () => openModal("customer-modal"));
    $("customer-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/customers", {
          method: "POST",
          body: JSON.stringify({
            name: $("cust-name").value.trim(),
            phone: $("cust-phone").value.trim(),
            address: $("cust-address").value.trim(),
            customer_type: $("cust-type").value,
            credit_limit: parseFloat($("cust-limit").value) || 0,
          }),
        });
        closeModal("customer-modal");
        $("customer-form").reset();
        await loadCustomers();
        renderCustomersTable();
        toast("Customer saved.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("customers-tbody")?.addEventListener("click", async (e) => {
      const rv = e.target.closest("[data-recv-cust]");
      if (rv) {
        const amt = parseFloat(await window.__uiPrompt("Enter Khata payment received (Rs.):"));
        if (!amt || amt <= 0) return;
        try {
          await api(`/api/customers/${rv.dataset.recvCust}/payment`, {
            method: "POST",
            body: JSON.stringify({ amount: amt, note: "Credit payment recovery" }),
          });
          await loadCustomers();
          renderCustomersTable();
          toast("Credit payment recorded.");
        } catch (err) {
          toast(err.message, true);
        }
        return;
      }
      const wa = e.target.closest("[data-wa-khata]");
      if (wa) {
        const c = state.customers.find((x) => x.id === Number(wa.dataset.waKhata));
        if (!c) return;
        const msg = `Assalam-o-Alaikum ${c.name},\nFriendly reminder from Main Herbal Store & Apothecary: Your pending Khata balance is *${fmtRs(c.khata_balance)}*. JazakAllah! 🌿`;
        openWhatsApp(c.phone, msg);
      }
    });

    // Sales & Returns events
    $("sales-tbody")?.addEventListener("click", async (e) => {
      const rp = e.target.closest("[data-reprint-sale]");
      if (rp) {
        const s = state.sales.find((x) => x.id === Number(rp.dataset.reprintSale));
        if (s) openReceiptModal(s);
        return;
      }
      const rt = e.target.closest("[data-return-sale]");
      if (rt && await window.__uiConfirm("Return this invoice and restore exact herb weights/units back to branch stock?")) {
        try {
          await api(`/api/sales/${rt.dataset.returnSale}/return`, { method: "POST" });
          await Promise.all([loadSales(), loadProducts(), loadCustomers()]);
          toast("Invoice returned and stock restored!");
        } catch (err) {
          toast(err.message, true);
        }
      }
    });

    // Reports & Profit Calculator events
    $("owner-wa-phone")?.addEventListener("change", (e) => {
      window.__safeStorage.setItem("pansaar_owner_wa", e.target.value.trim());
    });
    $("rep-prod-period")?.addEventListener("change", (e) => {
      const isCustom = e.target.value === "custom";
      $("rep-start-date").classList.toggle("hidden", !isCustom);
      $("rep-end-date").classList.toggle("hidden", !isCustom);
    });
    $("run-prod-report-btn")?.addEventListener("click", () => runProductSalesReport().catch((err) => toast(err.message, true)));
    $("export-excel-btn")?.addEventListener("click", downloadExcelReport);

    $("wa-daily-report-btn")?.addEventListener("click", () => {
      const d = state.dashboard;
      if (!d) return;
      const canvas = buildReportCanvas(
        `${state.settings.shop_name || "Nexora Pansaar"} — Daily Report`,
        `Date: ${new Date().toLocaleDateString()}`,
        [
          { left: "Today Completed Bills", right: String(d.today_bills) },
          { left: "Today Revenue", right: fmtRs(d.today_revenue), bold: true },
          { left: "Today Expenses", right: fmtRs(d.today_expenses) },
          { left: "Today Net Profit", right: fmtRs(d.today_profit), color: "#4ade80", rightColor: "#4ade80", bold: true },
          { type: "divider" },
          { left: "Total Revenue (All Time)", right: fmtRs(d.total_revenue) },
          { left: "Net Profit (All Time)", right: fmtRs(d.net_profit), color: "#4ade80", rightColor: "#4ade80" },
          { left: "Total Balance Due (Receivable)", right: fmtRs(d.customer_khata_receivable), color: "#fcd34d" },
          { left: "Supplier Payable", right: fmtRs(d.supplier_payable) },
          { type: "divider" },
          { left: "Low Stock Alerts", right: String(d.low_stock_count) },
          { left: "Slow Stock Alerts", right: String(d.slow_stock_count || 0) },
          { left: "Expiring / Expired Batches", right: String(d.expiring_count), color: "#f87171" },
        ],
        "Generated by Nexora Pansaar v3.0"
      );
      shareCanvasAsWhatsAppImage(canvas, `NexoraPOS_Daily_Report_${new Date().toISOString().slice(0, 10)}.png`);
    });

    $("wa-product-report-btn")?.addEventListener("click", () => {
      const rep = state.lastProdReport;
      if (!rep) return;
      const lines = [
        { left: "Total Sales", right: fmtRs(rep.totals.total_sales), bold: true },
        { left: "Total Cost", right: fmtRs(rep.totals.total_cost) },
        { left: "Exact Profit", right: `${fmtRs(rep.totals.total_profit)} (${rep.totals.margin_pct}%)`, color: "#4ade80", rightColor: "#4ade80", bold: true },
        { type: "divider" },
        ...rep.products.slice(0, 12).map((p) => ({
          left: `${p.name} (${fmtQty(p.qty_sold)} ${p.unit})`,
          right: `Profit: ${fmtRs(p.profit)}`,
        })),
      ];
      const canvas = buildReportCanvas(
        `${state.settings.shop_name || "Nexora Pansaar"} — Profit Report`,
        `Period: ${rep.period.toUpperCase()}`,
        lines,
        "Generated by Nexora Pansaar v3.0"
      );
      shareCanvasAsWhatsAppImage(canvas, `NexoraPOS_Product_Profit_${new Date().toISOString().slice(0, 10)}.png`);
    });

    $("expense-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/expenses", {
          method: "POST",
          body: JSON.stringify({
            category: $("exp-category").value,
            amount: parseFloat($("exp-amount").value),
            note: $("exp-note").value.trim(),
          }),
        });
        $("exp-amount").value = "";
        $("exp-note").value = "";
        await loadReportsTab();
        toast("Expense recorded.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("expenses-tbody")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-del-exp]");
      if (!btn) return;
      try {
        await api(`/api/expenses/${btn.dataset.delExp}`, { method: "DELETE" });
        await loadReportsTab();
        toast("Expense deleted.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    // Staff events (Admin)
    $("open-add-staff-btn")?.addEventListener("click", () => {
      $("st-branch").innerHTML = state.branches.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join("");
      openModal("staff-modal");
    });
    $("staff-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/users", {
          method: "POST",
          body: JSON.stringify({
            username: $("st-username").value.trim(),
            full_name: $("st-fullname").value.trim(),
            password: $("st-password").value,
            role: $("st-role").value,
            branch_id: Number($("st-branch").value) || null,
          }),
        });
        closeModal("staff-modal");
        $("staff-form").reset();
        await loadStaffTab();
        toast("Staff account created.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("staff-tbody")?.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-toggle-staff]");
      if (!btn) return;
      try {
        await api(`/api/users/${btn.dataset.toggleStaff}/toggle`, { method: "PUT" });
        await loadStaffTab();
        toast("Staff status updated.");
      } catch (err) {
        toast(err.message, true);
      }
    });
  }


    // Safe bindings for v3.0 features
    const safeOn = (id, evt, fn) => { const el = $(id); if (el) el.addEventListener(evt, fn); };

    safeOn("pos-cust-name", "input", () => {
      const m = findTypedCustomer();
      if (m && m.phone && $("pos-cust-phone") && !$("pos-cust-phone").value.trim()) {
        $("pos-cust-phone").value = m.phone;
      }
      recalcCartTotals();
    });
    safeOn("pos-cust-phone", "input", recalcCartTotals);
    safeOn("pos-include-prev-bal", "change", recalcCartTotals);
    safeOn("pos-payment-method", "change", recalcCartTotals);
    safeOn("receipt-download-png-btn", "click", () => shareReceiptWhatsApp(true));
    safeOn("topbar-sync-btn", "click", openStoreSettingsModal);

    // Balance Due tab events
    safeOn("bal-search-input", "input", renderBalancesTable);
    safeOn("balances-tbody", "click", async (e) => {
      const pay = e.target.closest("[data-bal-pay]");
      if (pay) {
        const amt = parseFloat(await window.__uiPrompt("Enter payment received (Rs.):"));
        if (!amt || amt <= 0) return;
        try {
          await api(`/api/customers/${pay.dataset.balPay}/payment`, {
            method: "POST",
            body: JSON.stringify({ amount: amt, note: "Balance recovery" }),
          });
          await loadCustomers();
          renderBalancesTable();
          toast("Payment received and balance updated!");
        } catch (err) {
          toast(err.message, true);
        }
        return;
      }
      const bill = e.target.closest("[data-bal-bill]");
      if (bill) {
        const cObj = state.customers.find((x) => String(x.id) === String(bill.dataset.balBill));
        if (cObj) {
          if ($("pos-cust-name")) $("pos-cust-name").value = cObj.name || "";
          if ($("pos-cust-phone")) $("pos-cust-phone").value = cObj.phone || "";
        }
        if ($("pos-include-prev-bal")) $("pos-include-prev-bal").checked = true;
        switchTab("pos");
        recalcCartTotals();
        toast("Customer selected with previous balance auto-included!");
        return;
      }
      const waImg = e.target.closest("[data-bal-wa-img]");
      if (waImg) {
        const c = state.customers.find((x) => x.id === Number(waImg.dataset.balWaImg));
        if (!c) return;
        const canvas = buildReportCanvas(
          `${state.settings.shop_name || "Nexora Pansaar"}`,
          "Payment Reminder Notice",
          [
            { left: "Customer Name", right: c.name, bold: true },
            { left: "Phone", right: c.phone || "—" },
            { left: "Address", right: c.address || "—" },
            { type: "divider" },
            { left: "Outstanding Balance Due", right: fmtRs(c.khata_balance), color: "#f87171", rightColor: "#f87171", bold: true },
            { type: "divider" },
            { left: "Kindly settle your balance at your convenience.", right: "" },
          ],
          state.settings.receipt_footer || "Thank you for your business!"
        );
        shareCanvasAsWhatsAppImage(canvas, `Balance_Reminder_${c.name.replace(/\W+/g, "_")}.png`);
      }
    });

    safeOn("wa-all-balances-img-btn", "click", () => {
      const owing = state.customers.filter((c) => Number(c.khata_balance || 0) > 0);
      const total = owing.reduce((a, c) => a + Number(c.khata_balance || 0), 0);
      const canvas = buildReportCanvas(
        `${state.settings.shop_name || "Nexora Pansaar"} — Balance Due`,
        `Summary as of ${new Date().toLocaleDateString()}`,
        [
          { left: "Total Balance Due", right: fmtRs(total), color: "#f87171", rightColor: "#f87171", bold: true },
          { left: "Customers Owing", right: String(owing.length) },
          { type: "divider" },
          ...owing.slice(0, 14).map((c) => ({ left: c.name, right: fmtRs(c.khata_balance), rightColor: "#fcd34d" })),
        ],
        "Generated by Nexora Pansaar v3.0"
      );
      shareCanvasAsWhatsAppImage(canvas, `Balance_Due_Summary_${new Date().toISOString().slice(0, 10)}.png`);
    });

    // Excel Product Export & Import
    safeOn("inv-export-excel-btn", "click", async () => {
      try {
        const res = await fetch(`${apiBase()}/api/products/export/excel`);
        if (!res.ok) throw new Error("Export failed.");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "NexoraPOS_Products_Template.xlsx";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("Products Excel file exported!");
      } catch (err) {
        toast(err.message, true);
      }
    });

    safeOn("inv-import-excel-btn", "click", () => {
      const inp = $("inv-excel-file-input");
      if (inp) inp.click();
    });
    safeOn("inv-excel-file-input", "change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch(`${apiBase()}/api/products/import/excel?branch_id=${state.activeBranchId || 1}`, {
          method: "POST",
          body: fd,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Import failed.");
        await loadProducts();
        renderInventoryTable();
        renderPOSGrid();
        toast(`Excel imported: ${data.imported} added, ${data.updated} updated!`);
      } catch (err) {
        toast(err.message, true);
      }
      e.target.value = "";
    });

    // Gmail / Cloud Sync Actions
    safeOn("sync-export-json-btn", "click", async () => {
      try {
        const snap = await api("/api/sync/export");
        const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `NexoraPOS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("Shop backup JSON saved! Store in Google Drive to share across devices.");
      } catch (err) {
        toast(err.message, true);
      }
    });

    safeOn("sync-import-json-btn", "click", () => $("sync-import-json-input")?.click());
    safeOn("sync-import-json-input", "change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const payload = JSON.parse(await file.text());
        const res = await api("/api/sync/import", { method: "POST", body: JSON.stringify(payload) });
        await Promise.all([loadProducts(), loadCustomers()]);
        renderInventoryTable();
        renderPOSGrid();
        toast(`Restored ${res.synced_products} products & ${res.synced_customers} customers!`);
      } catch (err) {
        toast(err.message, true);
      }
      e.target.value = "";
    });

    safeOn("sync-push-btn", "click", async () => {
      const cloudUrl = ($("ss-sync-url")?.value || "").trim();
      const email = ($("ss-sync-email")?.value || "").trim();
      if (!email || !cloudUrl) return toast("Enter your Gmail and Cloud Sync URL first.", true);
      try {
        const snap = await api("/api/sync/export");
        snap.sync_email = email;
        const r = await fetch(cloudUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify({ action: "push", email, data: snap }),
        });
        if (!r.ok) throw new Error("Cloud push failed.");
        toast(`Synced to Gmail cloud (${email})!`);
      } catch (err) {
        toast(`Cloud sync note: ${err.message}`, true);
      }
    });

    safeOn("sync-pull-btn", "click", async () => {
      const cloudUrl = ($("ss-sync-url")?.value || "").trim();
      const email = ($("ss-sync-email")?.value || "").trim();
      if (!email || !cloudUrl) return toast("Enter your Gmail and Cloud Sync URL first.", true);
      try {
        const r = await fetch(`${cloudUrl}?action=pull&email=${encodeURIComponent(email)}`);
        const payload = await r.json();
        const data = payload.data || payload;
        const res = await api("/api/sync/import", { method: "POST", body: JSON.stringify(data) });
        await Promise.all([loadProducts(), loadCustomers()]);
        renderPOSGrid();
        toast(`Pulled ${res.synced_products} products & ${res.synced_customers} customers from Gmail cloud!`);
      } catch (err) {
        toast(`Cloud pull note: ${err.message}`, true);
      }
    });

  // -------------------- INIT --------------------
  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    bootstrapApp();
  });

  // ==================== NEXORA PANSAAR v3.0 EXTENSIONS ====================
  // A. HOLD / PARK BILLS
  const HELD_KEY = "nexora_pansaar_held_bills";
  function getHeldBills() {
    try { return JSON.parse(window.__safeStorage.getItem(HELD_KEY) || "[]"); } catch (_) { return []; }
  }
  function saveHeldBills(list) {
    try { window.__safeStorage.setItem(HELD_KEY, JSON.stringify(list)); } catch (_) {}
    updateHeldBillsBadge();
  }
  function updateHeldBillsBadge() {
    const el = $("held-bills-count");
    if (el) el.textContent = String(getHeldBills().length);
  }
  function holdCurrentBill() {
    if (!state.cart || !state.cart.length) {
      toast("Cart khali hai — hold karne ke liye kam az kam 1 item add karein.", true);
      return;
    }
    const typedName = ($("pos-cust-name")?.value || "").trim();
    const typedPhone = ($("pos-cust-phone")?.value || "").trim();
    const custObj = findTypedCustomer();
    const subtotal = state.cart.reduce((a, it) => a + Number(it.line_total || it.qty * it.unit_price || 0), 0);
    const fee = parseFloat($("pos-grinding-fee")?.value || "0") || 0;
    const disc = parseFloat($("pos-discount")?.value || "0") || 0;
    const total = Math.max(0, subtotal + fee - disc);
    const held = getHeldBills();
    held.unshift({
      id: Date.now(),
      savedAt: new Date().toLocaleTimeString(),
      customerId: custObj ? custObj.id : "",
      customerName: typedName || (custObj ? custObj.name : "Walk-in Customer"),
      customerPhone: typedPhone || (custObj ? custObj.phone : ""),
      grindingFee: fee,
      discount: disc,
      note: $("pos-note")?.value || "",
      paymentMethod: $("pos-payment-method")?.value || "Cash",
      cart: JSON.parse(JSON.stringify(state.cart)),
      total: Number(total.toFixed(2)),
    });
    saveHeldBills(held);
    state.cart = [];
    if ($("pos-grinding-fee")) $("pos-grinding-fee").value = "0";
    if ($("pos-discount")) $("pos-discount").value = "0";
    if ($("pos-note")) $("pos-note").value = "";
    if ($("pos-paid-amount")) $("pos-paid-amount").value = "";
    renderCart();
    toast("Bill hold kar diya gaya! Ab agle customer ka bill banayein.");
  }
  function openHeldBillsModal() {
    const held = getHeldBills();
    const box = $("held-bills-list");
    if (!box) return;
    if (!held.length) {
      box.innerHTML = `<p class="muted" style="text-align:center;padding:24px;">Koi bill hold par nahi hai.</p>`;
    } else {
      box.innerHTML = held
        .map(
          (hb) => `
          <div class="held-bill-row">
            <div>
              <strong>${esc(hb.customerName)}</strong>
              <div class="muted" style="font-size:12px;">${hb.cart.length} item(s) • ${esc(hb.savedAt)} • <strong style="color:#4ade80;">${fmtRs(hb.total)}</strong></div>
            </div>
            <div class="btn-group">
              <button class="btn btn-primary btn-xs" data-resume-held="${hb.id}">▶ Resume</button>
              <button class="btn btn-danger btn-xs" data-del-held="${hb.id}">🗑</button>
            </div>
          </div>`
        )
        .join("");
    }
    openModal("held-bills-modal");
  }
  function resumeHeldBill(id) {
    const held = getHeldBills();
    const idx = held.findIndex((x) => x.id === Number(id));
    if (idx === -1) return;
    const hb = held[idx];
    held.splice(idx, 1);
    saveHeldBills(held);
    state.cart = hb.cart || [];
    if ($("pos-cust-name")) $("pos-cust-name").value = hb.customerName && hb.customerName !== "Walk-in Customer" ? hb.customerName : "";
    if ($("pos-cust-phone")) $("pos-cust-phone").value = hb.customerPhone || "";
    if ($("pos-grinding-fee")) $("pos-grinding-fee").value = String(hb.grindingFee || 0);
    if ($("pos-discount")) $("pos-discount").value = String(hb.discount || 0);
    if ($("pos-note")) $("pos-note").value = hb.note || "";
    if ($("pos-payment-method") && hb.paymentMethod) $("pos-payment-method").value = hb.paymentMethod;
    closeModal("held-bills-modal");
    switchTab("pos");
    renderCart();
    toast(`Held bill (${hb.customerName}) wapas load ho gaya!`);
  }

  // B. DAILY SHIFT / CASH CLOSING (Z-REPORT)
  state.activeShift = null;
  state.shiftsHistory = [];

  async function loadShiftData() {
    try {
      const bq = state.activeBranchId ? `?branch_id=${state.activeBranchId}` : "";
      const [cur, hist] = await Promise.all([
        api(`/api/shifts/current${bq}`),
        api(`/api/shifts${bq}`),
      ]);
      state.activeShift = cur.active_shift || null;
      state.shiftsHistory = Array.isArray(hist) ? hist : [];
      renderShiftPanel();
    } catch (err) {
      toast(err.message, true);
    }
  }

  function renderShiftPanel() {
    const openCard = $("shift-open-card");
    const activeCard = $("shift-active-card");
    if (!openCard || !activeCard) return;

    const sh = state.activeShift;
    if (sh) {
      openCard.classList.add("hidden");
      activeCard.classList.remove("hidden");
      $("sh-opening").textContent = fmtRs(sh.opening_cash);
      $("sh-cash-sales").textContent = fmtRs(sh.cash_sales);
      $("sh-other-sales").textContent = fmtRs(sh.other_sales);
      $("sh-expenses").textContent = fmtRs(sh.cash_expenses);
      $("sh-expected").textContent = fmtRs(sh.expected_cash);
      $("sh-meta-badge").textContent = `Open since ${sh.opened_at ? new Date(sh.opened_at).toLocaleTimeString() : ""} (${sh.bills_count || 0} bills)`;
      updateShiftDiffPreview();
    } else {
      openCard.classList.remove("hidden");
      activeCard.classList.add("hidden");
    }

    const tbody = $("shifts-history-tbody");
    if (tbody) {
      tbody.innerHTML = state.shiftsHistory.length
        ? state.shiftsHistory
            .map((h) => {
              const diff = Number(h.difference || 0);
              const diffCls = diff === 0 ? "" : diff > 0 ? "style='color:#4ade80;'" : "style='color:#f87171;'";
              return `
                <tr>
                  <td><strong>#${h.id}</strong> <span class="status-pill ${h.status === "open" ? "pill-green" : "pill-gold"}">${esc(h.status)}</span></td>
                  <td><small>${h.opened_at ? new Date(h.opened_at).toLocaleString() : ""}${h.closed_at ? "<br/>→ " + new Date(h.closed_at).toLocaleString() : ""}</small></td>
                  <td class="num">${fmtRs(h.opening_cash)}</td>
                  <td class="num">${fmtRs(h.cash_sales)}</td>
                  <td class="num">${fmtRs(h.cash_expenses)}</td>
                  <td class="num"><strong>${fmtRs(h.expected_cash)}</strong></td>
                  <td class="num">${h.status === "closed" ? fmtRs(h.actual_cash) : "—"}</td>
                  <td class="num" ${diffCls}><strong>${h.status === "closed" ? (diff >= 0 ? "+" : "") + fmtRs(diff) : "—"}</strong></td>
                  <td><button class="btn btn-secondary btn-xs" data-zreport-id="${h.id}">📲 Z-Report Image</button></td>
                </tr>`;
            })
            .join("")
        : `<tr><td colspan="9" class="muted" style="text-align:center;padding:20px;">Abhi tak koi shift record nahi.</td></tr>`;
    }
  }

  function updateShiftDiffPreview() {
    const sh = state.activeShift;
    const prev = $("sh-diff-preview");
    if (!sh || !prev) return;
    const actual = parseFloat($("shift-actual-cash")?.value || "");
    if (isNaN(actual)) {
      prev.textContent = "Actual cash darj karein...";
      prev.style.color = "#94a3b8";
      return;
    }
    const diff = Number((actual - Number(sh.expected_cash || 0)).toFixed(2));
    if (diff === 0) {
      prev.textContent = "Rs. 0 (Exact Match ✅)";
      prev.style.color = "#4ade80";
    } else if (diff > 0) {
      prev.textContent = `+${fmtRs(diff)} (Cash Over / Zyada)`;
      prev.style.color = "#4ade80";
    } else {
      prev.textContent = `-${fmtRs(Math.abs(diff))} (Cash Short / Kam)`;
      prev.style.color = "#f87171";
    }
  }

  function buildZReportWhiteCanvas(sh) {
    const fakeSale = {
      invoice_no: `Z-REPORT-#${sh.id}`,
      created_at: sh.closed_at || sh.opened_at || new Date().toISOString(),
      cashier_name: sh.closed_by || sh.opened_by || "Store Owner",
      customer_name: `Daily Shift (${sh.status.toUpperCase()})`,
      branch_name: sh.branch_name || state.settings.shop_name,
      subtotal: sh.opening_cash + sh.cash_sales,
      grinding_mixing_fee: 0,
      tax_total: 0,
      discount: sh.cash_expenses,
      grand_total: sh.expected_cash,
      previous_balance: 0,
      payment_method: "Counted Cash",
      paid_amount: sh.status === "closed" ? sh.actual_cash : sh.expected_cash,
      balance_due: sh.difference < 0 ? Math.abs(sh.difference) : 0,
      change_amount: sh.difference > 0 ? sh.difference : 0,
      note: sh.note || `Bills: ${sh.bills_count || 0} | Online/Khata: ${fmtRs(sh.other_sales)}`,
      items: [
        { product_name: "Opening Cash (Galla)", unit_label: "Drawer Start", unit_price: sh.opening_cash, line_total: sh.opening_cash },
        { product_name: `Cash Sales (${sh.bills_count || 0} bills)`, unit_label: "Cash In", unit_price: sh.cash_sales, line_total: sh.cash_sales },
        { product_name: "Card / Online / Khata", unit_label: "Non-Cash", unit_price: sh.other_sales, line_total: sh.other_sales },
        { product_name: "Cash Expenses Paid", unit_label: "Cash Out", unit_price: sh.cash_expenses, line_total: sh.cash_expenses },
      ],
    };
    return buildReceiptCanvas(fakeSale);
  }

  // C. MOBILE FLOATING CART BAR & BOTTOM NAV SYNC
  function syncMobileCartBar() {
    const bar = $("mobile-cart-bar");
    if (!bar) return;
    const isPos = $("tab-pos")?.classList.contains("active");
    const count = (state.cart || []).length;
    if (!isPos || count === 0 || window.__checkoutVisible) {
      bar.classList.add("hidden");
      return;
    }
    const subtotal = state.cart.reduce((a, it) => a + Number(it.line_total || it.qty * it.unit_price || 0), 0);
    const fee = parseFloat($("pos-grinding-fee")?.value || "0") || 0;
    const disc = parseFloat($("pos-discount")?.value || "0") || 0;
    $("mcb-count").textContent = `${count} item${count > 1 ? "s" : ""} in bill`;
    $("mcb-total").textContent = fmtRs(Math.max(0, subtotal + fee - disc));
    bar.classList.remove("hidden");
  }

  const _origRenderCartV3 = renderCart;
  renderCart = function () {
    _origRenderCartV3();
    syncMobileCartBar();
  };

  const _origSwitchTabV3 = switchTab;
  switchTab = function (tabName) {
    _origSwitchTabV3(tabName);
    document.querySelectorAll("#mobile-bottom-nav .mbn-btn[data-mob-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mobTab === tabName);
    });
    syncMobileCartBar();
    if (tabName === "shifts") {
      loadShiftData();
    }
  };

  // Bind v3 events on DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => {
    updateHeldBillsBadge();

    $("hold-cart-btn")?.addEventListener("click", holdCurrentBill);
    $("open-held-bills-btn")?.addEventListener("click", openHeldBillsModal);
    $("held-bills-list")?.addEventListener("click", (e) => {
      const res = e.target.closest("[data-resume-held]");
      if (res) return resumeHeldBill(res.dataset.resumeHeld);
      const del = e.target.closest("[data-del-held]");
      if (del) {
        const next = getHeldBills().filter((x) => x.id !== Number(del.dataset.delHeld));
        saveHeldBills(next);
        openHeldBillsModal();
      }
    });

    // F3 shortcut for Hold Bill
    document.addEventListener("keydown", (e) => {
      if (e.key === "F3") {
        e.preventDefault();
        holdCurrentBill();
      }
    });

    // Shift / Z-Report events
    $("refresh-shift-btn")?.addEventListener("click", loadShiftData);
    $("shift-actual-cash")?.addEventListener("input", updateShiftDiffPreview);
    $("shift-open-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/shifts/open", {
          method: "POST",
          body: JSON.stringify({
            branch_id: Number(state.activeBranchId || 1),
            opening_cash: parseFloat($("shift-opening-cash").value || "0") || 0,
            note: $("shift-open-note").value.trim(),
          }),
        });
        $("shift-open-note").value = "";
        toast("Cash shift open ho gayi!");
        await loadShiftData();
      } catch (err) {
        toast(err.message, true);
      }
    });
    $("shift-close-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const closed = await api("/api/shifts/close", {
          method: "POST",
          body: JSON.stringify({
            branch_id: Number(state.activeBranchId || 1),
            actual_cash: parseFloat($("shift-actual-cash").value || "0") || 0,
            note: $("shift-close-note").value.trim(),
          }),
        });
        $("shift-actual-cash").value = "";
        $("shift-close-note").value = "";
        toast("Shift close ho gayi! Z-Report tayar hai.");
        await loadShiftData();
        const zCanvas = buildZReportWhiteCanvas(closed);
        shareCanvasAsWhatsAppImage(zCanvas, `Z-Report-Shift-${closed.id}.png`, false);
      } catch (err) {
        toast(err.message, true);
      }
    });
    $("shifts-history-tbody")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-zreport-id]");
      if (!btn) return;
      const sh = state.shiftsHistory.find((x) => x.id === Number(btn.dataset.zreportId));
      if (!sh) return;
      const zCanvas = buildZReportWhiteCanvas(sh);
      shareCanvasAsWhatsAppImage(zCanvas, `Z-Report-Shift-${sh.id}.png`, false);
    });

    // Mobile Bottom Nav & More Sheet
    document.querySelectorAll("[data-mob-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal("mobile-more-modal");
        switchTab(btn.dataset.mobTab);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
    $("mbn-more-btn")?.addEventListener("click", () => openModal("mobile-more-modal"));
    
    // Auto-hide mobile floating cart bar when green Complete Bill button is already visible
    const checkoutEl = $("pos-checkout-btn");
    if (checkoutEl && "IntersectionObserver" in window) {
      window.__checkoutVisible = false;
      const obs = new IntersectionObserver((entries) => {
        window.__checkoutVisible = entries.some((en) => en.isIntersecting);
        syncMobileCartBar();
      }, { threshold: 0.15 });
      obs.observe(checkoutEl);
    }

    $("mcb-jump-btn")?.addEventListener("click", () => {
      document.querySelector(".pos-cart-col")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });


  // D. FIREBASE LIVE MULTI-MOBILE SYNC UI BINDINGS
  window.__nexoraRefreshUI = async function () {
    try {
      state.settings = await api("/api/settings");
      applyStoreSettingsUI();
      await Promise.all([loadProducts(), loadCustomers(), loadNuskhas()]);
      renderPOSCategories();
      renderPOSGrid();
      renderCart();
      const activePane = document.querySelector(".tab-pane.active");
      const activeId = activePane ? activePane.id : "";
      if (activeId === "tab-inventory") renderInventoryTable();
      if (activeId === "tab-balances") renderBalancesTable();
      if (activeId === "tab-sales") await loadSales();
      if (activeId === "tab-reports") await loadDashboard();
      if (activeId === "tab-shifts") await loadShiftData();
    } catch (_) {}
  };

  document.addEventListener("DOMContentLoaded", () => {
    const fb = window.__nexoraFirebase;
    if (!fb) return;

    const loadFbFields = () => {
      const cfg = fb.getConfig();
      if ($("ss-fb-email")) $("ss-fb-email").value = cfg.email || "";
      if ($("ss-fb-pin")) $("ss-fb-pin").value = cfg.pin || "";
      if ($("ss-fb-url")) $("ss-fb-url").value = cfg.url || "";
      if (cfg.enabled && cfg.email) {
        const st = $("fb-sync-status");
        if (st) { st.textContent = `🔥 Gmail Live Sync Active (${cfg.email})`; st.style.color = "#4ade80"; }
        if ($("topbar-sync-btn")) $("topbar-sync-btn").textContent = "🔥 Live Sync: ON";
      } else {
        if ($("topbar-sync-btn")) $("topbar-sync-btn").textContent = "☁️ Gmail Sync";
      }
    };
    loadFbFields();

    $("open-store-settings-btn")?.addEventListener("click", loadFbFields);
    $("topbar-sync-btn")?.addEventListener("click", loadFbFields);

    $("fb-connect-btn")?.addEventListener("click", async () => {
      try {
        const email = $("ss-fb-email")?.value || "";
        const pin = $("ss-fb-pin")?.value || "";
        const url = $("ss-fb-url")?.value || "";
        toast("Gmail Live Sync connect ho raha hai...");
        const mode = await fb.connect(email, pin, url);
        loadFbFields();
        toast(mode === "pulled"
          ? "🔥 Gmail Live Sync ON! Aapki dukan ka data load ho gaya."
          : "🔥 Gmail Live Sync ON! Is mobile ka data aapke Gmail par sync ho gaya."
        );
      } catch (err) {
        toast(err.message, true);
      }
    });

    $("fb-push-btn")?.addEventListener("click", async () => {
      const ok = await fb.pushNow();
      toast(ok ? "⬆️ Data Firebase par push ho gaya!" : "Firebase URL aur Code pehle connect karein.", !ok);
    });

    $("fb-pull-btn")?.addEventListener("click", async () => {
      const ok = await fb.pullNow();
      toast(ok ? "⬇️ Latest data Firebase se pull ho gaya!" : "Cloud par koi naya data nahi mila ya URL ghalat hai.", !ok);
    });

    $("fb-disconnect-btn")?.addEventListener("click", () => {
      fb.disconnect();
      toast("Firebase Live Sync band kar diya gaya.");
    });

    // Initial pull on app launch if Firebase Live Sync is enabled
    if (fb.getConfig().enabled) {
      setTimeout(() => fb.pullNow(), 800);
    }
  });



  // E. WEBSITE ONLINE ORDERS TAB & LIVE NOTIFICATION BADGE
  let cachedOnlineOrders = [];

  async function loadOnlineOrdersUI(silent = false) {
    const fb = window.__nexoraFirebase;
    if (!fb || !fb.fetchOnlineOrders) return;
    const orders = await fb.fetchOnlineOrders();
    cachedOnlineOrders = orders;
    const pendingCount = orders.filter((o) => (o.status || "pending") === "pending").length;

    const badge = $("online-orders-badge");
    if (badge) {
      badge.textContent = String(pendingCount);
      badge.classList.toggle("hidden", pendingCount === 0);
    }
    const mobBadge = $("mob-online-orders-badge");
    if (mobBadge) {
      mobBadge.textContent = pendingCount > 0 ? `(${pendingCount} New)` : "";
    }

    const listEl = $("online-orders-list");
    if (!listEl) return;
    const filter = $("online-orders-filter")?.value || "pending";
    const shown = filter === "all" ? orders : orders.filter((o) => (o.status || "pending") === filter);

    if (!shown.length) {
      listEl.innerHTML = `<div class="card" style="padding:24px;text-align:center;color:var(--muted);">
        ${filter === "pending" ? "Abhi koi naya pending website order nahi hai." : "Is filter mein koi online order nahi mila."}
      </div>`;
      return;
    }

    listEl.innerHTML = shown.map((o) => {
      const st = o.status || "pending";
      const badgeColor = st === "pending" ? "#f59e0b" : (st === "accepted" ? "#22c55e" : "#ef4444");
      const itemsHtml = (o.items || []).map((it) => `
        <div style="display:flex;justify-content:space-between;font-size:0.88rem;padding:4px 0;border-bottom:1px dashed rgba(255,255,255,0.08);">
          <span>${esc(it.name)} ${it.urdu_name ? `<small style="color:var(--muted);">(${esc(it.urdu_name)})</small>` : ""} — <b>${esc(it.qty_label || (it.quantity + " " + (it.unit || "")))}</b></span>
          <span style="font-weight:600;">Rs. ${Math.round(Number(it.line_total || 0)).toLocaleString()}</span>
        </div>
      `).join("");
      const timeStr = o.created_at ? new Date(o.created_at).toLocaleString() : "";
      return `
        <div class="card" style="padding:14px;border-left:4px solid ${badgeColor};">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <div>
              <strong style="font-size:1rem;">${esc(o.order_no || o._key)}</strong>
              <span style="margin-left:8px;padding:2px 8px;border-radius:999px;font-size:0.75rem;font-weight:700;background:${badgeColor};color:#052e16;text-transform:uppercase;">${esc(st)}</span>
              <div style="font-size:0.82rem;color:var(--muted);margin-top:3px;">${esc(timeStr)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:1.1rem;font-weight:800;color:#4ade80;">Rs. ${Math.round(Number(o.total || 0)).toLocaleString()}</div>
              <div style="font-size:0.78rem;color:var(--muted);">${esc(o.payment_method || "Cash on Delivery")}</div>
            </div>
          </div>
          <div style="font-size:0.9rem;margin-bottom:8px;line-height:1.45;">
            <div>👤 <b>${esc(o.customer_name || "Website Customer")}</b> &nbsp;|&nbsp; 📞 <a href="tel:${esc(o.customer_phone || "")}" style="color:#38bdf8;">${esc(o.customer_phone || "N/A")}</a></div>
            <div>📍 ${esc(o.address || "Chowk Azam")}</div>
            ${o.note ? `<div style="color:#fbbf24;">📝 Note: ${esc(o.note)}</div>` : ""}
            ${o.invoice_no ? `<div style="color:#4ade80;">🧾 Billed Invoice: <b>${esc(o.invoice_no)}</b></div>` : ""}
          </div>
          <div style="background:rgba(0,0,0,0.22);border-radius:8px;padding:8px 10px;margin-bottom:10px;">
            ${itemsHtml}
          </div>
          ${st === "pending" ? `
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm oo-accept-btn" data-key="${esc(o._key)}">✅ Accept &amp; Make Bill</button>
              <button class="btn btn-danger btn-sm oo-cancel-btn" data-key="${esc(o._key)}">❌ Cancel Order</button>
            </div>
          ` : ""}
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".oo-accept-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.key;
        const order = cachedOnlineOrders.find((x) => x._key === key);
        if (!order) return;
        btn.disabled = true;
        btn.textContent = "Billing...";
        try {
          const saleItems = (order.items || []).map((it) => ({
            product_id: Number(it.product_id),
            quantity: Number(it.quantity),
            unit_price: Number(it.unit_price),
          })).filter((it) => it.product_id && it.quantity > 0);
          if (!saleItems.length) throw new Error("Order mein koi valid product nahi mila.");

          const sale = await api("/api/sales", {
            method: "POST",
            body: JSON.stringify({
              branch_id: state.branchId || 1,
              customer_name: order.customer_name || "Website Customer",
              customer_phone: order.customer_phone || "",
              payment_method: "Cash",
              paid_amount: Number(order.total || 0),
              include_previous_balance: false,
              discount: 0,
              grinding_fee: 0,
              dosage_note: `Web Order ${order.order_no || key} — ${order.address || "Chowk Azam"}${order.note ? " | " + order.note : ""}`,
              items: saleItems,
            }),
          });
          await fb.updateOnlineOrder(key, {
            status: "accepted",
            invoice_no: sale.invoice_no || "",
            accepted_at: new Date().toISOString(),
          });
          toast(`✅ Order ${order.order_no || ""} accept ho gaya! Stock minus aur bill ready hai.`);
          await loadProducts();
          renderPOSGrid();
          await loadOnlineOrdersUI();
          if (typeof openReceiptModal === "function") openReceiptModal(sale);
        } catch (err) {
          toast(err.message || "Order bill karne mein masla aaya.", true);
          btn.disabled = false;
          btn.textContent = "✅ Accept & Make Bill";
        }
      });
    });

    listEl.querySelectorAll(".oo-cancel-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.key;
        const ok = await window.__uiConfirm("Kya aap is website order ko cancel karna chahte hain?");
        if (!ok) return;
        await fb.updateOnlineOrder(key, { status: "cancelled", cancelled_at: new Date().toISOString() });
        toast("Order cancel kar diya gaya.");
        await loadOnlineOrdersUI();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("refresh-online-orders-btn")?.addEventListener("click", () => loadOnlineOrdersUI());
    $("online-orders-filter")?.addEventListener("change", () => loadOnlineOrdersUI());
    $("tab-btn-online-orders")?.addEventListener("click", () => loadOnlineOrdersUI());
    $("mob-tab-online-orders")?.addEventListener("click", () => loadOnlineOrdersUI());
    setTimeout(() => loadOnlineOrdersUI(true), 1800);
    setInterval(() => {
      if (!document.hidden && window.__nexoraFirebase?.getConfig()?.enabled) {
        loadOnlineOrdersUI(true);
      }
    }, 6000);
  });
})();