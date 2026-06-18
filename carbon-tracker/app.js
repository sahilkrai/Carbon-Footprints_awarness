// --- ECOSPHERE APPLICATION LOGIC ---

// 1. DATA STRUCTURES & CONFIGURATION
const ACTIONS = [
    {
        id: 'carpool',
        category: 'transport',
        title: 'Carpool to Work/School',
        description: 'Commit to carpooling with friends or colleagues twice a week. Reduces wear-and-tear, traffic congestion, and fuel burns.',
        impact: 'medium',
        savings: 0.6, // tons CO2e/yr
        gp: 150
    },
    {
        id: 'public-transit',
        category: 'transport',
        title: 'Take Public Transit',
        description: 'Swap your daily driving commute for train or bus routes. Mass transit dramatically lowers emissions per passenger mile.',
        impact: 'high',
        savings: 1.2,
        gp: 300
    },
    {
        id: 'electric-vehicle',
        category: 'transport',
        title: 'Switch to a Hybrid or EV',
        description: 'Transition your primary gasoline car to an electric or plug-in hybrid vehicle to bypass combustion emissions.',
        impact: 'high',
        savings: 2.8,
        gp: 500
    },
    {
        id: 'led-bulbs',
        category: 'energy',
        title: 'Install LED Lighting',
        description: 'Replace remaining incandescent bulbs in high-use rooms with energy-star rated LEDs to lower electricity demands.',
        impact: 'low',
        savings: 0.15,
        gp: 50
    },
    {
        id: 'smart-thermostat',
        category: 'energy',
        title: 'Install Smart Thermostat',
        description: 'Use a programmable thermostat to optimize temperature controls, reducing HVAC usage when sleeping or away.',
        impact: 'medium',
        savings: 0.45,
        gp: 120
    },
    {
        id: 'insulate-home',
        category: 'energy',
        title: 'Insulate Attics & Walls',
        description: 'Properly seal and insulate your home to prevent climate leaks. Less heating fuel needed in winter, less cooling in summer.',
        impact: 'medium',
        savings: 0.8,
        gp: 200
    },
    {
        id: 'meatless-mondays',
        category: 'food',
        title: 'Adopt Meatless Mondays',
        description: 'Transition to meat-free eating one day each week. Reduces livestock footprint and conserves heavy agricultural water.',
        impact: 'medium',
        savings: 0.3,
        gp: 100
    },
    {
        id: 'plant-based-diet',
        category: 'food',
        title: 'Switch to a Plant-Based Diet',
        description: 'Transition fully to a vegetarian or plant-based diet. Eliminates cattle methane and reduces supply-chain emissions.',
        impact: 'high',
        savings: 1.0,
        gp: 400
    },
    {
        id: 'zero-food-waste',
        category: 'food',
        title: 'Commit to Zero Food Waste',
        description: 'Plan shopping lists, store items correctly to prolong freshness, and compost scraps to prevent organic landfill gas.',
        impact: 'medium',
        savings: 0.25,
        gp: 120
    },
    {
        id: 'second-hand',
        category: 'shopping',
        title: 'Shop Second-Hand First',
        description: 'Source clothing, furniture, and appliances pre-owned to avoid heavy manufacturing emissions and packaging waste.',
        impact: 'medium',
        savings: 0.5,
        gp: 150
    },
    {
        id: 'unplug-devices',
        category: 'shopping',
        title: 'Eliminate Phantom Power',
        description: 'Unplug chargers, gaming systems, and TVs when going on holiday or not in use, avoiding vampire energy drainage.',
        impact: 'low',
        savings: 0.1,
        gp: 50
    },
    {
        id: 'eco-products',
        category: 'shopping',
        title: 'Reduce Single-Use Plastics',
        description: 'Switch to plastic-free alternatives and purchase zero-waste concentrated refills for soaps and cleaning goods.',
        impact: 'low',
        savings: 0.12,
        gp: 80
    }
];

