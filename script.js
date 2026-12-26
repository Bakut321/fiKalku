const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const operatorButtons = document.querySelectorAll("[data-operator]");

let currentValue = "0";
let previousValue = null;
let operator = null;
let shouldResetDisplay = false;

function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 10
  }).format(number);
}

function updateDisplay() {
  currentDisplay.textContent = currentValue;
  if (previousValue !== null && operator) {
    previousDisplay.textContent = `${formatNumber(previousValue)} ${operator}`;
  } else {
    previousDisplay.textContent = "";
  }

  operatorButtons.forEach(button => {
    button.classList.toggle("selected", button.dataset.operator === operator);
  });
}

function inputNumber(number) {
  if (currentValue === "Error" || shouldResetDisplay) {
    currentValue = number;
    shouldResetDisplay = false;
  } else if (currentValue === "0") {
    currentValue = number;
  } else if (currentValue.replace("-", "").length < 15) {
    currentValue += number;
  }
  updateDisplay();
}

function inputDecimal() {
  if (currentValue === "Error" || shouldResetDisplay) {
    currentValue = "0.";
    shouldResetDisplay = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function chooseOperator(nextOperator) {
  if (currentValue === "Error") return;

  if (operator && !shouldResetDisplay) {
    calculate();
  }

  previousValue = currentValue;
  operator = nextOperator;
  shouldResetDisplay = true;
  updateDisplay();
}

function calculate() {
  if (operator === null || previousValue === null || currentValue === "Error") return;

  const first = Number(previousValue);
  const second = Number(currentValue);
  let result;

  switch (operator) {
    case "+": result = first + second; break;
    case "−": result = first - second; break;
    case "×": result = first * second; break;
    case "÷":
      if (second === 0) {
        currentValue = "Error";
        previousValue = null;
        operator = null;
        shouldResetDisplay = true;
        updateDisplay();
        return;
      }
      result = first / second;
      break;
    default: return;
  }

  result = Number.parseFloat(result.toPrecision(12));
  const expression = `${formatNumber(previousValue)} ${operator} ${formatNumber(currentValue)} =`;
  currentValue = String(result);
  previousValue = null;
  operator = null;
  shouldResetDisplay = true;
  updateDisplay();
  previousDisplay.textContent = expression;
}

function clearAll() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  shouldResetDisplay = false;
  updateDisplay();
}

function deleteLast() {
  if (currentValue === "Error" || shouldResetDisplay) {
    currentValue = "0";
    shouldResetDisplay = false;
  } else {
    currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
    if (currentValue === "-") currentValue = "0";
  }
  updateDisplay();
}

function convertPercent() {
  if (currentValue !== "Error") {
    currentValue = String(Number(currentValue) / 100);
    updateDisplay();
  }
}

document.querySelector(".keys").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    inputNumber(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else {
    switch (button.dataset.action) {
      case "clear": clearAll(); break;
      case "delete": deleteLast(); break;
      case "decimal": inputDecimal(); break;
      case "percent": convertPercent(); break;
      case "equals": calculate(); break;
    }
  }
});

document.addEventListener("keydown", event => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (event.key === ".") inputDecimal();
  else if (event.key === "+") chooseOperator("+");
  else if (event.key === "-") chooseOperator("−");
  else if (event.key === "*") chooseOperator("×");
  else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    deleteLast();
  } else if (event.key === "Escape") clearAll();
  else if (event.key === "%") convertPercent();
});

function setTheme(theme) {
  const isLight = theme === "light";
  document.body.classList.toggle("light", isLight);

  ["darkTheme", "darkThemeMini"].forEach(id => {
    document.getElementById(id).classList.toggle("active", !isLight);
  });
  ["lightTheme", "lightThemeMini"].forEach(id => {
    document.getElementById(id).classList.toggle("active", isLight);
  });
}

["darkTheme", "darkThemeMini"].forEach(id => {
  document.getElementById(id).addEventListener("click", () => setTheme("dark"));
});
["lightTheme", "lightThemeMini"].forEach(id => {
  document.getElementById(id).addEventListener("click", () => setTheme("light"));
});

updateDisplay();

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    navLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});