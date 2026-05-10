import { type FormEvent, useState } from "react";
import {
  BadgeDollarSign,
  BookOpen,
  BookUp2,
  LayoutDashboard,
  LogOut,
  Plus,
  Users,
  UserSquare2
} from "lucide-react";

type ActiveTab = "dashboard" | "books" | "members";
type UserType = "Student" | "Faculty";
type MemberStatus = "Active" | "Suspended";

type Book = {
  isbn: string;
  uniqueId: string;
  title: string;
  author: string;
  genre: BookGenre;
  department: string;
  borrowerSsn: string | null;
  overdueDays: number;
};

type BookGenre =
  | "Fiction"
  | "Non-Fiction"
  | "Academic Journal"
  | "Biography"
  | "Sci-Fi"
  | "History"
  | "Thesis";

type Member = {
  ssn: string;
  fullName: string;
  age: number;
  gender: "Female" | "Male" | "Non-binary" | "Prefer not to say";
  address: string;
  department: string;
  userType: UserType;
  cardId: string;
};

const DAILY_FINE = 0.75;
const SUSPEND_THRESHOLD = 15;

const INITIAL_BOOKS: Book[] = [
  {
    isbn: "978-0061120084",
    uniqueId: "NYC-LIB-0001",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    genre: "Fiction",
    department: "Literature",
    borrowerSsn: "245-67-8910",
    overdueDays: 4
  },
  {
    isbn: "978-0140449136",
    uniqueId: "NYC-LIB-0002",
    title: "The Odyssey",
    author: "Homer",
    genre: "History",
    department: "Classics",
    borrowerSsn: null,
    overdueDays: 0
  },
  {
    isbn: "978-0131103627",
    uniqueId: "NYC-LIB-0003",
    title: "The C Programming Language",
    author: "Kernighan & Ritchie",
    genre: "Academic Journal",
    department: "Computer Science",
    borrowerSsn: "311-44-2200",
    overdueDays: 23
  },
  {
    isbn: "978-0679760801",
    uniqueId: "NYC-LIB-0004",
    title: "One Hundred Years of Solitude",
    author: "Gabriel Garcia Marquez",
    genre: "Fiction",
    department: "Modern Languages",
    borrowerSsn: "189-22-7734",
    overdueDays: 2
  }
];

const INITIAL_MEMBERS: Member[] = [
  {
    ssn: "245-67-8910",
    fullName: "Aylin Demir",
    age: 21,
    gender: "Female",
    address: "221 W 116th St, New York, NY",
    department: "Literature",
    userType: "Student",
    cardId: "10000000001234"
  },
  {
    ssn: "311-44-2200",
    fullName: "Prof. Michael Turner",
    age: 47,
    gender: "Male",
    address: "300 Riverside Dr, New York, NY",
    department: "Computer Science",
    userType: "Faculty",
    cardId: "10000000005678"
  },
  {
    ssn: "189-22-7734",
    fullName: "Zeynep Arslan",
    age: 24,
    gender: "Female",
    address: "70 Morningside Ave, New York, NY",
    department: "Modern Languages",
    userType: "Student",
    cardId: "10000000009876"
  }
];

const BOOK_GENRES: BookGenre[] = [
  "Fiction",
  "Non-Fiction",
  "Academic Journal",
  "Biography",
  "Sci-Fi",
  "History",
  "Thesis"
];

const MENU: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "books", label: "Books", icon: BookOpen },
  { id: "members", label: "Members", icon: Users }
];

