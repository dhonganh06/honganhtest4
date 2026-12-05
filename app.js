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
const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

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

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("div");
    cell.className = "day-cell";

    const cellDate = new Date(year, month, day);
    if (cellDate < today) {
      cell.classList.add("past");
    } else if (cellDate.getTime() === today.getTime()) {
      cell.classList.add("today");
    }

    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const dayNum = document.createElement("div");
    dayNum.className = "day-number";
    dayNum.textContent = `${day} (${dayNames[cellDate.getDay()]})`;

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
