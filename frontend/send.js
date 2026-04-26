const SIZE_META = {
  small:  { label: "Small",  maxKg: 0.5, basePrice: 49 },
  medium: { label: "Medium", maxKg: 2,   basePrice: 99 },
  large:  { label: "Large",  maxKg: 5,   basePrice: 199 },
};

const form           = document.getElementById("send-form");
const sizeSelect     = document.getElementById("parcel-size");
const weightInput    = document.getElementById("parcel-weight");
const speedOptions   = document.querySelectorAll(".speed-option");
const selectedSpeedInput = document.getElementById("selected-speed");

function updateSummary() {
  const size   = sizeSelect.value;
  const weight = parseFloat(weightInput.value) || 0;
  const speed  = selectedSpeedInput.value;
  const meta   = SIZE_META[size];
  const weightFee = Math.max(0, weight - 0.5) * 30;
  const speedFee  = speed === "express" ? 99 : 0;
  const total     = Math.round(meta.basePrice + weightFee + speedFee);

  document.getElementById("summary-size").textContent  = meta.label;
  document.getElementById("summary-weight").textContent = `${weight} kg`;
  document.getElementById("summary-speed").textContent  = speed.charAt(0).toUpperCase() + speed.slice(1);
  document.getElementById("summary-eta").textContent    = speed === "express" ? "20–30 min" : "45–75 min";
  document.getElementById("summary-total").textContent  = `₹${total}`;
  weightInput.max = meta.maxKg;
}

sizeSelect.addEventListener("change", updateSummary);
weightInput.addEventListener("input", updateSummary);
speedOptions.forEach(opt => {
  opt.addEventListener("click", () => {
    speedOptions.forEach(o => o.classList.remove("active"));
    opt.classList.add("active");
    selectedSpeedInput.value = opt.dataset.speed;
    updateSummary();
  });
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const data     = Object.fromEntries(formData.entries());
  const submitBtn = form.querySelector('button[type="submit"]') || document.getElementById('book-btn');

  if (parseFloat(data.weightKg) > SIZE_META[data.size].maxKg) {
    showToast(`Weight exceeds ${SIZE_META[data.size].maxKg} kg for ${data.size} parcel`, "error");
    return;
  }

  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Booking…'; }

  try {
    const parcel = await apiBookParcel({
      sender: {
        name:    data.senderName    || 'Sender',
        phone:   data.senderPhone   || '9999999999',
        address: data.pickupAddress || 'Pickup Address',
        pincode: data.pickupPincode || '600001',
      },
      recipient: {
        name:    data.recipientName  || 'Recipient',
        phone:   data.recipientPhone || '9999999999',
        address: data.dropAddress    || 'Drop Address',
        pincode: data.dropPincode    || '600002',
      },
      parcelDetails: {
        description:  data.description || '',
        weightKg:     parseFloat(data.weightKg) || 0.5,
        sizeCategory: data.size || 'small',
        isFragile:    data.fragile === 'on',
      },
    });

    localStorage.setItem("drone-last-order-id", parcel.parcelId);
    showToast(`✅ Parcel booked! ID: ${parcel.parcelId}`);
    setTimeout(() => { window.location.href = "track.html"; }, 1500);
  } catch (error) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Book Drone Pickup'; }
    showToast(error.message || "Unable to book parcel", "error");
  }
});

updateSummary();
