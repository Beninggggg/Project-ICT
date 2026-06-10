document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     ELEMENT REFERENCES
  ========================= */
  const elements = {
    header: document.querySelector(".header"),
    navToggle: document.getElementById("nav-toggle"),
    navMenu: document.getElementById("nav-menu"),
    navLinks: document.querySelectorAll(".nav__link"),
    heroButton: document.querySelector(".hero .btn"),
    dashboardSection: document.getElementById("dashboard"),
    dashboardContainer: document.querySelector(".dashboard"),
    sensor: {
      status: document.getElementById("status"),
      humidity: document.getElementById("Humidity"),
      temperature: document.getElementById("Temperature"),
      ph: document.getElementById("pHValue"),
      soil: document.getElementById("TanahValue")
    }
  };

  /* =========================
     GENERAL HELPERS
  ========================= */
  const normalizeValue = (value, fallback = 0) => {
    const parsed = parseFloat(String(value).replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const formatNumber = (value, digits = 0) =>
    value.toFixed(digits).replace(/\.0+$/, "");

  const scrollToElement = (element) => {
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const observeTextChanges = (target, callback) => {
    if (!target) return;

    const observer = new MutationObserver(callback);
    observer.observe(target, {
      childList: true,
      characterData: true,
      subtree: true
    });
  };

  /* =========================
     HERO BUTTON
  ========================= */
  const initHeroButton = () => {
    if (!elements.heroButton || !elements.dashboardSection) return;

    elements.heroButton.textContent = "Get Dashboard";
    elements.heroButton.setAttribute("type", "button");

    elements.heroButton.addEventListener("click", () => {
      scrollToElement(elements.dashboardSection);
    });
  };

  /* =========================
     NAVBAR
  ========================= */
  const initNavbar = () => {
    const { navToggle, navMenu, navLinks, header } = elements;

    if (navToggle && navMenu) {
      navToggle.setAttribute("type", "button");

      navToggle.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        navMenu.classList.toggle("show-menu");
      });

      document.addEventListener("click", (event) => {
        const clickedOutsideMenu =
          !navMenu.contains(event.target) && !navToggle.contains(event.target);

        if (clickedOutsideMenu) {
          navMenu.classList.remove("show-menu");
        }
      });
    }

    const sectionMap = {
      "#home": "#home",
      "#homepage": "#home",
      "#spraymode": ".cards",
      "#dashboard": "#dashboard",
      "#tools": "#tools",
      "#documentation": "#Documentation",
      "#login": ".hero .btn"
    };

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();

        const rawTarget = (link.getAttribute("href") || "")
          .replace(/\s+/g, "")
          .toLowerCase();

        const selector = sectionMap[rawTarget];
        const targetElement = selector ? document.querySelector(selector) : null;

        scrollToElement(targetElement);
        navMenu?.classList.remove("show-menu");
      });
    });

    window.addEventListener("scroll", () => {
      if (!header) return;

      if (window.scrollY > 20) {
        header.classList.add("scroll-nav");
      } else {
        header.classList.remove("scroll-nav");
      }
    });
  };

  /* =========================
     DASHBOARD DATA
  ========================= */
  const getDashboardState = () => ({
    status: elements.sensor.status?.textContent?.trim() || "Offline",
    temperature: normalizeValue(elements.sensor.temperature?.textContent, 0),
    humidity: normalizeValue(elements.sensor.humidity?.textContent, 0),
    ph: normalizeValue(elements.sensor.ph?.textContent, 0),
    soil: normalizeValue(elements.sensor.soil?.textContent, 0)
  });

  /* =========================
     DASHBOARD CHART HELPERS
  ========================= */
  const mapChartY = (value, min, max, top, height) => {
    const safeValue = Math.min(Math.max(value, min), max);
    const percent = (safeValue - min) / (max - min || 1);
    return top + height - percent * height;
  };

  const drawChartGrid = (ctx, left, top, width, height, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i += 1) {
      const y = top + (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + width, y);
      ctx.stroke();
    }

    for (let i = 0; i <= 7; i += 1) {
      const x = left + (width / 7) * i;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + height);
      ctx.stroke();
    }
  };

  const drawSmoothLine = (ctx, values, config) => {
    const { left, top, width, height, min, max, stroke, fill } = config;
    const stepX = values.length > 1 ? width / (values.length - 1) : width;

    const points = values.map((value, index) => ({
      x: left + index * stepX,
      y: mapChartY(value, min, max, top, height)
    }));

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 0; i < points.length - 1; i += 1) {
      const current = points[i];
      const next = points[i + 1];
      const controlPointX = (current.x + next.x) / 2;
      ctx.quadraticCurveTo(
        current.x,
        current.y,
        controlPointX,
        (current.y + next.y) / 2
      );
    }

    const lastPoint = points[points.length - 1];
    ctx.lineTo(lastPoint.x, lastPoint.y);

    if (fill) {
      ctx.lineTo(lastPoint.x, top + height);
      ctx.lineTo(points[0].x, top + height);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 0; i < points.length - 1; i += 1) {
        const current = points[i];
        const next = points[i + 1];
        const controlPointX = (current.x + next.x) / 2;
        ctx.quadraticCurveTo(
          current.x,
          current.y,
          controlPointX,
          (current.y + next.y) / 2
        );
      }

      ctx.lineTo(lastPoint.x, lastPoint.y);
    }

    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 4, 0, Math.PI * 2);
    ctx.fill();
  };

  /* =========================
     DASHBOARD
  ========================= */
  const initDashboard = () => {
    if (!elements.dashboardContainer) return;

    const dashboardUi = {
      statusBadge: document.getElementById("dashboard-status-badge"),
      humidityHero: document.getElementById("dashboard-humidity-hero"),
      temperatureCard: document.getElementById("dashboard-temperature-card"),
      humidityCard: document.getElementById("dashboard-humidity-card"),
      phCard: document.getElementById("dashboard-ph-card"),
      soilCard: document.getElementById("dashboard-soil-card"),
      mainCanvas: document.getElementById("main-dashboard-chart"),
      miniCanvas: document.getElementById("humidity-mini-chart")
    };

    if (!dashboardUi.mainCanvas || !dashboardUi.miniCanvas) return;

    const mainCtx = dashboardUi.mainCanvas.getContext("2d");
    const miniCtx = dashboardUi.miniCanvas.getContext("2d");

    const series = {
      temperature: Array(10).fill(0),
      humidity: Array(10).fill(0)
    };

    const ranges = {
      temperature: { min: 0, max: 50 },
      humidity: { min: 0, max: 100 }
    };

    const pushSeriesValue = (key, value) => {
      series[key].push(value);
      if (series[key].length > 12) {
        series[key].shift();
      }
    };

    const drawMainChart = () => {
      const width = dashboardUi.mainCanvas.width;
      const height = dashboardUi.mainCanvas.height;
      const left = 56;
      const top = 18;
      const chartWidth = width - 86;
      const chartHeight = height - 56;

      mainCtx.clearRect(0, 0, width, height);
      drawChartGrid(mainCtx, left, top, chartWidth, chartHeight, "rgba(29,53,87,0.09)");

      mainCtx.fillStyle = "#8f9bb3";
      mainCtx.font = "12px Montserrat";

      ["0", "20", "40", "60", "80", "100"].forEach((label, index) => {
        const y = top + chartHeight - (chartHeight / 5) * index;
        mainCtx.fillText(label, 18, y + 4);
      });

      drawSmoothLine(mainCtx, series.humidity, {
        left,
        top,
        width: chartWidth,
        height: chartHeight,
        min: ranges.humidity.min,
        max: ranges.humidity.max,
        stroke: "#31c5f4",
        fill: "rgba(49,197,244,0.12)"
      });

      drawSmoothLine(mainCtx, series.temperature, {
        left,
        top,
        width: chartWidth,
        height: chartHeight,
        min: ranges.temperature.min,
        max: ranges.temperature.max,
        stroke: "#ffb22c",
        fill: ""
      });

      mainCtx.fillStyle = "#1d3557";
      mainCtx.font = "600 12px Montserrat";
      mainCtx.fillText("Temperature", left, height - 14);
      mainCtx.fillStyle = "#ffb22c";
      mainCtx.fillRect(left + 6, height - 24, 18, 3);

      mainCtx.fillStyle = "#1d3557";
      mainCtx.fillText("Humidity", left + 136, height - 14);
      mainCtx.fillStyle = "#31c5f4";
      mainCtx.fillRect(left + 110, height - 24, 18, 3);
    };

    const drawMiniChart = () => {
      const width = dashboardUi.miniCanvas.width;
      const height = dashboardUi.miniCanvas.height;
      const left = 24;
      const top = 20;
      const chartWidth = width - 42;
      const chartHeight = height - 42;

      miniCtx.clearRect(0, 0, width, height);
      drawChartGrid(miniCtx, left, top, chartWidth, chartHeight, "rgba(30,166,255,0.12)");

      drawSmoothLine(miniCtx, series.humidity, {
        left,
        top,
        width: chartWidth,
        height: chartHeight,
        min: ranges.humidity.min,
        max: ranges.humidity.max,
        stroke: "#7adcf7",
        fill: "rgba(122,220,247,0.18)"
      });
    };

    const updateDashboard = () => {
      const state = getDashboardState();

      pushSeriesValue("temperature", state.temperature);
      pushSeriesValue("humidity", state.humidity);

      dashboardUi.statusBadge.textContent = state.status || "Offline";
      dashboardUi.humidityHero.textContent = formatNumber(state.humidity);
      dashboardUi.temperatureCard.textContent = formatNumber(state.temperature, 1);
      dashboardUi.humidityCard.textContent = formatNumber(state.humidity);
      dashboardUi.phCard.textContent = formatNumber(state.ph, 1);
      dashboardUi.soilCard.textContent = formatNumber(state.soil);

      drawMainChart();
      drawMiniChart();
    };

    Object.values(elements.sensor).forEach((sensorElement) => {
      observeTextChanges(sensorElement, updateDashboard);
    });

    updateDashboard();
  };

  /* =========================
     APP START
  ========================= */
  initHeroButton();
  initNavbar();
  initDashboard();
});