const DAILY_LOG_ACTIONS = [
    { id: 'walked-biked', label: 'Walked or cycled instead of driving', savingsKg: 5.2, gp: 15, icon: `<svg viewBox="0 0 24 24"><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>` },
    { id: 'plant-meal', label: 'Had 100% plant-based meals today', savingsKg: 4.5, gp: 12, icon: `<svg viewBox="0 0 24 24"><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>` },
    { id: 'short-shower', label: 'Kept shower under 5 minutes', savingsKg: 2.1, gp: 8, icon: `<svg viewBox="0 0 24 24"><path d="M12 2v10M17 7l-5 5-5-5"/></svg>` },
    { id: 'hvac-adjust', label: 'Adjusted thermostat to eco-mode (±2°F)', savingsKg: 3.0, gp: 10, icon: `<svg viewBox="0 0 24 24"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/><path d="M19 12h2M3 12h2M12 3v2M12 19v2"/></svg>` },
    { id: 'unplugged-idle', label: 'Unplugged unused devices overnight', savingsKg: 1.2, gp: 8, icon: `<svg viewBox="0 0 24 24"><path d="M18.5 2h-13a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM12 10v4M9 12h6"/></svg>` }
];

// 2. STATE MANAGEMENT
let userState = {
    profile: null,        // { name, transportMiles, transportMpg, flights, electricityBill, cleanEnergy, heatingSource, diet, shopping }
    committedActions: [], // Array of action IDs
    logHistory: [],       // Array of logs: { date: 'YYYY-MM-DD', items: ['walked-biked'], points: 30, savings: 10.9 }
    streak: 0,
    points: 0,
    lastLogDate: null     // YYYY-MM-DD
};

// Global Chart Instance
let footprintChartInstance = null;

// Initialize app on load
document.addEventListener("DOMContentLoaded", () => {
    loadStateFromStorage();
    setupTabSwitching();
    setupAccordion();
    setupCalculatorWizard();
    
    // Check if user has completed onboarding
    if (!userState.profile) {
        openOnboardingModal();
    } else {
        renderApp();
    }
});

// Load state from localStorage
function loadStateFromStorage() {
    const saved = localStorage.getItem("ecosphere_user_state");
    if (saved) {
        try {
            userState = JSON.parse(saved);
        } catch (e) {
            console.error("Error parsing local storage state", e);
        }
    }
}

// Save state to localStorage
function saveStateToStorage() {
    localStorage.setItem("ecosphere_user_state", JSON.stringify(userState));
}

// 3. TAB NAVIGATION SWITCH
function setupTabSwitching() {
    const navButtons = document.querySelectorAll(".nav-btn");
    navButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const tabId = btn.getAttribute("data-tab");
            switchTab(tabId);
        });
    });
}

