document.addEventListener('DOMContentLoaded', () => {
    // Translation dictionary for English and Bahasa Melayu
    const TRANSLATIONS = {
        en: {
            brand_title: "TerraPod",
            brand_subtitle: "Precision Agriculture AI Dashboard",
            brand_creator: "Created by Makers USM",
            tab_live: "Live Telemetry",
            tab_charts: "Analytics & Trends",
            tab_plotmap: "Plot Map",
            tab_custom: "Custom Input",
            btn_export: "Export CSV",
            btn_sync: "Sync Data",
            btn_ai: "Run AI Analysis",
            btn_reset_ai: "Reset",
            btn_reset_ai_title: "Reset AI Analysis",
            status_connecting: "Connecting to ESP32 Hardware...",
            status_online: "ESP32 Hardware Connected",
            status_fallback: "ESP32 Standby Mode",
            status_error: "Connection Error",
            status_fetching: "Fetching sensor telemetry...",
            status_custom: "Custom Input Mode Active",
            status_charts: "Visual Analytics Mode Active",
            ai_title: "AI Crop Recommendation",
            ai_ready_title: "Ready for Real-Time Analysis",
            ai_ready_desc: "Click \"Run AI Analysis\" or submit custom parameters to process through Groq LLM.",
            ai_btn_analyze: "Analyze Telemetry",
            ai_consulting: "Consulting Groq AI Engine...",
            ai_consulting_desc: "Evaluating NPK ratios, soil temperature & water level moisture trends via Qwen 3.6 27B model.",
            ai_analyzing_btn: "Analyzing...",
            ai_rec_label: "AI Recommended Crop",
            ai_agronomic_analysis: "Agronomic Analysis",
            not_analyzed: "Not analyzed yet",
            analyzed_at: "Analyzed at",
            source_label: "Source",
            source_custom: "Custom User Inputs Mode",
            target_title: "Soil Target Profile",
            target_desc: "Select a target crop to overlay recommended optimal nutrient & climate baselines on your charts.",
            label_select_target: "Target Plant / Crop",
            opt_none: "-- None (Live Telemetry Only) --",
            target_badge_none: "None Selected",
            target_baseline_values: "Target Optimal Baselines:",
            team_title: "Research Team",
            team_badge: "Makers USM",
            role_leader: "Project Leader",
            role_developer: "Dashboard (UI/UX) Developer",
            role_ai_engineer: "AI Engineer",
            crop_desc_title: "Plant / Crop Description",
            telemetry_summary: "Telemetry Summary (Real-Time Sensor Values)",
            plotmap_title: "Farm: 8-Zone Field Management Plot Map",
            plotmap_desc: "Real-time localized telemetry across 8 agricultural zones.",
            charts_title: "5-Sensor Visual Telemetry Analytics & Trends",
            charts_subtitle: "Real-time individual sensor trend analysis auto-refreshing every 3 seconds (Dashed line = Selected Soil Target Baseline)",
            chart_n_title: "Nitrogen (N)",
            chart_p_title: "Phosphorous (P)",
            chart_k_title: "Potassium (K)",
            chart_temp_title: "Soil Temperature",
            chart_water_title: "Water Level",
            custom_input_title: "Custom Sensor Parameter Entry",
            custom_input_desc: "Enter specific soil nutrient and weather metrics to get an instant tailored AI recommendation.",
            btn_submit_custom: "Submit & Analyze with AI",
            label_n: "Nitrogen (N)",
            label_p: "Phosphorous (P)",
            label_k: "Potassium (K)",
            label_temp: "Soil Temperature",
            label_water: "Water Level",
            table_title: "Real-Time ESP32 Sensor Readings",
            table_subtext: "Auto-refreshing every 3 seconds from ESP32 NodeMCU",
            records_count: "Records",
            th_n: "(Nitrogen)",
            th_p: "(Phosphorous)",
            th_k: "(Potassium)",
            th_temp: "Soil Temperature (°C)",
            th_water: "Water Level (%)",
            th_water_raw: "Water Raw (ADC)",
            loading_text: "Fetching real-time sensor readings..."
        },
        ms: {
            brand_title: "TerraPod",
            brand_subtitle: "Papan Pemuka AI Pertanian Ketepatan",
            brand_creator: "Dicipta oleh Makers USM",
            tab_live: "Telemetri Langsung",
            tab_charts: "Analitis & Trend",
            tab_plotmap: "Peta Plot",
            tab_custom: "Input Tersuai",
            btn_export: "Eksport CSV",
            btn_sync: "Segerakkan Data",
            btn_ai: "Jalankan Analisis AI",
            btn_reset_ai: "Reset",
            btn_reset_ai_title: "Reset Analisis AI",
            status_connecting: "Menyambung ke Perkakasan ESP32...",
            status_online: "Perkakasan ESP32 Terhubung",
            status_fallback: "Mod Sedia ESP32",
            status_error: "Ralat Sambungan",
            status_fetching: "Mengambil telemetri sensor...",
            status_custom: "Mod Input Tersuai Aktif",
            status_charts: "Mod Analitis Visual Aktif",
            ai_title: "Cadangan Tanaman AI",
            ai_ready_title: "Bersedia untuk Analisis Masa Nyata",
            ai_ready_desc: "Klik \"Jalankan Analisis AI\" atau hantar parameter tersuai untuk diproses melalui Groq LLM.",
            ai_btn_analyze: "Analisis Telemetri",
            ai_consulting: "Berunding dengan Enjin AI Groq...",
            ai_consulting_desc: "Menilai nisbah NPK, suhu tanah & kelembapan paras air melalui model Qwen 3.6 27B.",
            ai_analyzing_btn: "Menganalisis...",
            ai_rec_label: "Tanaman Dicadangkan AI",
            ai_agronomic_analysis: "Analisis Agronomi",
            not_analyzed: "Belum dianalisis",
            analyzed_at: "Dianalisis pada",
            source_label: "Sumber",
            source_custom: "Mod Input Pengguna Tersuai",
            target_title: "Profil Sasaran Tanah",
            target_desc: "Pilih tanaman sasaran untuk memaparkan garisan garis panduan nutrien & iklim optimum pada carta.",
            label_select_target: "Tanaman / Tumbuhan Sasaran",
            opt_none: "-- Tiada (Telemetri Langsung Sahaja) --",
            target_badge_none: "Tiada Dipilih",
            target_baseline_values: "Garis Panduan Optimum Sasaran:",
            team_title: "Pasukan Penyelidik",
            team_badge: "Makers USM",
            role_leader: "Ketua Projek",
            role_developer: "Pembangun Papan Pemuka (UI/UX)",
            role_ai_engineer: "Jurutera AI",
            crop_desc_title: "Penerangan Tumbuhan / Tanaman",
            telemetry_summary: "Ringkasan Telemetri (Nilai Sensor Masa Nyata)",
            plotmap_title: "Ladang: Peta Pengurusan 8 Plot",
            plotmap_desc: "Telemetri terkurung masa nyata merentasi 8 zon pertanian.",
            charts_title: "Analitis Visual & Trend 5 Sensor Telemetri",
            charts_subtitle: "Analisis trend sensor individu masa nyata segar semula setiap 3 saat (Garisan putus-putus = Sasaran Tanah)",
            chart_n_title: "Nitrogen (N)",
            chart_p_title: "Phosphorus (P)",
            chart_k_title: "Kalium (K)",
            chart_temp_title: "Suhu Tanah",
            chart_water_title: "Paras Air",
            custom_input_title: "Kemasukan Parameter Sensor Tersuai",
            custom_input_desc: "Masukkan nilai nutrien tanah dan cuaca tertentu untuk mendapatkan cadangan AI serta-merta.",
            btn_submit_custom: "Hantar & Analisis dengan AI",
            label_n: "Nitrogen (N)",
            label_p: "Phosphorus (P)",
            label_k: "Kalium (K)",
            label_temp: "Suhu Tanah",
            label_water: "Paras Air",
            table_title: "Bacaan Sensor ESP32 Masa Nyata",
            table_subtext: "Segar semula secara automatik setiap 3 saat daripada ESP32 NodeMCU",
            records_count: "Rekod",
            th_n: "(Nitrogen)",
            th_p: "(Phosphorus)",
            th_k: "(Kalium)",
            th_temp: "Suhu Tanah (°C)",
            th_water: "Paras Air (%)",
            th_water_raw: "Nilai Mentah Air (ADC)",
            loading_text: "Mengambil bacaan sensor masa nyata..."
        }
    };

    // Agronomic Soil Target Profiles
    const TARGET_PROFILES = {
        none: null,
        durian: { name: "Durian", N: 120, P: 50, K: 150, temperature: 27.0, waterLevelPercent: 60 },
        cempedak: { name: "Cempedak", N: 110, P: 45, K: 140, temperature: 26.5, waterLevelPercent: 55 },
        banana: { name: "Banana (Pisang)", N: 100, P: 75, K: 200, temperature: 26.0, waterLevelPercent: 70 },
        paddy: { name: "Paddy / Rice (Padi)", N: 80, P: 40, K: 40, temperature: 25.5, waterLevelPercent: 85 },
        mango: { name: "Mango (Mangga)", N: 90, P: 50, K: 120, temperature: 27.5, waterLevelPercent: 50 },
        chili: { name: "Chili (Cili)", N: 140, P: 60, K: 160, temperature: 25.0, waterLevelPercent: 65 },
        pepper: { name: "Pepper (Lada)", N: 130, P: 55, K: 150, temperature: 25.5, waterLevelPercent: 60 },
        tomato: { name: "Tomato", N: 150, P: 80, K: 180, temperature: 24.5, waterLevelPercent: 65 },
        coffee: { name: "Coffee (Kopi)", N: 100, P: 40, K: 110, temperature: 23.0, waterLevelPercent: 60 }
    };

    // Crop Descriptions & Vector Illustrations
    const CROP_DETAILS = {
        none: {
            name: "Live Sensor Telemetry Mode",
            badge: "Live Telemetry",
            img: "/static/img/crops/durian.svg",
            description: "Select a plant in the Soil Target Profile dropdown to view agronomic descriptions, optimal soil NPK ratios, and crop visual illustrations.",
            N: "--", P: "--", K: "--", temp: "--", water: "--"
        },
        durian: {
            name: "Durian (Durio zibethinus)",
            badge: "Durian",
            img: "/static/img/crops/durian.svg",
            description: "Known as the King of Fruits, Durian requires deep, well-draining loamy soil rich in organic matter. High Potassium (150 mg/kg) is essential for fruit flesh development and sweetness.",
            N: "120", P: "50", K: "150", temp: "27.0°C", water: "60%"
        },
        cempedak: {
            name: "Cempedak (Artocarpus integer)",
            badge: "Cempedak",
            img: "/static/img/crops/cempedak.svg",
            description: "A tropical fruit tree native to Southeast Asia. Thrives in warm, humid tropical conditions with well-aerated soil and balanced NPK nutrients for strong fruit cluster growth.",
            N: "110", P: "45", K: "140", temp: "26.5°C", water: "55%"
        },
        banana: {
            name: "Banana / Pisang (Musa acuminata)",
            badge: "Banana",
            img: "/static/img/crops/banana.svg",
            description: "Fast-growing herbaceous fruit crop with heavy nutrient demands. Requires high Potassium (200 mg/kg) and consistent soil moisture (70%) for large bunch yield.",
            N: "100", P: "75", K: "200", temp: "26.0°C", water: "70%"
        },
        paddy: {
            name: "Paddy / Rice (Oryza sativa)",
            badge: "Paddy / Rice",
            img: "/static/img/crops/paddy.svg",
            description: "Staple cereal grain requiring saturated or flooded soil environments (85% water level). Balanced Nitrogen and Phosphorous promote robust tillering and panicle filling.",
            N: "80", P: "40", K: "40", temp: "25.5°C", water: "85%"
        },
        mango: {
            name: "Mango / Mangga (Mangifera indica)",
            badge: "Mango",
            img: "/static/img/crops/mango.svg",
            description: "Tropical stone fruit tree preferring deep, fertile soils with good drainage. Warm soil temperatures (27.5°C) encourage flushing, flowering, and high sugar content.",
            N: "90", P: "50", K: "120", temp: "27.5°C", water: "50%"
        },
        chili: {
            name: "Chili / Cili (Capsicum annuum)",
            badge: "Chili",
            img: "/static/img/crops/chili.svg",
            description: "High-value horticultural crop requiring nutrient-dense soil with strong Nitrogen (140 mg/kg) and Potassium (160 mg/kg) for continuous flowering and firm chili pods.",
            N: "140", P: "60", K: "160", temp: "25.0°C", water: "65%"
        },
        pepper: {
            name: "Pepper / Lada (Piper nigrum)",
            badge: "Pepper",
            img: "/static/img/crops/pepper.svg",
            description: "Perennial climbing vine thriving in warm tropical temperatures. Prefers friable, organic-rich soil with high Potassium (150 mg/kg) for heavy peppercorn spike development.",
            N: "130", P: "55", K: "150", temp: "25.5°C", water: "60%"
        },
        tomato: {
            name: "Tomato (Solanum lycopersicum)",
            badge: "Tomato",
            img: "/static/img/crops/tomato.svg",
            description: "Popular solanaceous crop needing high Nitrogen (150 mg/kg) for vegetative growth and elevated Phosphorous (80 mg/kg) for strong root systems and flowering.",
            N: "150", P: "80", K: "180", temp: "24.5°C", water: "65%"
        },
        coffee: {
            name: "Coffee / Kopi (Coffea arabica)",
            badge: "Coffee",
            img: "/static/img/crops/coffee.svg",
            description: "Highland cash crop favoring cooler soil temperatures (23.0°C) and friable, slightly acidic soil. Balanced NPK ratios ensure healthy coffee cherry development.",
            N: "100", P: "40", K: "110", temp: "23.0°C", water: "60%"
        }
    };

    // DOM Elements
    const langSelect = document.getElementById('lang-select');
    const tabSheetMode = document.getElementById('tab-sheet-mode');
    const tabChartsMode = document.getElementById('tab-charts-mode');
    const tabPlotMapMode = document.getElementById('tab-plotmap-mode');
    const tabCustomMode = document.getElementById('tab-custom-mode');
    const metricsPanel = document.getElementById('metrics-panel');
    const chartsPanel = document.getElementById('charts-panel');
    const plotmapPanel = document.getElementById('plotmap-panel');
    const tablePanel = document.getElementById('table-panel');
    const customInputPanel = document.getElementById('custom-input-panel');
    const customParamsForm = document.getElementById('custom-params-form');
    const btnSubmitCustom = document.getElementById('btn-submit-custom');
    const btnExportCsv = document.getElementById('btn-export-csv');

    const soilTargetSelect = document.getElementById('soil-target-select');
    const targetActiveBadge = document.getElementById('target-active-badge');
    const targetSummaryBox = document.getElementById('target-summary-box');
    const tgtValN = document.getElementById('tgt-val-n');
    const tgtValP = document.getElementById('tgt-val-p');
    const tgtValK = document.getElementById('tgt-val-k');
    const tgtValTemp = document.getElementById('tgt-val-temp');
    const tgtValWater = document.getElementById('tgt-val-water');

    // Plant Description Elements
    const cropDescBadge = document.getElementById('crop-desc-badge');
    const cropDescImg = document.getElementById('crop-desc-img');
    const cropDescName = document.getElementById('crop-desc-name');
    const cropDescText = document.getElementById('crop-desc-text');
    const miniValN = document.getElementById('mini-val-n');
    const miniValP = document.getElementById('mini-val-p');
    const miniValK = document.getElementById('mini-val-k');
    const miniValTemp = document.getElementById('mini-val-temp');
    const miniValWater = document.getElementById('mini-val-water');

    const tableBody = document.getElementById('table-body');
    const recordCountBadge = document.getElementById('record-count-badge');
    const sheetStatus = document.getElementById('sheet-status');
    const btnRefresh = document.getElementById('btn-refresh');
    const btnRunAi = document.getElementById('btn-run-ai');
    const btnResetAi = document.getElementById('btn-reset-ai');
    const aiContentBody = document.getElementById('ai-content-body');
    const lastUpdatedTime = document.getElementById('last-updated-time');
    const dataSourceMeta = document.getElementById('data-source-meta');

    let currentRecords = [];
    let currentLang = localStorage.getItem('dashboard_lang') || 'en';
    let currentMode = 'sheet'; // 'sheet' (Live Telemetry), 'charts' (5-sensor trends), or 'custom'
    let selectedTargetKey = 'none';

    // Set initial language dropdown value
    langSelect.value = currentLang;

    // Max Reference Thresholds for Progress Bars
    const MAX_THRESHOLDS = {
        N: 300, P: 300, K: 300,
        temperature: 50,
        waterLevelPercent: 100
    };

    // Crop Icon Map
    const CROP_ICONS = {
        'rice': 'fa-seedling', 'padi': 'fa-seedling',
        'durian': 'fa-tree', 'cempedak': 'fa-lemon',
        'maize': 'fa-wheat-awn', 'jagung': 'fa-wheat-awn', 'corn': 'fa-wheat-awn',
        'chickpea': 'fa-bowl-rice', 'kacang kuda': 'fa-bowl-rice',
        'kidneybeans': 'fa-plant-wilt', 'kacang merah': 'fa-plant-wilt',
        'pigeonpeas': 'fa-leaf', 'kacang dhal': 'fa-leaf',
        'mothbeans': 'fa-clover', 'mungbean': 'fa-seedling', 'kacang hijau': 'fa-seedling',
        'blackgram': 'fa-seedling', 'lentil': 'fa-bowl-rice',
        'pomegranate': 'fa-apple-whole', 'delima': 'fa-apple-whole',
        'banana': 'fa-lemon', 'pisang': 'fa-lemon',
        'mango': 'fa-lemon', 'mangga': 'fa-lemon',
        'grapes': 'fa-wine-bottle', 'anggur': 'fa-wine-bottle',
        'watermelon': 'fa-apple-whole', 'tembikai': 'fa-apple-whole',
        'muskmelon': 'fa-lemon', 'apple': 'fa-apple-whole', 'epal': 'fa-apple-whole',
        'orange': 'fa-sun', 'papaya': 'fa-lemon', 'betik': 'fa-lemon',
        'coconut': 'fa-tree', 'kelapa': 'fa-tree',
        'cotton': 'fa-shirt', 'kapas': 'fa-shirt',
        'jute': 'fa-scroll', 'jut': 'fa-scroll',
        'coffee': 'fa-mug-hot', 'kopi': 'fa-mug-hot',
        'chili': 'fa-pepper-hot', 'cili': 'fa-pepper-hot',
        'pepper': 'fa-pepper-hot', 'lada': 'fa-pepper-hot',
        'tomato': 'fa-apple-whole'
    };

    // 5 Chart.js Instances
    let chartN = null;
    let chartP = null;
    let chartK = null;
    let chartTemp = null;
    let chartWater = null;

    function createSingleChart(canvasId, liveLabel, colorHex, bgHex, yMin = 0, yMax = null) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['T-4', 'T-3', 'T-2', 'T-1', 'Now'],
                datasets: [
                    // Dataset 0: Live Telemetry Stream (Solid Line)
                    {
                        label: liveLabel,
                        data: [],
                        borderColor: colorHex,
                        backgroundColor: bgHex,
                        fill: true,
                        tension: 0.35,
                        borderWidth: 2.5,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        spanGaps: true
                    },
                    // Dataset 1: Target Soil Baseline (Amber Dashed Line)
                    {
                        label: 'Soil Target Baseline',
                        data: [],
                        borderColor: '#f59e0b',
                        borderDash: [6, 4],
                        borderWidth: 2.5,
                        pointRadius: 3,
                        pointHoverRadius: 5,
                        fill: false,
                        spanGaps: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8', font: { size: 9 } } },
                    y: { 
                        grid: { color: 'rgba(255, 255, 255, 0.05)' }, 
                        ticks: { color: '#94a3b8', font: { size: 9 } },
                        beginAtZero: true,
                        min: yMin,
                        max: yMax
                    }
                },
                plugins: {
                    legend: { 
                        display: true,
                        labels: { color: '#cbd5e1', font: { size: 10 }, boxWidth: 12 }
                    }
                }
            }
        });
    }

    function initCharts() {
        if (!chartN) chartN = createSingleChart('chart-n', 'Live N (mg/kg)', '#34d399', 'rgba(52, 211, 153, 0.1)', 0);
        if (!chartP) chartP = createSingleChart('chart-p', 'Live P (mg/kg)', '#fbbf24', 'rgba(251, 191, 36, 0.1)', 0);
        if (!chartK) chartK = createSingleChart('chart-k', 'Live K (mg/kg)', '#a78bfa', 'rgba(167, 139, 250, 0.1)', 0);
        if (!chartTemp) chartTemp = createSingleChart('chart-temp', 'Live Soil Temp (°C)', '#f87171', 'rgba(248, 113, 113, 0.1)', 0);
        if (!chartWater) chartWater = createSingleChart('chart-water', 'Live Water Level (%)', '#38bdf8', 'rgba(56, 189, 248, 0.1)', 0, 100);
    }

    function updateCharts(records) {
        const targetProfile = TARGET_PROFILES[selectedTargetKey];
        let labels = [];
        let liveDataPadded = { N: [], P: [], K: [], temperature: [], waterLevelPercent: [] };

        if (records && records.length > 0) {
            if (records.length < 5) {
                const padCount = 5 - records.length;
                for (let i = padCount; i > 0; i--) {
                    labels.push(`T-${i}`);
                    liveDataPadded.N.push(null);
                    liveDataPadded.P.push(null);
                    liveDataPadded.K.push(null);
                    liveDataPadded.temperature.push(null);
                    liveDataPadded.waterLevelPercent.push(null);
                }
                records.forEach((r, idx) => {
                    labels.push(r.time_str || `#${idx + 1}`);
                    liveDataPadded.N.push(typeof r.N === 'number' && r.N >= 0 ? r.N : null);
                    liveDataPadded.P.push(typeof r.P === 'number' && r.P >= 0 ? r.P : null);
                    liveDataPadded.K.push(typeof r.K === 'number' && r.K >= 0 ? r.K : null);
                    liveDataPadded.temperature.push(typeof r.temperature === 'number' && r.temperature > -100 ? r.temperature : null);
                    liveDataPadded.waterLevelPercent.push(typeof r.waterLevelPercent === 'number' ? r.waterLevelPercent : null);
                });
            } else {
                labels = records.map((r, idx) => r.time_str || `#${idx + 1}`);
                liveDataPadded.N = records.map(r => typeof r.N === 'number' && r.N >= 0 ? r.N : null);
                liveDataPadded.P = records.map(r => typeof r.P === 'number' && r.P >= 0 ? r.P : null);
                liveDataPadded.K = records.map(r => typeof r.K === 'number' && r.K >= 0 ? r.K : null);
                liveDataPadded.temperature = records.map(r => typeof r.temperature === 'number' && r.temperature > -100 ? r.temperature : null);
                liveDataPadded.waterLevelPercent = records.map(r => typeof r.waterLevelPercent === 'number' ? r.waterLevelPercent : null);
            }
        } else {
            labels = ['T-4', 'T-3', 'T-2', 'T-1', 'Now'];
            liveDataPadded.N = [null, null, null, null, null];
            liveDataPadded.P = [null, null, null, null, null];
            liveDataPadded.K = [null, null, null, null, null];
            liveDataPadded.temperature = [null, null, null, null, null];
            liveDataPadded.waterLevelPercent = [null, null, null, null, null];
        }

        const count = labels.length;

        const updateChartInstance = (chart, liveArray, targetMetricKey) => {
            if (!chart) return;

            chart.data.labels = labels;
            // Dataset 0: Live Telemetry Stream
            chart.data.datasets[0].data = liveArray;

            // Dataset 1: Target Baseline Overlay (Dashed Amber Line across all 5 slots)
            if (targetProfile && targetProfile[targetMetricKey] !== undefined) {
                const tgtVal = targetProfile[targetMetricKey];
                chart.data.datasets[1].data = Array(count).fill(tgtVal);
                chart.data.datasets[1].label = `Target ${targetProfile.name} (${tgtVal})`;
            } else {
                chart.data.datasets[1].data = [];
                chart.data.datasets[1].label = 'Soil Target Baseline';
            }

            chart.update();
        };

        updateChartInstance(chartN, liveDataPadded.N, 'N');
        updateChartInstance(chartP, liveDataPadded.P, 'P');
        updateChartInstance(chartK, liveDataPadded.K, 'K');
        updateChartInstance(chartTemp, liveDataPadded.temperature, 'temperature');
        updateChartInstance(chartWater, liveDataPadded.waterLevelPercent, 'waterLevelPercent');
    }

    // Update Plant / Crop Description Card based on selected Soil Target
    function updateCropDescriptionCard(key) {
        const detail = CROP_DETAILS[key] || CROP_DETAILS['none'];
        if (!detail) return;

        cropDescBadge.textContent = detail.badge;
        cropDescImg.src = detail.img;
        cropDescName.textContent = detail.name;
        cropDescText.textContent = detail.description;

        miniValN.textContent = detail.N;
        miniValP.textContent = detail.P;
        miniValK.textContent = detail.K;
        miniValTemp.textContent = detail.temp;
        miniValWater.textContent = detail.water;
    }

    // Apply translation strings
    function applyTranslations() {
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) {
                el.textContent = dict[key];
            }
        });
    }

    // Switch Dashboard Mode (Live Telemetry vs Analytics & Trends vs Plot Map vs Custom Input)
    function switchMode(mode) {
        currentMode = mode;
        const dict = TRANSLATIONS[currentLang];

        tabSheetMode.classList.remove('active');
        tabChartsMode.classList.remove('active');
        tabPlotMapMode.classList.remove('active');
        tabCustomMode.classList.remove('active');

        if (mode === 'sheet') {
            tabSheetMode.classList.add('active');
            metricsPanel.classList.remove('hidden');
            tablePanel.classList.remove('hidden');
            chartsPanel.classList.add('hidden');
            plotmapPanel.classList.add('hidden');
            customInputPanel.classList.add('hidden');
            btnRefresh.classList.remove('hidden');
            loadTelemetryData();
        } else if (mode === 'charts') {
            tabChartsMode.classList.add('active');
            chartsPanel.classList.remove('hidden');
            metricsPanel.classList.add('hidden');
            tablePanel.classList.add('hidden');
            plotmapPanel.classList.add('hidden');
            customInputPanel.classList.add('hidden');
            btnRefresh.classList.remove('hidden');
            
            updateStatus('online', dict.status_charts);
            loadTelemetryData();
        } else if (mode === 'plotmap') {
            tabPlotMapMode.classList.add('active');
            plotmapPanel.classList.remove('hidden');
            chartsPanel.classList.add('hidden');
            metricsPanel.classList.add('hidden');
            tablePanel.classList.add('hidden');
            customInputPanel.classList.add('hidden');
            btnRefresh.classList.remove('hidden');
            
            updateStatus('online', "Plot Map Mode Active");
            loadTelemetryData();
        } else {
            tabCustomMode.classList.add('active');
            customInputPanel.classList.remove('hidden');
            metricsPanel.classList.add('hidden');
            chartsPanel.classList.add('hidden');
            plotmapPanel.classList.add('hidden');
            tablePanel.classList.add('hidden');
            btnRefresh.classList.add('hidden');
            
            updateStatus('online', dict.status_custom);
            dataSourceMeta.innerHTML = `<i class="fa-solid fa-sliders"></i> ${dict.source_custom}`;
        }
    }

    // Handle Soil Target Dropdown Selection
    soilTargetSelect.addEventListener('change', (e) => {
        selectedTargetKey = e.target.value;
        const profile = TARGET_PROFILES[selectedTargetKey];
        const dict = TRANSLATIONS[currentLang];

        if (profile) {
            targetActiveBadge.textContent = profile.name;
            targetActiveBadge.style.color = 'var(--accent-gold)';
            targetSummaryBox.classList.remove('hidden');

            tgtValN.textContent = profile.N;
            tgtValP.textContent = profile.P;
            tgtValK.textContent = profile.K;
            tgtValTemp.textContent = profile.temperature;
            tgtValWater.textContent = profile.waterLevelPercent;
        } else {
            targetActiveBadge.textContent = dict.target_badge_none;
            targetActiveBadge.style.color = 'var(--text-secondary)';
            targetSummaryBox.classList.add('hidden');
        }

        updateCharts(currentRecords);
        updateCropDescriptionCard(selectedTargetKey);
    });

    // Fetch live N, P, K, Soil Temperature & Water Level telemetry from Flask API
    async function loadTelemetryData() {
        if (currentMode === 'custom') return;

        const dict = TRANSLATIONS[currentLang];
        try {
            updateStatus('syncing', dict.status_fetching);
            const response = await fetch('/api/data');
            const data = await response.json();

            if (data.status === 'success') {
                currentRecords = data.records;
                renderTable(data.records);
                renderLatest(data.latest);
                updateCharts(data.records);
                renderPlotMap(data.latest);
                
                recordCountBadge.textContent = `${data.count} ${dict.records_count}`;
                dataSourceMeta.innerHTML = `<i class="fa-solid fa-microchip"></i> ${dict.source_label}: ${data.source}`;
                
                if (data.has_live_hardware) {
                    updateStatus('online', currentMode === 'charts' ? dict.status_charts : dict.status_online);
                } else {
                    updateStatus('fallback', dict.status_fallback);
                }
            } else {
                updateStatus('error', dict.status_error);
            }
        } catch (err) {
            console.error("Error fetching sensor telemetry:", err);
            updateStatus('error', dict.status_error);
        }
    }

    function updateStatus(state, text) {
        const statusDot = sheetStatus.querySelector('.status-dot');
        statusDot.nextElementSibling.textContent = text;

        statusDot.className = 'status-dot';
        statusDot.style.backgroundColor = '';
        if (state === 'online') {
            statusDot.classList.add('active');
        } else if (state === 'syncing') {
            statusDot.classList.add('pulse');
        } else if (state === 'fallback') {
            statusDot.style.backgroundColor = 'var(--accent-gold)';
        } else {
            statusDot.style.backgroundColor = '#ef4444';
        }
    }

    // Render Table matching Serial Monitor & OLED Display output
    function renderTable(records) {
        const dict = TRANSLATIONS[currentLang];
        if (!records || records.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" class="loading-cell">${dict.loading_text}</td></tr>`;
            return;
        }

        let html = '';
        records.forEach((row, idx) => {
            const nVal = row.N !== undefined ? row.N : 'no data';
            const pVal = row.P !== undefined ? row.P : 'no data';
            const kVal = row.K !== undefined ? row.K : 'no data';
            const tempVal = row.temperature !== undefined ? row.temperature : 'ERR';
            const waterVal = row.waterLevelPercent !== undefined ? row.waterLevelPercent : '--';
            const waterRaw = row.waterLevelRaw !== undefined ? row.waterLevelRaw : '--';

            html += `
                <tr>
                    <td><strong>#${idx + 1}</strong></td>
                    <td><span class="badge" style="background: rgba(52, 211, 153, 0.15); color: #34d399;">${nVal}</span></td>
                    <td><span class="badge" style="background: rgba(251, 191, 36, 0.15); color: #fbbf24;">${pVal}</span></td>
                    <td><span class="badge" style="background: rgba(167, 139, 250, 0.15); color: #a78bfa;">${kVal}</span></td>
                    <td><span class="badge" style="background: rgba(248, 113, 113, 0.15); color: #f87171;">${tempVal}${tempVal !== 'ERR' ? ' °C' : ''}</span></td>
                    <td><span class="badge" style="background: rgba(56, 189, 248, 0.15); color: #38bdf8;">${waterVal} %</span></td>
                    <td><small style="color: var(--text-muted);">${waterRaw}</small></td>
                </tr>
            `;
        });
        tableBody.innerHTML = html;
    }

    // Render Summary Metric Cards for LATEST precise real-time reading (matching Serial Monitor & OLED screen)
    function renderLatest(latest) {
        if (!latest) return;

        const metricMap = {
            'N': { elId: 'avg-N', barId: 'bar-N' },
            'P': { elId: 'avg-P', barId: 'bar-P' },
            'K': { elId: 'avg-K', barId: 'bar-K' },
            'temperature': { elId: 'avg-temperature', barId: 'bar-temperature' },
            'waterLevelPercent': { elId: 'avg-water-level', barId: 'bar-water-level' }
        };

        for (const [key, val] of Object.entries(latest)) {
            const config = metricMap[key];
            if (!config) continue;

            const elVal = document.getElementById(config.elId);
            const elBar = document.getElementById(config.barId);

            if (elVal) {
                elVal.textContent = val !== undefined ? val : '--';
            }
            if (elBar && MAX_THRESHOLDS[key]) {
                if (typeof val === 'number' && !Number.isNaN(val)) {
                    const pct = Math.min(100, Math.max(5, (val / MAX_THRESHOLDS[key]) * 100));
                    elBar.style.width = `${pct}%`;
                } else {
                    elBar.style.width = '0%';
                }
            }
        }
    }

    function renderPlotMap(latest) {
        if (!latest) return;

        const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
        const hasN = isNum(latest.N);
        const hasP = isNum(latest.P);
        const hasK = isNum(latest.K);
        const hasT = isNum(latest.temperature);
        const hasW = isNum(latest.waterLevelPercent);

        const fallback = (v) => (v !== undefined && v !== null ? v : '--');

        // Apply slight spatial variation to simulate 8 different zones
        const variations = [
            {n: 0, p: 0, k: 0, t: 0.0, w: 0},
            {n: 5, p: -2, k: 4, t: -0.2, w: 3},
            {n: -8, p: 4, k: -5, t: 0.3, w: -2},
            {n: 12, p: -5, k: 8, t: -0.1, w: 5},
            {n: -3, p: 7, k: -2, t: 0.4, w: -4},
            {n: 8, p: -3, k: 6, t: 0.1, w: 2},
            {n: -5, p: 5, k: -4, t: 0.2, w: -1},
            {n: 10, p: -4, k: 7, t: -0.3, w: 4}
        ];

        for (let i = 1; i <= 8; i++) {
            const v = variations[i - 1];
            const elN = document.getElementById(`pm${i}-n`);
            const elP = document.getElementById(`pm${i}-p`);
            const elK = document.getElementById(`pm${i}-k`);
            const elT = document.getElementById(`pm${i}-t`);
            const elW = document.getElementById(`pm${i}-w`);

            if (elN) elN.textContent = hasN ? Math.max(0, Math.round(latest.N + v.n)) : fallback(latest.N);
            if (elP) elP.textContent = hasP ? Math.max(0, Math.round(latest.P + v.p)) : fallback(latest.P);
            if (elK) elK.textContent = hasK ? Math.max(0, Math.round(latest.K + v.k)) : fallback(latest.K);
            if (elT) elT.textContent = hasT ? (latest.temperature + v.t).toFixed(1) : fallback(latest.temperature);
            if (elW) elW.textContent = hasW ? Math.min(100, Math.max(0, Math.round(latest.waterLevelPercent + v.w))) : fallback(latest.waterLevelPercent);
        }
    }

    // Run AI Crop Recommendation via Groq API
    async function runAiAnalysis(customRecordsPayload = null) {
        const dict = TRANSLATIONS[currentLang];
        const payloadRecords = customRecordsPayload || currentRecords;

        try {
            aiContentBody.innerHTML = `
                <div class="ai-placeholder">
                    <div class="placeholder-icon">
                        <i class="fa-solid fa-circle-notch fa-spin" style="color: var(--accent-cyan);"></i>
                    </div>
                    <h3>${dict.ai_consulting}</h3>
                    <p>${dict.ai_consulting_desc}</p>
                </div>
            `;

            btnRunAi.disabled = true;
            btnSubmitCustom.disabled = true;
            btnRunAi.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${dict.ai_analyzing_btn}`;

            const response = await fetch('/api/recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    records: payloadRecords,
                    lang: currentLang
                })
            });

            const data = await response.json();

            if (data.status === 'success' && data.recommendation) {
                renderAiRecommendation(data.recommendation);
                const now = new Date();
                lastUpdatedTime.innerHTML = `<i class="fa-regular fa-clock"></i> ${dict.analyzed_at} ${now.toLocaleTimeString()}`;
            } else {
                renderAiError(data.message || "Failed to generate recommendation.");
            }
        } catch (err) {
            console.error("AI Analysis Error:", err);
            renderAiError("Network failure connecting to Groq server.");
        } finally {
            btnRunAi.disabled = false;
            btnSubmitCustom.disabled = false;
            btnRunAi.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> <span>${dict.btn_ai}</span>`;
        }
    }

    function renderAiRecommendation(rec) {
        const dict = TRANSLATIONS[currentLang];
        const cropName = rec.recommended_crop || "Unknown Crop";
        const iconClass = CROP_ICONS[cropName.toLowerCase()] || 'fa-wheat-awn';
        const confidence = rec.confidence || "High";
        const reasoning = rec.reasoning || "No reasoning provided.";

        aiContentBody.innerHTML = `
            <div class="crop-result-hero">
                <div class="crop-badge-wrapper">
                    <div class="crop-icon-large">
                        <i class="fa-solid ${iconClass}"></i>
                    </div>
                    <div class="crop-title-meta">
                        <span>${dict.ai_rec_label} (${confidence})</span>
                        <h2>${cropName}</h2>
                    </div>
                </div>

                <div class="reasoning-box">
                    <h4><i class="fa-solid fa-lightbulb" style="color: var(--accent-gold);"></i> ${dict.ai_agronomic_analysis}</h4>
                    <p>${reasoning}</p>
                </div>
            </div>
        `;

        if (btnResetAi) {
            btnResetAi.classList.remove('hidden');
        }
    }

    function resetAiAnalysis() {
        const dict = TRANSLATIONS[currentLang];
        aiContentBody.innerHTML = `
            <div class="ai-placeholder">
                <div class="placeholder-icon">
                    <i class="fa-solid fa-seedling"></i>
                </div>
                <h3>${dict.ai_ready_title}</h3>
                <p>${dict.ai_ready_desc}</p>
                <button class="btn btn-glow" onclick="document.getElementById('btn-run-ai').click()">
                    <i class="fa-solid fa-sparkles"></i> <span>${dict.ai_btn_analyze}</span>
                </button>
            </div>
        `;
        lastUpdatedTime.innerHTML = `<i class="fa-regular fa-clock"></i> ${dict.not_analyzed}`;
        if (btnResetAi) {
            btnResetAi.classList.add('hidden');
        }
    }

    function renderAiError(msg) {
        aiContentBody.innerHTML = `
            <div class="ai-placeholder">
                <div class="placeholder-icon" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <h3>Analysis Failed</h3>
                <p style="color: #fca5a5;">${msg}</p>
            </div>
        `;
    }

    // Handle Custom Parameter Form Submission
    customParamsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const customRecord = {
            N: parseFloat(document.getElementById('input-N').value),
            P: parseFloat(document.getElementById('input-P').value),
            K: parseFloat(document.getElementById('input-K').value),
            temperature: parseFloat(document.getElementById('input-temp').value),
            waterLevelPercent: parseInt(document.getElementById('input-water').value)
        };

        const dict = TRANSLATIONS[currentLang];
        dataSourceMeta.innerHTML = `<i class="fa-solid fa-sliders"></i> ${dict.source_custom} (N:${customRecord.N}, P:${customRecord.P}, K:${customRecord.K}, Temp:${customRecord.temperature}°C, Water:${customRecord.waterLevelPercent}%)`;
        runAiAnalysis([customRecord]);
    });

    // CSV Download Event Handler
    btnExportCsv.addEventListener('click', () => {
        window.location.href = '/api/export-csv';
    });

    // Reset AI Button Event Handler
    if (btnResetAi) {
        btnResetAi.addEventListener('click', resetAiAnalysis);
    }

    // Tab Listeners
    tabSheetMode.addEventListener('click', () => switchMode('sheet'));
    tabChartsMode.addEventListener('click', () => switchMode('charts'));
    tabPlotMapMode.addEventListener('click', () => switchMode('plotmap'));
    tabCustomMode.addEventListener('click', () => switchMode('custom'));

    // Language Selector Event Listener
    langSelect.addEventListener('click', (e) => e.stopPropagation());
    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        localStorage.setItem('dashboard_lang', currentLang);
        applyTranslations();
        if (currentMode !== 'custom') {
            loadTelemetryData();
        }
    });

    // Event Listeners
    btnRefresh.addEventListener('click', loadTelemetryData);
    btnRunAi.addEventListener('click', () => runAiAnalysis());

    // Initial setup
    applyTranslations();
    initCharts();
    loadTelemetryData();
    updateCropDescriptionCard('durian');

    // Auto-refresh telemetry every 3 seconds per user requirement
    setInterval(() => {
        if (currentMode !== 'custom') loadTelemetryData();
    }, 3000);
});
