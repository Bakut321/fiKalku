const display = document.getElementById("display");
const expressionDisplay = document.getElementById("expression");
const keypad = document.getElementById("keypad");
const themeToggle = document.getElementById("themeToggle");

let expression = "";
let justEvaluated = false;

function updateDisplay() {
  display.textContent = expression || "0";
  expressionDisplay.textContent = "";
}

function addValue(value) {
  const operators = ["+", "-", "*", "/"];

  if (justEvaluated && !operators.includes(value)) {
    expression = "";
  }
  justEvaluated = false;

  if (operators.includes(value)) {
    if (!expression) {
      if (value === "-") expression = "-";
      updateDisplay();
      return;
    }
    const last = expression.slice(-1);
    if (operators.includes(last)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  } else {
    expression += value;
  }
  updateDisplay();
}

function addDecimal() {
  if (justEvaluated) expression = "";
  justEvaluated = false;

  const currentNumber = expression.split(/[+\-*/]/).pop();
  if (!currentNumber.includes(".")) {
    expression += currentNumber === "" ? "0." : ".";
  }
  updateDisplay();
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  updateDisplay();
}

function backspace() {
  expression = expression.slice(0, -1);
  justEvaluated = false;
  updateDisplay();
}

function addPercent() {
  if (!expression) return;
  if (/\d$/.test(expression)) expression += "/100";
  updateDisplay();
}

function calculate() {
  if (!expression) return;

  try {
    const result = evaluateExpression(expression);
    if (!Number.isFinite(result)) throw new Error("Hasil tidak valid");

    const formatted = Number.parseFloat(result.toPrecision(12)).toString();
    expressionDisplay.textContent = expression.replaceAll("*", "×").replaceAll("/", "÷") + " =";
    expression = formatted;
    display.textContent = formatted;
    justEvaluated = true;
  } catch {
    display.textContent = "Error";
    expressionDisplay.textContent = "Periksa kembali perhitungan";
    expression = "";
    justEvaluated = true;
  }
}

// Parser sederhana agar perhitungan tidak menggunakan eval().
function evaluateExpression(input) {
  const tokens = input.match(/\d*\.?\d+|[()+\-*/]/g);
  if (!tokens || tokens.join("") !== input) throw new Error("Input tidak valid");

  let position = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const next = parseTerm();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const next = parseFactor();
      if (operator === "/" && next === 0) throw new Error("Tidak bisa dibagi nol");
      value = operator === "*" ? value * next : value / next;
    }
    return value;
  }

  function parseFactor() {
    if (tokens[position] === "+") {
      position++;
      return parseFactor();
    }
    if (tokens[position] === "-") {
      position++;
      return -parseFactor();
    }
    if (tokens[position] === "(") {
      position++;
      const value = parseExpression();
      if (tokens[position] !== ")") throw new Error("Kurung tidak sesuai");
      position++;
      return value;
    }
    const token = tokens[position++];
    if (!token || !/^\d*\.?\d+$/.test(token)) throw new Error("Angka tidak valid");
    return Number(token);
  }

  const result = parseExpression();
  if (position !== tokens.length) throw new Error("Ekspresi tidak valid");
  return result;
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === "clear") clearAll();
  else if (action === "backspace") backspace();
  else if (action === "percent") addPercent();
  else if (action === "decimal") addDecimal();
  else if (action === "equals") calculate();
  else if (value !== undefined) addValue(value);
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) addValue(event.key);
  else if (["+", "-", "*", "/"].includes(event.key)) addValue(event.key);
  else if (event.key === ".") addDecimal();
  else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") backspace();
  else if (event.key === "Escape") clearAll();
  else if (event.key === "%") addPercent();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
});
