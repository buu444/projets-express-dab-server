document.addEventListener('DOMContentLoaded', function () {
    const rawData = document.getElementById('merged-data').textContent;
    const data = JSON.parse(rawData);

    if (data.length < 2) {
        document.getElementById('correlation-chart').innerHTML =
            '<div class="alert alert-info">Pas assez de données pour générer un graphique (besoin d\'au moins 2 jours).</div>';
        document.getElementById('ai-insight').textContent = "Ajoutez plus de logs pour voir les tendances.";
        return;
    }

    // Chart Dimensions
    const margin = { top: 40, right: 60, bottom: 60, left: 60 };
    const width = document.getElementById('correlation-chart').offsetWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select("#correlation-chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Scales
    const x = d3.scaleTime()
        .domain(d3.extent(data, d => new Date(d.date)))
        .range([0, width]);

    const yMood = d3.scaleLinear()
        .domain([0, 10])
        .range([height, 0]);

    const ySpent = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.spent) * 1.2 || 100])
        .range([height, 0]);

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).ticks(5));

    svg.append("g")
        .attr("class", "axis-mood")
        .call(d3.axisLeft(yMood));

    svg.append("g")
        .attr("class", "axis-spent")
        .attr("transform", `translate(${width},0)`)
        .call(d3.axisRight(ySpent));

    // Lines
    const lineMood = d3.line()
        .x(d => x(new Date(d.date)))
        .y(d => yMood(d.mood))
        .curve(d3.curveMonotoneX);

    const lineEnergy = d3.line()
        .x(d => x(new Date(d.date)))
        .y(d => yMood(d.energy)) // Use mood scale for energy too (0-10)
        .curve(d3.curveMonotoneX);

    // Area for spent
    const areaSpent = d3.area()
        .x(d => x(new Date(d.date)))
        .y0(height)
        .y1(d => ySpent(d.spent))
        .curve(d3.curveStepAfter);

    svg.append("path")
        .datum(data)
        .attr("fill", "#dc3545")
        .attr("fill-opacity", 0.1)
        .attr("d", areaSpent);

    svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#0d6efd")
        .attr("stroke-width", 3)
        .attr("d", lineMood);

    svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#ffc107")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5")
        .attr("d", lineEnergy);

    // AI Insight Prediction
    const lastDay = data[data.length - 1];
    const prevDay = data[data.length - 2];

    let insight = "Votre état semble stable.";
    if (lastDay.mood < 4 && lastDay.spent > 50) {
        insight = "Attention : Une baisse de moral semble coïncider avec une augmentation des dépenses (Shopping émotionnel détecter).";
    } else if (lastDay.energy > 8 && lastDay.spent < 20) {
        insight = "Félicitations : Votre haute énergie vous permet de maintenir un budget discipliné.";
    }

    document.getElementById('ai-insight').textContent = insight;
});
