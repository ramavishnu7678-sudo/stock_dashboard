let stocks = JSON.parse(localStorage.getItem("stocks")) || ["AAPL", "TSLA"];
let chart;

async function fetchStock(symbol) {
  const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=YOUR_API_KEY`);
  const d = await res.json();

  return {
    name: symbol,
    price: d.c || 0,
    change: d.dp || 0
  };
}

async function render() {
  const cards = document.getElementById("cards");
  const table = document.getElementById("table");

  cards.innerHTML = "";
  table.innerHTML = "";

  let labels = [], prices = [];

  for (let s of stocks) {
    const stock = await fetchStock(s);

    const cls = stock.change >= 0 ? "positive" : "negative";

    cards.innerHTML += `
      <div class="card">
        <h3>${stock.name}</h3>
        <p>$${stock.price}</p>
        <span class="${cls}">${stock.change.toFixed(2)}%</span>
      </div>
    `;

    table.innerHTML += `
      <tr>
        <td>${stock.name}</td>
        <td>$${stock.price}</td>
        <td class="${cls}">${stock.change.toFixed(2)}%</td>
        <td><button onclick="removeStock('${stock.name}')">x</button></td>
      </tr>
    `;

    labels.push(stock.name);
    prices.push(stock.price);
  }

  drawChart(labels, prices);
}

function drawChart(labels, data) {
  const ctx = document.getElementById("chart");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        data,
        borderWidth: 2,
        tension: 0.4
      }]
    }
  });
}

function addStock() {
  const input = document.getElementById("stockInput").value.toUpperCase();
  if (input && !stocks.includes(input)) {
    stocks.push(input);
    save();
    render();
  }
}

function removeStock(s) {
  stocks = stocks.filter(x => x !== s);
  save();
  render();
}

function save() {
  localStorage.setItem("stocks", JSON.stringify(stocks));
}

function toggleDark() {
  document.body.classList.toggle("dark");
}

setInterval(render, 10000);
render();