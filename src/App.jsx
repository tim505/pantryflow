import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  Calendar,
  ShoppingBag,
  Sparkles,
  BookOpen,
  Settings,
  Lock,
  Unlock,
  RefreshCw,
  Shuffle,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  Send,
  Search,
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Utensils,
  Share2,
  Minus,
  ChevronRight,
  Cloud,
  CloudOff,
} from 'lucide-react';
import { INITIAL_RECIPES, INITIAL_BOM } from './seedData';
import cutMeta from './cutMeta.json';

const AISLE_ORDER = [
  'Produce',
  'Bakery',
  'Meat & Seafood',
  'Dairy, Eggs & Fridge',
  'Pantry & Tins',
  'Condiments, Oils & Spices',
];

const SLOT_COLORS = [
  { bg: 'bg-emerald-700', pill: 'bg-emerald-700 text-white' },
  { bg: 'bg-amber-600', pill: 'bg-amber-600 text-white' },
  { bg: 'bg-teal-700', pill: 'bg-teal-700 text-white' },
  { bg: 'bg-orange-700', pill: 'bg-orange-700 text-white' },
  { bg: 'bg-indigo-700', pill: 'bg-indigo-700 text-white' },
  { bg: 'bg-rose-700', pill: 'bg-rose-700 text-white' },
];

const DISCOVER_FEED = [
  {
    id: 'disc-1',
    name: 'Sesame Crusted Tofu Steaks with Teriyaki Sauce',
    source: 'recipetineats.com',
    url: 'https://www.recipetineats.com/sesame-crusted-tofu-steaks/',
    category: 'Asian Stir-Fries, Rice & Bowls',
    protein: 'Tofu',
    dairyFree: 'Naturally Dairy-Free',
    baseServings: 4,
    prepTime: '20 mins',
    matchScore: 97,
    matchReason: 'Crispy sesame tofu with quick Japanese soy & mirin glaze',
    ingredients: [
      { aisle: 'Dairy, Eggs & Fridge', ingredient: 'Firm tofu', qty: 400, unit: 'g' },
      { aisle: 'Dairy, Eggs & Fridge', ingredient: 'Eggs', qty: 1, unit: 'whole' },
      { aisle: 'Pantry & Tins', ingredient: 'Sesame seeds', qty: 60, unit: 'g' },
      { aisle: 'Pantry & Tins', ingredient: 'Brown or white rice', qty: 300, unit: 'g' },
      { aisle: 'Produce', ingredient: 'Broccoli', qty: 1, unit: 'head' },
      { aisle: 'Condiments, Oils & Spices', ingredient: 'Japanese soy sauce', qty: 3, unit: 'tbsp' },
    ],
  },
  {
    id: 'disc-2',
    name: 'Tuscan Stewed White Beans & Tomatoes',
    source: 'rainbowplantlife.com',
    url: 'https://rainbowplantlife.com/livornese-stewed-beans/',
    category: 'Middle Eastern & Mediterranean',
    protein: 'Legumes (Beans / Lentils / Chickpeas)',
    dairyFree: 'Naturally Dairy-Free',
    baseServings: 4,
    prepTime: '30 mins',
    matchScore: 94,
    matchReason: 'Pantry white beans, crushed tomatoes & garlic with crusty bread',
    ingredients: [
      { aisle: 'Pantry & Tins', ingredient: 'White beans (400g tin)', qty: 2, unit: 'tin' },
      { aisle: 'Pantry & Tins', ingredient: 'Crushed tomatoes (400g tin)', qty: 2, unit: 'tin' },
      { aisle: 'Produce', ingredient: 'Brown onions', qty: 1, unit: 'whole' },
      { aisle: 'Produce', ingredient: 'Carrots', qty: 2, unit: 'whole' },
      { aisle: 'Produce', ingredient: 'Garlic cloves', qty: 4, unit: 'clove' },
      { aisle: 'Bakery', ingredient: 'Turkish bread', qty: 1, unit: 'loaf' },
    ],
  },
  {
    id: 'disc-3',
    name: 'Caramelized Onion & Sun-Dried Tomato Pasta',
    source: 'rainbowplantlife.com',
    url: 'https://rainbowplantlife.com/vegan-caramelized-onion-pasta/',
    category: 'Pasta & Gnocchi',
    protein: 'Veggie / Grain / Pasta',
    dairyFree: 'Easy Dairy-Free Base (Toppings on Side)',
    baseServings: 4,
    prepTime: '35 mins',
    matchScore: 92,
    matchReason: '9-ingredient dairy-free umami pasta with optional parmesan on side',
    ingredients: [
      { aisle: 'Pantry & Tins', ingredient: 'Fettuccine / spaghetti', qty: 400, unit: 'g' },
      { aisle: 'Pantry & Tins', ingredient: 'Sundried tomatoes in oil', qty: 100, unit: 'g' },
      { aisle: 'Pantry & Tins', ingredient: 'Tomato paste', qty: 150, unit: 'g' },
      { aisle: 'Produce', ingredient: 'Brown onions', qty: 2, unit: 'whole' },
      { aisle: 'Produce', ingredient: 'Garlic cloves', qty: 4, unit: 'clove' },
      { aisle: 'Condiments, Oils & Spices', ingredient: 'Nutritional yeast / parmesan (side)', qty: 3, unit: 'tbsp' },
    ],
  },
  {
    id: 'disc-4',
    name: '15-Minute Teriyaki Salmon Noodles',
    source: 'recipetineats.com',
    url: 'https://www.recipetineats.com/teriyaki-salmon-noodles/',
    category: 'Asian Stir-Fries, Rice & Bowls',
    protein: 'Seafood (Salmon / Fish / Prawns)',
    dairyFree: 'Naturally Dairy-Free',
    baseServings: 4,
    prepTime: '15 mins',
    matchScore: 91,
    matchReason: 'Fast weeknight salmon & Asian greens stir-fried with noodles',
    ingredients: [
      { aisle: 'Meat & Seafood', ingredient: 'Salmon fillets', qty: 4, unit: 'fillet' },
      { aisle: 'Produce', ingredient: 'Broccoli or Asian greens', qty: 2, unit: 'head' },
      { aisle: 'Pantry & Tins', ingredient: 'Ramen or udon noodles', qty: 400, unit: 'g' },
      { aisle: 'Condiments, Oils & Spices', ingredient: 'Japanese soy sauce', qty: 3, unit: 'tbsp' },
      { aisle: 'Condiments, Oils & Spices', ingredient: 'Sesame oil', qty: 1, unit: 'tsp' },
    ],
  },
];

const DEFAULT_SLOTS = [
  { id: 'slot-1', label: 'Cook 1', recipeName: 'Fettuccine with Spiced Cherry Tomato Sauce', batchMult: 1.5, nights: 2, locked: false },
  { id: 'slot-2', label: 'Cook 2', recipeName: 'Vegetarian Bean And Rice Burrito Recipe', batchMult: 1.5, nights: 2, locked: false },
  { id: 'slot-3', label: 'Cook 3', recipeName: 'Speedy Miso Rice Bowl', batchMult: 1.5, nights: 2, locked: false },
  { id: 'slot-4', label: 'Cook 4', recipeName: 'Family BBQ (Sausages & Grilled Veg)', batchMult: 1.0, nights: 1, locked: true },
];

// UTF-8 safe base64 helpers for GitHub Contents API
function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodeUtf8Base64(b64) {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

// Compute a deterministic key for BOM items (case-insensitive ingredient match)
const bomKey = (recipe, ingredient) => `${recipe}|||${String(ingredient || '').trim().toLowerCase()}`;

// Lightweight signature of seedData.js so browsers auto-refresh stale localStorage caches
function getSeedSignature() {
  const raw = JSON.stringify({ INITIAL_RECIPES, INITIAL_BOM });
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) + hash) ^ raw.charCodeAt(i);
  }
  return `v2_${INITIAL_RECIPES.length}_${INITIAL_BOM.length}_${(hash >>> 0).toString(36)}`;
}

