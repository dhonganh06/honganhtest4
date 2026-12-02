import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";


const firebaseConfig = {
  databaseURL: "https://lich-truc-nhat-15eae-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

let currentDate = new Date();
let scheduleData = {};

const monthYearEl = document.getElementById("monthYear");
const calendarEl = document.getElementById("calendar");

// Lắng nghe dữ liệu thay đổi theo thời gian thực
onValue(ref(db, "lich-truc"), (snapshot) => {
  scheduleData = snapshot.val() || {};
  updateInputs();
});

function renderCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  monthYearEl.textContent = `Tháng ${month + 1} / ${year}`;
  calendarEl.innerHTML = "";

  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Bắt đầu từ Thứ 2
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  for (let i = 0; i < startOffset; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day-cell empty";
    calendarEl.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("div");
    cell.className = "day-cell";
    if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
      cell.classList.add("today");
    }

    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const dayNum = document.createElement("div");
    dayNum.className = "day-number";
    dayNum.textContent = day;

    const textarea = document.createElement("textarea");
    textarea.dataset.date = dateKey;
    textarea.value = scheduleData[dateKey] || "";

    // Tự động lưu ngay khi gõ
    textarea.addEventListener("input", (e) => {
      set(ref(db, `lich-truc/${dateKey}`), e.target.value);
    });

    cell.appendChild(dayNum);
    cell.appendChild(textarea);
    calendarEl.appendChild(cell);
  }
}

function updateInputs() {
  document.querySelectorAll("textarea[data-date]").forEach((ta) => {
    if (document.activeElement !== ta) {
      ta.value = scheduleData[ta.dataset.date] || "";
    }
  });
}

document.getElementById("prevMonth").onclick = () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
};

document.getElementById("nextMonth").onclick = () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
};

renderCalendar();
