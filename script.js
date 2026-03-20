const apiKey = "8YZ03QOAYGG2GEKZ";
let stockChartInstance = null;

document.getElementById("stock-form").addEventListener("submit", async function(event) {
    event.preventDefault();

    const symbol = document.getElementById("symbol").value.trim().toUpperCase();

    if (!symbol) {
        alert("Please enter a stock ticker.");
        return;
    }

    document.getElementById("company-name").textContent = "Company: Loading...";
    document.getElementById("stock-symbol").textContent = `Symbol: ${symbol}`;
    document.getElementById("stock-price").textContent = "Price: Loading...";
    document.getElementById("stock-change").textContent = "Change: Loading...";
    document.getElementById("stock-change").className = "neutral-change";
    document.getElementById("stock-status").textContent = "Status: Fetching market data...";
    document.getElementById("stock-status").className = "neutral-status";

    await fetchStockData(symbol);
});

async function fetchStockData(symbol) {
    try {
        const quoteUrl =
            `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`;

        const chartUrl =
            `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${apiKey}`;

        const [quoteResponse, chartResponse] = await Promise.all([
            fetch(quoteUrl),
            fetch(chartUrl)
        ]);

        const quoteData = await quoteResponse.json();
        const chartData = await chartResponse.json();

        const quote = quoteData["Global Quote"];
        const series = chartData["Time Series (Daily)"];

        if (!quote || !quote["05. price"] || !series) {
            alert("Stock data not found. Check the ticker or try again in a moment.");
            return;
        }

        updateStockOverview(symbol, quote);
        updateChart(series, symbol);
    } catch (error) {
        console.error("Error fetching stock data:", error);
        alert("Something went wrong while fetching stock data.");
    }
}

function updateStockOverview(symbol, quote) {
    const price = parseFloat(quote["05. price"]);
    const changePercent = quote["10. change percent"];
    const changeValue = parseFloat(changePercent);

    const changeElement = document.getElementById("stock-change");
    const statusElement = document.getElementById("stock-status");

    document.getElementById("company-name").textContent = `Company: ${symbol}`;
    document.getElementById("stock-symbol").textContent = `Symbol: ${symbol}`;
    document.getElementById("stock-price").textContent = `Price: $${price.toFixed(2)}`;

    if (changeValue > 0) {
        changeElement.textContent = `Change: ▲ ${changePercent}`;
        changeElement.className = "positive-change";

        statusElement.textContent = "Status: Bullish movement";
        statusElement.className = "positive-status";
    } else if (changeValue < 0) {
        changeElement.textContent = `Change: ▼ ${changePercent}`;
        changeElement.className = "negative-change";

        statusElement.textContent = "Status: Bearish movement";
        statusElement.className = "negative-status";
    } else {
        changeElement.textContent = `Change: ${changePercent}`;
        changeElement.className = "neutral-change";

        statusElement.textContent = "Status: No major movement";
        statusElement.className = "neutral-status";
    }
}

function updateChart(series, symbol) {
    const dates = Object.keys(series).slice(0, 7).reverse();
    const prices = dates.map(date => parseFloat(series[date]["4. close"]));

    const ctx = document.getElementById("stockChart").getContext("2d");

    if (stockChartInstance) {
        stockChartInstance.destroy();
    }

    stockChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: dates,
            datasets: [{
                label: `${symbol} Closing Price`,
                data: prices,
                borderWidth: 3,
                tension: 0.35,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}