function switchTab(tabId) {
    // Update nav buttons
    document.querySelectorAll(".nav-btn").forEach(btn => {
        if (btn.getAttribute("data-tab") === tabId) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    // Update views
    document.querySelectorAll(".tab-view").forEach(view => {
        if (view.id === `tab-${tabId}`) {
            view.classList.add("active");
        } else {
            view.classList.remove("active");
        }
    });

    // Specific page reload logic
    if (tabId === 'dashboard') {
        renderDashboard();
    } else if (tabId === 'planner') {
        renderPlanner();
    } else if (tabId === 'daily-log') {
        renderDailyLog();
    }
}

// 4. ACCORDION (LEARN VIEW)
function setupAccordion() {
    const accordionHeaders = document.querySelectorAll(".accordion-header");
    accordionHeaders.forEach(header => {
        header.addEventListener("click", () => {
            const item = header.parentElement;
            const isActive = item.classList.contains("active");
            
            // Close all
            document.querySelectorAll(".accordion-item").forEach(i => i.classList.remove("active"));
            
            // Open clicked if not already open
            if (!isActive) {
                item.classList.add("active");
            }
        });
    });
}

// 5. CALCULATOR WIZARD
function setupCalculatorWizard() {
    const modal = document.getElementById("onboarding-modal");
    const backBtn = document.getElementById("btn-calc-back");
    const nextBtn = document.getElementById("btn-calc-next");
    const steps = document.querySelectorAll(".calc-step-content");
    const stepIndicators = document.querySelectorAll(".progress-step");
    const progressBar = document.getElementById("calc-progress-bar");
    const subtitle = document.getElementById("calc-step-subtitle");
    
    let currentStep = 1;

    // Sliders dynamic display updating
    setupSliderDisplay('input-miles', 'val-display-miles', val => `${Number(val).toLocaleString()} miles`);
    setupSliderDisplay('input-mpg', 'val-display-mpg', val => `${val} MPG`);
    setupSliderDisplay('input-flights', 'val-display-flights', val => `${val} flights`);
    setupSliderDisplay('input-electricity', 'val-display-electricity', val => `$${val}`);

    // Option cards selection handling
    setupOptionGrid('grid-clean-energy');
    setupOptionGrid('grid-heating');
    setupOptionGrid('grid-diet');
    setupOptionGrid('grid-shopping');

    // Navigation Click Handlers
    nextBtn.addEventListener("click", () => {
        if (currentStep === 1) {
            const nameInput = document.getElementById("user-name");
            if (!nameInput.value.trim()) {
                nameInput.focus();
                alert("Please enter your name to proceed.");
                return;
            }
        }

        if (currentStep < 4) {
            currentStep++;
            updateStepVisibility();
        } else if (currentStep === 4) {
            currentStep++;
            updateStepVisibility();
            runCarbonCalculationsSim();
        } else if (currentStep === 5) {
            // "Go to Dashboard"
            closeOnboardingModal();
            saveProfileFromForm();
            renderApp();
            switchTab('dashboard');
        }
    });

    backBtn.addEventListener("click", () => {
        if (currentStep > 1 && currentStep < 5) {
            currentStep--;
            updateStepVisibility();
        }
    });

    function updateStepVisibility() {
        steps.forEach(s => s.classList.remove("active"));
        stepIndicators.forEach(ind => ind.classList.remove("active", "completed"));

        const currentActive = document.querySelector(`.calc-step-content[data-step="${currentStep}"]`);
        currentActive.classList.add("active");

        // Progress indicators
        for (let i = 1; i <= 5; i++) {
            const ind = document.querySelector(`.progress-step[data-step="${i}"]`);
            if (i < currentStep) {
                ind.classList.add("completed");
            } else if (i === currentStep) {
                ind.classList.add("active");
            }
        }

        // Progress bar width
        const progressPct = ((currentStep - 1) / 4) * 100;
        progressBar.style.width = `${progressPct}%`;

        // Subtitles and back button
        backBtn.disabled = (currentStep === 1 || currentStep === 5);
        
        if (currentStep === 1) {
            subtitle.innerText = "Let's personalize EcoSphere for you.";
        } else if (currentStep === 2) {
            subtitle.innerText = "Step 1: Calculate transportation emissions.";
        } else if (currentStep === 3) {
            subtitle.innerText = "Step 2: Estimate home energy emissions.";
        } else if (currentStep === 4) {
            subtitle.innerText = "Step 3: Factor in food and consumer choices.";
        } else if (currentStep === 5) {
            subtitle.innerText = "Calculation Summary";
        }
    }

    function setupSliderDisplay(sliderId, displayId, formatter) {
        const slider = document.getElementById(sliderId);
        const display = document.getElementById(displayId);
        slider.addEventListener("input", (e) => {
            display.innerText = formatter(e.target.value);
        });
    }

    function setupOptionGrid(gridId) {
        const grid = document.getElementById(gridId);
        const cards = grid.querySelectorAll(".option-card");
        cards.forEach(card => {
            card.addEventListener("click", () => {
                cards.forEach(c => c.classList.remove("selected"));
                card.classList.add("selected");
            });
        });
    }

    function runCarbonCalculationsSim() {
        nextBtn.disabled = true;
        document.getElementById("calc-spinner").style.display = "block";
        document.getElementById("calc-results").style.display = "none";
        
        setTimeout(() => {
            document.getElementById("calc-spinner").style.display = "none";
            const resultsDiv = document.getElementById("calc-results");
            resultsDiv.style.display = "block";
            
            // Calculate actual results
            const tempProfile = compileProfileFromForm();
            const emissions = calculateCarbonEmissions(tempProfile);
            const total = emissions.transport + emissions.energy + emissions.diet + emissions.shopping;
            
            document.getElementById("results-total-val").innerText = total.toFixed(1);
            
            nextBtn.innerText = "Go to Dashboard";
            nextBtn.disabled = false;
        }, 1500);
    }
}

function compileProfileFromForm() {
    return {
        name: document.getElementById("user-name").value.trim(),
        transportMiles: parseFloat(document.getElementById("input-miles").value),
        transportMpg: parseFloat(document.getElementById("input-mpg").value),
        flights: parseInt(document.getElementById("input-flights").value),
        electricityBill: parseFloat(document.getElementById("input-electricity").value),
        cleanEnergy: document.querySelector("#grid-clean-energy .option-card.selected").getAttribute("data-val"),
        heatingSource: document.querySelector("#grid-heating .option-card.selected").getAttribute("data-val"),
        diet: document.querySelector("#grid-diet .option-card.selected").getAttribute("data-val"),
        shopping: document.querySelector("#grid-shopping .option-card.selected").getAttribute("data-val")
    };
}

function saveProfileFromForm() {
    userState.profile = compileProfileFromForm();
    saveStateToStorage();
}

function openOnboardingModal() {
    document.getElementById("onboarding-modal").classList.add("active");
}

function closeOnboardingModal() {
    document.getElementById("onboarding-modal").classList.remove("active");
}

// 6. CARBON FOOTPRINT MATH
function calculateCarbonEmissions(p) {
    if (!p) return { transport: 0, energy: 0, diet: 0, shopping: 0 };
    
    // Transport Math
    // Auto: miles / MPG = gallons of gas. 1 Gallon gas = 8.887 kg CO2. Divide by 1000 for metric tons.
    let autoEmissions = 0;
    if (p.transportMpg > 0) {
        autoEmissions = (p.transportMiles / p.transportMpg) * 8.887 / 1000;
    }
    // Flights: ~450 kg (0.45 tons) per round trip passenger average
    let flightEmissions = p.flights * 0.45;
    let transport = autoEmissions + flightEmissions;

    // Home Energy Math
    // Electricity: Bill / 0.15 = kWh. Clean energy = 0. Standard energy = 0.38 kg CO2e / kWh.
    let electricityEmissions = 0;
    if (p.cleanEnergy === 'no') {
        const annualKwh = (p.electricityBill / 0.15) * 12;
        electricityEmissions = annualKwh * 0.38 / 1000;
    }
    // Heating Fuel addition
    let heatingEmissions = 0.1; // Baseline grid heat pump electric
    if (p.heatingSource === 'gas') {
        heatingEmissions = 1.6;
    } else if (p.heatingSource === 'oil') {
        heatingEmissions = 2.8;
    }
    let energy = electricityEmissions + heatingEmissions;

    // Diet Math
    let diet = 1.6; // average
    if (p.diet === 'heavy-meat') diet = 2.5;
    else if (p.diet === 'vegetarian') diet = 1.0;
    else if (p.diet === 'vegan') diet = 0.65;

    // Shopping Math
    let shopping = 1.5; // average
    if (p.shopping === 'low') shopping = 0.6;
    else if (p.shopping === 'high') shopping = 3.0;

    return {
        transport: parseFloat(transport.toFixed(2)),
        energy: parseFloat(energy.toFixed(2)),
        diet: parseFloat(diet.toFixed(2)),
        shopping: parseFloat(shopping.toFixed(2))
    };
}

// 7. RENDER GENERAL APPLICATION UI
function renderApp() {
    // Set streak / points badges
    document.getElementById("nav-streak-val").innerText = userState.streak;
    document.getElementById("nav-points-val").innerText = userState.points;
    
    renderDashboard();
    renderPlanner();
    renderDailyLog();
}

// 8. RENDER DASHBOARD
function renderDashboard() {
    if (!userState.profile) return;

    // Securely display user name on dashboard (preventing DOM XSS)
    document.getElementById("user-display-name").textContent = userState.profile.name || "Eco Explorer";

    // Calculate baseline
    const baseEmissions = calculateCarbonEmissions(userState.profile);
    const baseTotal = baseEmissions.transport + baseEmissions.energy + baseEmissions.diet + baseEmissions.shopping;

    // Calculate committed offsets
    let projectedOffsets = 0;
    userState.committedActions.forEach(actionId => {
        const action = ACTIONS.find(a => a.id === actionId);
        if (action) {
            projectedOffsets += action.savings;
        }
    });

    const currentTotal = Math.max(0.0, baseTotal - projectedOffsets);

    // Render Metrics
    document.getElementById("val-total-footprint").innerText = currentTotal.toFixed(1);
    document.getElementById("val-reduction-goal").innerText = projectedOffsets.toFixed(1);
    
    const reductionPct = baseTotal > 0 ? (projectedOffsets / baseTotal) * 100 : 0;
    document.getElementById("val-reduction-pct").innerText = `${reductionPct.toFixed(0)}%`;
    
    // Streaks and Points
    document.getElementById("val-streak").innerText = userState.streak;
    document.getElementById("val-points").innerText = userState.points;
    document.getElementById("val-eco-level").innerText = getEcoLevel(userState.points);

    // Footprint Comparisons
    const compareDiv = document.getElementById("val-footprint-compare");
    const globalAvg = 4.5;
    const diff = currentTotal - globalAvg;
    if (diff > 0) {
        compareDiv.innerHTML = `<span style="color: #EF4444; font-weight: 600;">+${diff.toFixed(1)} tons</span> above global average`;
    } else {
        compareDiv.innerHTML = `<span style="color: #10B981; font-weight: 600;">${Math.abs(diff).toFixed(1)} tons</span> below global average`;
    }

    // Add Recalculate Button click list
    const recalculateLink = document.getElementById("recalculate-btn");
    if (!recalculateLink) {
        const footprintCard = document.querySelector(".metric-card.footprint");
        const btn = document.createElement("a");
        btn.id = "recalculate-btn";
        btn.style.color = "hsl(var(--clr-mint))";
        btn.style.fontSize = "0.85rem";
        btn.style.cursor = "pointer";
        btn.style.textDecoration = "underline";
        btn.style.display = "block";
        btn.style.marginTop = "0.5rem";
        btn.innerText = "Recalculate Baseline";
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            // Reset Wizard to step 1
            document.getElementById("user-name").value = userState.profile.name;
            openOnboardingModal();
        });
        footprintCard.appendChild(btn);
    }

    // Build Chart
    renderChart(baseEmissions, projectedOffsets);

    // Active Goals Tracker
    renderActiveGoalsList();

    // AI Recommendation list
    renderInsights(userState.profile, baseEmissions);
}

