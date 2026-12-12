/* ==========================================================================
   DENTAL HUB — Motion Choreography & Interactive Controls
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Footer year
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Helper: timezone-safe local YYYY-MM-DD
  const toLocalIso = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  // Default appointment date to today
  const dateInput = document.getElementById("apptDate");
  if (dateInput) {
    const today = toLocalIso(new Date());
    dateInput.min = today;
    dateInput.value = today;
  }

  // ------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ------------------------------------------------------------------------
  // 2. GSAP After-Effects Choreography (Clip-path curtain + Staggered reveals)
  // ------------------------------------------------------------------------
  if (!prefersReducedMotion && typeof gsap !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance timeline
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });

    heroTl
      .from(".hero-anim", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        clearProps: "transform,opacity"
      })
      .from("#heroFrame", {
        y: 16,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity"
      }, "-=0.5");

    // Staggered hairline grid cards on scroll
    gsap.from(".srv-card", {
      scrollTrigger: {
        trigger: "#servicesGrid",
        start: "top 82%",
        once: true
      },
      y: 22,
      opacity: 0,
      duration: 0.6,
      stagger: 0.07,
      ease: "power2.out",
      clearProps: "transform,opacity"
    });

    gsap.from(".rv-card", {
      scrollTrigger: {
        trigger: ".rvgrid",
        start: "top 84%",
        once: true
      },
      y: 20,
      opacity: 0,
      duration: 0.55,
      stagger: 0.09,
      ease: "power2.out",
      clearProps: "transform,opacity"
    });
  }

  // ------------------------------------------------------------------------
  // 2B. Hero Clinic Interior Auto-Slider (Right-to-Left)
  // ------------------------------------------------------------------------
  const sliderTrack = document.getElementById("heroSliderTrack");
  const slideTag = document.getElementById("heroSlideTag");
  const slideDots = document.querySelectorAll("#heroSlideDots .slide-dot");
  const slideLabels = [
    "01 / 04 · CLINICAL SUITE",
    "02 / 04 · IMPLANT OPERATORY",
    "03 / 04 · CONSULTATION STUDIO",
    "04 / 04 · STERILE CARE"
  ];

  if (sliderTrack && slideDots.length > 0) {
    let currentSlide = 0;
    const totalSlides = slideDots.length;
    let slideTimer = null;

    const goToSlide = (idx) => {
      currentSlide = (idx + totalSlides) % totalSlides;
      sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
      if (slideTag) slideTag.textContent = slideLabels[currentSlide] || "";
      slideDots.forEach((dot, i) => {
        dot.setAttribute("aria-current", i === currentSlide ? "true" : "false");
      });
    };

    const startAutoSlide = () => {
      if (prefersReducedMotion) return;
      clearInterval(slideTimer);
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), 3500);
    };

    slideDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetIdx = Number(dot.getAttribute("data-slide"));
        goToSlide(targetIdx);
        startAutoSlide();
      });
    });

    const heroFrame = document.getElementById("heroFrame");
    if (heroFrame) {
      heroFrame.addEventListener("mouseenter", () => clearInterval(slideTimer));
      heroFrame.addEventListener("mouseleave", startAutoSlide);
    }

    startAutoSlide();
  }

  // ------------------------------------------------------------------------
  // 3. Services Category Filtering + Synchronized 3D Specialty Explorer
  // ------------------------------------------------------------------------
  const filterButtons = document.querySelectorAll(".filter-bar .chip");
  const serviceCards = document.querySelectorAll(".srv-card");
  const srv3dViewer = document.getElementById("srv3dViewer");
  const srv3dTag = document.getElementById("srv3dTag");
  const srv3dTitle = document.getElementById("srv3dTitle");
  const srv3dDesc = document.getElementById("srv3dDesc");
  const srv3dBtns = document.querySelectorAll(".srv-3d-btn");

  const specialtyModels = {
    all: {
      src: "assets/models/teeth.glb",
      tag: "3D ANATOMY · FULL DENTAL ARCH",
      title: "Full Mouth Rehabilitation & Occlusion",
      desc: "Rotate the 3D anatomical arch to inspect how prosthodontic crowns, implants, and restorative dentistry align for balanced bite force."
    },
    implants: {
      src: "assets/models/mandible-jaw.glb",
      tag: "3D ANATOMY · MANDIBLE & IMPLANTS",
      title: "3D Guided Implants & Jaw Prosthetics",
      desc: "Inspect mandibular bone architecture used to plan titanium dental implants, implant-supported overdentures, and fixed bridges."
    },
    aesthetic: {
      src: "assets/models/tooth-sculpted.glb",
      tag: "3D ANATOMY · CERAMIC CROWN",
      title: "Digital Smile Design & All-Ceramic Veneers",
      desc: "Explore sculpted enamel morphology crafted for custom porcelain laminates and natural light-transmitting zirconia crowns."
    },
    endodontics: {
      src: "assets/models/molar-rct.glb",
      tag: "3D ANATOMY · MOLAR ROOT CANALS",
      title: "Painless Single-Sitting Root Canal (RCT)",
      desc: "Examine multi-root maxillary molar canal anatomy treated with torque-controlled rotary endodontics and apex location."
    },
    specialized: {
      src: "assets/models/canine-aesthetic.glb",
      tag: "3D ANATOMY · CANINE & OCCLUSION",
      title: "TMJ Gnathology & Pediatric Care",
      desc: "Canine guidance plays a key role in TMJ jaw balance, bruxism splint therapy, and preventive pediatric bite development."
    }
  };

  function setService3dModel(key) {
    const info = specialtyModels[key] || specialtyModels.all;
    if (srv3dViewer && srv3dViewer.getAttribute("src") !== info.src) {
      srv3dViewer.setAttribute("src", info.src);
    }
    if (srv3dTag) srv3dTag.textContent = info.tag;
    if (srv3dTitle) srv3dTitle.textContent = info.title;
    if (srv3dDesc) srv3dDesc.textContent = info.desc;
    srv3dBtns.forEach((b) => {
      b.setAttribute("data-on", b.getAttribute("data-model") === key ? "1" : "0");
    });
  }

  srv3dBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-model") || "all";
      setService3dModel(key);
    });
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => b.setAttribute("data-on", "0"));
      btn.setAttribute("data-on", "1");

      serviceCards.forEach((card) => {
        const cat = card.getAttribute("data-category");
        if (target === "all" || cat === target) {
          card.classList.remove("is-hidden");
        } else {
          card.classList.add("is-hidden");
        }
      });

      setService3dModel(target);
    });
  });

  // Pre-select service & open modal when clicking "Book Consult ->"
  const serviceSelect = document.getElementById("serviceSelect");
  const modalServiceSelect = document.getElementById("mService");
  document.querySelectorAll(".srv-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const chosen = link.getAttribute("data-service");
      if (chosen && serviceSelect) serviceSelect.value = chosen;
      if (chosen && modalServiceSelect) modalServiceSelect.value = chosen;
      if (typeof openApptModal === "function") openApptModal();
    });
  });

  // ------------------------------------------------------------------------
  // 4. Equipment Interactive Showcase (3D Target + Clinic Photo Toggle)
  // ------------------------------------------------------------------------
  const equipmentData = [
    {
      title: "Digital RVG & 3D Implant Planning",
      desc: "Instant high-definition chairside radiography reduces radiation exposure by up to 80% compared to conventional film while allowing Dr. Nagargoje to measure root morphology and bone volume in real time.",
      spec1: "Instant Chairside Diagnosis",
      spec2: "80% Lower Radiation",
      img: "https://images.unsplash.com/photo-1770321119162-05c18fbcfdb9?auto=format&fit=crop&w=1100&q=85",
      model: "assets/models/mandible-jaw.glb"
    },
    {
      title: "Torque-Controlled Rotary & Apex Locator",
      desc: "Automated endodontic handpieces paired with electronic apex locators clean and shape root canals smoothly in a single sitting, minimizing post-operative sensitivity.",
      spec1: "Single-Sitting RCT Ready",
      spec2: "0.1mm Apex Precision",
      img: "https://images.unsplash.com/photo-1609918438269-9a4c5f8fe3a4?auto=format&fit=crop&w=1100&q=85",
      model: "assets/models/molar-rct.glb"
    },
    {
      title: "Surgical Physiodispenser & Torque Unit",
      desc: "Microprocessor-controlled implant motor with sterile saline irrigation ensures atraumatic osteotomy preparation and calibrated primary implant stability.",
      spec1: "Calibrated 5–70 Ncm Torque",
      spec2: "Thermal-Safe Osteotomy",
      img: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1100&q=85",
      model: "assets/models/teeth.glb"
    },
    {
      title: "Class-B Vacuum Autoclave Suite",
      desc: "Hospital-grade fractionated pre-vacuum sterilization eliminates air pockets inside hollow handpieces, followed by UV-sealed individual pouch storage.",
      spec1: "134°C Vacuum Cycle",
      spec2: "100% Sealed Asepsis",
      img: "https://images.unsplash.com/photo-1663755489920-5e09f66d011a?auto=format&fit=crop&w=1100&q=85",
      model: "assets/models/tooth-sculpted.glb"
    }
  ];

  const equipBtns = document.querySelectorAll(".equip-item");
  const equipImg = document.getElementById("equipImg");
  const equip3dViewer = document.getElementById("equip3dViewer");
  const equipModeBtns = document.querySelectorAll(".equip-mode-btn");
  const equipTitle = document.getElementById("equipTitle");
  const equipDesc = document.getElementById("equipDesc");
  const equipSpec1 = document.getElementById("equipSpec1");
  const equipSpec2 = document.getElementById("equipSpec2");

  equipModeBtns.forEach((mBtn) => {
    mBtn.addEventListener("click", () => {
      const mode = mBtn.getAttribute("data-mode");
      equipModeBtns.forEach((b) => b.setAttribute("data-on", b === mBtn ? "1" : "0"));
      if (equip3dViewer && equipImg) {
        if (mode === "3d") {
          equip3dViewer.style.display = "block";
          equipImg.style.display = "none";
        } else {
          equip3dViewer.style.display = "none";
          equipImg.style.display = "block";
        }
      }
    });
  });

  equipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-equip"));
      const item = equipmentData[idx];
      if (!item) return;

      equipBtns.forEach((b) => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");

      if (equipTitle) equipTitle.textContent = item.title;
      if (equipDesc) equipDesc.textContent = item.desc;
      if (equipSpec1) equipSpec1.textContent = item.spec1;
      if (equipSpec2) equipSpec2.textContent = item.spec2;
      if (equip3dViewer && item.model) {
        equip3dViewer.setAttribute("src", item.model);
      }
      if (equipImg) {
        equipImg.style.opacity = "0.2";
        equipImg.src = item.img;
        equipImg.alt = item.title;
        equipImg.onload = () => {
          equipImg.style.opacity = "1";
        };
      }
    });
  });

  // ------------------------------------------------------------------------
  // 5. Appointment Slot Selection & Form Submission
  // ------------------------------------------------------------------------
  let selectedSlot = "09:30 AM";
  const slotBtns = document.querySelectorAll(".slot-btn");

  slotBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      slotBtns.forEach((b) => b.setAttribute("data-on", "0"));
      btn.setAttribute("data-on", "1");
      selectedSlot = btn.getAttribute("data-slot") || "09:30 AM";
    });
  });

  const apptForm = document.getElementById("apptForm");
  const apptConfirm = document.getElementById("apptConfirm");
  const apptSummary = document.getElementById("apptSummary");
  const formError = document.getElementById("formError");
  const waLink = document.getElementById("waLink");
  const resetApptBtn = document.getElementById("resetApptBtn");

  if (apptForm && apptConfirm && apptSummary) {
    apptForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = document.getElementById("patientName").value.trim();
      const phone = document.getElementById("patientPhone").value.trim();
      const service = document.getElementById("serviceSelect").value;
      const dateVal = document.getElementById("apptDate").value;
      const notes = document.getElementById("apptNotes").value.trim();

      if (!name || !phone || !dateVal) {
        if (formError) {
          formError.textContent = "Please enter your name, mobile number, and preferred date.";
          formError.style.color = "#8b261d";
        }
        return;
      }

      if (formError) {
        formError.textContent = "No prepayment required. Walk-in emergencies welcome.";
        formError.style.color = "";
      }

      apptSummary.innerHTML = `
        <div><strong>Patient:</strong> ${escapeHtml(name)}</div>
        <div><strong>Mobile:</strong> ${escapeHtml(phone)}</div>
        <div><strong>Specialty:</strong> ${escapeHtml(service)}</div>
        <div><strong>Slot:</strong> ${escapeHtml(dateVal)} · ${escapeHtml(selectedSlot)}</div>
      `;

      const message = [
        "Hello Dr. Yogesh Nagargoje's DENTAL HUB,",
        `I would like to book an appointment:`,
        `• Name: ${name}`,
        `• Phone: ${phone}`,
        `• Specialty: ${service}`,
        `• Date & Time: ${dateVal} at ${selectedSlot}`,
        notes ? `• Notes: ${notes}` : ""
      ]
        .filter(Boolean)
        .join("\n");

      if (waLink) {
        waLink.href = `https://wa.me/919405363270?text=${encodeURIComponent(message)}`;
      }

      apptForm.style.display = "none";
      apptConfirm.classList.add("is-visible");
    });
  }

  if (resetApptBtn && apptForm && apptConfirm) {
    resetApptBtn.addEventListener("click", () => {
      apptConfirm.classList.remove("is-visible");
      apptForm.style.display = "block";
      apptForm.reset();
      if (dateInput) dateInput.value = new Date().toISOString().split("T")[0];
    });
  }

  // ------------------------------------------------------------------------
  // 6. Full-Screen Smart Appointment Modal (Auto-date & Live Slot Engine)
  // ------------------------------------------------------------------------
  const apptModal = document.getElementById("apptModal");
  const closeModalBtn = document.getElementById("closeApptModal");
  const modalDateStrip = document.getElementById("modalDateStrip");
  const modalSlotStrip = document.getElementById("modalSlotStrip");
  const modalDateHint = document.getElementById("modalDateHint");
  const modalSlotCount = document.getElementById("modalSlotCount");
  const modalCustomDate = document.getElementById("mCustomDate");
  const modalForm = document.getElementById("modalApptForm");
  const modalConfirm = document.getElementById("modalApptConfirm");
  const modalSummary = document.getElementById("modalApptSummary");
  const modalError = document.getElementById("modalFormError");
  const modalWaLink = document.getElementById("modalWaLink");
  const modalResetBtn = document.getElementById("modalResetBtn");
  const modalDoneBtn = document.getElementById("modalDoneBtn");

  // Clinic hours 9:00 AM - 10:00 PM (last consultation slot 9:00 PM)
  const baseClinicSlots = [
    { label: "09:30 AM", hour: 9, min: 30 },
    { label: "10:30 AM", hour: 10, min: 30 },
    { label: "11:30 AM", hour: 11, min: 30 },
    { label: "12:30 PM", hour: 12, min: 30 },
    { label: "04:30 PM", hour: 16, min: 30 },
    { label: "05:30 PM", hour: 17, min: 30 },
    { label: "06:30 PM", hour: 18, min: 30 },
    { label: "07:30 PM", hour: 19, min: 30 },
    { label: "08:30 PM", hour: 20, min: 30 },
    { label: "09:00 PM", hour: 21, min: 0 }
  ];

  // Deterministic booked-slot simulation per day offset so each day has distinct availability
  const bookedByDayOffset = {
    0: ["10:30 AM", "05:30 PM"],
    1: ["11:30 AM", "06:30 PM"],
    2: ["09:30 AM", "04:30 PM", "07:30 PM"]
  };

  function getAvailableSlotsForDate(dateObj, dayOffset) {
    // Sunday is clinic off
    if (dateObj.getDay() === 0) return [];

    const now = new Date();
    const isToday = dayOffset === 0;
    const booked = bookedByDayOffset[dayOffset] || ["12:30 PM"];

    return baseClinicSlots.filter((slot) => {
      if (booked.includes(slot.label)) return false;
      if (isToday) {
        const slotTime = new Date(dateObj);
        slotTime.setHours(slot.hour, slot.min, 0, 0);
        // Require at least 30 mins lead time for same-day booking
        if (slotTime.getTime() <= now.getTime() + 30 * 60 * 1000) return false;
      }
      return true;
    });
  }

  // Build next 10 open clinic days (excluding Sundays) & auto-detect earliest available
  const upcomingDays = [];
  const baseDate = new Date();
  baseDate.setHours(0, 0, 0, 0);

  if (modalCustomDate) {
    modalCustomDate.min = toLocalIso(baseDate);
  }

  for (let i = 0; upcomingDays.length < 10 && i < 20; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    if (d.getDay() === 0) continue; // Skip Sunday (clinic off)

    const iso = toLocalIso(d);
    const dayName = i === 0 ? "Today" : i === 1 ? "Tom" : d.toLocaleDateString("en-IN", { weekday: "short" });
    const dateNum = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    const slots = getAvailableSlotsForDate(d, i);
    upcomingDays.push({ iso, dayName, dateNum, slots, offset: i });
  }

  const earliestAvailableDay = upcomingDays.find((d) => d.slots.length > 0) || upcomingDays[0];
  let modalVisitType = "New Patient";
  let modalSelectedDate = earliestAvailableDay.iso;
  let modalSelectedSlot = earliestAvailableDay.slots[0]?.label || "09:30 AM";

  if (modalCustomDate) {
    modalCustomDate.value = modalSelectedDate;
    modalCustomDate.addEventListener("change", () => {
      const picked = modalCustomDate.value;
      if (!picked) return;
      const [y, m, day] = picked.split("-").map(Number);
      const pickedDate = new Date(y, m - 1, day);
      pickedDate.setHours(0, 0, 0, 0);

      if (pickedDate.getDay() === 0) {
        modalSelectedDate = picked;
        modalSelectedSlot = "";
        if (modalDateHint) modalDateHint.textContent = "Sunday Closed";
        renderModalDates();
        renderModalSlots([], true);
        return;
      }

      const diffDays = Math.round((pickedDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24));
      const slots = getAvailableSlotsForDate(pickedDate, diffDays);
      modalSelectedDate = picked;
      modalSelectedSlot = slots[0]?.label || "";
      if (modalDateHint) {
        modalDateHint.textContent = pickedDate.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" });
      }
      renderModalDates();
      renderModalSlots(slots, false);
    });
  }

  function renderModalDates() {
    if (!modalDateStrip) return;
    modalDateStrip.innerHTML = "";
    upcomingDays.forEach((day) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "date-card";
      btn.setAttribute("data-date", day.iso);
      btn.setAttribute("data-on", day.iso === modalSelectedDate ? "1" : "0");
      if (day.slots.length === 0) btn.disabled = true;

      btn.innerHTML = `
        <span class="date-card-top">
          <span class="date-card-day">${day.dayName}</span>
          <span class="date-card-slots tnum">${day.slots.length}s</span>
        </span>
        <span class="date-card-num tnum">${day.dateNum}</span>
      `;

      btn.addEventListener("click", () => {
        modalSelectedDate = day.iso;
        modalSelectedSlot = day.slots[0]?.label || "";
        if (modalCustomDate) modalCustomDate.value = day.iso;
        if (modalDateHint) {
          modalDateHint.textContent = day.offset === 0 ? "Today" : `${day.dayName}, ${day.dateNum}`;
        }
        renderModalDates();
        renderModalSlots(day.slots, false);
      });

      modalDateStrip.appendChild(btn);
    });
  }

  function renderModalSlots(slots, isSunday) {
    if (!modalSlotStrip) return;
    modalSlotStrip.innerHTML = "";
    if (isSunday) {
      if (modalSlotCount) modalSlotCount.textContent = "Sunday closed";
      modalSlotStrip.innerHTML = `<span class="modal-hint" style="color:#8b261d;">Clinic is closed on Sundays. Please pick Monday–Saturday.</span>`;
      return;
    }
    if (modalSlotCount) modalSlotCount.textContent = `${slots.length} available`;

    slots.forEach((slot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.textContent = slot.label;
      btn.setAttribute("data-on", slot.label === modalSelectedSlot ? "1" : "0");
      btn.addEventListener("click", () => {
        modalSelectedSlot = slot.label;
        modalSlotStrip.querySelectorAll(".chip").forEach((c) => c.setAttribute("data-on", "0"));
        btn.setAttribute("data-on", "1");
      });
      modalSlotStrip.appendChild(btn);
    });
  }

  // Visit type chips
  document.querySelectorAll(".m-visit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".m-visit-btn").forEach((b) => b.setAttribute("data-on", "0"));
      btn.setAttribute("data-on", "1");
      modalVisitType = btn.getAttribute("data-visit") || "New Patient";
    });
  });

  window.openApptModal = function openApptModal() {
    if (!apptModal) return;
    apptModal.hidden = false;
    document.body.style.overflow = "hidden";
    renderModalDates();
    const activeDay = upcomingDays.find((d) => d.iso === modalSelectedDate) || earliestAvailableDay;
    if (modalDateHint) {
      modalDateHint.textContent = activeDay.offset === 0 ? "Auto-selected Today" : `Earliest: ${activeDay.dayName}, ${activeDay.dateNum}`;
    }
    renderModalSlots(activeDay.slots);
    const closeBtn = document.getElementById("closeApptModal");
    if (closeBtn) closeBtn.focus();
  };

  function closeApptModal() {
    if (!apptModal) return;
    apptModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".js-open-appt").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (mobileDrawer) mobileDrawer.classList.remove("is-open");
      window.openApptModal();
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeApptModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeApptModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && apptModal && !apptModal.hidden) closeApptModal();
  });

  if (modalForm && modalConfirm && modalSummary) {
    modalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("mName").value.trim();
      const phone = document.getElementById("mPhone").value.trim();
      const service = document.getElementById("mService").value;
      const age = document.getElementById("mAge").value.trim();
      const notes = document.getElementById("mNotes").value.trim();

      if (!name || !phone || !modalSelectedSlot) {
        if (modalError) {
          modalError.textContent = !modalSelectedSlot
            ? "Please select an open Monday–Saturday date and time slot."
            : "Please enter patient name and mobile number.";
          modalError.style.color = "#8b261d";
        }
        return;
      }

      if (modalError) {
        modalError.textContent = "No prepayment required. Walk-in emergencies welcome.";
        modalError.style.color = "";
      }

      const refId = `DH-${Math.floor(1000 + Math.random() * 9000)}`;
      modalSummary.innerHTML = `
        <div><strong>Ref ID:</strong> ${refId}</div>
        <div><strong>Visit Type:</strong> ${escapeHtml(modalVisitType)}</div>
        <div><strong>Patient:</strong> ${escapeHtml(name)}${age ? ` (${escapeHtml(age)} yrs)` : ""}</div>
        <div><strong>Mobile:</strong> ${escapeHtml(phone)}</div>
        <div><strong>Specialty:</strong> ${escapeHtml(service)}</div>
        <div><strong>Slot:</strong> ${escapeHtml(modalSelectedDate)} · ${escapeHtml(modalSelectedSlot)}</div>
      `;

      const msg = [
        `Hello Dr. Yogesh Nagargoje's DENTAL HUB (${refId}),`,
        `• Visit Type: ${modalVisitType}`,
        `• Patient: ${name}${age ? ` (${age} yrs)` : ""}`,
        `• Phone: ${phone}`,
        `• Specialty: ${service}`,
        `• Date & Time: ${modalSelectedDate} at ${modalSelectedSlot}`,
        notes ? `• Notes: ${notes}` : ""
      ].filter(Boolean).join("\n");

      if (modalWaLink) modalWaLink.href = `https://wa.me/919405363270?text=${encodeURIComponent(msg)}`;
      modalForm.style.display = "none";
      modalConfirm.classList.add("is-visible");
    });
  }

  if (modalResetBtn && modalForm && modalConfirm) {
    modalResetBtn.addEventListener("click", () => {
      modalConfirm.classList.remove("is-visible");
      modalForm.style.display = "flex";
    });
  }
});

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
