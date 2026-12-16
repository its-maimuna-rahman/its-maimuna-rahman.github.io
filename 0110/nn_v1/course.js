(function() {
  const THEME_KEY = "nn101_theme";
  const PROG_KEY = "nn101_completed";
  const LESSONS = [
    { id: "01", file: "01_neuron_and_vectors.html" },
    { id: "02", file: "02_activations_and_nonlinearity.html" },
    { id: "03", file: "03_forward_pass_and_mlps.html" },
    { id: "04", file: "04_loss_functions_and_likelihood.html" },
    { id: "05", file: "05_gradient_descent_and_optimizers.html" },
    { id: "06", file: "06_backpropagation_and_autograd.html" },
    { id: "07", file: "07_training_craft_and_regularization.html" },
    { id: "08", file: "08_architectures_cnn_and_embeddings.html" },
    { id: "09", file: "09_architectures_sequences_and_attention.html" },
    { id: "10", file: "10_generalization_cv_and_leakage.html" },
    { id: "11", file: "11_evaluation_calibration_and_slicing.html" },
    { id: "12", file: "12_real_world_project_and_production.html" }
  ];

  function updateThemeLabel() {
    const lbl = document.getElementById("themeLabel");
    if (!lbl) return;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    lbl.textContent = isDark ? "Light mode" : "Dark mode";
  }

  window.toggleTheme = function() {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    updateThemeLabel();
    window.dispatchEvent(new CustomEvent("nn101:themechange", { detail: { theme: next } }));
  };

  function getCompleted() {
    try { return JSON.parse(localStorage.getItem(PROG_KEY) || "[]"); }
    catch (e) { return []; }
  }

  function saveCompleted(list) {
    localStorage.setItem(PROG_KEY, JSON.stringify([...new Set(list)]));
  }

  function refreshCompleteUI() {
    const done = getCompleted();
    const btn = document.getElementById("completeBtn");
    const lessonId = document.body.getAttribute("data-lesson-id");
    if (btn && lessonId) {
      const isDone = done.includes(lessonId);
      btn.classList.toggle("done", isDone);
      const lbl = btn.querySelector(".label");
      if (lbl) lbl.textContent = isDone ? "Completed" : "Mark complete";
    }

    const boxes = document.querySelectorAll("[data-hub-check]");
    if (boxes.length) {
      boxes.forEach(cb => {
        const id = cb.getAttribute("data-hub-check");
        const isDone = done.includes(id);
        cb.checked = isDone;
        const row = cb.closest(".syllabus-row");
        if (row) row.classList.toggle("is-done", isDone);
      });
      const pct = Math.round((done.length / LESSONS.length) * 100);
      const fill = document.getElementById("hubProgressFill");
      const count = document.getElementById("hubProgressCount");
      const pctEl = document.getElementById("hubProgressPct");
      if (fill) fill.style.width = pct + "%";
      if (count) count.textContent = `${done.length} of ${LESSONS.length} complete`;
      if (pctEl) pctEl.textContent = `${pct}%`;

      const cta = document.getElementById("resumeCta");
      if (cta) {
        const nextLesson = LESSONS.find(l => !done.includes(l.id));
        if (!nextLesson) {
          cta.href = LESSONS[0].file;
          cta.textContent = "Review lesson 1";
        } else if (done.length === 0) {
          cta.href = nextLesson.file;
          cta.textContent = "Start lesson 1";
        } else {
          cta.href = nextLesson.file;
          cta.textContent = `Continue lesson ${parseInt(nextLesson.id, 10)}`;
        }
      }
    }
  }

  window.toggleComplete = function(id) {
    let done = getCompleted();
    if (done.includes(id)) { done = done.filter(x => x !== id); }
    else { done.push(id); }
    saveCompleted(done);
    refreshCompleteUI();
  };

  window.resetProgress = function() {
    localStorage.removeItem(PROG_KEY);
    refreshCompleteUI();
  };

  window.copyCode = function(btn) {
    const block = btn.closest(".code-block");
    const pre = block ? block.querySelector(".code-body") : null;
    if (!pre) return;
    const raw = pre.getAttribute("data-raw") || pre.innerText;
    const finish = () => {
      btn.textContent = "Copied";
      btn.classList.add("copied");
      setTimeout(() => { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(raw).then(finish).catch(() => fallbackCopy(raw, finish));
    } else {
      fallbackCopy(raw, finish);
    }
  };

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    cb();
  }

  const progBar = document.getElementById("readProgress");
  const tocLinks = Array.from(document.querySelectorAll(".toc-list a"));
  const sections = tocLinks.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  function onScroll() {
    if (progBar) {
      const h = document.documentElement;
      const denom = (h.scrollHeight - h.clientHeight) || 1;
      progBar.style.width = Math.min(100, Math.max(0, (h.scrollTop / denom) * 100)) + "%";
    }
    if (sections.length) {
      const mark = window.scrollY + 120;
      let active = sections[0];
      for (const s of sections) {
        if (s.offsetTop <= mark) active = s;
      }
      tocLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + active.id));
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("DOMContentLoaded", () => {
    updateThemeLabel();
    refreshCompleteUI();
    onScroll();
  });
})();