function getEcoLevel(pts) {
    if (pts < 100) return 'Eco Novice';
    if (pts < 300) return 'Seed Sower';
    if (pts < 600) return 'Forest Friend';
    if (pts < 1000) return 'Carbon Crusader';
    return 'Green Champion';
}

function renderChart(baseEmissions, totalOffsets) {
    const ctx = document.getElementById('footprintChart').getContext('2d');
    
    // Calculate values representing current estimated footprint breakdown
    // If user has committed actions, we subtract it proportionally or keep base values.
    // For visual clarity, we display current actual breakdown.
    
    const transportVal = Math.max(0.1, baseEmissions.transport - getCommittedCategoryReduction('transport'));
    const energyVal = Math.max(0.1, baseEmissions.energy - getCommittedCategoryReduction('energy'));
    const dietVal = Math.max(0.1, baseEmissions.diet - getCommittedCategoryReduction('food'));
    const shoppingVal = Math.max(0.1, baseEmissions.shopping - getCommittedCategoryReduction('shopping'));

    const dataValues = [transportVal, energyVal, dietVal, shoppingVal];

    if (footprintChartInstance) {
        footprintChartInstance.data.datasets[0].data = dataValues;
        footprintChartInstance.update();
    } else {
        footprintChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Transportation', 'Home Energy', 'Diet & Food', 'Shopping & Lifestyle'],
                datasets: [{
                    data: dataValues,
                    backgroundColor: [
                        '#3B82F6', // Blue (Transport)
                        '#F59E0B', // Amber (Energy)
                        '#10B981', // Emerald (Diet)
                        '#8B5CF6'  // Purple (Shopping)
                    ],
                    borderColor: '#090D16',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#9CA3AF',
                            padding: 15,
                            font: {
                                family: 'Outfit',
                                size: 12,
                                weight: 500
                            }
                        }
                    }
                }
            }
        });
    }
}

