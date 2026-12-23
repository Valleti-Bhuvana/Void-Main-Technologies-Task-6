const STORAGE_KEY = "voidmain_task6_library_v1";

const DEFAULT_STATE = {
  members: [
    { id: 1, name: "Bhuvana" },
    { id: 2, name: "Aarav" }
  ],
  books: [
    { id: 1, title: "Effective Java", available: true },
    { id: 2, title: "Clean Code", available: true },
    { id: 3, title: "Database Internals", available: true }
  ],
  loans: [
    { id: 1, memberId: 1, bookId: 1, status: "RETURNED" }
  ]
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function setStatus(text) {
  document.getElementById("statusMsg").textContent = text;
}

function render() {
  const memberSelect = document.getElementById("memberSelect");
  const bookSelect = document.getElementById("bookSelect");

  memberSelect.innerHTML = state.members
    .map((m) => `<option value="${m.id}">${m.name}</option>`)
    .join("");

  const availableBooks = state.books.filter((b) => b.available);
  bookSelect.innerHTML = availableBooks.length
    ? availableBooks.map((b) => `<option value="${b.id}">${b.title}</option>`).join("")
    : `<option value="">No books available</option>`;
  bookSelect.disabled = availableBooks.length === 0;

  const activeCount = state.loans.filter((l) => l.status === "ACTIVE").length;
  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><div class="label">Members</div><div class="value">${state.members.length}</div></div>
    <div class="stat-card"><div class="label">Available Books</div><div class="value">${availableBooks.length} / ${state.books.length}</div></div>
    <div class="stat-card"><div class="label">Active Loans</div><div class="value">${activeCount}</div></div>
    <div class="stat-card"><div class="label">Total Loans</div><div class="value">${state.loans.length}</div></div>
  `;

  const query = document.getElementById("loanSearch").value.trim().toLowerCase();
  const joinedLoans = state.loans
    .map((loan) => {
      const member = state.members.find((m) => m.id === loan.memberId)?.name ?? "Unknown";
      const book = state.books.find((b) => b.id === loan.bookId)?.title ?? "Unknown";
      return { ...loan, member, book };
    })
    .filter((row) => !query || row.member.toLowerCase().includes(query) || row.book.toLowerCase().includes(query));

  document.getElementById("loansBody").innerHTML = joinedLoans
    .map((row) => `
      <tr>
        <td>#${row.id}</td>
        <td>${row.member}</td>
        <td>${row.book}</td>
        <td><span class="badge ${row.status === "ACTIVE" ? "badge-active" : "badge-returned"}">${row.status}</span></td>
        <td>
          ${row.status === "ACTIVE"
            ? `<button class="btn btn-return" data-return="${row.id}" type="button">Return</button>`
            : "—"}
        </td>
      </tr>
    `)
    .join("");

  document.getElementById("reportBody").innerHTML = state.members
    .map((m) => {
      const memberLoans = state.loans.filter((l) => l.memberId === m.id);
      const active = memberLoans.filter((l) => l.status === "ACTIVE").length;
      return `<tr><td>${m.name}</td><td>${memberLoans.length}</td><td>${active}</td></tr>`;
    })
    .join("");
}

document.getElementById("borrowForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const memberId = Number(document.getElementById("memberSelect").value);
  const bookId = Number(document.getElementById("bookSelect").value);
  const book = state.books.find((b) => b.id === bookId);
  if (!book || !book.available) {
    setStatus("Selected book is not available.");
    return;
  }

  const nextId = state.loans.reduce((max, l) => Math.max(max, l.id), 0) + 1;
  book.available = false;
  state.loans.unshift({ id: nextId, memberId, bookId, status: "ACTIVE" });
  saveState();
  render();
  setStatus(`Created loan #${nextId} for "${book.title}".`);
});

document.getElementById("loansBody").addEventListener("click", (e) => {
  const id = Number(e.target.dataset.return);
  if (!id) return;
  const loan = state.loans.find((l) => l.id === id);
  if (!loan || loan.status !== "ACTIVE") return;

  loan.status = "RETURNED";
  const book = state.books.find((b) => b.id === loan.bookId);
  if (book) book.available = true;
  saveState();
  render();
  setStatus(`Returned loan #${id}.`);
});

document.getElementById("loanSearch").addEventListener("input", render);

document.getElementById("resetBtn").addEventListener("click", () => {
  state = structuredClone(DEFAULT_STATE);
  saveState();
  render();
  setStatus("Sample data restored.");
});

render();