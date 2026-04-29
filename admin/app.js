const STORAGE_KEY = "school-library-admin-dashboard-v1";

const todayDate = document.getElementById("todayDate");
const summaryGrid = document.getElementById("summaryGrid");
const inventoryList = document.getElementById("inventoryList");
const hireRows = document.getElementById("hireRows");
const attentionBoard = document.getElementById("attentionBoard");
const activityList = document.getElementById("activityList");
const catalogSearch = document.getElementById("catalogSearch");
const resetDataButton = document.getElementById("resetDataButton");

let state = loadState();

function formatLongDate(dateInput) {
  return new Intl.DateTimeFormat("en-ZA", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateInput));
}

function formatShortDate(dateInput) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
  }).format(new Date(dateInput));
}

function todayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromToday(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysUntil(dateInput) {
  const target = new Date(`${dateInput}T00:00:00`);
  const current = new Date(`${todayISO()}T00:00:00`);
  return Math.round((target - current) / 86400000);
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createDefaultState() {
  return {
    inventory: [
      { id: "BK-101", title: "Things Fall Apart", author: "Chinua Achebe", genre: "Literature", shelf: "A-04", total: 7, available: 4 },
      { id: "BK-102", title: "Long Walk to Freedom", author: "Nelson Mandela", genre: "Biography", shelf: "B-01", total: 5, available: 1 },
      { id: "BK-103", title: "The Giver", author: "Lois Lowry", genre: "Fiction", shelf: "C-09", total: 8, available: 6 },
      { id: "BK-104", title: "Oxford School Dictionary", author: "Oxford Press", genre: "Reference", shelf: "D-02", total: 10, available: 2 },
      { id: "BK-105", title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", shelf: "E-05", total: 4, available: 2 },
      { id: "BK-106", title: "Animal Farm", author: "George Orwell", genre: "Classic", shelf: "A-11", total: 6, available: 0 },
      { id: "BK-107", title: "Accounting Made Simple", author: "Mike Piper", genre: "Commerce", shelf: "F-03", total: 3, available: 2 },
      { id: "BK-108", title: "Sasol Inzalo Maths Guide", author: "S. Dlamini", genre: "Mathematics", shelf: "G-06", total: 9, available: 5 },
    ],
    hires: [
      { id: "HR-1001", student: "Lerato Nkosi", classRoom: "Grade 10B", bookId: "BK-102", issuedOn: dateFromToday(-10), dueOn: dateFromToday(2), notes: "History essay source pack", returnedOn: null },
      { id: "HR-1002", student: "Musa Dube", classRoom: "Grade 8A", bookId: "BK-106", issuedOn: dateFromToday(-16), dueOn: dateFromToday(-1), notes: "Book club copy", returnedOn: null },
      { id: "HR-1003", student: "Ava Smith", classRoom: "Grade 11C", bookId: "BK-104", issuedOn: dateFromToday(-4), dueOn: dateFromToday(6), notes: "Language support", returnedOn: null },
      { id: "HR-1004", student: "Kabelo Maseko", classRoom: "Grade 9D", bookId: "BK-101", issuedOn: dateFromToday(-8), dueOn: dateFromToday(1), notes: "", returnedOn: null },
      { id: "HR-1005", student: "Hannah Peters", classRoom: "Grade 12A", bookId: "BK-105", issuedOn: dateFromToday(-2), dueOn: dateFromToday(10), notes: "Science expo prep", returnedOn: null },
    ],
    activity: [
      { id: "AC-2001", kind: "Issued", message: "Lerato Nkosi hired Long Walk to Freedom.", stamp: `${dateFromToday(-10)}T10:10:00` },
      { id: "AC-2002", kind: "Issued", message: "Musa Dube hired Animal Farm.", stamp: `${dateFromToday(-16)}T09:00:00` },
      { id: "AC-2003", kind: "Reminder", message: "Oxford School Dictionary stock dropped to 2 copies available.", stamp: `${dateFromToday(-1)}T14:35:00` },
      { id: "AC-2004", kind: "Flag", message: "Animal Farm is now overdue for Musa Dube.", stamp: `${todayISO()}T08:15:00` },
    ],
  };
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return createDefaultState();
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    return createDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getBook(bookId) {
  return state.inventory.find((book) => book.id === bookId);
}

function getActiveHires() {
  return state.hires.filter((hire) => !hire.returnedOn);
}

function getHireStatus(hire) {
  const remaining = daysUntil(hire.dueOn);
  if (remaining < 0) {
    return "Overdue";
  }
  if (remaining <= 3) {
    return "Due Soon";
  }
  return "Active";
}

function renderDateHeading() {
  todayDate.textContent = formatLongDate(todayISO());
}

function renderSummary() {
  const activeHires = getActiveHires();
  const totalCopies = state.inventory.reduce((sum, book) => sum + book.total, 0);
  const availableCopies = state.inventory.reduce((sum, book) => sum + book.available, 0);
  const dueThisWeek = activeHires.filter((hire) => {
    const remaining = daysUntil(hire.dueOn);
    return remaining >= 0 && remaining <= 7;
  }).length;
  const lowStock = state.inventory.filter((book) => book.available <= 2).length;

  const cards = [
    { label: "Available copies", value: availableCopies, detail: `${totalCopies - availableCopies} currently on hire` },
    { label: "Active hires", value: activeHires.length, detail: "Books currently with learners" },
    { label: "Due this week", value: dueThisWeek, detail: "Return reminders worth watching" },
    { label: "Low stock titles", value: lowStock, detail: "Books with 2 or fewer copies left" },
  ];

  summaryGrid.innerHTML = cards.map((card) => `
    <div class="summary-card">
      <div class="section-kicker">${card.label}</div>
      <strong>${card.value}</strong>
      <span>${card.detail}</span>
    </div>
  `).join("");
}

function renderInventory() {
  const query = catalogSearch.value.trim().toLowerCase();
  const filteredBooks = state.inventory.filter((book) => {
    const haystack = `${book.id} ${book.title} ${book.author} ${book.genre} ${book.shelf}`.toLowerCase();
    return haystack.includes(query);
  });

  if (!filteredBooks.length) {
    inventoryList.innerHTML = `<div class="empty-state">No books matched that search.</div>`;
    return;
  }

  inventoryList.innerHTML = filteredBooks.map((book) => `
    <article class="inventory-card">
      <div class="inventory-meta">
        <span class="shelf-tag">${book.shelf}</span>
        <span class="status-tag ${book.available === 0 ? "overdue" : book.available <= 2 ? "due-soon" : "active"}">
          ${book.available === 0 ? "Out of stock" : book.available <= 2 ? "Low stock" : "Available"}
        </span>
      </div>

      <div>
        <h3>${book.title}</h3>
        <p>${book.author}</p>
      </div>

      <p>${book.genre} collection / Code ${book.id}</p>

      <div class="inventory-footer">
        <div class="copy-meta">
          <small>Available copies</small>
          <strong>${book.available} / ${book.total}</strong>
        </div>
        <span class="status-tag ${book.available === 0 ? "overdue" : book.available <= 2 ? "due-soon" : "active"}">
          ${book.available === 0 ? "Unavailable" : "On shelf"}
        </span>
      </div>
    </article>
  `).join("");
}

function renderHires() {
  const activeHires = getActiveHires().sort((a, b) => new Date(a.dueOn) - new Date(b.dueOn));

  if (!activeHires.length) {
    hireRows.innerHTML = `
      <tr>
        <td colspan="6">
          <div class="empty-state">There are no active hires right now.</div>
        </td>
      </tr>
    `;
    return;
  }

  hireRows.innerHTML = activeHires.map((hire) => {
    const book = getBook(hire.bookId);
    const status = getHireStatus(hire);
    const statusClass = status.toLowerCase().replace(" ", "-");

    return `
      <tr>
        <td>
          <strong>${hire.student}</strong><br>
          <span>${hire.classRoom}</span>
        </td>
        <td>${book ? book.title : hire.bookId}</td>
        <td>${formatShortDate(hire.issuedOn)}</td>
        <td>${formatShortDate(hire.dueOn)}</td>
        <td><span class="status-tag ${statusClass}">${status}</span></td>
        <td>
          <button type="button" class="table-button return-button" data-hire-id="${hire.id}">Return</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderAttentionBoard() {
  const activeHires = getActiveHires();
  const lowStockBooks = state.inventory.filter((book) => book.available <= 2);
  const urgentReturns = activeHires
    .filter((hire) => getHireStatus(hire) !== "Active")
    .sort((a, b) => new Date(a.dueOn) - new Date(b.dueOn));

  attentionBoard.innerHTML = `
    <div class="attention-group">
      <h3>Urgent returns</h3>
      ${urgentReturns.length ? urgentReturns.map((hire) => {
        const book = getBook(hire.bookId);
        return `
          <div class="attention-item">
            <div>
              <strong>${hire.student}</strong>
              <p>${book ? book.title : hire.bookId} / due ${formatShortDate(hire.dueOn)}</p>
            </div>
            <span class="status-tag ${getHireStatus(hire).toLowerCase().replace(" ", "-")}">${getHireStatus(hire)}</span>
          </div>
        `;
      }).join("") : `<div class="empty-state">No urgent return alerts.</div>`}
    </div>

    <div class="attention-group">
      <h3>Low stock shelves</h3>
      ${lowStockBooks.length ? lowStockBooks.map((book) => `
        <div class="attention-item">
          <div>
            <strong>${book.title}</strong>
            <p>${book.available} of ${book.total} copies left on shelf ${book.shelf}</p>
          </div>
          <span class="status-tag ${book.available === 0 ? "overdue" : "due-soon"}">${book.available === 0 ? "Empty" : "Low"}</span>
        </div>
      `).join("") : `<div class="empty-state">No low stock titles right now.</div>`}
    </div>
  `;
}

function renderActivity() {
  const items = state.activity
    .slice()
    .sort((a, b) => new Date(b.stamp) - new Date(a.stamp))
    .slice(0, 8);

  activityList.innerHTML = items.map((item) => `
    <li class="activity-item">
      <div>
        <strong>${item.kind}</strong>
        <p>${item.message}</p>
      </div>
      <span class="activity-stamp">${formatShortDate(item.stamp)}</span>
    </li>
  `).join("");
}

function refreshDashboard() {
  renderSummary();
  renderInventory();
  renderHires();
  renderAttentionBoard();
  renderActivity();
  saveState();
}

function addActivity(kind, message) {
  state.activity.unshift({
    id: `AC-${Date.now()}`,
    kind,
    message,
    stamp: new Date().toISOString(),
  });
}

function handleReturn(hireId) {
  const hire = state.hires.find((entry) => entry.id === hireId);
  if (!hire || hire.returnedOn) {
    return;
  }

  hire.returnedOn = todayISO();
  const book = getBook(hire.bookId);
  if (book) {
    book.available += 1;
  }

  addActivity("Returned", `${hire.student} returned ${book ? book.title : hire.bookId}.`);
  refreshDashboard();
}

function resetSampleData() {
  state = deepClone(createDefaultState());
  localStorage.removeItem(STORAGE_KEY);
  refreshDashboard();
}

catalogSearch.addEventListener("input", renderInventory);
resetDataButton.addEventListener("click", resetSampleData);

hireRows.addEventListener("click", (event) => {
  const button = event.target.closest(".return-button");
  if (!button) {
    return;
  }

  handleReturn(button.dataset.hireId);
});

renderDateHeading();
refreshDashboard();