function getCommittedCategoryReduction(category) {
    let sum = 0;
    userState.committedActions.forEach(actionId => {
        const action = ACTIONS.find(a => a.id === actionId);
        if (action && action.category === category) {
            sum += action.savings;
        }
    });
    return sum;
}

function renderActiveGoalsList() {
    const trackerContainer = document.getElementById("dashboard-tracker-list");
    trackerContainer.innerHTML = "";

    if (userState.committedActions.length === 0) {
        trackerContainer.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); padding: 3rem 0;">
                <p style="margin-bottom: 1rem;">No actions committed yet.</p>
                <button class="btn btn-primary btn-sm" onclick="switchTab('planner')">Explore Actions</button>
            </div>
        `;
        return;
    }

    userState.committedActions.forEach(actionId => {
        const action = ACTIONS.find(a => a.id === actionId);
        if (action) {
            // Mock completion percentage based on daily log logs
            // e.g. count times they did matching daily habits
            const progress = calculateGoalProgress(action.id);

            const trackerItem = document.createElement("div");
            trackerItem.className = "tracker-item";
            trackerItem.innerHTML = `
                <div class="tracker-meta">
                    <span class="tracker-name">${action.title}</span>
                    <span class="tracker-offset">-${action.savings} tons CO2e</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${progress}%;"></div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-top: 0.35rem;">
                    <span>Committed Goal</span>
                    <span>${progress}% active habit</span>
                </div>
            `;
            trackerContainer.appendChild(trackerItem);
        }
    });
}

function calculateGoalProgress(actionId) {
    // Helper to calculate progress percentage for active actions
    // Count matches in log history
    if (userState.logHistory.length === 0) return 30; // base visual starting bar for commitment

    let hits = 0;
    userState.logHistory.forEach(log => {
        if (actionId === 'carpool' || actionId === 'public-transit') {
            if (log.items.includes('walked-biked')) hits++;
        }
        if (actionId === 'meatless-mondays' || actionId === 'plant-based-diet') {
            if (log.items.includes('plant-meal')) hits++;
        }
        if (actionId === 'led-bulbs' || actionId === 'unplug-devices') {
            if (log.items.includes('unplugged-idle')) hits++;
        }
        if (actionId === 'smart-thermostat') {
            if (log.items.includes('hvac-adjust')) hits++;
        }
    });

    const baseProgress = 30 + (hits * 10);
    return Math.min(100, baseProgress);
}

function renderInsights(profile, base) {
    const container = document.getElementById("insights-list-container");
    container.innerHTML = "";

    const insights = [];

    // Rule 1: High commute
    if (profile.transportMiles > 12000) {
        insights.push({
            type: 'warning',
            title: 'High Commuting Carbon',
            desc: `Your vehicle mileage accounts for ${base.transport.toFixed(1)} tons. Switching just 2 days a week to public transit or carpooling can save up to 0.8 tons CO2e/year.`
        });
    }

    // Rule 2: Non-green grid
    if (profile.cleanEnergy === 'no') {
        insights.push({
            type: 'info',
            title: 'Transition Electricity Provider',
            desc: 'Your electric provider uses fossil fuels. Switching to a certified green electricity tariff will instantly zero out your electricity emissions.'
        });
    }

    // Rule 3: Heavy meat consumption
    if (profile.diet === 'heavy-meat') {
        insights.push({
            type: 'warning',
            title: 'High Food Supply Footprint',
            desc: 'Livestock agriculture has intensive impact. Introducing Meatless Mondays is a low-effort habit that immediately reduces your diet baseline by 12%.'
        });
    }

    // Rule 4: Frequent flights
    if (profile.flights > 3) {
        insights.push({
            type: 'info',
            title: 'Frequent Air Travel',
            desc: `Your ${profile.flights} annual flights generate ${(profile.flights * 0.45).toFixed(1)} tons CO2e. For medium-length journeys, trains generate up to 80% less emissions.`
        });
    }

    // Default general insights
    insights.push({
        type: 'success',
        title: 'Earn Green Points Daily',
        desc: 'Log your eco-habits (like shorter showers and unplugging electronics) daily in the Daily Habit Log. Small routines create massive global impacts!'
    });

    if (insights.length > 3) {
        insights.length = 3; // Cap to top 3 insights
    }

    insights.forEach(ins => {
        const item = document.createElement("div");
        item.className = "insight-item";
        
        let iconSvg = '';
        if (ins.type === 'warning') {
            iconSvg = `<svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
        } else if (ins.type === 'info') {
            iconSvg = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
        } else {
            iconSvg = `<svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
        }

        item.innerHTML = `
            <div class="insight-icon ${ins.type}">${iconSvg}</div>
            <div class="insight-details">
                <h4>${ins.title}</h4>
                <p>${ins.desc}</p>
            </div>
        `;
        container.appendChild(item);
    });
}

// 9. RENDER PLANNER VIEW
function renderPlanner() {
    const grid = document.getElementById("action-cards-grid");
    grid.innerHTML = "";

    const activeFilter = document.querySelector(".planner-filters .filter-btn.active").getAttribute("data-filter");

    const filteredActions = ACTIONS.filter(act => {
        if (activeFilter === 'all') return true;
        return act.category === activeFilter;
    });

    filteredActions.forEach(act => {
        const isCommitted = userState.committedActions.includes(act.id);
        const card = document.createElement("div");
        card.className = "action-card glass-card";
        card.setAttribute("data-category", act.category);
        
        card.innerHTML = `
            <div class="action-meta">
                <span class="impact-tag ${act.impact}">${act.impact} impact</span>
                <span class="reduction-badge">-${act.savings} t CO2e/yr</span>
            </div>
            <div>
                <h3>${act.title}</h3>
                <p>${act.description}</p>
            </div>
            <button class="action-btn ${isCommitted ? 'committed' : 'commit'}" data-action-id="${act.id}">
                ${isCommitted ? `
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                    <span>Committed</span>
                ` : `
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span>Commit to Action</span>
                `}
            </button>
        `;

        // Action click event
        card.querySelector(".action-btn").addEventListener("click", () => {
            toggleCommitAction(act.id);
        });

        grid.appendChild(card);
    });
}

// Filter button clicks
document.querySelectorAll(".planner-filters .filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".planner-filters .filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderPlanner();
    });
});

function toggleCommitAction(actionId) {
    const index = userState.committedActions.indexOf(actionId);
    const action = ACTIONS.find(a => a.id === actionId);

    if (index === -1) {
        // Add commitment
        userState.committedActions.push(actionId);
        // Grant one-time green points reward
        if (action) {
            userState.points += action.gp;
        }
    } else {
        // Remove commitment
        userState.committedActions.splice(index, 1);
        if (action) {
            userState.points = Math.max(0, userState.points - action.gp);
        }
    }

    saveStateToStorage();
    renderApp();
}

// 10. RENDER DAILY HABIT LOG VIEW
function renderDailyLog() {
    const list = document.getElementById("daily-log-checklist");
    list.innerHTML = "";

    // Set Date Header
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const today = new Date();
    document.getElementById("log-date-display").innerText = `${days[today.getDay()]}, ${months[today.getMonth()]} ${today.getDate()}`;

    // Check if already logged today to disable or check items
    const todayStr = getTodayString();
    const existingLog = userState.logHistory.find(log => log.date === todayStr);

    DAILY_LOG_ACTIONS.forEach(act => {
        const isChecked = existingLog ? existingLog.items.includes(act.id) : false;
        
        const card = document.createElement("div");
        card.className = `log-checkbox-card ${isChecked ? 'checked' : ''}`;
        card.setAttribute("data-log-id", act.id);
        
        card.innerHTML = `
            <div class="log-checkbox-info">
                <div class="log-checkbox-icon">${act.icon}</div>
                <div class="log-checkbox-details">
                    <h4>${act.label}</h4>
                    <p>+${act.gp} GP | Saves ~${act.savingsKg} kg CO2</p>
                </div>
            </div>
            <div class="custom-checkbox">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
        `;

        card.addEventListener("click", () => {
            // Toggle checked status in UI
            card.classList.toggle("checked");
        });

        list.appendChild(card);
    });

    // Submit handler
    const submitBtn = document.getElementById("btn-submit-log");
    // Remove old listeners to avoid multiple binds
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

    newSubmitBtn.addEventListener("click", () => {
        submitDailyLog();
    });

    renderTimeline();
}

function submitDailyLog() {
    const selectedIds = [];
    let logPoints = 0;
    let logSavings = 0;

    document.querySelectorAll("#daily-log-checklist .log-checkbox-card.checked").forEach(card => {
        const id = card.getAttribute("data-log-id");
        selectedIds.push(id);
        
        const act = DAILY_LOG_ACTIONS.find(a => a.id === id);
        if (act) {
            logPoints += act.gp;
            logSavings += act.savingsKg;
        }
    });

    if (selectedIds.length === 0) {
        alert("Please select at least one sustainable activity you completed today!");
        return;
    }

    const todayStr = getTodayString();
    
    // Check existing log
    const existingIndex = userState.logHistory.findIndex(log => log.date === todayStr);
    
    if (existingIndex > -1) {
        // Adjust points subtracting previous logged points
        const previousLog = userState.logHistory[existingIndex];
        userState.points = Math.max(0, userState.points - previousLog.points + logPoints);
        // Overwrite
        userState.logHistory[existingIndex] = {
            date: todayStr,
            items: selectedIds,
            points: logPoints,
            savings: parseFloat(logSavings.toFixed(1))
        };
    } else {
        // New log
        userState.logHistory.unshift({
            date: todayStr,
            items: selectedIds,
            points: logPoints,
            savings: parseFloat(logSavings.toFixed(1))
        });
        
        userState.points += logPoints;
        
        // Update Streak Logic
        updateStreak();
    }

    userState.lastLogDate = todayStr;
    saveStateToStorage();
    renderApp();
    
    alert(`Habit Logged! You earned +${logPoints} Green Points and saved ${logSavings.toFixed(1)} kg CO2e today!`);
    switchTab('dashboard');
}

function updateStreak() {
    const todayStr = getTodayString();
    if (!userState.lastLogDate) {
        // First log ever
        userState.streak = 1;
        return;
    }

    const todayDate = new Date(todayStr);
    const lastLogDate = new Date(userState.lastLogDate);
    const diffTime = Math.abs(todayDate - lastLogDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
        // Logged exactly yesterday, increment streak
        userState.streak += 1;
    } else if (diffDays > 1) {
        // Broke streak, reset to 1
        userState.streak = 1;
    }
    // If diffDays is 0, they already logged today, streak remains same.
}

function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function renderTimeline() {
    const container = document.getElementById("log-history-timeline");
    container.innerHTML = "";

    if (userState.logHistory.length === 0) {
        container.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 2rem 0;">No log history yet. Make your first entry today!</div>`;
        return;
    }

    userState.logHistory.forEach((log, index) => {
        const item = document.createElement("div");
        item.className = `timeline-item ${index === 0 ? 'active-dot' : ''}`;
        
        // Format Date
        const dateObj = new Date(log.date + 'T00:00:00'); // set local to avoid time shift
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        const formattedDate = dateObj.toLocaleDateString('en-US', options);

        item.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-date">${formattedDate}</div>
                <div class="timeline-desc">Logged ${log.items.length} eco-friendly activity(${log.items.length > 1 ? 'ies' : ''}).</div>
                <span class="timeline-pts">+${log.points} GP | Saved ${log.savings} kg CO2e</span>
            </div>
        `;
        container.appendChild(item);
    });
}