const SEED_SIGNATURE = getSeedSignature();
const SYNC_BRANCH = 'sync-data';
const SYNC_PATH = 'household-state.json';

export default function App() {
  const [activeTab, setActiveTab] = useState('plan');

  // Auto-detect updated seedData.js and merge cleanly without losing custom entries
  const [deletedBomKeys, setDeletedBomKeys] = useState(() => {
    const saved = localStorage.getItem('pf_deleted_bom_v2');
    return saved ? JSON.parse(saved) : [];
  });

  const [recipes, setRecipes] = useState(() => {
    const savedSig = localStorage.getItem('pf_seed_sig');
    const saved = localStorage.getItem('pf_recipes_v2');
    if (!saved) return INITIAL_RECIPES;
    const parsed = JSON.parse(saved);
    if (savedSig === SEED_SIGNATURE) return parsed;

    // Seed updated: start from fresh INITIAL_RECIPES and keep user-added custom recipes
    const initialNames = new Set(INITIAL_RECIPES.map((r) => r.name));
    const customRecipes = parsed.filter((r) => !initialNames.has(r.name));
    return [...customRecipes, ...INITIAL_RECIPES];
  });

  const [bom, setBom] = useState(() => {
    const savedSig = localStorage.getItem('pf_seed_sig');
    const saved = localStorage.getItem('pf_bom_v2');
    if (!saved) return INITIAL_BOM;
    const parsed = JSON.parse(saved);
    if (savedSig === SEED_SIGNATURE) return parsed;

    // Seed updated: refresh base BOM from INITIAL_BOM while keeping custom additions & respecting deletions
    const deletedSet = new Set(JSON.parse(localStorage.getItem('pf_deleted_bom_v2') || '[]'));
    const savedRecipes = JSON.parse(localStorage.getItem('pf_recipes_v2') || '[]');
    const initialRecipeNames = new Set(INITIAL_RECIPES.map((r) => r.name));
    const customRecipeNames = new Set(
      savedRecipes.filter((r) => !initialRecipeNames.has(r.name)).map((r) => r.name)
    );
    const initialBomKeys = new Set(INITIAL_BOM.map((b) => bomKey(b.recipe, b.ingredient)));
    const customBom = parsed.filter(
      (b) =>
        customRecipeNames.has(b.recipe) ||
        !initialBomKeys.has(bomKey(b.recipe, b.ingredient))
    );
    const baseFiltered = INITIAL_BOM.filter(
      (b) => !deletedSet.has(bomKey(b.recipe, b.ingredient))
    );
    return [...customBom, ...baseFiltered];
  });

  const [slots, setSlots] = useState(() => {
    const saved = localStorage.getItem('pf_slots_v2');
    return saved ? JSON.parse(saved) : DEFAULT_SLOTS;
  });

  // Kitchen & Shop state
  const [inPantryMap, setInPantryMap] = useState(() => {
    const saved = localStorage.getItem('pf_pantry_v2');
    return saved ? JSON.parse(saved) : {};
  });
  const [showPantryDrawer, setShowPantryDrawer] = useState(false);
  const [showBringPreview, setShowBringPreview] = useState(false);
  const [bringStatus, setBringStatus] = useState(null);

  // Swap modal state
  const [swapSlotId, setSwapSlotId] = useState(null);
  const [swapSearch, setSwapSearch] = useState('');
  const [bomOnlyFilter, setBomOnlyFilter] = useState(false);

  // Recipe Ingredient (BOM) Editor modal state
  const [editBomRecipeName, setEditBomRecipeName] = useState(null);
  const [newIngForm, setNewIngForm] = useState({
    aisle: 'Produce',
    ingredient: '',
    qty: '1',
    unit: 'whole',
  });

  // Vault state
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultFilter, setVaultFilter] = useState('All');

  // Discover & Importer state
  const [dismissedIds, setDismissedIds] = useState([]);
  const [importUrl, setImportUrl] = useState('');
  const [importTitle, setImportTitle] = useState('');
  const [importServings, setImportServings] = useState(4);
  const [importRawIngredients, setImportRawIngredients] = useState('');
  const [importFeedback, setImportFeedback] = useState('');

  // GitHub & Bring settings modal
  const [showSettings, setShowSettings] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [useSimpleBreakfast, setUseSimpleBreakfast] = useState(false);
  const [addChickenAddon, setAddChickenAddon] = useState(true);
  const [liftTarget, setLiftTarget] = useState(2500);
  const [restTarget, setRestTarget] = useState(1950);
  const [ghConfig, setGhConfig] = useState(() => {
    const saved = localStorage.getItem('pf_gh_config');
    return saved
      ? JSON.parse(saved)
      : { owner: 'tim505', repo: 'pantryflow', token: '', listName: 'Groceries' };
  });
  const [copiedKey, setCopiedKey] = useState('');

  // Household Cloud Sync state (via GitHub sync-data branch)
  const [syncState, setSyncState] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const remoteShaRef = useRef(null);
  const isApplyingRemoteRef = useRef(false);
  const initialPullDoneRef = useRef(false);
  const saveTimerRef = useRef(null);

  // Parse Magic Setup Link (?setup=...) on load so Naomi's phone configures in 1 tap
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const setupParam = params.get('setup');
    if (setupParam) {
      try {
        const decoded = JSON.parse(atob(setupParam));
        if (decoded && decoded.token) {
          const merged = {
            owner: decoded.owner || 'tim505',
            repo: decoded.repo || 'pantryflow',
            token: decoded.token,
            listName: decoded.listName || 'Groceries',
          };
          setGhConfig(merged);
          localStorage.setItem('pf_gh_config', JSON.stringify(merged));
          window.history.replaceState({}, '', window.location.pathname);
          setBringStatus({
            type: 'success',
            msg: `Setup imported for "${merged.listName}"! Syncing household plan...`,
          });
        }
      } catch (e) {
        console.error('Invalid setup link', e);
      }
    }
  }, []);

  // Ensure sync-data branch exists in repo (creates from main SHA if missing)
  const ensureSyncBranch = useCallback(async (owner, repo, token) => {
    const headers = {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
    };
    const refResp = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${SYNC_BRANCH}`,
      { headers }
    );
    if (refResp.ok) return true;

    const mainResp = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/ref/heads/main`,
      { headers }
    );
    if (!mainResp.ok) return false;
    const mainData = await mainResp.json();
    const mainSha = mainData?.object?.sha;
    if (!mainSha) return false;

    const createResp = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/refs`,
      {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ref: `refs/heads/${SYNC_BRANCH}`,
          sha: mainSha,
        }),
      }
    );
    return createResp.ok || createResp.status === 422;
  }, []);

  // Pull latest shared household state from GitHub
  const pullHouseholdState = useCallback(
    async (silent = false) => {
      const owner = ghConfig.owner?.trim();
      const repo = ghConfig.repo?.trim();
      const token = ghConfig.token?.trim();
      if (!owner || !repo || !token) return;

      if (!silent) setSyncState('syncing');
      try {
        const resp = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${SYNC_PATH}?ref=${SYNC_BRANCH}&t=${Date.now()}`,
          {
            headers: {
              Accept: 'application/vnd.github+json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (resp.status === 404) {
          initialPullDoneRef.current = true;
          setSyncState('synced');
          return;
        }

        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

        const fileData = await resp.json();
        const incomingSha = fileData.sha;

        if (incomingSha && incomingSha !== remoteShaRef.current) {
          remoteShaRef.current = incomingSha;
          const rawJson = decodeUtf8Base64(fileData.content || '');
          const parsed = JSON.parse(rawJson);

          if (parsed && Array.isArray(parsed.slots) && parsed.slots.length > 0) {
            isApplyingRemoteRef.current = true;
            setSlots(parsed.slots);
            if (parsed.inPantryMap && typeof parsed.inPantryMap === 'object') {
              setInPantryMap(parsed.inPantryMap);
            }

            const incomingDeleted = Array.isArray(parsed.deletedBomKeys)
              ? parsed.deletedBomKeys
              : [];
            const incomingDeletedSet = new Set(incomingDeleted);
            if (incomingDeleted.length > 0) {
              setDeletedBomKeys((prev) => Array.from(new Set([...prev, ...incomingDeleted])));
            }

            if (Array.isArray(parsed.customRecipes) && parsed.customRecipes.length > 0) {
              setRecipes((prev) => {
                const existingNames = new Set(prev.map((r) => r.name));
                const merged = [...prev];
                parsed.customRecipes.forEach((cr) => {
                  if (!existingNames.has(cr.name)) merged.unshift(cr);
                });
                return merged;
              });
            }

            setBom((prev) => {
              // Remove any items marked deleted on either phone
              const filtered = prev.filter(
                (b) => !incomingDeletedSet.has(bomKey(b.recipe, b.ingredient))
              );
              const existingKeys = new Set(
                filtered.map((b) => bomKey(b.recipe, b.ingredient))
              );
              const merged = [...filtered];

              if (Array.isArray(parsed.customBom) && parsed.customBom.length > 0) {
                parsed.customBom.forEach((cb) => {
                  const key = bomKey(cb.recipe, cb.ingredient);
                  if (!incomingDeletedSet.has(key) && !existingKeys.has(key)) {
                    existingKeys.add(key);
                    merged.unshift(cb);
                  }
                });
              }
              return merged;
            });

            setTimeout(() => {
              isApplyingRemoteRef.current = false;
            }, 300);
          }
        }

        initialPullDoneRef.current = true;
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch (err) {
        console.error('Household pull failed:', err);
        initialPullDoneRef.current = true;
        setSyncState('error');
      }
    },
    [ghConfig.owner, ghConfig.repo, ghConfig.token]
  );

  // Push local household state to GitHub (with 409 conflict SHA retry)
  const pushHouseholdState = useCallback(
    async (snapshot, retryCount = 0) => {
      const owner = ghConfig.owner?.trim();
      const repo = ghConfig.repo?.trim();
      const token = ghConfig.token?.trim();
      if (!owner || !repo || !token) return;

      setSyncState('syncing');
      try {
        await ensureSyncBranch(owner, repo, token);

        if (!remoteShaRef.current) {
          const checkResp = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/contents/${SYNC_PATH}?ref=${SYNC_BRANCH}&t=${Date.now()}`,
            {
              headers: {
                Accept: 'application/vnd.github+json',
                Authorization: `Bearer ${token}`,
              },
            }
          );
          if (checkResp.ok) {
            const checkData = await checkResp.json();
            remoteShaRef.current = checkData.sha;
          }
        }

        const body = {
          message: `Sync household meal plan (${new Date().toISOString()})`,
          content: encodeUtf8Base64(JSON.stringify(snapshot, null, 2)),
          branch: SYNC_BRANCH,
        };
        if (remoteShaRef.current) {
          body.sha = remoteShaRef.current;
        }

        const putResp = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${SYNC_PATH}`,
          {
            method: 'PUT',
            headers: {
              Accept: 'application/vnd.github+json',
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
          }
        );

        if (putResp.status === 409 && retryCount < 2) {
          remoteShaRef.current = null;
          return pushHouseholdState(snapshot, retryCount + 1);
        }

        if (!putResp.ok) throw new Error(`HTTP ${putResp.status}`);

        const putData = await putResp.json();
        if (putData?.content?.sha) {
          remoteShaRef.current = putData.content.sha;
        }
        setSyncState('synced');
        setLastSyncedAt(new Date());
      } catch (err) {
        console.error('Household push failed:', err);
        setSyncState('error');
      }
    },
    [ghConfig.owner, ghConfig.repo, ghConfig.token, ensureSyncBranch]
  );

  // Pull on mount, when token changes, and whenever the app comes back into focus on a phone
  useEffect(() => {
    if (!ghConfig.token) return;
    pullHouseholdState(false);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        pullHouseholdState(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [ghConfig.token, pullHouseholdState]);

  // Persist to localStorage (including current seedData signature)
  useEffect(() => {
    localStorage.setItem('pf_seed_sig', SEED_SIGNATURE);
    localStorage.setItem('pf_recipes_v2', JSON.stringify(recipes));
  }, [recipes]);

  useEffect(() => {
    localStorage.setItem('pf_seed_sig', SEED_SIGNATURE);
    localStorage.setItem('pf_bom_v2', JSON.stringify(bom));
  }, [bom]);

  useEffect(() => {
    localStorage.setItem('pf_deleted_bom_v2', JSON.stringify(deletedBomKeys));
  }, [deletedBomKeys]);

  useEffect(() => {
    localStorage.setItem('pf_slots_v2', JSON.stringify(slots));
  }, [slots]);

  useEffect(() => {
    localStorage.setItem('pf_pantry_v2', JSON.stringify(inPantryMap));
  }, [inPantryMap]);

  useEffect(() => {
    localStorage.setItem('pf_gh_config', JSON.stringify(ghConfig));
  }, [ghConfig]);

  // Auto-save shared changes 1.5s after user stops tapping
  useEffect(() => {
    if (!ghConfig.token || !initialPullDoneRef.current || isApplyingRemoteRef.current) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const initialNames = new Set(INITIAL_RECIPES.map((r) => r.name));
      const customRecipes = recipes.filter((r) => !initialNames.has(r.name));
      const customRecipeNames = new Set(customRecipes.map((r) => r.name));
      const initialBomKeys = new Set(
        INITIAL_BOM.map((b) => bomKey(b.recipe, b.ingredient))
      );
      const customBom = bom.filter(
        (b) =>
          customRecipeNames.has(b.recipe) ||
          !initialBomKeys.has(bomKey(b.recipe, b.ingredient))
      );

      pushHouseholdState({
        updatedAt: new Date().toISOString(),
        slots,
        inPantryMap,
        customRecipes,
        customBom,
        deletedBomKeys,
      });
    }, 1500);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [slots, inPantryMap, recipes, bom, deletedBomKeys, ghConfig.token, pushHouseholdState]);

  const recipeMap = useMemo(() => {
    const map = {};
    recipes.forEach((r) => {
      map[r.name] = r;
    });
    return map;
  }, [recipes]);

  const bomCountByRecipe = useMemo(() => {
    const counts = {};
    bom.forEach((b) => {
      counts[b.recipe] = (counts[b.recipe] || 0) + 1;
    });
    return counts;
  }, [bom]);

  // Day-by-day dinner coverage calculation (7 days: Mon..Sun)
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const coverageSummary = useMemo(() => {
    let totalNights = 0;
    let totalServings = 0;
    const dayPills = [];

    slots.forEach((slot, idx) => {
      const rec = recipeMap[slot.recipeName];
      const baseServings = rec ? rec.baseServings : 4;
      const made = Math.round(baseServings * slot.batchMult * 10) / 10;
      totalNights += slot.nights;
      totalServings += made;

      for (let n = 0; n < slot.nights; n++) {
        if (dayPills.length < 7) {
          dayPills.push({
            day: dayNames[dayPills.length],
            slotIdx: idx,
            isLeftover: n > 0,
            shortName: slot.recipeName.split(' ').slice(0, 2).join(' '),
          });
        }
      }
    });

    while (dayPills.length < 7) {
      dayPills.push({
        day: dayNames[dayPills.length],
        slotIdx: -1,
        isLeftover: false,
        shortName: 'Open',
      });
    }

    return { totalNights, totalServings, dayPills };
  }, [slots, recipeMap]);

  // Aggregated Grocery List across active cook slots scaled by batchMult
  const groceryItems = useMemo(() => {
    const agg = {};
    slots.forEach((slot) => {
      if (!slot.recipeName) return;
      const recipeBom = bom.filter((b) => b.recipe === slot.recipeName);
      const shortMeal = slot.recipeName.split(' ').slice(0, 2).join(' ');

      recipeBom.forEach((item) => {
        const key = `${item.aisle}|||${item.ingredient.toLowerCase()}|||${item.unit.toLowerCase()}`;
        if (!agg[key]) {
          agg[key] = {
            key,
            aisle: item.aisle,
            ingredient: item.ingredient,
            unit: item.unit,
            totalQty: 0,
            meals: [],
          };
        }
        agg[key].totalQty += item.qty * slot.batchMult;
        if (!agg[key].meals.includes(shortMeal)) {
          agg[key].meals.push(shortMeal);
        }
      });
    });

    return Object.values(agg).sort((a, b) => {
      const ia = AISLE_ORDER.indexOf(a.aisle);
      const ib = AISLE_ORDER.indexOf(b.aisle);
      if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.ingredient.localeCompare(b.ingredient);
    });
  }, [slots, bom]);

  const toBuyItems = useMemo(
    () => groceryItems.filter((item) => !inPantryMap[item.key]),
    [groceryItems, inPantryMap]
  );

  const pantryCheckedItems = useMemo(
    () => groceryItems.filter((item) => !!inPantryMap[item.key]),
    [groceryItems, inPantryMap]
  );

  // Slot manipulation helpers
  const updateSlot = (id, patch) => {
    setSlots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const stepBatchMult = (slot, delta) => {
    const next = Math.max(0.5, Math.min(4.0, Math.round((slot.batchMult + delta) * 2) / 2));
    updateSlot(slot.id, { batchMult: next });
  };

  const stepNights = (slot, delta) => {
    const next = Math.max(1, Math.min(4, slot.nights + delta));
    updateSlot(slot.id, { nights: next });
  };

  const pickWeightedRecipe = (excludeNames, lockedIngredients) => {
    const eligible = recipes.filter(
      (r) =>
        r.dinnerEligible &&
        !excludeNames.has(r.name) &&
        (bomCountByRecipe[r.name] || 0) > 0
    );
    const pool =
      eligible.length > 0
        ? eligible
        : recipes.filter((r) => r.dinnerEligible && !excludeNames.has(r.name));
    if (pool.length === 0) return null;

    const scored = pool.map((r) => {
      const rIngs = bom.filter((b) => b.recipe === r.name).map((b) => b.ingredient.toLowerCase());
      const overlap = rIngs.filter((i) => lockedIngredients.has(i)).length;
      const weight = 1 + Math.min(r.shares, 5) * 0.4 + overlap * 1.5;
      return { recipe: r, weight };
    });

    const totalWeight = scored.reduce((sum, s) => sum + s.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const s of scored) {
      rand -= s.weight;
      if (rand <= 0) return s.recipe.name;
    }
    return scored[0].recipe.name;
  };

  const shuffleUnlocked = () => {
    const lockedNames = new Set(slots.filter((s) => s.locked).map((s) => s.recipeName));
    const lockedIngs = new Set();
    slots
      .filter((s) => s.locked)
      .forEach((s) => {
        bom
          .filter((b) => b.recipe === s.recipeName)
          .forEach((b) => lockedIngs.add(b.ingredient.toLowerCase()));
      });

    const used = new Set(lockedNames);
    setSlots((prev) =>
      prev.map((slot) => {
        if (slot.locked) return slot;
        const nextName = pickWeightedRecipe(used, lockedIngs);
        if (nextName) {
          used.add(nextName);
          return { ...slot, recipeName: nextName };
        }
        return slot;
      })
    );
  };

  const rerollSingleSlot = (slotId) => {
    const used = new Set(slots.map((s) => s.recipeName));
    const lockedIngs = new Set();
    slots
      .filter((s) => s.id !== slotId)
      .forEach((s) => {
        bom
          .filter((b) => b.recipe === s.recipeName)
          .forEach((b) => lockedIngs.add(b.ingredient.toLowerCase()));
      });

    const nextName = pickWeightedRecipe(used, lockedIngs);
    if (nextName) {
      updateSlot(slotId, { recipeName: nextName });
    }
  };

  const addCookSlot = () => {
    if (slots.length >= 6) return;
    const used = new Set(slots.map((s) => s.recipeName));
    const nextName = pickWeightedRecipe(used, new Set()) || 'One Pot Pumpkin Pasta';
    setSlots((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}`,
        label: `Cook ${prev.length + 1}`,
        recipeName: nextName,
        batchMult: 1.0,
        nights: 1,
        locked: false,
      },
    ]);
  };

  const removeCookSlot = (id) => {
    if (slots.length <= 1) return;
    setSlots((prev) => prev.filter((s) => s.id !== id));
    if (swapSlotId === id) setSwapSlotId(null);
  };

  const updateRecipeServings = (recipeName, delta) => {
    setRecipes((prev) =>
      prev.map((r) =>
        r.name === recipeName
          ? { ...r, baseServings: Math.max(1, Math.min(12, (r.baseServings || 4) + delta)) }
          : r
      )
    );
  };

  const handleAddBomItem = (e) => {
    e.preventDefault();
    if (!editBomRecipeName || !newIngForm.ingredient.trim()) return;
    const entry = {
      recipe: editBomRecipeName,
      aisle: newIngForm.aisle,
      ingredient: newIngForm.ingredient.trim(),
      qty: parseFloat(newIngForm.qty) || 1,
      unit: newIngForm.unit.trim() || 'whole',
    };
    const key = bomKey(entry.recipe, entry.ingredient);
    setDeletedBomKeys((prev) => prev.filter((k) => k !== key));
    setBom((prev) => [entry, ...prev]);
    setNewIngForm((prev) => ({ ...prev, ingredient: '', qty: '1', unit: 'whole' }));
  };

  const handleRemoveBomItem = (recipeName, ingredientName) => {
    const key = bomKey(recipeName, ingredientName);
    setDeletedBomKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setBom((prev) =>
      prev.filter(
        (b) =>
          !(
            b.recipe === recipeName &&
            b.ingredient.toLowerCase() === ingredientName.toLowerCase()
          )
      )
    );
  };

    const cleanForBring = (name) => {
        return String(name || '')
          // Remove parenthetical notes like "(400g tin)" or "(optional)"
          .replace(/\(.*?\)/g, '')
          // Remove leading prep/state descriptors Bring! can't match
          .replace(
            /^(finely|roughly|thinly|lightly|freshly)?\s*(chopped|diced|minced|sliced|grated|crushed|peeled|deseeded|halved|quartered|trimmed|washed|drained|rinsed|cooked|uncooked|raw|frozen|fresh|dried|large|medium|small|whole|clove[s]? of)\s+/gi,
            ''
          )
          // Run once more in case two descriptors are stacked (e.g. "fresh finely chopped")
          .replace(
            /^(finely|roughly|thinly|lightly|freshly)?\s*(chopped|diced|minced|sliced|grated|crushed|peeled|deseeded|halved|quartered|trimmed|washed|drained|rinsed|cooked|uncooked|raw|frozen|fresh|dried|large|medium|small|whole|clove[s]? of)\s+/gi,
            ''
          )
          .replace(/\s+/g, ' ')
          .trim()
          // Capitalize first letter to match Bring! catalog nicely
          .replace(/^./, (c) => c.toUpperCase());
      };

  // Push to Bring! via GitHub Actions repository_dispatch
  const handlePushToBring = async () => {
    if (toBuyItems.length === 0) return;

    const payloadItems = toBuyItems.map((i) => ({
      ingredient: cleanForBring(i.ingredient),
      qty: Math.round(i.totalQty * 100) / 100,
      unit: i.unit,
      meals: i.meals,
    }));

    if (!ghConfig.owner || !ghConfig.token) {
      setBringStatus({
        type: 'success',
        msg: `Demo Mode: Prepared ${payloadItems.length} items for Bring! (${ghConfig.listName}). Tap Setup in the top-right to paste your GitHub Token.`,
      });
      return;
    }

    setBringStatus({ type: 'loading', msg: 'Sending grocery list to Bring!...' });
    try {
      const resp = await fetch(
        `https://api.github.com/repos/${ghConfig.owner.trim()}/${ghConfig.repo.trim()}/dispatches`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${ghConfig.token.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event_type: 'push_to_bring',
            client_payload: {
              list_name: ghConfig.listName || 'Groceries',
              items: payloadItems,
            },
          }),
        }
      );

      if (resp.status === 204 || resp.ok) {
        setBringStatus({
          type: 'success',
          msg: `Sent ${payloadItems.length} items! Check "${ghConfig.listName}" in Bring! in ~20 seconds.`,
        });
      } else {
        const errText = await resp.text();
        throw new Error(`GitHub API ${resp.status}: ${errText}`);
      }
    } catch (err) {
      setBringStatus({
        type: 'error',
        msg: `Push failed: ${err.message}. Check your token in Setup.`,
      });
    }
  };

  const handleCopyMagicSetupLink = () => {
    const encoded = btoa(JSON.stringify(ghConfig));
    const url = `${window.location.origin}${window.location.pathname}?setup=${encoded}`;
    navigator.clipboard.writeText(url);
    setCopiedKey('magic');
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const handlePromoteDiscover = (item) => {
    if (!recipeMap[item.name]) {
      setRecipes((prev) => [
        {
          id: prev.length + 1,
          name: item.name,
          category: item.category,
          protein: item.protein,
          dairyFree: item.dairyFree,
          shares: 1,
          lastShared: new Date().toISOString().slice(0, 10),
          source: item.source,
          url: item.url,
          dinnerEligible: true,
          baseServings: item.baseServings,
        },
        ...prev,
      ]);
      const newBomEntries = item.ingredients.map((ing) => ({
        recipe: item.name,
        aisle: ing.aisle,
        ingredient: ing.ingredient,
        qty: ing.qty,
        unit: ing.unit,
      }));
      setBom((prev) => [...newBomEntries, ...prev]);
    }

    const targetSlot = slots.find((s) => !s.locked) || slots[0];
    if (targetSlot) {
      updateSlot(targetSlot.id, { recipeName: item.name });
    }
    setActiveTab('plan');
  };

  const handleManualImport = (e) => {
    e.preventDefault();
    if (!importTitle.trim()) return;
    const cleanName = importTitle.trim();
    let domain = 'Custom Import';
    try {
      if (importUrl.startsWith('http')) {
        domain = new URL(importUrl).hostname.replace('www.', '');
      }
    } catch {
      domain = 'Custom Import';
    }

    const lines = importRawIngredients
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const parsedBom = lines.map((line) => {
      const match = line.match(/^([\d.]+)\s*([a-zA-Z]+)?\s+(.+)$/);
      if (match) {
        return {
          recipe: cleanName,
          aisle: 'Produce',
          qty: parseFloat(match[1]) || 1,
          unit: match[2] || 'whole',
          ingredient: match[3],
        };
      }
      return {
        recipe: cleanName,
        aisle: 'Produce',
        qty: 1,
        unit: 'whole',
        ingredient: line,
      };
    });

    setRecipes((prev) => [
      {
        id: prev.length + 1,
        name: cleanName,
        category: 'Traybakes, Rice & Mains',
        protein: 'Veggie / Grain / Pasta',
        dairyFree: 'Naturally Dairy-Free',
        shares: 1,
        lastShared: new Date().toISOString().slice(0, 10),
        source: domain,
        url: importUrl || 'Custom',
        dinnerEligible: true,
        baseServings: Number(importServings) || 4,
      },
      ...prev,
    ]);

    if (parsedBom.length > 0) {
      setBom((prev) => [...parsedBom, ...prev]);
    }

    setImportTitle('');
    setImportUrl('');
    setImportRawIngredients('');
    setImportFeedback(`Added "${cleanName}" (${importServings} servings) to your Vault!`);
  };

  return (
    <div className="min-h-screen bg-stone-100/80 text-stone-900 pb-36 font-sans select-none sm:select-auto">
      {/* Compact Top App Header with Household Sync Indicator */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-3.5 py-2.5">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-xs">
              <Utensils className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-stone-900">
              PantryFlow
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {ghConfig.token && (
              <button
                onClick={() => pullHouseholdState(false)}
                title={
                  lastSyncedAt
                    ? `Synced at ${lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — Tap to refresh`
                    : 'Tap to sync household plan'
                }
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition ${
                  syncState === 'error'
                    ? 'bg-rose-50 text-rose-700'
                    : syncState === 'syncing'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-800 active:bg-emerald-100'
                }`}
              >
                {syncState === 'error' ? (
                  <CloudOff className="w-3.5 h-3.5" />
                ) : (
                  <Cloud className={`w-3.5 h-3.5 ${syncState === 'syncing' ? 'animate-pulse' : ''}`} />
                )}
                <span>
                  {syncState === 'syncing'
                    ? 'Syncing...'
                    : syncState === 'error'
                    ? 'Retry'
                    : 'Synced'}
                </span>
              </button>
            )}

            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-100 active:bg-stone-200 text-stone-700 transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Setup</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  ghConfig.token ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto px-3.5 pt-3">
        {/* TAB 1: PLAN */}
        {activeTab === 'plan' && (
          <div className="space-y-3">
            <div className="sticky top-[53px] z-20 bg-white/95 backdrop-blur rounded-2xl border border-stone-200 p-3 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-stone-900">
                    {coverageSummary.totalNights}/7 Nights
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    • {coverageSummary.totalServings} portions
                  </span>
                </div>

                <button
                  onClick={shuffleUnlocked}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 active:bg-emerald-950 text-white text-xs font-bold shadow-xs transition active:scale-95"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Shuffle
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {coverageSummary.dayPills.map((pill, i) => {
                  const color =
                    pill.slotIdx >= 0
                      ? SLOT_COLORS[pill.slotIdx % SLOT_COLORS.length].pill
                      : 'bg-stone-100 text-stone-400 border border-dashed border-stone-300';
                  return (
                    <div key={i} className={`rounded-lg py-1 px-1 text-center ${color}`}>
                      <div className="text-[9px] font-extrabold uppercase opacity-90">
                        {pill.day}
                      </div>
                      <div className="text-[9px] truncate font-medium">
                        {pill.isLeftover ? 'L/O' : pill.shortName}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              {slots.map((slot, idx) => {
                const rec = recipeMap[slot.recipeName];
                const baseServings = rec ? rec.baseServings : 4;
                const totalMade = Math.round(baseServings * slot.batchMult * 10) / 10;
                const perNight = Math.round((totalMade / slot.nights) * 10) / 10;
                const bomCount = bomCountByRecipe[slot.recipeName] || 0;
                const colorObj = SLOT_COLORS[idx % SLOT_COLORS.length];

                return (
                  <div
                    key={slot.id}
                    className={`bg-white rounded-2xl border transition shadow-xs overflow-hidden ${
                      slot.locked
                        ? 'border-emerald-400 ring-1 ring-emerald-100'
                        : 'border-stone-200'
                    }`}
                  >
                    <div className="p-3.5">
                      <div className="flex items-start justify-between gap-2.5">
                        <button
                          onClick={() => {
                            setSwapSlotId(slot.id);
                            setSwapSearch('');
                          }}
                          className="min-w-0 flex-1 text-left group"
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className={`w-2 h-2 rounded-full ${colorObj.bg}`} />
                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                              {slot.label} • Tap to swap
                            </span>
                          </div>
                          <h3 className="text-[15px] font-bold text-stone-900 leading-snug group-active:text-emerald-800 flex items-center gap-1">
                            <span className="line-clamp-2">{slot.recipeName}</span>
                            <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                          </h3>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateSlot(slot.id, { locked: !slot.locked })}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition active:scale-90 ${
                              slot.locked
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-100 text-stone-400 hover:text-stone-700'
                            }`}
                            aria-label={slot.locked ? 'Unlock meal' : 'Lock meal'}
                          >
                            {slot.locked ? (
                              <Lock className="w-4 h-4" />
                            ) : (
                              <Unlock className="w-4 h-4" />
                            )}
                          </button>

                          {slots.length > 1 && (
                            <button
                              onClick={() => removeCookSlot(slot.id)}
                              className="w-9 h-9 rounded-xl flex items-center justify-center bg-stone-100 text-stone-400 hover:bg-rose-50 hover:text-rose-600 active:bg-rose-100 active:text-rose-700 transition active:scale-90"
                              aria-label="Remove meal"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            perNight < 2
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-50 text-emerald-800'
                          }`}
                        >
                          {perNight} srv/night
                        </span>
                        {rec && (
                          <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600">
                            {rec.dairyFree.includes('Naturally')
                              ? 'Dairy-Free'
                              : rec.dairyFree.includes('Side')
                              ? 'DF Base'
                              : 'Dairy'}
                          </span>
                        )}
<button
  onClick={() => setEditBomRecipeName(slot.recipeName)}
  className={`px-2 py-0.5 rounded-md font-semibold underline decoration-dotted underline-offset-2 active:scale-95 transition ${
    bomCount > 0
      ? 'bg-stone-100 text-stone-700 hover:bg-emerald-50 hover:text-emerald-800'
      : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
  }`}
>
  {bomCount > 0 ? `${bomCount} items (+)` : '+ Add items'}
</button>

{rec?.url?.startsWith('http') ? (
  <a
    href={rec.url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold bg-sky-50 text-sky-800 hover:bg-sky-100 active:scale-95 transition"
  >
    <ExternalLink className="w-3 h-3" />
    Recipe
  </a>
) : rec?.source ? (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold bg-stone-100 text-stone-600">
    <BookOpen className="w-3 h-3" />
    {rec.source}
  </span>
) : null}
                        {perNight < 2 && (
                          <span className="inline-flex items-center gap-0.5 text-amber-700 font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Light
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-stone-100">
                        <div className="bg-stone-50 rounded-xl p-1.5 border border-stone-200/70">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 text-center mb-1">
                            Dinner Nights
                          </div>
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => stepNights(slot, -1)}
                              disabled={slot.nights <= 1}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 disabled:opacity-35 active:scale-90"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-extrabold text-stone-900">
                              {slot.nights} {slot.nights === 1 ? 'night' : 'nights'}
                            </span>
                            <button
                              onClick={() => stepNights(slot, 1)}
                              disabled={slot.nights >= 4}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 disabled:opacity-35 active:scale-90"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="bg-stone-50 rounded-xl p-1.5 border border-stone-200/70">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 text-center mb-1">
                            Servings to Make
                          </div>
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => stepBatchMult(slot, -0.5)}
                              disabled={slot.batchMult <= 0.5}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 disabled:opacity-35 active:scale-90"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <div className="text-center leading-tight">
                              <div className="text-xs font-extrabold text-emerald-900">
                                {totalMade} srv
                              </div>
                              <div className="text-[10px] font-semibold text-stone-500">
                                {slot.batchMult}x batch
                              </div>
                            </div>
                            <button
                              onClick={() => stepBatchMult(slot, 0.5)}
                              disabled={slot.batchMult >= 4.0}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 disabled:opacity-35 active:scale-90"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {slots.length < 6 && (
              <button
                onClick={addCookSlot}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-stone-300 active:border-emerald-700 text-stone-600 text-xs font-bold flex items-center justify-center gap-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                Add Another Cook Slot
              </button>
            )}

            <button
              onClick={() => setShowBudgetModal(true)}
              className="w-full py-3 rounded-2xl bg-emerald-800 active:bg-emerald-950 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95"
            >
              <Check className="w-4 h-4" />
              Confirm Week & View Calorie Budget
            </button>
          </div>
        )}

        {/* TAB 2: SHOP */}
        {activeTab === 'shop' && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl border border-stone-200 px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-stone-900">
                  Kitchen Pantry Check
                </h2>
                <p className="text-[11px] text-stone-500">
                  Tap items you already have in stock to exclude them
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">
                {toBuyItems.length} to buy
              </span>
            </div>

            {AISLE_ORDER.map((aisle) => {
              const itemsInAisle = toBuyItems.filter((i) => i.aisle === aisle);
              if (itemsInAisle.length === 0) return null;

              return (
                <div
                  key={aisle}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs"
                >
                  <div className="px-3.5 py-2 bg-stone-50 border-b border-stone-200/80 flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-600">
                      {aisle}
                    </span>
                    <span className="text-[11px] text-stone-400 font-semibold">
                      {itemsInAisle.length}
                    </span>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {itemsInAisle.map((item) => (
                      <button
                        key={item.key}
                        onClick={() =>
                          setInPantryMap((prev) => ({ ...prev, [item.key]: true }))
                        }
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left active:bg-stone-50 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-5 h-5 rounded-md border-2 border-stone-300 bg-white shrink-0" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-stone-900 truncate">
                              {item.ingredient}
                            </div>
                            <div className="text-[11px] text-stone-500 truncate">
                              {item.meals.join(', ')}
                            </div>
                          </div>
                        </div>

                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 shrink-0">
                          {Math.round(item.totalQty * 100) / 100} {item.unit}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            {pantryCheckedItems.length > 0 && (
              <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                <button
                  onClick={() => setShowPantryDrawer(!showPantryDrawer)}
                  className="w-full px-3.5 py-3 flex items-center justify-between text-xs font-bold text-stone-600 bg-stone-50"
                >
                  <span>Already in Pantry ({pantryCheckedItems.length} excluded)</span>
                  {showPantryDrawer ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showPantryDrawer && (
                  <div className="divide-y divide-stone-100">
                    {pantryCheckedItems.map((item) => (
                      <button
                        key={item.key}
                        onClick={() =>
                          setInPantryMap((prev) => ({ ...prev, [item.key]: false }))
                        }
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left bg-stone-50/40"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-5 h-5 rounded-md bg-emerald-700 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs font-semibold line-through text-stone-400 truncate">
                            {item.ingredient}
                          </span>
                        </div>
                        <span className="text-[11px] text-stone-400 font-semibold shrink-0">
                          Tap to restore
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DISCOVER */}
        {activeTab === 'discover' && (
          <div className="space-y-3.5">
            <div className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-sm">
                <Sparkles className="w-4 h-4" />
                Trend-Matched Recipes
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Tap any recipe title to open the full instructions on the original blog.
              </p>

              <div className="space-y-2.5 mt-3">
                {DISCOVER_FEED.filter((d) => !dismissedIds.includes(d.id)).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-stone-200 p-3 bg-stone-50/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {item.matchScore}% Match
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-emerald-700 underline font-medium truncate"
                          >
                            {item.source}
                          </a>
                        </div>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-stone-900 hover:text-emerald-800"
                        >
                          <span>{item.name}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        </a>
                        <p className="text-xs text-stone-600 mt-0.5">{item.matchReason}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-200/70">
                      <span className="text-[11px] text-stone-500">
                        {item.prepTime} • {item.baseServings} srv
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setDismissedIds((prev) => [...prev, item.id])}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-500 active:bg-stone-200"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => handlePromoteDiscover(item)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-800 active:bg-emerald-950 text-white text-xs font-bold"
                        >
                          + Add to Plan
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleManualImport}
              className="bg-white rounded-2xl border border-stone-200 p-3.5 shadow-xs space-y-2.5"
            >
              <h3 className="text-sm font-extrabold text-stone-900">
                Quick-Add Recipe to Vault
              </h3>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Recipe title..."
                  value={importTitle}
                  onChange={(e) => setImportTitle(e.target.value)}
                  className="col-span-2 px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:border-emerald-700"
                  required
                />
                <div className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 bg-stone-50">
                  <span className="text-[11px] text-stone-500">Srv:</span>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={importServings}
                    onChange={(e) => setImportServings(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-stone-900 focus:outline-none"
                  />
                </div>
              </div>
              <input
                type="url"
                placeholder="Paste recipe URL (optional)"
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:border-emerald-700"
              />
              <textarea
                rows={3}
                placeholder="Paste ingredients one per line (e.g. '2 whole Eggplant' or '400 g Chickpeas')..."
                value={importRawIngredients}
                onChange={(e) => setImportRawIngredients(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:outline-none focus:border-emerald-700"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-stone-900 active:bg-stone-800 text-white text-xs font-bold"
              >
                Save to Vault
              </button>
              {importFeedback && (
                <p className="text-xs text-emerald-700 font-semibold">{importFeedback}</p>
              )}
            </form>
          </div>
        )}

        {/* TAB 4: VAULT */}
        {activeTab === 'vault' && (
          <div className="space-y-3">
            <div className="bg-white rounded-2xl border border-stone-200 p-3 shadow-xs space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder={`Search all ${recipes.length} recipes...`}
                  value={vaultSearch}
                  onChange={(e) => setVaultSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-stone-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {['All', 'BOM Ready', 'Naturally Dairy-Free', 'Easy Dairy-Free Base'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setVaultFilter(f)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
                      vaultFilter === f
                        ? 'bg-emerald-800 text-white'
                        : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {recipes
                .filter((r) => {
                  const matchesSearch =
                    r.name.toLowerCase().includes(vaultSearch.toLowerCase()) ||
                    r.category.toLowerCase().includes(vaultSearch.toLowerCase()) ||
                    r.source.toLowerCase().includes(vaultSearch.toLowerCase());
                  if (!matchesSearch) return false;
                  if (vaultFilter === 'BOM Ready') return (bomCountByRecipe[r.name] || 0) > 0;
                  if (vaultFilter === 'Naturally Dairy-Free')
                    return r.dairyFree === 'Naturally Dairy-Free';
                  if (vaultFilter === 'Easy Dairy-Free Base')
                    return r.dairyFree.includes('Dairy-Free');
                  return true;
                })
                .map((r) => {
                  const bCount = bomCountByRecipe[r.name] || 0;
                  const hasUrl = r.url?.startsWith('http');
                  return (
                    <div
                      key={r.id}
                      className="bg-white rounded-xl border border-stone-200 p-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        {hasUrl ? (
                          <a
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm font-bold text-stone-900 hover:text-emerald-800 max-w-full"
                          >
                            <span className="truncate">{r.name}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          </a>
                        ) : (
                          <h4 className="text-sm font-bold text-stone-900 truncate">{r.name}</h4>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-stone-500">
                          <span>{r.source}</span>
                          <span>•</span>
                          <span>{r.shares}x</span>
                          {bCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                              {bCount} BOM
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 bg-stone-100 px-1.5 py-1 rounded-xl shrink-0">
                        <button
                          onClick={() => updateRecipeServings(r.name, -1)}
                          className="w-7 h-7 rounded-lg bg-white text-stone-700 font-bold text-xs shadow-2xs"
                        >
                          -
                        </button>
                        <div className="text-center px-1">
                          <div className="text-xs font-extrabold text-stone-900 leading-none">
                            {r.baseServings || 4}
                          </div>
                          <div className="text-[9px] text-stone-500">srv</div>
                        </div>
                        <button
                          onClick={() => updateRecipeServings(r.name, 1)}
                          className="w-7 h-7 rounded-lg bg-white text-stone-700 font-bold text-xs shadow-2xs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </main>

      {/* FLOATING PUSH TO BRING! BAR */}
      {activeTab === 'shop' && (
        <div className="fixed bottom-[62px] inset-x-0 z-20 px-3.5 pb-2 pointer-events-none">
          <div className="max-w-xl mx-auto bg-emerald-950 text-white rounded-2xl p-3 shadow-xl border border-emerald-800 pointer-events-auto">
            {showBringPreview && toBuyItems.length > 0 && (
              <div className="grid grid-cols-2 gap-1.5 mb-2.5 max-h-40 overflow-y-auto pb-2 border-b border-emerald-800">
                {toBuyItems.map((item) => (
                  <div
                    key={item.key}
                    className="bg-emerald-900/90 border border-emerald-800 rounded-xl p-2"
                  >
                    <div className="text-[11px] font-bold truncate">{item.ingredient}</div>
                    <div className="text-[10px] text-amber-300 font-semibold">
                      {Math.round(item.totalQty * 100) / 100} {item.unit}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {bringStatus && (
              <div
                className={`mb-2 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold ${
                  bringStatus.type === 'error'
                    ? 'bg-rose-900 text-rose-100'
                    : 'bg-emerald-900 text-emerald-100'
                }`}
              >
                {bringStatus.msg}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setShowBringPreview(!showBringPreview)}
                className="text-left min-w-0"
              >
                <div className="text-xs font-extrabold text-white flex items-center gap-1">
                  <span>{toBuyItems.length} items ready</span>
                  <ChevronUp
                    className={`w-3.5 h-3.5 text-emerald-300 transition-transform ${
                      showBringPreview ? 'rotate-180' : ''
                    }`}
                  />
                </div>
                <div className="text-[10px] text-emerald-300 truncate">
                  List: {ghConfig.listName} • Tap to preview
                </div>
              </button>

              <button
                onClick={handlePushToBring}
                disabled={toBuyItems.length === 0 || bringStatus?.type === 'loading'}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 active:bg-amber-400 disabled:opacity-50 text-stone-950 font-extrabold text-xs shadow transition active:scale-95 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                Push to Bring!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM-SHEET SWAP & SLOT ACTIONS DRAWER */}
      {swapSlotId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-stone-900">Swap or Edit Meal</h3>
              <button
                onClick={() => setSwapSlotId(null)}
                className="p-1.5 rounded-full bg-stone-100 text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3.5 py-2.5 bg-stone-50 border-b border-stone-200/80 flex items-center gap-2">
              <button
                onClick={() => {
                  rerollSingleSlot(swapSlotId);
                  setSwapSlotId(null);
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-800 flex items-center justify-center gap-1.5 active:bg-stone-100"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
                Surprise Me (Re-roll)
              </button>
              {slots.length > 1 && (
                <button
                  onClick={() => removeCookSlot(swapSlotId)}
                  className="py-2 px-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 flex items-center justify-center gap-1 active:bg-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>

            <div className="p-3 border-b border-stone-100 space-y-2">
              <input
                type="text"
                autoFocus
                placeholder="Search recipes by name or category..."
                value={swapSearch}
                onChange={(e) => setSwapSearch(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={bomOnlyFilter}
                  onChange={(e) => setBomOnlyFilter(e.target.checked)}
                  className="rounded text-emerald-700"
                />
                Show BOM-ready recipes only (with grocery list)
              </label>
            </div>

            <div className="overflow-y-auto divide-y divide-stone-100">
              {recipes
                .filter((r) => {
                  if (!r.dinnerEligible) return false;
                  if (bomOnlyFilter && !(bomCountByRecipe[r.name] > 0)) return false;
                  return (
                    r.name.toLowerCase().includes(swapSearch.toLowerCase()) ||
                    r.category.toLowerCase().includes(swapSearch.toLowerCase())
                  );
                })
                .map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      updateSlot(swapSlotId, { recipeName: r.name });
                      setSwapSlotId(null);
                    }}
                    className="w-full px-4 py-3 text-left active:bg-emerald-50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-stone-900 truncate">{r.name}</div>
                      <div className="text-[11px] text-stone-500">
                        {r.category} • {r.baseServings || 4} srv
                      </div>
                    </div>
                    {bomCountByRecipe[r.name] > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {bomCountByRecipe[r.name]} items
                      </span>
                    )}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* RECIPE INGREDIENT (BOM) EDITOR DRAWER */}
      {editBomRecipeName && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Saved for All Future Plans
                </div>
                <h3 className="text-sm font-extrabold text-stone-900 truncate">
                  {editBomRecipeName}
                </h3>
              </div>
              <button
                onClick={() => setEditBomRecipeName(null)}
                className="p-1.5 rounded-full bg-stone-100 text-stone-600 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleAddBomItem}
              className="p-3.5 bg-stone-50 border-b border-stone-200 space-y-2 text-xs"
            >
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Item (e.g. Avocado, Parmesan)"
                  value={newIngForm.ingredient}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, ingredient: e.target.value })
                  }
                  className="col-span-2 px-3 py-2 rounded-xl bg-white border border-stone-300 focus:outline-none focus:border-emerald-700"
                  required
                />
                <select
                  value={newIngForm.aisle}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, aisle: e.target.value })
                  }
                  className="px-2 py-2 rounded-xl bg-white border border-stone-300 text-[11px] focus:outline-none focus:border-emerald-700"
                >
                  {AISLE_ORDER.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  placeholder="Qty"
                  value={newIngForm.qty}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, qty: e.target.value })
                  }
                  className="w-20 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs"
                />
                <input
                  type="text"
                  placeholder="Unit (g, whole, tbsp)"
                  value={newIngForm.unit}
                  onChange={(e) =>
                    setNewIngForm({ ...newIngForm, unit: e.target.value })
                  }
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold active:bg-emerald-950 shrink-0"
                >
                  + Add
                </button>
              </div>
            </form>

            <div className="overflow-y-auto divide-y divide-stone-100 flex-1">
              {bom
                .filter((b) => b.recipe === editBomRecipeName)
                .map((b, i) => (
                  <div
                    key={`${b.ingredient}-${i}`}
                    className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-stone-900 truncate">
                        {b.ingredient}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {b.aisle} • {b.qty} {b.unit}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        handleRemoveBomItem(editBomRecipeName, b.ingredient)
                      }
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                      aria-label={`Remove ${b.ingredient}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              {bom.filter((b) => b.recipe === editBomRecipeName).length === 0 && (
                <div className="p-6 text-center text-xs text-stone-400">
                  No ingredients saved for this recipe yet. Add your first item above.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BRING! SETUP & 1-TAP MAGIC LINK MODAL */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-stone-900">
                Bring! & Household Sync Setup
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-full bg-stone-100 text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">GitHub Username</label>
                  <input
                    type="text"
                    value={ghConfig.owner}
                    onChange={(e) => setGhConfig({ ...ghConfig, owner: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Repository</label>
                  <input
                    type="text"
                    value={ghConfig.repo}
                    onChange={(e) => setGhConfig({ ...ghConfig, repo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Fine-Grained GitHub Token
                </label>
                <input
                  type="password"
                  placeholder="github_pat_..."
                  value={ghConfig.token}
                  onChange={(e) => setGhConfig({ ...ghConfig, token: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Target Bring! List Name
                </label>
                <input
                  type="text"
                  placeholder="Groceries"
                  value={ghConfig.listName}
                  onChange={(e) => setGhConfig({ ...ghConfig, listName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {ghConfig.token && (
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="font-bold text-emerald-950">
                    Share Setup With Naomi's Phone (1-Tap)
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Copy this link and text it to your wife—opening it on her phone auto-configures both Bring! push and shared household meal plan sync.
                  </p>
                  <button
                    onClick={handleCopyMagicSetupLink}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-800 text-white font-bold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    {copiedKey === 'magic' ? 'Magic Setup Link Copied!' : 'Copy Magic Setup Link'}
                  </button>
                </div>
              )}
            </div>

            <div className="p-3.5 border-t border-stone-200 bg-stone-50">
              <button
                onClick={() => setShowSettings(false)}
                className="w-full py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WEEKLY DISCRETIONARY CALORIE BUDGET DRAWER */}
      {showBudgetModal && (() => {
        const baseKcal = useSimpleBreakfast ? 1060 : 1227;
        const baseProt = useSimpleBreakfast ? 86.7 : 94.6;
        const fixedKcal = baseKcal + (addChickenAddon ? 115 : 0);
        const fixedProt = baseProt + (addChickenAddon ? 22.5 : 0);
        const plannedNames = slots.map((s) => s.recipeName).filter(Boolean);

        return (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
            <div className="bg-white w-full max-w-xl rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
              <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Periodized Targets
                  </div>
                  <h3 className="text-sm font-extrabold text-stone-900">
                    Weekly Calorie Budget
                  </h3>
                </div>
                <button
                  onClick={() => setShowBudgetModal(false)}
                  className="p-1.5 rounded-full bg-stone-100 text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5">
                  <label className="flex items-center gap-2 font-semibold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSimpleBreakfast}
                      onChange={(e) => setUseSimpleBreakfast(e.target.checked)}
                      className="rounded text-emerald-700"
                    />
                    <span>Simplified breakfast (Weet-Bix + milk only, -167 kcal)</span>
                  </label>
                  <label className="flex items-center gap-2 font-semibold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addChickenAddon}
                      onChange={(e) => setAddChickenAddon(e.target.checked)}
                      className="rounded text-emerald-700"
                    />
                    <span>+100g raw poached chicken at dinner (+115 kcal / +22.5g P)</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-stone-500 mb-1">
                        Lift Day Target (kcal)
                      </label>
                      <input
                        type="number"
                        value={liftTarget}
                        onChange={(e) => setLiftTarget(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-stone-300 font-bold text-stone-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-stone-500 mb-1">
                        Rest Day Target (kcal)
                      </label>
                      <input
                        type="number"
                        value={restTarget}
                        onChange={(e) => setRestTarget(Number(e.target.value) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-stone-300 font-bold text-stone-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1 text-[11px] text-stone-500">
                  <span>Fixed baseline (excl. family dinner)</span>
                  <span className="font-bold text-stone-900">
                    {fixedKcal} kcal • {fixedProt.toFixed(1)}g P
                  </span>
                </div>

                <div className="space-y-2">
                  {plannedNames.map((name, idx) => {
                    const meta = cutMeta[name] || {};
                    const dKcal = meta.est_kcal_per_serve ?? 0;
                    const dProt = meta.est_protein_g ?? 0;
                    const liftRem = liftTarget - fixedKcal - dKcal;
                    const restRem = restTarget - fixedKcal - dKcal;
                    const protRem = 140 - fixedProt - dProt;

                    return (
                      <div
                        key={`${name}-${idx}`}
                        className="rounded-2xl border border-stone-200 p-3 bg-white space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-stone-900 text-[13px] leading-snug">
                            {name}
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold shrink-0">
                            ~{dKcal} kcal • ~{dProt}g P
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="rounded-xl bg-emerald-50 border border-emerald-100 py-1.5 px-1">
                            <div className="text-[9px] font-bold uppercase text-emerald-700">
                              Lift Left
                            </div>
                            <div className="text-xs font-extrabold text-emerald-950">
                              {liftRem >= 0 ? `+${liftRem}` : liftRem}
                            </div>
                          </div>
                          <div
                            className={`rounded-xl border py-1.5 px-1 ${
                              restRem < 100
                                ? 'bg-amber-50 border-amber-200'
                                : 'bg-stone-50 border-stone-200'
                            }`}
                          >
                            <div
                              className={`text-[9px] font-bold uppercase ${
                                restRem < 100 ? 'text-amber-700' : 'text-stone-500'
                              }`}
                            >
                              Rest Left
                            </div>
                            <div
                              className={`text-xs font-extrabold ${
                                restRem < 100 ? 'text-amber-900' : 'text-stone-900'
                              }`}
                            >
                              {restRem >= 0 ? `+${restRem}` : restRem}
                            </div>
                          </div>
                          <div className="rounded-xl bg-sky-50 border border-sky-100 py-1.5 px-1">
                            <div className="text-[9px] font-bold uppercase text-sky-700">
                              P to 140g
                            </div>
                            <div className="text-xs font-extrabold text-sky-950">
                              {protRem > 0 ? `+${protRem.toFixed(1)}g` : 'Hit'}
                            </div>
                          </div>
                        </div>

                        {meta.cut_swap && (
                          <div className="text-[11px] text-sky-800 bg-sky-50/60 rounded-lg px-2.5 py-1.5">
                            <strong>Cut swap:</strong> {meta.cut_swap}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 border-t border-stone-200 bg-stone-50">
                <button
                  onClick={() => setShowBudgetModal(false)}
                  className="w-full py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4-TAB MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-stone-200 px-2 py-1">
        <div className="max-w-xl mx-auto grid grid-cols-4 gap-1">
          {[
            { id: 'plan', label: 'Plan', icon: Calendar },
            { id: 'shop', label: 'Shop', icon: ShoppingBag, badge: toBuyItems.length },
            { id: 'discover', label: 'Discover', icon: Sparkles },
            { id: 'vault', label: 'Vault', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
                  active
                    ? 'bg-emerald-50 text-emerald-800 font-extrabold'
                    : 'text-stone-500 hover:text-stone-800 font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-stone-950 text-[10px] font-extrabold flex items-center justify-center">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-0.5">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}