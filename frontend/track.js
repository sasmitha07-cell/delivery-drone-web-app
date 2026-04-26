const STAGES = [
  { key: "placed",     label: "Order Placed" },
  { key: "confirmed",  label: "Order Confirmed" },
  { key: "dispatched", label: "Drone Dispatched" },
  { key: "in_flight",  label: "Drone In Flight" },
  { key: "delivered",  label: "Delivered" },
];

let simulationProgress = 0;
let eta = 28 * 60;
let currentOrderData = null;

// Read ID from URL param or localStorage
const urlParams  = new URLSearchParams(window.location.search);
const orderId    = urlParams.get('id') || localStorage.getItem("drone-last-order-id");

function updateSimulation() {
  simulationProgress = Math.min(1, simulationProgress + 0.001);
  eta = Math.max(0, eta - 1);

  const minutes = Math.floor(eta / 60);
  const seconds = eta % 60;
  const etaEl   = document.getElementById("display-eta");
  const battEl  = document.getElementById("display-battery");

  if (etaEl && !currentOrderData?.status?.includes('delivered')) {
    etaEl.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }
  if (battEl) battEl.textContent = `${Math.round(100 - simulationProgress * 35)}%`;

  updateDroneMarker(simulationProgress);
  if (!currentOrderData) updateTimeline(simulationProgress);
}

function updateDroneMarker(p) {
  const t = p;
  const x = (1-t)**3*85 + 3*(1-t)**2*t*220 + 3*(1-t)*t**2*500 + t**3*710;
  const y = (1-t)**3*280 + 3*(1-t)**2*t*80  + 3*(1-t)*t**2*60  + t**3*250;
  const marker = document.getElementById("drone-marker");
  if (marker) marker.setAttribute("transform", `translate(${x}, ${y})`);
}

function updateTimeline(p, order = null) {
  const timeline = document.getElementById("timeline");
  if (!timeline) return;

  let stageIndex = 0;

  if (order) {
    // Map real status to stage index
    const statusMap = { placed: 0, confirmed: 1, dispatched: 2, in_flight: 3, delivered: 4 };
    stageIndex = statusMap[order.status] ?? 0;
  } else {
    stageIndex = Math.min(STAGES.length - 1, Math.floor(p * (STAGES.length - 0.01)));
  }

  timeline.innerHTML = STAGES.map((s, i) => {
    const done      = i <= stageIndex;
    const isCurrent = i === stageIndex;
    return `
      <li class="flex items-center gap-3">
        <div class="h-9 w-9 rounded-full flex items-center justify-center transition"
          style="background-color:${done?'var(--primary)':'var(--secondary)'};color:${done?'var(--primary-foreground)':'var(--muted-foreground)'};">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="flex-1">
          <p class="font-medium" style="color:${done?'var(--foreground)':'var(--muted-foreground)'}">${s.label}</p>
          ${isCurrent && order?.status !== 'delivered' ? '<p class="text-xs text-primary">In progress…</p>' : ''}
        </div>
        ${done ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-success"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : ''}
      </li>
    `;
  }).join('');
}

async function loadOrder(id) {
  if (!id) return;
  const statusEl = document.getElementById("api-status");
  try {
    // Try as shop order first, then parcel
    let data;
    try { data = await apiGetOrder(id); } catch (_) {}
    if (!data) { try { data = await apiTrackParcel(id); } catch (_) {} }
    if (!data) throw new Error('Not found');

    currentOrderData = data;
    const ordIdEl = document.getElementById("display-order-id");
    if (ordIdEl) ordIdEl.textContent = data.orderId || data.parcelId || id;
    if (statusEl) statusEl.textContent = `Status: ${data.status}`;

    // Update ETA
    const etaEl = document.getElementById("display-eta");
    if (etaEl && data.estimatedDelivery) {
      const diff = new Date(data.estimatedDelivery) - Date.now();
      if (diff > 0) {
        const m = Math.floor(diff / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        etaEl.textContent = `${m}:${s.toString().padStart(2, '0')}`;
      } else if (data.status === 'delivered') {
        etaEl.textContent = 'Delivered ✓';
      }
    }

    updateTimeline(0, data);

    // Show latest event
    if (data.trackingEvents?.length) {
      const latest = data.trackingEvents[data.trackingEvents.length - 1];
      if (statusEl) statusEl.textContent = latest.message || `Status: ${data.status}`;
    }
  } catch (e) {
    if (statusEl) statusEl.textContent = `Not found — showing demo`;
  }
}

// Manual track form
document.addEventListener('DOMContentLoaded', () => {
  const trackForm = document.getElementById('track-form');
  if (trackForm) {
    trackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inputId = document.getElementById('track-id-input')?.value?.trim().toUpperCase();
      if (inputId) {
        history.pushState({}, '', `?id=${inputId}`);
        await loadOrder(inputId);
      }
    });
  }

  if (orderId) {
    const ordIdEl = document.getElementById("display-order-id");
    if (ordIdEl) ordIdEl.textContent = orderId;
    loadOrder(orderId);
    setInterval(() => loadOrder(orderId), 15000);
  }
});

setInterval(updateSimulation, 1000);
updateSimulation();
