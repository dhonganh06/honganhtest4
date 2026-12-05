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
  // Tính tổng số ô chia hết cho 8 (32 ô cho tháng 29-31 ngày, 24 ô cho tháng 28 ngày)
  const totalCells = Math.ceil(daysInMonth / 8) * 8;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 1; i <= totalCells; i++) {
    // new Date(year, month, 32) tự động nhảy sang ngày 1 của tháng tiếp theo
    const cellDate = new Date(year, month, i);
    const cellYear = cellDate.getFullYear();
    const cellMonth = cellDate.getMonth();
    const cellDay = cellDate.getDate();
    const isNextMonth = cellMonth !== month;

    const cell = document.createElement("div");
    cell.className = "day-cell";

    if (cellDate < today) {
      cell.classList.add("past");
    } else if (cellDate.getTime() === today.getTime()) {
      cell.classList.add("today");
    }

    if (isNextMonth) {
      cell.classList.add("next-month");
    }

    const dateKey = `${cellYear}-${String(cellMonth + 1).padStart(2, "0")}-${String(cellDay).padStart(2, "0")}`;

    const dayNum = document.createElement("div");
    dayNum.className = "day-number";
    
    // Nếu là ngày đắp thêm từ tháng sau thì ghi rõ Ngày/Tháng (Thứ)
    if (isNextMonth) {
      dayNum.textContent = `${cellDay}/${cellMonth + 1} (${dayNames[cellDate.getDay()]})`;
    } else {
      dayNum.textContent = `${cellDay} (${dayNames[cellDate.getDay()]})`;
    }

    const textarea = document.createElement("textarea");
    textarea.dataset.date = dateKey;
    textarea.value = scheduleData[dateKey] || "";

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