const LoginScreen = ({ onLogin }: { onLogin: (u: string, p: string) => boolean }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = onLogin(username, password);
    if (!ok) setError("Geçersiz kimlik bilgisi. (nyc_admin / 1234)");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 text-zinc-100">
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-6">
        <p className="text-sm uppercase tracking-[0.2em] text-sky-300">NYC University</p>
        <h1 className="mt-2 text-2xl font-semibold text-indigo-300">Library Management System</h1>
        <p className="mt-2 text-sm text-zinc-400">Admin erişimi için kurumsal hesapla giriş yapın.</p>
        <div className="mt-6 space-y-4">
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username"
            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
            className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}
        <button type="submit" className="mt-5 w-full rounded-lg bg-indigo-600/20 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-600/30">
          Sign In
        </button>
      </form>
    </div>
  );
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [bookSearch, setBookSearch] = useState("");
  const [newBook, setNewBook] = useState({
    isbn: "",
    uniqueId: "",
    title: "",
    author: "",
    genre: "Fiction" as BookGenre,
    department: ""
  });
  const [newMember, setNewMember] = useState({
    ssn: "",
    fullName: "",
    age: "",
    gender: "Female",
    address: "",
    department: "",
    userType: "Student",
    cardId: ""
  });
  const [memberError, setMemberError] = useState("");

  // SSN formatını (XXX-XX-XXXX) basit regex ile kontrol ederek doğrulama simülasyonu yapıyoruz.
  const isValidSsn = (ssn: string) => /^\d{3}-\d{2}-\d{4}$/.test(ssn);
  const isValidCardId = (cardId: string) => /^\d{14}$/.test(cardId);

  // Tüm para cezaları kitapların overdueDays değeri üzerinden merkezi olarak hesaplanır.
  const totalFine = books.reduce((sum, b) => sum + b.overdueDays * DAILY_FINE, 0);
  const activeLoans = books.filter((b) => b.borrowerSsn !== null).length;
  const overdueBooks = books.filter((b) => b.overdueDays > 0).length;

  // Üye durumunu dinamik hesaplayarak ceza 15$ üstüne çıkınca otomatik "Suspended" yapıyoruz.
  const membersWithPenalty = members.map((member) => {
    const memberFine = books
      .filter((book) => book.borrowerSsn === member.ssn)
      .reduce((sum, b) => sum + b.overdueDays * DAILY_FINE, 0);
    const status: MemberStatus = memberFine > SUSPEND_THRESHOLD ? "Suspended" : "Active";
    return { ...member, fine: memberFine, status };
  });
  const activeMembers = membersWithPenalty.filter((m) => m.status === "Active").length;

  const filteredBooks = books.filter((book) =>
    `${book.uniqueId} ${book.isbn} ${book.title}`.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const login = (u: string, p: string) => {
    if (u === "nyc_admin" && p === "1234") {
      setIsLoggedIn(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsLoggedIn(false);
    setActiveTab("dashboard");
  };

  const addBook = () => {
    if (!newBook.uniqueId || !newBook.isbn || !newBook.title) return;
    setBooks((prev) => [...prev, { ...newBook, borrowerSsn: null, overdueDays: 0 }]);
    setNewBook({
      isbn: "",
      uniqueId: "",
      title: "",
      author: "",
      genre: "Fiction",
      department: ""
    });
  };

  const deleteBook = (uniqueId: string) => {
    setBooks((prev) => prev.filter((book) => book.uniqueId !== uniqueId));
  };

  const addMember = () => {
    if (!isValidSsn(newMember.ssn)) {
      setMemberError("SSN formatı geçersiz. Örn: 123-45-6789");
      return;
    }
    if (!isValidCardId(newMember.cardId)) {
      setMemberError("NYC Card ID 14 haneli ve sadece rakam olmalıdır.");
      return;
    }
    if (members.some((member) => member.cardId === newMember.cardId)) {
      setMemberError("Bu NYC Card ID zaten kayıtlı, benzersiz olmalıdır.");
      return;
    }
    // NYC üyelik politikası: dışarıdan visitor/guest kabul edilmez, sadece Student/Faculty.
    if (newMember.userType !== "Student" && newMember.userType !== "Faculty") {
      setMemberError("Üye türü yalnızca Student veya Faculty olabilir.");
      return;
    }
    setMemberError("");
    setMembers((prev) => [
      ...prev,
      {
        ssn: newMember.ssn,
        fullName: newMember.fullName,
        age: Number(newMember.age) || 0,
        gender: newMember.gender as Member["gender"],
        address: newMember.address,
        department: newMember.department,
        userType: newMember.userType as UserType,
        cardId: newMember.cardId
      }
    ]);
    setNewMember({
      ssn: "",
      fullName: "",
      age: "",
      gender: "Female",
      address: "",
      department: "",
      userType: "Student",
      cardId: ""
    });
  };

  if (!isLoggedIn) return <LoginScreen onLogin={login} />;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex max-w-7xl gap-6 p-4 md:p-6">
        <aside
          onMouseEnter={() => setSidebarOpen(true)}
          onMouseLeave={() => setSidebarOpen(false)}
          className={`rounded-2xl border border-zinc-800 bg-zinc-900 p-3 shadow-none transition-all ${sidebarOpen ? "w-64" : "w-20"}`}
        >
          <div className="mb-5 rounded-lg bg-sky-400/10 p-3 text-sky-300">
            <p className={`${sidebarOpen ? "block" : "hidden"} text-sm font-medium`}>NYC University</p>
          </div>
          <nav className="space-y-2">
            {MENU.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button key={item.id} onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg border p-3 text-sm transition ${active ? "border-white/10 bg-indigo-600/10 text-indigo-300" : "border-transparent text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"}`}>
                  <Icon size={18} />
                  <span className={sidebarOpen ? "block" : "hidden"}>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <button onClick={logout}
            className="mt-6 flex w-full items-center gap-3 rounded-lg border border-white/10 bg-zinc-950 p-3 text-sm text-zinc-300 hover:bg-indigo-600/10 hover:text-indigo-300">
            <LogOut size={18} />
            <span className={sidebarOpen ? "block" : "hidden"}>Logout</span>
          </button>
        </aside>

        <main className="flex-1 space-y-5">
          <header className="rounded-2xl border border-white/10 bg-zinc-900 p-6">
            <h1 className="text-2xl font-semibold text-sky-200 md:text-3xl">NYC University Library Management System</h1>
            <p className="mt-2 text-sm text-zinc-400">Kurumsal metrikler, üyeler, kitaplar ve ceza yönetimi tek panelde.</p>
          </header>

          {activeTab === "dashboard" && (
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total Fine ($)", value: `$${totalFine.toFixed(2)}`, icon: BadgeDollarSign },
                { label: "Active Loans", value: String(activeLoans), icon: BookUp2 },
                { label: "Overdue Books", value: String(overdueBooks), icon: BookOpen },
                { label: "Active Members", value: String(activeMembers), icon: UserSquare2 }
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <article key={card.label} className="rounded-2xl border border-white/10 bg-zinc-900 p-5 transition-all hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-zinc-400">{card.label}</p>
                      <Icon size={18} className="text-indigo-300" />
                    </div>
                    <p className="mt-3 text-2xl font-semibold text-indigo-300">{card.value}</p>
                  </article>
                );
              })}
            </section>
          )}

          {activeTab === "books" && (
            <section className="rounded-xl border border-white/10 bg-zinc-900 p-5">
              <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <h3 className="text-lg font-semibold">Books Management</h3>
                <input value={bookSearch} onChange={(e) => setBookSearch(e.target.value)} placeholder="Search by Unique ID / ISBN"
                  className="w-full rounded-lg border border-white/10 bg-zinc-950 px-4 py-2 text-sm outline-none lg:w-80 focus:ring-2 focus:ring-indigo-500" />
              </div>

              <div className="mb-4 grid gap-2 md:grid-cols-2 xl:grid-cols-6">
                <input placeholder="Unique ID" value={newBook.uniqueId} onChange={(e) => setNewBook((p) => ({ ...p, uniqueId: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="ISBN" value={newBook.isbn} onChange={(e) => setNewBook((p) => ({ ...p, isbn: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Title" value={newBook.title} onChange={(e) => setNewBook((p) => ({ ...p, title: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Author" value={newBook.author} onChange={(e) => setNewBook((p) => ({ ...p, author: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <select value={newBook.genre} onChange={(e) => setNewBook((p) => ({ ...p, genre: e.target.value as BookGenre }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  {BOOK_GENRES.map((genre) => <option key={genre}>{genre}</option>)}
                </select>
                <button onClick={addBook} className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600/20 px-4 py-2 text-sm text-indigo-300 hover:bg-indigo-600/30">
                  <Plus size={16} /> Add Book
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="min-w-[980px] divide-y divide-white/10 text-left">
                  <thead className="bg-zinc-950/80 text-xs uppercase tracking-wide text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">Unique ID</th><th className="px-4 py-3">ISBN</th><th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Genre</th>
                      <th className="px-4 py-3">Author</th><th className="px-4 py-3">Department</th><th className="px-4 py-3">Overdue</th><th className="px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {filteredBooks.map((book) => (
                      <tr key={book.uniqueId} className="hover:bg-white/5">
                        <td className="px-4 py-3 text-sky-200">{book.uniqueId}</td><td className="px-4 py-3">{book.isbn}</td><td className="px-4 py-3">{book.title}</td>
                        <td className="px-4 py-3">{book.genre}</td>
                        <td className="px-4 py-3">{book.author}</td><td className="px-4 py-3">{book.department}</td>
                        <td className="px-4 py-3">{book.overdueDays} days</td>
                        <td className="px-4 py-3"><button onClick={() => deleteBook(book.uniqueId)} className="rounded-md bg-rose-600/20 px-3 py-1 text-xs text-rose-300 hover:bg-rose-600/30">Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "members" && (
            <section className="rounded-xl border border-white/10 bg-zinc-900 p-5">
              <div className="mb-4 grid gap-2 md:grid-cols-2 xl:grid-cols-5">
                <input placeholder="SSN (123-45-6789)" value={newMember.ssn} onChange={(e) => setNewMember((p) => ({ ...p, ssn: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Full Name" value={newMember.fullName} onChange={(e) => setNewMember((p) => ({ ...p, fullName: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Age" value={newMember.age} onChange={(e) => setNewMember((p) => ({ ...p, age: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="NYC Card ID (14 hane)" value={newMember.cardId} onChange={(e) => setNewMember((p) => ({ ...p, cardId: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Address" value={newMember.address} onChange={(e) => setNewMember((p) => ({ ...p, address: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <input placeholder="Department" value={newMember.department} onChange={(e) => setNewMember((p) => ({ ...p, department: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                <select value={newMember.gender} onChange={(e) => setNewMember((p) => ({ ...p, gender: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select>
                <select value={newMember.userType} onChange={(e) => setNewMember((p) => ({ ...p, userType: e.target.value }))} className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"><option>Student</option><option>Faculty</option></select>
                <button onClick={addMember} className="rounded-lg bg-indigo-600/20 px-4 py-2 text-sm text-indigo-300 hover:bg-indigo-600/30">Add Member</button>
              </div>
              {memberError && <p className="mb-3 text-sm text-rose-400">{memberError}</p>}

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="min-w-[1280px] divide-y divide-white/10 text-left">
                  <thead className="bg-zinc-950/80 text-xs uppercase tracking-wide text-zinc-400">
                    <tr>
                      <th className="px-4 py-3">SSN</th><th className="px-4 py-3">NYC Card ID</th><th className="px-4 py-3">Full Name</th><th className="px-4 py-3">Age</th>
                      <th className="px-4 py-3">Gender</th><th className="px-4 py-3">Address</th><th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">User Type</th><th className="px-4 py-3">Fine ($)</th><th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm text-zinc-200">
                    {membersWithPenalty.map((member) => (
                      <tr key={member.ssn} className="hover:bg-white/5">
                        <td className="px-4 py-3 text-sky-200">{member.ssn}</td><td className="px-4 py-3 text-indigo-300">{member.cardId}</td><td className="px-4 py-3">{member.fullName}</td><td className="px-4 py-3">{member.age}</td>
                        <td className="px-4 py-3">{member.gender}</td><td className="px-4 py-3">{member.address}</td><td className="px-4 py-3">{member.department}</td>
                        <td className="px-4 py-3">{member.userType}</td><td className="px-4 py-3">${member.fine.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${member.status === "Suspended" ? "bg-rose-600/20 text-rose-300" : "bg-emerald-600/20 text-emerald-300"}`}>
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;