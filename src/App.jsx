import AdminResourceRequests from "./AdminResourceRequests";
import ResourceRequestForm from "./ResourceRequestForm";
import MyResourceRequests from "./MyResourceRequests";
import ResourceChat from "./ResourceChat";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { api, downloadPaper, previewPaper } from "./api";
import { uploadSignedFile } from "./supabase";
import "./App.css";


const STUDY_CATEGORY_GROUPS = [
  {
    label: "9th Class",
    level: "Matric",
    programs: [
      { label: "Science Group", query: "9th Science" },
      { label: "Arts Group", query: "9th Arts" }
    ]
  },
  {
    label: "10th Class",
    level: "Matric",
    programs: [
      { label: "Science Group", query: "10th Science" },
      { label: "Arts Group", query: "10th Arts" }
    ]
  },
  {
    label: "11th Class",
    level: "Intermediate",
    programs: [
      { label: "FSc Pre-Medical", query: "11th Pre-Medical" },
      { label: "FSc Pre-Engineering", query: "11th Pre-Engineering" },
      { label: "ICS", query: "11th ICS" },
      { label: "I.Com", query: "11th I.Com" },
      { label: "FA", query: "11th FA" }
    ]
  },
  {
    label: "12th Class",
    level: "Intermediate",
    programs: [
      { label: "FSc Pre-Medical", query: "12th Pre-Medical" },
      { label: "FSc Pre-Engineering", query: "12th Pre-Engineering" },
      { label: "ICS", query: "12th ICS" },
      { label: "I.Com", query: "12th I.Com" },
      { label: "FA", query: "12th FA" }
    ]
  },
  {
    label: "Bachelor Programs",
    level: "University",
    programs: [
      { label: "BS Computer Science", query: "BS Computer Science" },
      { label: "BS Information Technology", query: "BS Information Technology" },
      { label: "BS Software Engineering", query: "BS Software Engineering" },
      { label: "BBA", query: "BBA" },
      { label: "Other Programs", query: "Bachelor" }
    ]
  },
  {
    label: "Research Papers",
    level: "Research",
    programs: [
      { label: "Research Papers", query: "Research Papers" },
      { label: "Past Papers", query: "Past Papers" },
      { label: "Research Articles", query: "Research Articles" },
      { label: "Project Reports", query: "Project Reports" },
      { label: "Final Year Projects", query: "Final Year Projects" }
    ]
  }
];


pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const money = n => `PKR ${Number(n || 0).toLocaleString()}`;

function buildChartPaths(values, width = 620, height = 190) {
  const safeValues = Array.isArray(values) && values.length ? values : [0, 0];
  const maxValue = Math.max(1, ...safeValues);
  const left = 8;
  const right = width - 8;
  const top = 12;
  const bottom = height - 18;
  const points = safeValues.map((value, index) => {
    const x = left + (safeValues.length === 1 ? 0 : (index / (safeValues.length - 1)) * (right - left));
    const y = bottom - (Number(value || 0) / maxValue) * (bottom - top);
    return [x, y];
  });
  const line = points.map(([x, y], index) => `${index ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L ${right} ${bottom} L ${left} ${bottom} Z`;
  return { line, area };
}

function getLastSevenDays(records = []) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    const count = records.filter(record => {
      if (!record?.createdAt) return false;
      const created = new Date(record.createdAt);
      return !Number.isNaN(created.getTime()) &&
        created.getFullYear() === date.getFullYear() &&
        created.getMonth() === date.getMonth() &&
        created.getDate() === date.getDate();
    }).length;
    return {
      date,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      count
    };
  });
}


const initialAuth = () => {
  try {
    return JSON.parse(localStorage.getItem("pp_user"));
  } catch {
    return null;
  }
};
function Seo({ page }) {
  const websiteUrl = "https://studyhub-frontend-platform.vercel.app";

  const seoPages = {
    home: {
      title: "StudyHub | Hoor – Past Papers and Study Resources",
      description:
        "Explore Matric, Intermediate, university past papers, research papers and educational study resources at StudyHub | Hoor.",
      index: true
    },

    papers: {
      title: "Past Papers and Study Resources | StudyHub",
      description:
        "Browse educational papers, Matric and Intermediate exam resources, university papers and research PDFs.",
index: true
    },

    about: {
      title: "About StudyHub | Hoor",
      description:
        "Learn about StudyHub | Hoor and our educational resources for students.",
      index: false
    },

    contact: {
      title: "Contact StudyHub | Hoor",
      description:
        "Get assistance with your StudyHub account, study resources and purchases.",
      index: false
    },

    login: {
      title: "Student Login | StudyHub",
      description: "Sign in to your StudyHub student account.",
      index: false
    },

    register: {
      title: "Create Student Account | StudyHub",
      description: "Create your StudyHub student account.",
      index: false
    },

    dashboard: {
      title: "Student Dashboard | StudyHub",
      description: "Manage your StudyHub learning account and purchases.",
      index: false
    },

    account: {
      title: "My Purchases | StudyHub",
      description: "View your StudyHub purchases and educational resources.",
      index: false
    },

    "admin-login": {
      title: "Administrator Login | StudyHub",
      description: "Secure StudyHub administrator login.",
      index: false
    }
  };

  const current = seoPages[page] || {
    title: "StudyHub | Hoor – Student Learning Resources",
    description:
      "Explore educational resources, past papers and study materials at StudyHub | Hoor.",
    index: false
  };

const canonicalUrl = `${websiteUrl}${pathFromPage(page)}`;

  return (
    <Helmet>
      <title>{current.title}</title>

      <meta
        name="description"
        content={current.description}
      />

      <meta
        name="robots"
        content={
          current.index
            ? "index,follow,max-image-preview:large"
            : "noindex,follow"
        }
      />

      <link
        rel="canonical"
        href={canonicalUrl}
      />

      <meta
        property="og:type"
        content="website"
      />

      <meta
        property="og:site_name"
        content="StudyHub | Hoor"
      />

      <meta
        property="og:title"
        content={current.title}
      />

      <meta
        property="og:description"
        content={current.description}
      />

      <meta
        property="og:url"
        content={canonicalUrl}
      />

      <meta
        name="twitter:card"
        content="summary"
      />

      <meta
        name="twitter:title"
        content={current.title}
      />

      <meta
        name="twitter:description"
        content={current.description}
      />
    </Helmet>
  );
}

const validPages = [
  "home",
  "papers",
  "dashboard",
  "upload",
  "manage",
  "orders",
  "students",
  "resource-requests",
  "resource-bachelor",
  "my-resource-requests",
  "resource-research",
  "login",
  "admin-login",
  "register",
  "verify-email",
  "account",
  "checkout"
];

function pageFromPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";

  if (path === "/") return "home";

  if (path.startsWith("/resource-chat/")) {
    const requestId = path.slice("/resource-chat/".length);

    return requestId
      ? `resource-chat:${decodeURIComponent(requestId)}`
      : null;
  }

  const page = path.slice(1);

  return validPages.includes(page) ? page : null;
}

function pathFromPage(page) {
  if (page === "home") return "/";

  if (page.startsWith("resource-chat:")) {
    const requestId = page.slice("resource-chat:".length);

    return `/resource-chat/${encodeURIComponent(requestId)}`;
  }

  return validPages.includes(page) ? `/${page}` : "/";
}
function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(initialAuth);

  const [page, setPage] = useState(
    () => pageFromPath(location.pathname) || "home"
  );

  const [papers, setPapers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [students, setStudents] = useState([]);
  const [versionPaperId, setVersionPaperId] = useState("");

  // Student deletion state
  const [deletingStudentId, setDeletingStudentId] = useState(null);

  const [query, setQuery] = useState("");
const [category, setCategory] = useState("All");
const [studyLevel, setStudyLevel] = useState("All");
const [notice, setNotice] = useState("");
const [libraryFilter, setLibraryFilter] = useState(null);
  const [checkoutPaper, setCheckoutPaper] = useState(null);
 const [previewPaperItem, setPreviewPaperItem] = useState(null);
const [previewUrl, setPreviewUrl] = useState("");
const [previewLoading, setPreviewLoading] = useState(false);

const [previewMode, setPreviewMode] = useState("chapter-only");
const [pdfPages, setPdfPages] = useState(0);
const [currentPdfPage, setCurrentPdfPage] = useState(1);
const [pdfError, setPdfError] = useState("");

  const admin = user?.role === "admin";

  const adminPages = [
  "dashboard",
  "upload",
  "manage",
  "orders",
  "students",
  "resource-requests"
];

const showAdminWorkspace =
  admin &&
  (adminPages.includes(page) || page.startsWith("resource-chat:"));

  const categories = useMemo(
    () => [
      "All",
      ...new Set(papers.map(p => p.category).filter(Boolean))
    ],
    [papers]
  );

 const filtered = useMemo(() => {
  return papers.filter(p => {
    const level = String(p.educationLevel || "").trim().toLowerCase();
    const paperCategory = String(p.category || "").trim().toLowerCase();
    const paperType = String(p.paperType || "").trim().toLowerCase();
    const className = String(p.className || "").trim().toLowerCase();
    const program = String(p.program || "").trim().toLowerCase();

    const searchableText = [
      p.title,
      p.category,
      p.subject,
      p.educationLevel,
      p.paperType,
      p.className,
      p.program,
      p.boardUniversity,
      p.description,
      p.examType,
      ...(Array.isArray(p.tags) ? p.tags : [])
    ].filter(Boolean).join(" ").toLowerCase();

    let matchesStudyLevel = true;

    if (studyLevel === "Matric") {
      matchesStudyLevel =
        level === "matric" ||
        paperCategory.includes("matric") ||
        /\b(9|9th|10|10th)\b/.test(className + " " + searchableText);
    } else if (studyLevel === "Intermediate") {
      matchesStudyLevel =
        level === "intermediate" ||
        paperCategory.includes("intermediate") ||
        ["fsc", "ics", "fa", "i.com"].some(value => program.includes(value)) ||
        /\b(11|11th|12|12th)\b/.test(searchableText);
    } else if (studyLevel === "University") {
      matchesStudyLevel =
        ["undergraduate", "postgraduate", "mphil / ms", "phd", "professional"].includes(level) ||
        paperCategory.includes("university") ||
        program.includes("bs") ||
        program.includes("bachelor") ||
        program.includes("master") ||
        searchableText.includes("bachelor");
    } else if (studyLevel === "Research") {
      matchesStudyLevel =
        paperCategory.includes("research") ||
        paperType.includes("research") ||
        paperType.includes("thesis") ||
        searchableText.includes("research");
    }

    const matchesCategory =
      category === "All" || p.category === category;

    const searchTokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matchesQuery = searchTokens.every(token =>
      searchableText.includes(token)
    );

   // Selected class/program filter
const selectedFilter = String(libraryFilter || "").trim().toLowerCase();
const matchesLibraryFilter = (() => {
  if (!selectedFilter) return true;

  const paperClass = String(p.className || "").trim().toLowerCase();
  const paperProgram = String(p.program || "").trim().toLowerCase();

  const classText = `${paperClass} ${p.title || ""}`.toLowerCase();

  // Detect selected class
  const classNumber = selectedFilter.match(
    /(?:class\s*)?(9|10|11|12)(?:th)?/
  );

  // Detect selected program
  const filter = selectedFilter
    .replace(/class\s*/g, "")
    .replace(/\b(9|10|11|12)(?:th)?\b/g, "")
    .trim();

  const programAliases = {
    "science": "science",
    "science group": "science",
    "arts": "arts",
    "arts group": "arts",
    "pre-medical": "pre-medical",
    "fsc pre-medical": "pre-medical",
    "pre-engineering": "pre-engineering",
    "fsc pre-engineering": "pre-engineering",
    "ics": "ics",
    "i.com": "i.com",
    "fa": "fa"
  };

  const requiredProgram =
    programAliases[filter] || filter;

  if (classNumber) {
    const number = classNumber[1];

    const classMatch = new RegExp(
      `class\\s*${number}|${number}th|grade\\s*${number}`,
      "i"
    ).test(classText);

    const programMatch = paperProgram.includes(requiredProgram);

    return classMatch && programMatch;
  }

  // Bachelor and Research
  return paperProgram.includes(filter);
})();
    return (
      matchesStudyLevel &&
      matchesCategory &&
      matchesQuery &&
      matchesLibraryFilter
    );
  });
}, [papers, category, studyLevel, query, libraryFilter]);

  // Load publicly available papers.
  async function loadPublic() {
    try {
      const data = await api("/papers");
      setPapers(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  // Load account information according to user role.
  async function loadAccount() {
    if (!user) {
      setOrders([]);
      return;
    }

    try {
      if (user.role === "admin") {
        const [s, o, p, st] = await Promise.all([
          api("/admin/stats"),
          api("/admin/orders"),
          api("/admin/papers"),
          api("/admin/students")
        ]);

        setStats(s || {});
        setOrders(Array.isArray(o) ? o : []);
        setPapers(Array.isArray(p) ? p : []);
        setStudents(Array.isArray(st) ? st : []);
      } else {
        const data = await api("/orders/mine");
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      setNotice(e.message);
    }
  }

  useEffect(() => {
    loadPublic();
  }, []);

  useEffect(() => {
    loadAccount();
  }, [user]);

  const go = (p, filter = null) => {
  setPage(p);
  navigate(pathFromPage(p));

  if (p === "papers") {
    setLibraryFilter(filter);
    setQuery("");
    setCategory("All");
    setStudyLevel("All");
  } else {
    setLibraryFilter(null);
  }

  setNotice("");
  window.scrollTo(0, 0);
};

  function logout() {
    localStorage.removeItem("pp_token");
    localStorage.removeItem("pp_user");

    setUser(null);
    setOrders([]);
    setStats({});
    setStudents([]);
    setCheckoutPaper(null);
    closePaperPreview();

   go("home");
    setNotice("You have logged out.");
  }

function loginSuccess(data) {
  if (!data?.token || !data?.user) {
    setNotice("Invalid login response from server.");
    return;
  }

  localStorage.setItem("pp_token", data.token);
  localStorage.setItem("pp_user", JSON.stringify(data.user));

  setUser(data.user);

go("dashboard");
  setNotice("Welcome to StudyHub | Hoor!");
}

async function reviewOrder(orderId, status) {
  try {
    const data = await api(`/admin/orders/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });

    setNotice(
      data.message ||
      (status === "paid"
        ? "Payment approved successfully."
        : "Payment rejected successfully.")
    );

    // Refresh admin orders and statistics.
    const [ordersData, statsData] = await Promise.all([
      api("/admin/orders"),
      api("/admin/stats")
    ]);

    setOrders(ordersData);
    setStats(statsData);

  } catch (error) {
    setNotice(error.message || "Could not review payment.");
  }
}


  // Delete only the student account.
  // The backend must preserve associated orders.
  async function deleteStudent(student) {
    const confirmed = window.confirm(
      `Permanently delete ${student.name} (${student.email})?\n\n` +
      `Their orders and purchase history will be preserved.\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingStudentId(student._id);
    setNotice("");

    try {
      await api(`/admin/students/${student._id}`, {
        method: "DELETE"
      });

      await loadAccount();

      setNotice(
        `${student.name}'s account was deleted successfully. Their orders and purchase history have been preserved.`
      );
    } catch (e) {
      setNotice(e.message || "Unable to delete student.");
    } finally {
      setDeletingStudentId(null);
    }
  }

  function handleBuy(paper) {
    buyPaper(paper, user, go, setNotice, setCheckoutPaper);
  }

  async function openPaperPreview(paper) {
  if (!user) {
    setNotice("Please log in to read the free chapter preview.");
    go("login");
    return;
  }

  if (user.role === "admin") {
    // Admin can also preview the complete paper.
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  setPreviewPaperItem(paper);
  setPreviewUrl("");
  setPreviewLoading(true);
  setPreviewMode("chapter-only");
  setPdfPages(0);
  setCurrentPdfPage(1);
  setPdfError("");

  try {
    const result = await previewPaper(paper._id);

    const url = URL.createObjectURL(result.blob);

    setPreviewUrl(url);
    setPreviewMode(result.previewMode);
  } catch (e) {
    setNotice(e.message || "Unable to load PDF preview.");
    setPreviewPaperItem(null);
  } finally {
    setPreviewLoading(false);
  }
}

function closePaperPreview() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  setPreviewUrl("");
  setPreviewPaperItem(null);
  setPreviewLoading(false);
  setPreviewMode("chapter-only");
  setPdfPages(0);
  setCurrentPdfPage(1);
  setPdfError("");
}
useEffect(() => {
  const nextPage = pageFromPath(location.pathname);

  if (!nextPage) {
    navigate("/", { replace: true });
    return;
  }

  setPage(nextPage);
}, [location.pathname, navigate]);
  return (
    <div className="app-shell">
      <Seo page={page} />

      {/* PUBLIC HEADER */}
      {!showAdminWorkspace && page !== "dashboard" && page !== "home" && (
      <header className="topbar">
        <button className="brand" onClick={() => go("home")}>
          <span className="brand-mark">SH</span>

          <span>
            StudyHub | Hoor
            <small>YOUR DIGITAL STUDY LIBRARY</small>
          </span>
        </button>

        <nav>
          <button onClick={() => go("home")}>Home</button>
          <button onClick={() => go("papers")}>Papers</button>
          <button onClick={() => go("dashboard")}>Dashboard</button>

          {user && (
            <button onClick={() => go("account")}>
              My Purchases
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>

              <button
                className="btn outline small"
                onClick={logout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <button
                className="btn outline small"
                onClick={() => go("login")}
              >
                Log in
              </button>

              <button
                className="btn small"
                onClick={() => go("register")}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </header>
      )}

      {/* NOTIFICATION */}
      {notice && (
        <div className="notice" role="status">
          {notice}
          <button onClick={() => setNotice("")}>×</button>
        </div>
      )}

      {/* FULL ADMIN DASHBOARD */}
      {showAdminWorkspace ? (
        <div className="admin-layout admin-ref-layout">
          <aside className="sidebar admin-ref-sidebar">
            <button className="admin-ref-brand" onClick={() => go("home")}>
              <span className="admin-ref-logo">SH</span>
              <span>StudyHub | Hoor<small>ADMIN WORKSPACE</small></span>
            </button>

            <div className="admin-ref-nav-group">
              <span className="admin-ref-nav-label">WEBSITE</span>
              <button className="side-link" onClick={() => go("home")}><span>⌂</span> Landing page</button>
            </div>

            <div className="admin-ref-nav-group">
              <span className="admin-ref-nav-label">DASHBOARDS</span>
              {[
  ["dashboard", "▦", "Overview"],
  ["manage", "▤", "Paper library"],
  ["orders", "▣", "Orders & payments"],
  ["students", "♙", "Students"],
  ["resource-requests", "✉", "Resource Requests"]
].map(([id, icon, label]) => (
                <button key={id} className={page === id ? "side-link active" : "side-link"} onClick={() => go(id)}>
                  <span>{icon}</span>{label}
                </button>
              ))}
            </div>

            <div className="admin-ref-nav-group">
              <span className="admin-ref-nav-label">PAPER MANAGEMENT</span>
              <button className={page === "upload" ? "side-link active" : "side-link"} onClick={() => go("upload")}><span>＋</span> Upload paper</button>
            </div>

            <div className="admin-ref-side-note">
              <span className="admin-ref-note-icon">✦</span>
              <b>Keep your library growing</b>
              <p>Publish useful resources and keep student orders up to date.</p>
              <button onClick={() => go("upload")}>Add a paper <span>→</span></button>
            </div>
          </aside>

          <main className="admin-main admin-ref-main">
            <div className="admin-ref-toolbar">
              <div className="admin-ref-crumb"><span>▦</span><b>
  {page === "dashboard"
    ? "Dashboard"
    : page === "upload"
    ? "Upload paper"
    : page === "manage"
    ? "Paper library"
    : page === "orders"
    ? "Orders & payments"
    : page === "students"
    ? "Students"
    : page === "resource-requests"
    ? "Resource Requests"
    : "Dashboard"}
</b></div>
              <div className="admin-ref-user">
                <span className="admin-ref-online-dot" />
                <span className="admin-ref-avatar">{(user?.name || "A").charAt(0).toUpperCase()}</span>
                <span className="admin-ref-user-text"><b>{user?.name || "Administrator"}</b><small>Administrator</small></span>
                <button className="admin-ref-logout" onClick={logout}>Log out</button>
              </div>
            </div>
            
            {/* ADMIN OVERVIEW */}
{page === "dashboard" && (() => {
              const week = getLastSevenDays(orders);
              const studentWeek = getLastSevenDays(students);
              const orderPaths = buildChartPaths(week.map(day => day.count));
              const studentPaths = buildChartPaths(studentWeek.map(day => day.count));
              const paidCount = orders.filter(order => order.status === "paid").length;
              const pendingCount = orders.filter(order => order.status === "pending").length;
              const rejectedCount = orders.filter(order => order.status === "rejected").length;
              const paidPercent = orders.length ? Math.round((paidCount / orders.length) * 100) : 0;
              const maxStatus = Math.max(1, paidCount, pendingCount, rejectedCount);
              const totalRevenue = Number(stats.revenue || 0);
              return (
                <div className="admin-ref-dashboard">
                  <section className="admin-ref-welcome">
                    <div>
                      <span className="admin-ref-eyebrow">OVERVIEW</span>
                      <h1>Welcome back, {user?.name || "Administrator"}</h1>
                      <p>You have {orders.length} orders and {money(totalRevenue)} in recorded revenue.</p>
                    </div>
                    <button onClick={() => go("orders")}>View orders <span>→</span></button>
                  </section>

                  <div className="admin-ref-primary-grid">
                    <section className="admin-ref-card admin-ref-revenue-card">
                      <div className="admin-ref-card-heading">
                        <div><span className="admin-ref-muted-label">TOTAL REVENUE</span><h2>{money(totalRevenue)}</h2><small>Recorded revenue from approved orders</small></div>
                        <span className="admin-ref-metric-icon">₨</span>
                      </div>
                      <div className="admin-ref-chart-wrap">
                        <svg className="admin-ref-line-chart" viewBox="0 0 620 190" preserveAspectRatio="none" role="img" aria-label="Order activity over the last seven days">
                          <defs><linearGradient id="adminOrderFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#0a9b70" stopOpacity=".22"/><stop offset="100%" stopColor="#0a9b70" stopOpacity="0"/></linearGradient></defs>
                          {[42, 86, 130, 172].map(y => <line key={y} x1="8" x2="612" y1={y} y2={y} stroke="#edf2ef" strokeDasharray="4 6" />)}
                          <path d={orderPaths.area} fill="url(#adminOrderFill)" />
                          <path d={orderPaths.line} fill="none" stroke="#079a70" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <div className="admin-ref-chart-labels">{week.map(day => <span key={day.date.toISOString()}>{day.label}</span>)}</div>
                      </div>
                    </section>

                    <section className="admin-ref-card admin-ref-goal-card">
                      <span className="admin-ref-muted-label">PAYMENT COMPLETION</span>
                      <div className="admin-ref-donut" style={{ background: `conic-gradient(#079a70 ${paidPercent * 3.6}deg, #e9efec 0deg)` }}>
                        <div><b>{paidPercent}%</b></div>
                      </div>
                      <h3>Paid orders</h3>
                      <p>{paidCount} of {orders.length} total orders</p>
                      <button onClick={() => go("orders")}>Review payments →</button>
                    </section>
                  </div>

                  <div className="admin-ref-lower-grid">
                    <section className="admin-ref-card admin-ref-mini-card">
                      <div className="admin-ref-card-title"><div><h3>Orders</h3><p>Total orders recorded</p></div><b>{orders.length.toLocaleString()}</b></div>
                      <div className="admin-ref-bars">
                        {week.map((day, index) => <div className="admin-ref-bar-column" key={day.date.toISOString()}><span style={{ height: `${Math.max(4, (day.count / Math.max(1, ...week.map(item => item.count))) * 100)}%` }} /><small>{day.label}</small></div>)}
                      </div>
                    </section>

                    <section className="admin-ref-card admin-ref-mini-card">
                      {/* <div className="admin-ref-card-title"><div><h3>Students</h3><p>Registered accounts</p></div><b>{students.length.toLocaleString()}</b></div> */}
                      <div className="admin-ref-card-title">
  <div>
    <h3>Students</h3>
    <p>Total registered accounts</p>
  </div>
  <b>{Number(stats.students || 0).toLocaleString()}</b>
</div>
                      <svg className="admin-ref-student-chart" viewBox="0 0 620 150" preserveAspectRatio="none" role="img" aria-label="New student registrations over the last seven days">
                        <defs><linearGradient id="adminStudentFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#0a9b70" stopOpacity=".2"/><stop offset="100%" stopColor="#0a9b70" stopOpacity="0"/></linearGradient></defs>
                        <path d={studentPaths.area} fill="url(#adminStudentFill)" />
                        <path d={studentPaths.line} fill="none" stroke="#079a70" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="admin-ref-chart-labels">{studentWeek.map(day => <span key={day.date.toISOString()}>{day.label}</span>)}</div>
                    </section>

                    <section className="admin-ref-card admin-ref-funnel-card">
                      <div className="admin-ref-card-title"><div><h3>Payment status</h3><p>Order approval breakdown</p></div><span>All time</span></div>
                      {[
                        ["Paid", paidCount, "admin-status-paid"],
                        ["Pending", pendingCount, "admin-status-pending"],
                        ["Rejected", rejectedCount, "admin-status-rejected"]
                      ].map(([label, count, colorClass]) => (
                        <div className="admin-ref-status-row" key={label}>
                          <div><span>{label}</span><b>{count}</b></div>
                          <div className="admin-ref-status-track"><span className={colorClass} style={{ width: `${(count / maxStatus) * 100}%` }} /></div>
                        </div>
                      ))}
                      <button onClick={() => go("orders")}>Manage orders →</button>
                    </section>
                  </div>

                  <section className="admin-ref-card admin-ref-recent-orders">
                    <div className="admin-ref-card-title"><div><h3>Recent orders</h3><p>Latest student purchases and payment activity</p></div><button onClick={() => go("orders")}>View all →</button></div>
                    <OrdersTable orders={orders.slice(0, 5)} onReview={reviewOrder} />
                  </section>
                </div>
              );
            })()}

            {/* UPLOAD PAPER */}
            {page === "upload" && (
              <>
                <PageHeading
                  eyebrow="LIBRARY"
                  title="Upload a paper"
                  subtitle="Add a PDF resource and set its purchase price."
                />
                <UploadForm
  papers={papers}
  initialPaperId={versionPaperId}
  onDone={async msg => {
    setNotice(msg);
    setVersionPaperId("");
    await loadPublic();
    await loadAccount();
    go("manage");
  }}
/>
              </>
            )}

           
{/* MANAGE PAPERS */}
{page === "manage" && (
  <>
    <PageHeading
      eyebrow="LIBRARY"
      title="Manage papers"
      subtitle="Manage published resources, PDF versions and archived papers."
    />

    <Panel>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Paper</th>
              <th>Category</th>
              <th>Price</th>
              <th>Version</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {papers.map(p => (
              <tr key={p._id}>
                <td>
                  <b>{p.title}</b>
                  <small>{p.subject}</small>
                </td>

                <td>{p.category}</td>

                <td>{money(p.price)}</td>

                <td>
                  {p.currentVersion?.versionNumber
                    ? `Version ${p.currentVersion.versionNumber}`
                    : "Not migrated"}
                </td>

                <td>
                  {p.isDeleted ? (
                    <span className="pill gray">Archived</span>
                  ) : (
                    <span
                      className={
                        p.isPublished
                          ? "pill green"
                          : "pill gray"
                      }
                    >
                      {p.isPublished ? "Published" : "Hidden"}
                    </span>
                  )}
                </td>

                <td>
                  {!p.isDeleted && (
                    <>
                      <button
                        className="text-btn"
                        onClick={() =>
                          editPaper(p, loadAccount, setNotice)
                        }
                      >
                        Edit
                      </button>

                     
                     <button
  className="text-btn"
  onClick={() => {
    setVersionPaperId(p._id);
    setNotice("");
    go("upload");
  }}
>
  Upload Version
</button>

                      <button
                        className="text-btn"
                        onClick={() =>
                          togglePaperVisibility(p, loadAccount, setNotice)
                        }
                      >
                        {p.isPublished ? "Hide" : "Publish"}
                      </button>

                      <button
                        className="text-btn danger-text"
                        onClick={() =>
                          deletePaper(p._id, loadAccount, setNotice)
                        }
                      >
                        Archive
                      </button>
                    </>
                  )}

                  {p.isDeleted && (
                    <button
                      className="text-btn"
                      onClick={async () => {
                        try {
                          await api(`/papers/${p._id}/restore`, {
                            method: "PATCH"
                          });

                          await loadAccount();
                          setNotice("Paper restored successfully.");
                        } catch (e) {
                          setNotice(e.message);
                        }
                      }}
                    >
                      Restore
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!papers.length && (
          <Empty text="No papers uploaded yet." />
        )}
      </div>
    </Panel>
  </>
)}


            {/* ORDERS AND PAYMENTS */}
            {page === "orders" && (
              <>
                <PageHeading
                  eyebrow="SALES"
                  title="Orders & payments"
                  subtitle="Review submitted transactions and confirm payments."
                />

                <Panel>
                  <OrdersTable
                    orders={orders}
                    onReview={reviewOrder}
                  />
                </Panel>
              </>
            )}

           
{/* STUDENTS */}
{page === "students" && (
  
  <>

    <PageHeading
      eyebrow="PEOPLE"
      title="Students"
      subtitle="Manage registered student accounts. Deleting an account preserves its orders and purchase history."
    />

    <Panel>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Contact Number</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {students.map(s => (
              <tr key={s._id}>
                <td>{s.name}</td>

                <td>{s.email}</td>

                <td>
                  {s.phone || "Not provided"}
                </td>

                <td>
                  {s.createdAt
                    ? new Date(s.createdAt).toLocaleDateString()
                    : "—"}
                </td>

                <td>
                  <button
                    type="button"
                    className="text-btn danger-text"
                    disabled={deletingStudentId === s._id}
                    onClick={() => deleteStudent(s)}
                  >
                    {deletingStudentId === s._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!students.length && (
          <Empty text="No students registered yet." />
        )}
      </div>
    </Panel>
  </>
)}


{/* ADMIN RESOURCE REQUESTS */}
{page === "resource-requests" && (
  <AdminResourceRequests go={go} />
)}

{/* ADMIN RESOURCE REQUEST CHAT */}
{page.startsWith("resource-chat:") && (
  <ResourceChat
    requestId={page.split(":")[1]}
    go={go}
    isAdmin={true}
  />
)}

          </main>
        </div>
      ) : (


        /* PUBLIC AND STUDENT PORTAL */
        <main className={page === "dashboard" ? "public-main student-dashboard-public" : "public-main"}>
                                 
{page === "home" && (
  <HomeLanding
    user={user}
    go={go}
    logout={logout}
    setNotice={setNotice}
    setCategory={setCategory}
    setStudyLevel={setStudyLevel}
    setQuery={setQuery}
  />
)}

{page === "dashboard" && (
  <StudentDashboard
    user={user}
    papers={papers}
    categories={categories}
    orders={orders}
    go={go}
    logout={logout}
    handleBuy={handleBuy}
    openPaperPreview={openPaperPreview}
    setNotice={setNotice}
    isHome={false}
  />
)}



          {/* PAPERS PAGE */}
          {page === "papers" && (
            <>
              <PageHeading
                eyebrow="PAPER LIBRARY"
                title="Find your next paper"
                subtitle="Search exam resources by title, subject or category."
              />

              <div className="filters">
                <input
                  placeholder="Search papers..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />

                <select
  value={category}
  onChange={e => {
    setCategory(e.target.value);
    setStudyLevel("All");
  }}
>
                  {categories.map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="paper-grid">
                {filtered.map(p => (
                  <PaperCard
                    key={p._id}
                    paper={p}
                    onPreview={() => openPaperPreview(p)}
                    onBuy={() => handleBuy(p)}
                  />
                ))}
              </div>

              {!filtered.length && (
                <Empty text="No papers found. Try another search or category." />
              )}
            </>
          )}

     {/* BACHELOR RESOURCE REQUEST */}
{page === "resource-bachelor" && (
  <ResourceRequestForm
    requestType="Bachelor"
    go={go}
    setNotice={setNotice}
  />
)}


{/* MY RESOURCE REQUESTS */}
{page === "my-resource-requests" && (
  <MyResourceRequests
    go={go}
  />
)}

{/* RESEARCH RESOURCE REQUEST */}
{page === "resource-research" && (
  <ResourceRequestForm
    requestType="Research"
    go={go}
    setNotice={setNotice}
  />
)}



{/* RESOURCE REQUEST CHAT */}
{page.startsWith("resource-chat:") && (
  <ResourceChat
    requestId={page.split(":")[1]}
    go={go}
    isAdmin={false}
  />
)}
  
         
{/* STUDENT LOGIN */}
{page === "login" && (
  <AuthForm mode="login" onSuccess={loginSuccess} />
)}

{/* ADMIN LOGIN */}
{page === "admin-login" && (
  <AdminLogin onSuccess={loginSuccess} />
)}

{/* STUDENT REGISTER */}
{page === "register" && (
  <AuthForm mode="register" onSuccess={loginSuccess} />
)}

{/* EMAIL VERIFICATION */}
{page === "verify-email" && (
  <EmailVerification
  onLogin={() => go("login")}
    setNotice={setNotice}
  />
)}

          {/* STUDENT PURCHASES */}
          {page === "account" && (
            <>
              <PageHeading
                eyebrow="STUDENT ACCOUNT"
                title="My purchases"
                subtitle="Your submitted payments and purchased papers."
              />

              {!user ? (
                <Panel>
                  <p>Please log in to view your purchases.</p>

                  <button
                    className="btn"
                    onClick={() => go("login")}
                  >
                    Log in
                  </button>
                </Panel>
              ) : (
                <div className="order-list">
                  {orders.map(o => (
                    <div className="order-card" key={o._id}>
                      <div>
                        <b>{o.paper?.title || "Paper"}</b>
                        {o.paperVersion?.versionNumber && (
  <small>
    PDF Version: {o.paperVersion.versionNumber}
  </small>
)}

                        <p>
                          {o.method} ·{" "}
                          {new Date(o.createdAt).toLocaleDateString()}
                        </p>

                        <p>Amount: {money(o.amount)}</p>
                      </div>

                      <div className="order-right">
                        <span
                          className={`pill ${
                            o.status === "paid"
                              ? "green"
                              : o.status === "rejected"
                              ? "red"
                              : "yellow"
                          }`}
                        >
                          {o.status}
                        </span>

                        {o.status === "paid" && o.paper?._id && (
  <button
    className="btn small"
    onClick={() =>
      downloadPaper(
        o.paper._id,
        o.paper.title,
        o.paperVersion?._id
      ).catch(e => setNotice(e.message))
    }
  >
    Download PDF
  </button>
)}

                        {o.status === "pending" && (
                          <small>Awaiting admin approval</small>
                        )}

                        {o.status === "rejected" && (
                          <small>
                            Payment was rejected. Contact the administrator.
                          </small>
                        )}
                      </div>
                    </div>
                  ))}

                  {!orders.length && (
                    <Empty text="You haven't placed any orders yet." />
                  )}
                </div>
              )}
            </>
          )}
        </main>
      )}

      {/* FOOTER */}
      {!showAdminWorkspace && page !== "dashboard" && page !== "home" && (<footer className="footer">
        <div className="footer-brand">
          <b>StudyHub | Hoor</b>

          <p>Quality exam resources for focused learners.</p>

          <div className="footer-social-links">
            <a
              href="https://www.facebook.com/profile.php?id=61596682373833"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook
            </a>

            <a
              href="https://www.instagram.com/hoor_web_developer/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          </div>
        </div>

        <span>
          © {new Date().getFullYear()} StudyHub | Hoor.
          Learn more, achieve more.
        </span>
      </footer>)}

      {/* FULL PDF PREVIEW MODAL */}
      {/* CHAPTER PDF PREVIEW MODAL */}

{previewPaperItem && (
  <div
    className="preview-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label={`Preview ${previewPaperItem.title}`}
    onMouseDown={e => {
      if (e.target === e.currentTarget) {
        closePaperPreview();
      }
    }}
  >
    <section className="preview-modal">

      {/* HEADER */}

      <header className="preview-header">
        <div className="preview-heading">
          <span className="eyebrow">
            {previewMode === "full"
              ? "COMPLETE PAPER"
              : "FREE CHAPTER PREVIEW"}
          </span>

          <h2>{previewPaperItem.title}</h2>
        </div>

        <button
          type="button"
          className="preview-close"
          onClick={closePaperPreview}
          aria-label="Close preview"
        >
          ×
        </button>
      </header>

      {/* PDF VIEWER */}

      <div className="preview-viewer">

        {previewLoading ? (
          <div className="preview-loading">
            Loading PDF...
          </div>
        ) : pdfError ? (
          <div className="preview-loading">
            {pdfError}
          </div>
        ) : previewUrl ? (
          <>

            <div className="pdf-page-container">

              <Document
                file={previewUrl}
                onLoadSuccess={({ numPages }) => {
                  setPdfPages(numPages);
                  setCurrentPdfPage(1);
                  setPdfError("");
                }}
                onLoadError={() => {
                  setPdfError(
                    "PDF could not be opened. Please try again."
                  );
                }}
                loading={
                  <div className="preview-loading">
                    Preparing PDF pages...
                  </div>
                }
              >

                {pdfPages > 0 && (
                  <Page
                    pageNumber={currentPdfPage}
                    width={Math.min(
                      window.innerWidth - 70,
                      850
                    )}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                )}

              </Document>

            </div>

            {/* WATERMARK */}

            <div className="preview-watermark" aria-hidden="true">
              <span>
                {user?.name || user?.email || "Registered student"}
              </span>

              <span>STUDYHUB · PREVIEW</span>
            </div>

          </>
        ) : (
          <div className="preview-loading">
            PDF preview could not be loaded.
          </div>
        )}

      </div>

      {/* PAGE NAVIGATION */}

      {!previewLoading && !pdfError && previewUrl && pdfPages > 0 && (
        <div className="pdf-navigation">

          <button
            type="button"
            className="btn outline small"
            disabled={currentPdfPage <= 1}
            onClick={() => {
              setCurrentPdfPage(page => Math.max(1, page - 1));
            }}
          >
            ← Previous
          </button>

          <span>
            Page {currentPdfPage} of {previewMode === "full" ? pdfPages : Math.min(pdfPages, 7)}
          </span>

          <button
            type="button"
            className="btn outline small"
            disabled={previewMode === "full" ? currentPdfPage >= pdfPages : currentPdfPage >= Math.min(pdfPages, 7) && pdfPages < 7}
            onClick={() => {
              if (previewMode !== "full" && currentPdfPage >= 7) {
                const message = "You have reached the 7-page free preview. Please purchase this paper to unlock the remaining pages and download the complete PDF.";
                window.alert(message);
                setNotice(message);
                return;
              }
              setCurrentPdfPage(page => Math.min(previewMode === "full" ? pdfPages : 7, page + 1));
            }}
          >
            Next →
          </button>

        </div>
      )}

      {/* FREE CHAPTER END NOTICE */}

      {!previewLoading &&
        previewMode !== "full" &&
        pdfPages > 0 &&
        currentPdfPage >= Math.min(pdfPages, 7) && (

        <div className="chapter-lock-notice">

          <span className="eyebrow">
            FREE CHAPTER COMPLETED
          </span>

          <h3>You have reached the end of the free chapter.</h3>

          <p>
            To read the remaining chapters and access the complete
            PDF book, purchase this paper.
          </p>

          <strong className="chapter-price">
            {money(previewPaperItem.price)}
          </strong>

          <button
            type="button"
            className="btn"
            onClick={() => {
              const paper = previewPaperItem;

              closePaperPreview();
              handleBuy(paper);
            }}
          >
            Purchase Complete PDF · {money(previewPaperItem.price)}
          </button>

        </div>
      )}

      {/* FULL BOOK MESSAGE */}

      {!previewLoading && previewMode === "full" && pdfPages > 0 && (
        <div className="chapter-lock-notice full-access-notice">
          <h3>Complete book unlocked</h3>

          <p>
            Your payment has been approved. You can read the complete
            PDF and download it from My Purchases.
          </p>

          <button
            type="button"
            className="btn"
            onClick={() => {
              downloadPaper(
                previewPaperItem._id,
                previewPaperItem.title
              ).catch(e => setNotice(e.message));
            }}
          >
            Download Complete PDF
          </button>
        </div>
      )}

      {/* FOOTER */}

      <footer className="preview-footer">

        <p>
          {previewMode === "full"
            ? "You have access to the complete PDF."
            : "You can read the free chapter. Purchase the paper to unlock the complete book."}
        </p>

        <div className="preview-actions">

          <button
            type="button"
            className="btn outline"
            onClick={closePaperPreview}
          >
            Close
          </button>

          {previewMode !== "full" && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                const paper = previewPaperItem;

                closePaperPreview();
                handleBuy(paper);
              }}
            >
              Purchase · {money(previewPaperItem.price)}
            </button>
          )}

        </div>

      </footer>

    </section>
  </div>
)}

      {/* CHECKOUT MODAL */}
      {page === "checkout" && (
        <CheckoutModal
          paper={checkoutPaper}
          onClose={() => go("papers")}
          onDone={async msg => {
            setNotice(msg);
            await loadAccount();
            setCheckoutPaper(null);
            go("account");
          }}
        />
      )}

      <style>{`
        .preview-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(10, 15, 28, .78);
        }
        .preview-modal {
          display: flex;
          flex-direction: column;
          width: min(1100px, 100%);
          height: min(92vh, 900px);
          overflow: hidden;
          border-radius: 16px;
          background: #fff;
          box-shadow: 0 24px 80px rgba(0,0,0,.35);
        }
        .preview-header, .preview-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 20px;
          background: #fff;
        }
        .preview-header { border-bottom: 1px solid #e5e7eb; }
        .preview-heading { min-width: 0; }
        .preview-heading h2 {
          margin: 4px 0 0;
          font-size: 18px;
          overflow-wrap: anywhere;
        }
        .preview-close {
          flex: 0 0 auto;
          width: 38px;
          height: 38px;
          border: 0;
          border-radius: 50%;
          background: #f1f3f5;
          color: #111827;
          font-size: 28px;
          cursor: pointer;
        }
        .preview-viewer {
          position: relative;
          flex: 1;
          min-height: 0;
          overflow: hidden;
          background: #343a40;
        }
        .preview-viewer iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
          background: #fff;
        }
        .preview-watermark {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 18px;
          overflow: hidden;
          pointer-events: none;
          user-select: none;
          color: rgba(180, 30, 30, .25);
          font-size: clamp(18px, 3vw, 34px);
          font-weight: 800;
          letter-spacing: 2px;
          text-align: center;
          transform: rotate(-25deg);
        }
        .preview-watermark span {
          padding: 10px 22px;
          border: 2px solid rgba(180, 30, 30, .16);
          background: rgba(255,255,255,.07);
        }
        .preview-loading {
          display: grid;
          width: 100%;
          height: 100%;
          place-items: center;
          padding: 30px;
          color: #fff;
          text-align: center;
        }
        .preview-footer {
          border-top: 1px solid #e5e7eb;
          flex-wrap: wrap;
        }
        .preview-footer p {
          flex: 1 1 300px;
          margin: 0;
          color: #596273;
          font-size: 13px;
        }
        .preview-actions { display: flex; gap: 10px; flex-wrap: wrap; }
        .paper-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        @media (max-width: 600px) {
          .preview-backdrop { padding: 0; }
          .preview-modal { width: 100%; height: 100%; border-radius: 0; }
          .preview-header, .preview-footer { padding: 12px; }
          .preview-footer { align-items: stretch; }
          .preview-actions { width: 100%; }
          .preview-actions button { flex: 1; }
        }
      `}</style>
    </div>
  );
}


/* SIMPLE PUBLIC HOME PAGE */
function HomeLanding({ user, go, logout, setCategory, setStudyLevel, setQuery }) {

  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
const [expandedClass, setExpandedClass] = useState("");
const [expandedOther, setExpandedOther] = useState("");
const openResourcePage = (target) => {
  if (!user) {
    window.alert("Please log in first to submit or view resource requests.");
    go("login");
    return;
  }

  go(target);
};
  const adminAccess = () => {
    if (user?.role === "admin") {
      go("dashboard");
      return;
    }
    window.alert("Access restricted. Admin Dashboard is for authorized administrators only. Please sign in with an administrator account.");
    go("admin-login");
  };

  
  const browseCategory = (item) => {
  setCategory("All");
  setQuery(item.query);
  setStudyLevel(item.level);
  go("papers");
};

  
       const paperCategories = [
  {
    label: "9th Class",
    level: "Matric",
    programs: [
      { label: "Science Group", query: "9th Science" },
      { label: "General / Arts Group", query: "9th Arts" }
    ]
  },
  {
    label: "10th Class",
    level: "Matric",
    programs: [
      { label: "Science Group", query: "10th Science" },
      { label: "General / Arts Group", query: "10th Arts" }
    ]
  },
  {
    label: "11th Class",
    level: "Intermediate",
    programs: [
      { label: "FSc Pre-Medical", query: "11th Pre-Medical" },
      { label: "FSc Pre-Engineering", query: "11th Pre-Engineering" },
      { label: "ICS", query: "11th ICS" },
      { label: "I.Com", query: "11th I.Com" },
      { label: "FA / Humanities", query: "11th FA" }
    ]
  },
  {
    label: "12th Class",
    level: "Intermediate",
    programs: [
      { label: "FSc Pre-Medical", query: "12th Pre-Medical" },
      { label: "FSc Pre-Engineering", query: "12th Pre-Engineering" },
      { label: "ICS", query: "12th ICS" },
      { label: "I.Com", query: "12th I.Com" },
      { label: "FA / Humanities", query: "12th FA" }
    ]
  },
  {
    label: "Bachelor Programs",
    level: "University",
    programs: [
      { label: "BS Computer Science", query: "BS Computer Science" },
      { label: "BS Information Technology", query: "BS Information Technology" },
      { label: "BS Software Engineering", query: "BS Software Engineering" },
      { label: "BBA", query: "BBA" },
      { label: "BS Mathematics", query: "BS Mathematics" },
      { label: "BS English", query: "BS English" },
      { label: "Other Programs", query: "Bachelor" }
    ]
  },
  {
    label: "Research Papers",
    level: "Research",
    programs: [
      { label: "Research Papers", query: "Research Papers" },
      { label: "Past Papers", query: "Past Papers" },
      { label: "Guess Papers", query: "Guess Papers" },
      { label: "Research Articles", query: "Research Articles" },
      { label: "Project Reports", query: "Project Reports" },
      { label: "Final Year Projects", query: "Final Year Projects" }
    ]
  }
];
  return (
    <div className="simple-home">
      <style>{`
        .simple-home{min-height:100vh;display:flex;background:linear-gradient(135deg,#071b19 0%,#0a2925 48%,#10232b 100%);color:#ecf8f3;font-family:inherit;position:relative;isolation:isolate}
        .simple-home:before,.simple-home:after{content:"";position:fixed;z-index:-1;border-radius:50%;filter:blur(2px);pointer-events:none}
        .simple-home:before{width:420px;height:420px;top:-170px;right:5%;background:radial-gradient(circle,rgba(8,118,83,.28),transparent 70%)}
        .simple-home:after{width:460px;height:460px;bottom:-230px;left:25%;background:radial-gradient(circle,rgba(7,92,78,.22),transparent 70%)}
        .simple-home *{box-sizing:border-box}
        .simple-home-side{width:252px;flex:0 0 252px;background:rgba(4,20,20,.88);border-right:1px solid rgba(184,235,214,.12);color:#fff;padding:24px 15px;display:flex;flex-direction:column;min-height:100vh;backdrop-filter:blur(18px)}
        .simple-home-brand{display:flex;align-items:center;gap:11px;padding:5px 8px 27px;color:#fff;font-size:16px;font-weight:850;letter-spacing:.1px}
        .simple-home-brand-mark{height:42px;width:42px;flex:0 0 42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%);box-shadow:0 8px 24px rgba(8,118,83,.28);font-weight:900;font-size:13px}
        .simple-home-brand small{display:block;color:#8bb8a7;font-size:9px;letter-spacing:1.7px;margin-top:4px}
        .simple-home-label{font-size:10px;letter-spacing:1.7px;color:#719789;padding:12px 10px 7px;font-weight:850}
        .simple-home-link{width:100%;border:0;background:transparent;color:#c6d9d2;padding:11px 12px;border-radius:10px;text-align:left;font:inherit;font-size:13px;cursor:pointer;margin:2px 0;display:flex;align-items:center;gap:8px;transition:background .2s ease,color .2s ease,transform .2s ease}
        .simple-home-link:hover,.simple-home-link.active{background:rgba(8,118,83,.24);color:#fff;transform:translateX(2px)}
        .simple-home-link span{display:inline-grid;place-items:center;width:23px;color:#79c5a6;font-size:15px}
        .simple-home-chevron{margin-left:auto!important;width:auto!important;color:#9bc8b7!important}
        .simple-home-submenu{margin:2px 0 8px 30px;padding-left:10px;border-left:1px solid rgba(119,192,160,.25)}
        .simple-home-submenu button{display:block;width:100%;text-align:left;border:0;background:transparent;color:#a9c7bc;border-radius:8px;padding:8px 10px;font:inherit;font-size:12px;cursor:pointer}
        .simple-home-submenu button:hover{background:rgba(8,118,83,.24);color:#fff}
        .simple-home-bottom{margin-top:auto;border-top:1px solid rgba(184,235,214,.12);padding-top:12px}
        .simple-home-main{flex:1;min-width:0;padding:25px clamp(18px,4vw,58px) 36px;max-width:1600px;margin:0 auto;width:100%}
        .simple-home-top{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:26px;color:#a3beb4;font-size:13px}
        .simple-home-top button,.simple-home-cta{border:0;border-radius:11px;padding:11px 17px;background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%);color:#fff;font-weight:800;cursor:pointer;box-shadow:0 9px 24px rgba(8,118,83,.2);transition:transform .2s ease,filter .2s ease}
        .simple-home-top button:hover,.simple-home-cta:hover{transform:translateY(-2px);filter:brightness(1.12)}
        .simple-home-top .secondary{background:rgba(255,255,255,.07);color:#e5f2ec;border:1px solid rgba(196,231,215,.2);margin-right:8px;box-shadow:none}
        .simple-home-hero{position:relative;overflow:hidden;padding:clamp(34px,5vw,66px);border:1px solid rgba(197,239,218,.17);border-radius:27px;color:#fff;background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%);display:flex;align-items:center;justify-content:space-between;gap:30px;box-shadow:0 28px 80px rgba(0,0,0,.28)}
        .simple-home-hero:after{content:"";position:absolute;width:340px;height:340px;right:4%;top:-180px;border:1px solid rgba(255,255,255,.13);border-radius:50%;box-shadow:0 0 0 34px rgba(255,255,255,.025),0 0 0 72px rgba(255,255,255,.02)}
        .simple-home-hero-copy{max-width:760px;position:relative;z-index:1}
        .simple-home-hero small{font-size:10px;letter-spacing:2.4px;font-weight:900;color:#b8ead4}
        .simple-home-hero h1{font-size:clamp(34px,5vw,58px);line-height:1.08;margin:15px 0 16px;letter-spacing:-1.5px}
        .simple-home-hero p{max-width:690px;color:#d9eee5;font-size:15px;line-height:1.85;margin:0}
        .simple-home-hero-actions{display:flex;flex-wrap:wrap;gap:11px;margin-top:27px}
        .simple-home-cta.light{background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.38);box-shadow:none}
        .simple-home-symbol{width:166px;height:166px;flex:0 0 166px;border:1px solid rgba(255,255,255,.27);border-radius:36px;background:linear-gradient(145deg,rgba(255,255,255,.18),rgba(255,255,255,.035));display:grid;place-items:center;font-size:48px;font-weight:950;letter-spacing:-2px;box-shadow:0 18px 55px rgba(0,0,0,.18);transform:rotate(5deg);z-index:1}
        .simple-home-trust-row{display:flex;flex-wrap:wrap;gap:12px;margin-top:18px}
        .simple-home-trust-row span{font-size:11px;color:#b7d3c8;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.09);padding:8px 12px;border-radius:99px}
        .simple-home-section{padding:38px 0 0}
        .simple-home-section small{font-size:10px;letter-spacing:1.8px;color:#76d4ac;font-weight:900}
        .simple-home-section h2{font-size:27px;margin:8px 0;color:#f2fbf6;letter-spacing:-.5px}
        .simple-home-section>p{font-size:13px;color:#a9c3b8;line-height:1.8;margin:0}
        .simple-home-services{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:19px}
        .simple-home-service{padding:23px;background:linear-gradient(145deg,rgba(255,255,255,.09),rgba(255,255,255,.035));border:1px solid rgba(190,231,211,.13);border-radius:17px;box-shadow:0 14px 35px rgba(0,0,0,.12);transition:transform .2s ease,border-color .2s ease}
        .simple-home-service:hover{transform:translateY(-4px);border-color:rgba(111,220,168,.42)}
        .simple-home-service b{display:block;font-size:15px;margin:13px 0 7px;color:#f1fbf6}
        .simple-home-service p{margin:0;font-size:12px;line-height:1.8;color:#a9c3b8}
        .simple-home-icon{height:40px;width:40px;border-radius:12px;background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%);color:#fff;display:grid;place-items:center;font-size:19px;box-shadow:0 8px 22px rgba(8,118,83,.2)}
        .simple-home-about-card{margin-top:18px;padding:24px;border:1px solid rgba(190,231,211,.13);border-radius:17px;background:rgba(255,255,255,.045)}
        .simple-home-footer{border-top:1px solid rgba(190,231,211,.13);margin-top:36px;padding-top:19px;color:#819f93;font-size:12px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
        @media(max-width:850px){.simple-home-side{width:220px;flex-basis:220px}.simple-home-services{grid-template-columns:repeat(2,minmax(0,1fr))}.simple-home-symbol{width:130px;height:130px;flex-basis:130px}}
        @media(max-width:620px){.simple-home{display:block}.simple-home-side{width:100%;min-height:0;padding:13px}.simple-home-brand{padding-bottom:12px}.simple-home-link{display:inline-flex;width:auto;padding:8px}.simple-home-bottom{margin-top:8px}.simple-home-main{padding:17px 14px}.simple-home-services{grid-template-columns:1fr}.simple-home-hero{padding:25px}.simple-home-symbol{display:none}.simple-home-top{align-items:flex-start;flex-direction:column}}
      `}</style>
      <aside className="simple-home-side">
        <div className="simple-home-brand"><span className="simple-home-brand-mark">SH</span><span>StudyHub | Hoor<small>YOUR DIGITAL STUDY SPACE</small></span></div>
        <div className="simple-home-label">MAIN MENU</div>
        <button className="simple-home-link active" onClick={() => go("home")}><span>⌂</span>Home</button>
        <button className="simple-home-link" onClick={() => go(user ? "dashboard" : "login")}><span>▦</span>Student Portal</button>
        {/* <button className="simple-home-link" onClick={() => setCategoryMenuOpen(open => !open)} aria-expanded={categoryMenuOpen}><span>▤</span>Browse Papers<span className="simple-home-chevron">{categoryMenuOpen ? "⌃" : "⌄"}</span></button> */}
      <button
  className="simple-home-link"
  onClick={() => setCategoryMenuOpen(open => !open)}
  aria-expanded={categoryMenuOpen}
>
  <span>▤</span>
  Browse Papers
  <span className="simple-home-chevron">
    {categoryMenuOpen ? "⌃" : "⌄"}
  </span>
</button>

{categoryMenuOpen && (
  <div className="simple-home-submenu">
    {paperCategories.map(item => (
      <div key={item.label}>
        <button
          onClick={() =>
            setExpandedClass(current =>
              current === item.label ? "" : item.label
            )
          }
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%"
          }}
        >
          {item.label}
          <span>
            {expandedClass === item.label ? "−" : "+"}
          </span>
        </button>

        {expandedClass === item.label && (
          <div style={{
            marginLeft: 9,
            paddingLeft: 9,
            borderLeft: "1px solid rgba(119,192,160,.25)"
          }}>
            {item.programs.map(program => (
              <button
                key={program.label}
                onClick={() => browseCategory({
                  ...program,
                  level: item.level
                })}
              >
                {program.label}
              </button>
            ))}
          </div>
        )}
      </div>
    ))}
  </div>
)} 
       
       {/* {categoryMenuOpen && <div className="simple-home-submenu">{paperCategories.map(item => <button key={item.label} onClick={() => browseCategory(item)}>{item.label}</button>)}</div>} */}
       {/* RESOURCE REQUESTS */}
<div className="simple-home-label">STUDENT RESOURCES</div>

<button
  className="simple-home-link"
  onClick={() => openResourcePage("resource-bachelor")}
>
  <span>⌘</span>
  Bachelor Resource Request
</button>

<button
  className="simple-home-link"
  onClick={() => openResourcePage("resource-research")}
>
  <span>✧</span>
  Research Resource Request
</button>
       <button className="simple-home-link" onClick={() => document.getElementById("simple-home-services")?.scrollIntoView({behavior:"smooth"})}><span>✦</span>Services</button>
        <button className="simple-home-link" onClick={() => document.getElementById("simple-home-about")?.scrollIntoView({behavior:"smooth"})}><span>ⓘ</span>About Us</button>
        <button className="simple-home-link" onClick={() => document.getElementById("simple-home-contact")?.scrollIntoView({behavior:"smooth"})}><span>✉</span>Contact</button>
        <div className="simple-home-bottom">
          <div className="simple-home-label">ACCOUNT</div>
          {!user ? <>
            <button className="simple-home-link" onClick={() => go("login")}><span>↪</span>Student Login</button>
            <button className="simple-home-link" onClick={() => go("register")}><span>＋</span>Register</button>
          </> : <>
            <button className="simple-home-link" onClick={() => go("account")}><span>▣</span>My Purchases</button>
            <button
  className="simple-home-link"
  onClick={() => go("my-resource-requests")}
>
  <span>▤</span>
  My Resource Requests
</button>
            <button className="simple-home-link" onClick={logout}><span>↗</span>Log Out</button>
          </>}
          <button className="simple-home-link" onClick={adminAccess}><span>♙</span>Admin Dashboard</button>
        </div>
      </aside>
      <main className="simple-home-main">
        <div className="simple-home-top"><span>StudyHub / Welcome to your learning space</span><div>{user ? <><span style={{marginRight:12,color:"#c4ddd1"}}>Hello, {user.name}</span><button className="secondary" onClick={logout}>Log out</button></> : <><button className="secondary" onClick={() => go("login")}>Login</button><button onClick={() => go("register")}>Create Account</button></>}</div></div>
        <section className="simple-home-hero">
          <div className="simple-home-hero-copy">
            <small>WELCOME TO STUDYHUB | HOOR</small>
            <h1>Learn better.<br/>Prepare smarter.<br/>Achieve more.</h1>
            <p>Your digital study space for school papers, college resources, bachelor-level material and research papers. Explore resources, preview available pages and unlock complete PDFs after your payment is approved.</p>
            <div className="simple-home-hero-actions"><button className="simple-home-cta" onClick={() => go("papers")}>Explore Study Materials</button><button className="simple-home-cta light" onClick={() => go(user ? "dashboard" : "login")}>Open Student Portal</button></div>
            <div className="simple-home-trust-row"><span>✦ Curated study resources</span><span>▤ Easy paper discovery</span><span>✓ Secure purchase access</span></div>
          </div>
          <div className="simple-home-symbol">SH</div>
        </section>
        <section className="simple-home-section" id="simple-home-services">
          <small>EXPLORE STUDYHUB</small><h2>Everything for your next study goal</h2><p>Choose your level and find relevant learning material in one place.</p>
          <div className="simple-home-services">
            <article className="simple-home-service"><span className="simple-home-icon">▤</span><b>School & College Papers</b><p>Find 9th, 10th, 11th and 12th class papers and notes.</p></article>
            <article className="simple-home-service"><span className="simple-home-icon">⌘</span><b>Bachelor Resources</b><p> Explore undergraduate notes, papers and project resources
  according to your university course outline and final-year
  project requirements. Always follow your approved outline
  and supervisor's instructions.</p></article>
            <article className="simple-home-service"><span className="simple-home-icon">✧</span><b>Research Library</b><p>Explore research papers, past papers, guess papers,
  research articles and project guidance to support your
  academic studies and approved research outline.</p></article>
          </div>
        </section>
        <section className="simple-home-section" id="simple-home-about"><div className="simple-home-about-card"><small>ABOUT STUDYHUB | HOOR</small><h2>A focused space for curious minds</h2><p>StudyHub | Hoor helps students discover useful papers and study resources, preview available content and manage purchases through a student account. Administrators manage resources and verify payments through a separate protected dashboard.</p></div></section>
        <section className="simple-home-section" id="simple-home-contact"><small>CONTACT</small><h2>Need a little help?</h2><p id="simple-home-contact-copy">For help with your account, paper access or payment status, sign in to your student portal and review your purchases.</p></section>
        <footer className="simple-home-footer"><span>© {new Date().getFullYear()} StudyHub | Hoor</span><span>Learn smarter. Grow with confidence.</span></footer>
      </main>
    </div>
  );
}

/* STUDENT DASHBOARD */

function StudentDashboard({
  user,
  papers = [],
  categories = [],
  orders = [],
  go,
  logout,
  handleBuy,
  openPaperPreview,
  setNotice,
  isHome = false
}) {
  const paidOrders = orders.filter(order => order.status === "paid");
  const pendingOrders = orders.filter(order => order.status === "pending");
  const rejectedOrders = orders.filter(order => order.status === "rejected");
  const paidPercent = orders.length ? Math.round((paidOrders.length / orders.length) * 100) : 0;
  const week = getLastSevenDays(orders);
  const activityPaths = buildChartPaths(week.map(day => day.count));

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const monthOffset = monthStart.getDay();
  const calendarCells = [
    ...Array.from({ length: monthOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];
  while (calendarCells.length % 7 !== 0) calendarCells.push(null);
  const userInitial = (user?.name || "S").charAt(0).toUpperCase();
  const [expandedCategory, setExpandedCategory] = useState(null);
const libraryGroups = [
  // 9th Class
  {
    title: "9th Class - Science Group",
    filter: "Class 9 Science Group",
    match: p =>
      /class\s*9|9th|grade\s*9/i.test(p.className || "") &&
      /science/i.test(p.program || "")
  },
  {
    title: "9th Class - Arts Group",
    filter: "Class 9 Arts Group",
    match: p =>
      /class\s*9|9th|grade\s*9/i.test(p.className || "") &&
      /arts/i.test(p.program || "")
  },

  // 10th Class
  {
    title: "10th Class - Science Group",
    filter: "Class 10 Science Group",
    match: p =>
      /class\s*10|10th|grade\s*10/i.test(p.className || "") &&
      /science/i.test(p.program || "")
  },
  {
    title: "10th Class - Arts Group",
    filter: "Class 10 Arts Group",
    match: p =>
      /class\s*10|10th|grade\s*10/i.test(p.className || "") &&
      /arts/i.test(p.program || "")
  },

  // 11th Class
  ...[
    "FSc Pre-Medical",
    "FSc Pre-Engineering",
    "ICS",
    "I.Com",
    "FA"
  ].map(program => ({
    title: `11th Class - ${program}`,
    filter: `Class 11 ${program}`,
    match: p =>
      /class\s*11|11th|grade\s*11/i.test(p.className || "") &&
      String(p.program || "").trim().toLowerCase() === program.toLowerCase()
  })),

  // 12th Class
  ...[
    "FSc Pre-Medical",
    "FSc Pre-Engineering",
    "ICS",
    "I.Com",
    "FA"
  ].map(program => ({
    title: `12th Class - ${program}`,
    filter: `Class 12 ${program}`,
    match: p =>
      /class\s*12|12th|grade\s*12/i.test(p.className || "") &&
      String(p.program || "").trim().toLowerCase() === program.toLowerCase()
  })),

  // Bachelor Programs
  ...[
    "BS Computer Science",
    "BS Information Technology",
    "BS Software Engineering",
    "BBA"
  ].map(program => ({
    title: program,
    filter: program,
    match: p =>
      String(p.program || "").trim().toLowerCase() === program.toLowerCase()
  })),

  // Research
  ...[
    "Research Papers",
    "Past Papers",
    "Research Articles",
    "Project Reports",
    "Final Year Projects"
  ].map(program => ({
    title: program,
    filter: program,
    match: p =>
      String(p.program || "").trim().toLowerCase() === program.toLowerCase() ||
      String(p.paperType || "").trim().toLowerCase() === program.toLowerCase()
  }))
];

const visibleLibraryPapers = papers.filter(
  p => p.isPublished !== false
);


  

  return (
    <div className={`student-ref-layout ${isHome ? "student-home-gradient" : ""}`}>
      <style>{`
        .student-home-gradient { min-height:100vh; background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%); color:#f8f7ff; }
        .student-home-gradient .student-ref-sidebar { background:rgba(7,11,29,.94); border-right:1px solid rgba(255,255,255,.10); color:#f8f7ff; }
        .student-home-gradient .student-ref-brand, .student-home-gradient .student-ref-nav { color:#e9e8ff; }
        .student-home-gradient .student-ref-nav-label { color:#aaa7d0; }
        .student-home-gradient .student-ref-nav:hover, .student-home-gradient .student-ref-nav.active { background:linear-gradient(90deg,rgba(8,118,83,.42),rgba(7,92,78,.28)); color:#fff; }
        .student-home-gradient .student-ref-main { background:transparent; color:#f8f7ff; }
        .student-home-gradient .student-ref-toolbar { background:rgba(12,14,39,.58); border-bottom:1px solid rgba(255,255,255,.10); color:#fff; }
        .student-home-gradient .student-ref-toolbar h1, .student-home-gradient .student-ref-toolbar b { color:#fff; }
        .student-home-gradient .student-ref-content { padding-top:28px; }
        .student-home-hero { position:relative; overflow:hidden; display:flex; align-items:center; justify-content:space-between; gap:28px; padding:clamp(28px,5vw,58px); border:1px solid rgba(255,255,255,.15); border-radius:26px; background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%); box-shadow:0 24px 70px rgba(0,0,0,.28); }
        .student-home-hero-copy { max-width:720px; position:relative; z-index:1; }
        .student-home-kicker, .student-home-section-title>span { color:#ffd36c; font-size:11px; font-weight:800; letter-spacing:2px; }
        .student-home-hero h2 { margin:12px 0; color:#fff; font-size:clamp(32px,5vw,54px); line-height:1.08; }
        .student-home-hero p { max-width:650px; color:#e2e3ff; font-size:15px; line-height:1.8; }
        .student-home-actions { display:flex; flex-wrap:wrap; gap:12px; margin-top:24px; }
        .student-home-primary,.student-home-secondary { padding:13px 18px; border-radius:12px; cursor:pointer; font-weight:750; }
        .student-home-primary { border:0; background:linear-gradient(100deg,#ffca62,#ff7b65); color:#1b1730; }
        .student-home-secondary { border:1px solid rgba(255,255,255,.35); background:rgba(255,255,255,.08); color:#fff; }
        .student-home-hero-art { width:190px; min-width:150px; height:190px; display:flex; flex-direction:column; align-items:center; justify-content:center; border-radius:50%; border:1px solid rgba(255,255,255,.28); background:linear-gradient(112deg,rgba(8,118,83,.8),rgba(7,92,78,.72),rgba(23,43,52,.85)); box-shadow:0 0 70px rgba(236,105,175,.24); transform:rotate(9deg); }
        .student-home-hero-art span { font-size:48px; font-weight:900; color:#fff; } .student-home-hero-art b { letter-spacing:5px; color:#fff; } .student-home-hero-art i { color:#ffe08a; font-style:normal; font-weight:900; letter-spacing:4px; } .student-home-hero-art small { color:#fff; letter-spacing:3px; }
        .student-home-services { padding:34px 0 12px; }
        .student-home-section-title h2 { margin:8px 0; color:#fff; font-size:28px; } .student-home-section-title p { color:#c6c4e3; }
        .student-home-service-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; margin-top:20px; }
        .student-home-service-grid article { padding:22px; border:1px solid rgba(255,255,255,.13); border-radius:18px; background:rgba(255,255,255,.075); backdrop-filter:blur(12px); }
        .student-home-service-grid article>span { display:inline-grid; place-items:center; width:38px; height:38px; border-radius:12px; background:linear-gradient(112deg,#087653 0%,#075c4e 57%,#172b34 100%); color:#fff; font-size:20px; }
        .student-home-service-grid h3 { margin:14px 0 7px; color:#fff; } .student-home-service-grid p { margin:0; color:#c9c7e4; font-size:13px; line-height:1.65; }
        .student-home-gradient .student-ref-card, .student-home-gradient .student-ref-stat-card { background:rgba(255,255,255,.08); border:1px solid rgba(255,255,255,.13); color:#fff; }
        .student-home-gradient .student-ref-card h2, .student-home-gradient .student-ref-card h3, .student-home-gradient .student-ref-card p { color:inherit; }
        .student-home-gradient .student-ref-user small { color:#c6c4e3; }
        @media(max-width:900px){ .student-home-service-grid{grid-template-columns:repeat(2,minmax(0,1fr));} .student-home-hero-art{width:140px;height:140px;} }
        @media(max-width:620px){ .student-home-hero{padding:25px;}.student-home-hero-art{display:none}.student-home-service-grid{grid-template-columns:1fr;} }
      `}</style>
      <aside className="student-ref-sidebar">
        <button className="student-ref-brand" onClick={() => go("home")}>
          <span className="student-ref-logo">SH</span>
          <span>StudyHub | Hoor<small>LEARNING SPACE</small></span>
        </button>

       
<div className="student-ref-nav-label">MAIN MENU</div>

<button className="student-ref-nav" onClick={() => go("home")}>
  <span>⌂</span>Home
</button>

<button className="student-ref-nav" onClick={() => go("dashboard")}>
  <span>▦</span>Student Portal
</button>

<button className="student-ref-nav" onClick={() => go("papers")}>
  <span>▤</span>Browse Papers
</button>

{STUDY_CATEGORY_GROUPS.map(group => (
  <div key={group.label}>
    <button
      className="student-ref-nav"
      onClick={() =>
        setExpandedCategory(
          expandedCategory === group.label ? null : group.label
        )
      }
    >
      <span>＋</span>
      {group.label}
      <span style={{ marginLeft: "auto" }}>
        {expandedCategory === group.label ? "−" : "+"}
      </span>
    </button>

    {expandedCategory === group.label && (
      <div style={{ paddingLeft: 18 }}>
        {group.programs.map(program => (
          <button
            key={program.query}
            className="student-ref-nav"
          onClick={() => go("papers", program.query)}
          >
            <span>›</span>
            {program.label}
          </button>
        ))}
      </div>
    )}
  </div>
))}

<div className="student-ref-nav-label">STUDENT RESOURCES</div>

<button className="student-ref-nav" onClick={() => go("resource-bachelor")}>
  <span>⌘</span>Bachelor Resource Request
</button>

<button className="student-ref-nav" onClick={() => go("resource-research")}>
  <span>✧</span>Research Resource Request
</button>

<button className="student-ref-nav" onClick={() => go("home")}>
  <span>✦</span>Services
</button>

<button className="student-ref-nav" onClick={() => go("home")}>
  <span>ⓘ</span>About Us
</button>

<button className="student-ref-nav" onClick={() => go("home")}>
  <span>✉</span>Contact
</button>

<div className="student-ref-nav-label">ACCOUNT</div>

<button className="student-ref-nav" onClick={() => go("account")}>
  <span>▣</span>My Purchases
</button>

<button
  className="student-ref-nav"
  onClick={() => go("my-resource-requests")}
>
  <span>▤</span>My Resource Requests
</button>

<button className="student-ref-nav" onClick={logout}>
  <span>↗</span>Log Out
</button>

<button
  className="student-ref-nav student-admin-entry"
  onClick={() => {
    if (user?.role === "admin") {
      go("dashboard");
    } else {
      window.alert("Access restricted. Admin Dashboard is for authorized administrators only.");
      go("admin-login");
    }
  }}
>
  <span>🔒</span>Admin Dashboard
</button>

<div className="student-ref-side-promo">
  <div className="student-ref-promo-art">✦</div>
  <b>Build your study library</b>
  <p>Explore more notes and past papers for your next study session.</p>
  <button onClick={() => go("papers")}>Explore papers</button>
</div>

      </aside>

      <main className="student-ref-main">
        <header className="student-ref-toolbar">
          <div className="student-ref-heading"><span>▦</span><h1>Dashboard</h1></div>
          <div className="student-ref-user">
            <span className="student-ref-avatar">{userInitial}</span>
            <span><b>{user?.name || "Student"}</b><small>Student account</small></span>
            <button onClick={logout}>Log out</button>
          </div>
        </header>

        <div className="student-ref-content">
          {isHome && (
            <section className="student-home-hero">
              <div className="student-home-hero-copy">
                <span className="student-home-kicker">YOUR SMART STUDY SPACE</span>
                <h2>Learn smarter. Prepare stronger.</h2>
                <p>Explore trusted notes, past papers and research resources. Preview a chapter, purchase the paper you need, and unlock the complete PDF for reading and download.</p>
                <div className="student-home-actions">
                  <button className="student-home-primary" onClick={() => go("papers")}>Explore paper library <span>→</span></button>
                  {!user && <button className="student-home-secondary" onClick={() => go("register")}>Create student account</button>}
                </div>
              </div>
              <div className="student-home-hero-art" aria-hidden="true"><span>SH</span><b>STUDY</b><i>GROW</i><small>ACHIEVE</small></div>
            </section>
          )}
          {isHome && (
            <section className="student-home-services">
              <div className="student-home-section-title"><span>WHAT YOU CAN DO</span><h2>Everything you need to prepare</h2><p>Study resources and purchase tools in one place.</p></div>
              <div className="student-home-service-grid">
                <article><span>▤</span><h3>Study papers</h3><p>Browse Matric, Intermediate, University and research material.</p></article>
                <article><span>◉</span><h3>Chapter preview</h3><p>Read the first seven pages before deciding to purchase.</p></article>
                <article><span>⬇</span><h3>Secure downloads</h3><p>Approved purchases unlock the complete paper for reading and download.</p></article>
                <article><span>▣</span><h3>Purchase history</h3><p>Keep track of submitted orders and payment status.</p></article>
              </div>
            </section>
          )}
          <div className="student-ref-top-grid">
            <section className="student-ref-card student-ref-activity-card">
              <div className="student-ref-card-head">
                <div><h2>My Learning Activity</h2><p>Orders placed during the last seven days</p></div>
                <span className="student-ref-period">Last 7 days</span>
              </div>
              <div className="student-ref-chart-area">
                <svg viewBox="0 0 620 205" preserveAspectRatio="none" role="img" aria-label="Your order activity for the last seven days">
                  <defs><linearGradient id="studentActivityFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#089a70" stopOpacity=".23"/><stop offset="100%" stopColor="#089a70" stopOpacity="0"/></linearGradient></defs>
                  {[35, 80, 125, 170].map(y => <line key={y} x1="8" x2="612" y1={y} y2={y} stroke="#edf2ef" strokeDasharray="4 6" />)}
                  <path d={activityPaths.area} fill="url(#studentActivityFill)" />
                  <path d={activityPaths.line} fill="none" stroke="#079b71" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="student-ref-chart-days">{week.map(day => <span key={day.date.toISOString()}>{day.label}</span>)}</div>
              </div>
              {!orders.length && <p className="student-ref-chart-empty">Your activity will appear here after you place an order.</p>}
            </section>

            <section className="student-ref-card student-ref-calendar-card">
              <div className="student-ref-card-head"><h2>{today.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2><span className="student-ref-calendar-mark">Today</span></div>
              <div className="student-ref-calendar-grid">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => <b key={day}>{day}</b>)}
                {calendarCells.map((day, index) => (
                  <span key={index} className={day === today.getDate() ? "today" : day ? "" : "blank"}>{day || ""}</span>
                ))}
              </div>
            </section>
          </div>

          <div className="student-ref-bottom-grid">
            <section className="student-ref-card student-ref-progress-card">
              <div className="student-ref-card-head"><div><h2>Progress Statistics</h2><p>Your purchase and payment overview</p></div></div>
              <div className="student-ref-progress-summary"><div><span>Total paid orders</span><b>{paidPercent}%</b><small>{paidOrders.length} of {orders.length} orders completed</small></div><div className="student-ref-progress-ring" style={{ background: `conic-gradient(#079b71 ${paidPercent * 3.6}deg, #e9f0ed 0deg)` }}><span>{paidPercent}%</span></div></div>
              <div className="student-ref-progress-track"><span style={{ width: `${paidPercent}%` }} /></div>
              <div className="student-ref-progress-items">
                <div className="student-ref-progress-item paid"><span className="student-ref-progress-icon">↗</span><div><b>{paidOrders.length}</b><small>Paid</small></div><span className="student-ref-progress-status">Completed</span></div>
                <div className="student-ref-progress-item pending"><span className="student-ref-progress-icon">◷</span><div><b>{pendingOrders.length}</b><small>Pending</small></div><span className="student-ref-progress-status">In progress</span></div>
                {rejectedOrders.length > 0 && <div className="student-ref-progress-item rejected"><span className="student-ref-progress-icon">!</span><div><b>{rejectedOrders.length}</b><small>Rejected</small></div><span className="student-ref-progress-status">Needs review</span></div>}
              </div>
            </section>

            <section className="student-ref-card student-ref-recent-card">
              <div className="student-ref-card-head"><div><h2>Recent Purchases</h2><p>Your latest paper orders</p></div><button onClick={() => go("account")}>View all</button></div>
              <div className="student-ref-purchase-list">
                {orders.slice(0, 4).map(order => (
                  <div className="student-ref-purchase" key={order._id}>
                    <span className="student-ref-purchase-icon">PDF</span>
                    <div className="student-ref-purchase-copy"><b>{order.paper?.title || "Paper"}</b><small>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "Purchase"}</small></div>
                    <div className="student-ref-purchase-action"><span className={`pill ${order.status === "paid" ? "green" : order.status === "rejected" ? "red" : "yellow"}`}>{order.status}</span>
                      {order.status === "paid" && order.paper?._id && <button onClick={() => downloadPaper(order.paper._id, order.paper.title).catch(error => setNotice(error.message))}>Download</button>}
                    </div>
                  </div>
                ))}
                {!orders.length && <Empty text="Your purchases will appear here." />}
              </div>
            </section>
          </div>

         
<section className="student-ref-card student-ref-library-card">
  <div className="student-ref-card-head">
    <div>
      <h2>My Library</h2>
      <p>Explore all available papers by class and program.</p>
    </div>
    <button onClick={() => go("papers")}>
      Browse all papers →
    </button>
  </div>

  <div className="student-library-groups">
    {libraryGroups.map(group => {
      const groupPapers = visibleLibraryPapers.filter(group.match);

      return (
        <section
          className="student-library-group"
          key={group.title}
        >
          <div className="student-library-group-heading">
            <div>
              <h3>{group.title}</h3>
              <small>
                {groupPapers.length} papers available
              </small>
            </div>
            <button onClick={() => go("papers", group.filter)}></button>
          </div>

          {groupPapers.length > 0 ? (
            <div className="paper-grid student-ref-paper-grid">
              {groupPapers.map(paper => (
                <PaperCard
                  key={paper._id}
                  paper={paper}
                  onPreview={() => openPaperPreview(paper)}
                  onBuy={() => handleBuy(paper)}
                />
              ))}
            </div>
          ) : (
            <p className="student-library-empty">
              No papers available in this section yet.
            </p>
          )}
        </section>
      );
    })}

    {visibleLibraryPapers.filter(
      paper => !libraryGroups.some(group => group.match(paper))
    ).length > 0 && (
      <section className="student-library-group">
        <div className="student-library-group-heading">
          <h3>Other Study Resources</h3>
        </div>

        <div className="paper-grid student-ref-paper-grid">
          {visibleLibraryPapers
            .filter(
              paper => !libraryGroups.some(group => group.match(paper))
            )
            .map(paper => (
              <PaperCard
                key={paper._id}
                paper={paper}
                onPreview={() => openPaperPreview(paper)}
                onBuy={() => handleBuy(paper)}
              />
            ))}
        </div>
      </section>
    )}
  </div>

  {!visibleLibraryPapers.length && (
    <Empty text="No published papers are available right now." />
  )}
</section>

        </div>
      </main>
    </div>
  );
}

/* ADMIN LOGIN */

function AdminLogin({ onSuccess }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(form)
      });

      if (data?.user?.role !== "admin") {
        throw new Error(
          "This account does not have administrator access."
        );
      }

      onSuccess(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">AUTHORIZED ACCESS</span>
        <h1>Admin Login</h1>

        <p>Sign in using your administrator account.</p>

        <label>
          Admin email
          <input
            type="email"
            required
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn full" disabled={loading}>
          {loading ? "Verifying..." : "Access Admin Dashboard"}
        </button>
      </form>
    </div>
  );
}

/* PAGE HEADING */

function PageHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}

/* STATISTICS */

function Stat({ label, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <i>{icon}</i>
      </div>

      <strong>{value}</strong>
      <small>Overview</small>
    </div>
  );
}

/* PANEL */

function Panel({ title, action, children }) {
  return (
    <section className="panel">
      {(title || action) && (
        <div className="panel-head">
          {title && <h3>{title}</h3>}
          {action}
        </div>
      )}

      {children}
    </section>
  );
}

/* PAPER CARD */

function PaperCard({ paper, onBuy, onPreview }) {
  return (
    <article className="paper-card">
      <div className="paper-cover">
        <span className="pdf-tag">PDF DOCUMENT</span>

        <div className="cover-sheet">
          <div className="cover-logo">SH</div>
          <div className="cover-lines" />
          <div className="cover-lines small-line" />
          <div className="cover-lines" />
          <div className="cover-lines small-line" />
        </div>

        <span className="cover-category">{paper.category}</span>
      </div>

      <div className="paper-info">
        <span className="category-label">
          {paper.category}
          {paper.year ? ` · ${paper.year}` : ""}
        </span>

        <h3>{paper.title}</h3>

        <p>
          {paper.description ||
            paper.subject ||
            "Digital exam paper in PDF format."}
        </p>

        <div className="paper-bottom">
          <b>{money(paper.price)}</b>

          <div className="paper-actions">
            <button
              type="button"
              className="btn outline small"
              onClick={onPreview}
            >
              View Full Paper
            </button>

            <button
              type="button"
              className="btn small"
              onClick={onBuy}
            >
              Purchase →
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* EMPTY STATE */

function Empty({ text }) {
  return (
    <div className="empty-state">
      <div>⌕</div>
      <b>{text}</b>
    </div>
  );
}



/* AUTHENTICATION FORM */

function AuthForm({ mode, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
  });

  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  // ========================================
  // PASSWORD STRENGTH
  // ========================================

  const password = form.password;

  const passwordStrength = (() => {
    if (!password) return "";

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return "Weak";
    if (score <= 4) return "Medium";
    return "Strong";
  })();

  
  // ========================================
  // SUBMIT LOGIN / REGISTRATION
  // ========================================

  async function submit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      mode === "register" &&
      form.password !== form.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    if (
      mode === "register" &&
      form.password.length < 8
    ) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...submitData } = form;

      const data = await api(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(submitData)
      });

      if (mode === "register") {
        setVerificationEmail(
          data.email || form.email.trim().toLowerCase()
        );

        setVerificationStep(true);
        setVerificationCode("");

        setSuccess(
          "A 6-digit verification code has been sent to your email. Please check your inbox."
        );

        return;
      }

      onSuccess(data);

    } catch (e) {
      const message = e.message || "Something went wrong.";

      if (
        mode === "login" &&
        (
          message.toLowerCase().includes("verify your email") ||
          message.toLowerCase().includes("verification code")
        )
      ) {
        setVerificationEmail(form.email.trim().toLowerCase());
        setVerificationStep(true);

        setError(
          "Your email is not verified. Enter your verification code or request a new one."
        );
      } else {
        setError(message);
      }

    } finally {
      setLoading(false);
    }
  }

  // ========================================
  // VERIFY EMAIL CODE
  // ========================================

  async function verifyCode(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(verificationCode)) {
      setError("Please enter a valid 6-digit code.");
      return;
    }

    setLoading(true);

    try {
      const data = await api("/auth/verify-code", {
        method: "POST",
        body: JSON.stringify({
          email: verificationEmail,
          code: verificationCode
        })
      });

      if (!data?.token || !data?.user) {
        throw new Error(
          "Email verified, but automatic login failed. Please log in."
        );
      }

      onSuccess(data);

    } catch (e) {
      setError(e.message || "Verification failed.");

    } finally {
      setLoading(false);
    }
  }

  // ========================================
  // RESEND VERIFICATION CODE
  // ========================================

  async function resendCode() {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({
          email: verificationEmail
        })
      });

      setSuccess(
        "If your account is unverified and resend is available, a verification code will be sent."
      );

    } catch (e) {
      setError(e.message || "Unable to resend verification code.");

    } finally {
      setLoading(false);
    }
  }

  // ========================================
  // EMAIL VERIFICATION SCREEN
  // ========================================

  if (verificationStep) {
    return (
      <div className="auth-wrap">
        <form className="auth-card" onSubmit={verifyCode}>
          <span className="eyebrow">STUDENT PORTAL</span>

          <h1>Verify your email</h1>

          <p>
            We have sent a 6-digit verification code to:
          </p>

          <strong>{verificationEmail}</strong>

          <p style={{ marginTop: 15 }}>
            Only an active email address that you can access
            on your device is accepted.
          </p>

          <label>
            Verification code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter 6-digit code"
              maxLength={6}
              required
              value={verificationCode}
              onChange={e =>
                setVerificationCode(
                  e.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
            />
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p
              style={{
                color: "#15803d",
                background: "#dcfce7",
                padding: "12px",
                borderRadius: "8px",
                fontSize: "14px"
              }}
              role="status"
            >
              {success}
            </p>
          )}

          <button
            className="btn full"
            type="submit"
            disabled={loading || verificationCode.length !== 6}
          >
            {loading ? "Verifying..." : "Verify Email & Continue"}
          </button>

          <button
            className="btn outline full"
            type="button"
            disabled={loading}
            style={{ marginTop: 12 }}
            onClick={resendCode}
          >
            Resend Verification Code
          </button>

          <button
            className="btn outline full"
            type="button"
            disabled={loading}
            style={{ marginTop: 12 }}
            onClick={() => {
              setVerificationStep(false);
              setVerificationCode("");
              setError("");
              setSuccess("");
            }}
          >
            Back to {mode === "register" ? "Registration" : "Login"}
          </button>
        </form>
      </div>
    );
  }

  // ========================================
  // LOGIN / REGISTRATION SCREEN
  // ========================================

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">STUDENT PORTAL</span>

        <h1>
          {mode === "login"
            ? "Welcome back"
            : "Create your account"}
        </h1>

        <p>
          {mode === "login"
            ? "Log in to access your purchased papers."
            : "Register using an active email address that you can access on your device."}
        </p>

        {mode === "register" && (
          <>
            <label>
              Full name
              <input
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label>
              Mobile number
              <input
                type="tel"
                autoComplete="tel"
                required
                placeholder="03XXXXXXXXX"
                value={form.phone}
                onChange={e =>
                  setForm({ ...form, phone: e.target.value })
                }
              />
            </label>
          </>
        )}

        <label>
          Email address
          <input
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </label>

        <label>
          Password
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={
                mode === "login"
                  ? "current-password"
                  : "new-password"
              }
              minLength={8}
              required
              value={form.password}
              style={{ paddingRight: "45px" }}
              onChange={e =>
                setForm({
                  ...form,
                  password: e.target.value,
                  ...(mode === "register" &&
                    form.confirmPassword === form.password
                    ? { confirmPassword: e.target.value }
                    : {})
                })
              }
            />

            {form.password && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: "18px"
                }}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            )}
          </div>
        </label>

        {mode === "register" && form.password && (
          <div style={{ marginTop: 10, marginBottom: 12 }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "13px",
              marginBottom: 6
            }}>
              <span>Password strength</span>
              <strong>{passwordStrength}</strong>
            </div>

            <div style={{
              height: 6,
              background: "#e5e7eb",
              borderRadius: 10,
              overflow: "hidden"
            }}>
              <div style={{
                height: "100%",
                width:
                  passwordStrength === "Strong" ? "100%" :
                  passwordStrength === "Medium" ? "60%" : "25%",
                background:
                  passwordStrength === "Strong" ? "#16a34a" :
                  passwordStrength === "Medium" ? "#eab308" : "#dc2626"
              }} />
            </div>
          </div>
        )}
 
        {mode === "register" && (
          <label style={{ marginTop: 15 }}>
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={form.confirmPassword}
              onChange={e =>
                setForm({
                  ...form,
                  confirmPassword: e.target.value
                })
              }
            />
          </label>
        )}

        
        
         

        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button
            type="button"
            className="btn outline"
            style={{ flex: 1 }}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "Hide Password" : "Show Password"}
          </button>

          
        </div>

        {mode === "register" && (
          <label style={{ marginTop: 15 }}>
            Confirm password
            <input
            type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={form.confirmPassword}
              onChange={e =>
                setForm({
                  ...form,
                  confirmPassword: e.target.value
                })
              }
            />
          </label>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p
            style={{
              color: "#15803d",
              background: "#dcfce7",
              padding: "12px",
              borderRadius: "8px",
              fontSize: "14px"
            }}
            role="status"
          >
            {success}
          </p>
        )}

        <button
          className="btn full"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Log in"
            : "Create account"}
        </button>
      </form>
    </div>
  );
}


/* UPLOAD FORM */

function UploadForm({
  onDone,
  papers = [],
  initialPaperId = ""
}) {
  const initial = {
    title: "",
    category: "Notes",
    educationLevel: "Matric",
    className: "",
    program: "",
    boardUniversity: "",
    semester: "",
    paperType: "Notes",
    examType: "",
    subject: "",
    year: "",
    language: "English",
    price: "0",
    previewStartPage: "1",
    previewEndPage: "1",
    description: "",
    tags: "",
    metaTitle: "",
    metaDescription: "",
    keywords: ""
  };

  const [form, setForm] = useState(initial);
  const [uploadMode, setUploadMode] = useState("new");
  const [selectedPaperId, setSelectedPaperId] = useState("");
  useEffect(() => {
  if (initialPaperId) {
    setUploadMode("existing");
    setSelectedPaperId(initialPaperId);
  }
}, [initialPaperId]);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const availablePapers = papers.filter(p => !p.isDeleted);

  const selectedPaper = availablePapers.find(
    p => p._id === selectedPaperId
  );

  const field = (name, value) =>
    setForm(old => ({
      ...old,
      [name]: value
    }));

  async function submit(e) {
    e.preventDefault();

    if (uploadMode === "existing" && !selectedPaperId) {
      setError("Please select an existing paper.");
      return;
    }

    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("PDF must be 20 MB or smaller.");
      return;
    }

    if (
      Number(form.previewStartPage) < 1 ||
      Number(form.previewEndPage) < Number(form.previewStartPage)
    ) {
      setError("Please enter valid free preview page numbers.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const signed = await api("/papers/upload-url", {
        method: "POST",
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          contentType: "application/pdf"
        })
      });

      await uploadSignedFile(
        "studyhub-pdfs",
        signed.storagePath,
        signed.token,
        file
      );

      const payload = {
        ...form,
        storageName: signed.storagePath,
        fileName: file.name,
        fileSize: file.size
      };

      if (uploadMode === "existing") {
        await api(`/papers/${selectedPaperId}/versions`, {
          method: "POST",
          body: JSON.stringify(payload)
        });
      } else {
        await api("/papers", {
          method: "POST",
          body: JSON.stringify(payload)
        });
      }

      setForm(initial);
      setFile(null);
      setSelectedPaperId("");
      setUploadMode("new");

      onDone(
        uploadMode === "existing"
          ? "New PDF version uploaded successfully."
          : "PDF resource uploaded successfully."
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Panel>
      <form className="upload-form" onSubmit={submit}>
        <div className="form-grid">

          <label className="wide">
            Upload type *
            <select
              value={uploadMode}
              onChange={e => {
                setUploadMode(e.target.value);
                setSelectedPaperId("");
                setError("");
              }}
            >
              <option value="new">Create a new paper</option>
              <option value="existing">
                Upload a new version of an existing paper
              </option>
            </select>
          </label>

          {uploadMode === "existing" && (
            <>
              <label className="wide">
                Select existing paper *
                <select
                  required
                  value={selectedPaperId}
                  onChange={e => setSelectedPaperId(e.target.value)}
                >
                  <option value="">Choose a paper</option>

                  {availablePapers.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.title}
                      {p.currentVersion?.versionNumber
                        ? ` — Version ${p.currentVersion.versionNumber}`
                        : ""}
                    </option>
                  ))}
                </select>
              </label>

              {selectedPaper && (
                <div className="wide">
                  <p>
                    <b>Selected:</b> {selectedPaper.title}
                  </p>
                  <small>
                    Current version:{" "}
                    {selectedPaper.currentVersion?.versionNumber || "Not migrated yet"}
                  </small>
                  <p>
                    <small>
                      A different PDF will become a new version.
                      Previous buyers will retain access only to their purchased version.
                    </small>
                  </p>
                </div>
              )}
            </>
          )}

          <label>
            Resource title *
            <input
              required
              value={form.title}
              onChange={e => field("title", e.target.value)}
              placeholder="e.g. Matric Biology Complete Notes"
            />
          </label>

          <label>
            Library category *
            <select
              value={form.category}
              onChange={e => field("category", e.target.value)}
            >
              {[
                "Matric Notes",
                "Intermediate Notes",
                "Past Papers",
                "Research Papers",
                "University Notes",
                "Medical",
                "Nursing",
                "IT & Computer Science",
                "Pharmacy",
                "Business",
                "General"
              ].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Education level *
            <select
              value={form.educationLevel}
              onChange={e => field("educationLevel", e.target.value)}
            >
              {[
                "Matric",
                "Intermediate",
                "Undergraduate",
                "Postgraduate",
                "MPhil / MS",
                "PhD",
                "Professional",
                "General"
              ].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Resource type *
            <select
              value={form.paperType}
              onChange={e => field("paperType", e.target.value)}
            >
              {[
                "Notes",
                "Past Paper",
                "Guess Paper",
                "Research Paper",
                "Assignment",
                "Thesis",
                "Lab Manual",
                "Lecture Slides",
                "Solved Exercises",
                "Study Guide",
                "Book / Reference"
              ].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Class / Grade
            <input
              value={form.className}
              onChange={e => field("className", e.target.value)}
              placeholder="9th, 10th, 11th, 12th"
            />
          </label>

          <label>
            Program / Degree
            <input
              value={form.program}
              onChange={e => field("program", e.target.value)}
              placeholder="FSc Pre-Medical, BSCS, BBA..."
            />
          </label>

          <label>
            Board / University
            <input
              value={form.boardUniversity}
              onChange={e => field("boardUniversity", e.target.value)}
              placeholder="BISE Lahore, Punjab University..."
            />
          </label>

          <label>
            Semester / Part
            <input
              value={form.semester}
              onChange={e => field("semester", e.target.value)}
              placeholder="1st semester, Part-II..."
            />
          </label>

          <label>
            Subject *
            <input
              required
              value={form.subject}
              onChange={e => field("subject", e.target.value)}
              placeholder="Biology, Physics, Computer Science..."
            />
          </label>

          <label>
            Exam type
            <input
              value={form.examType}
              onChange={e => field("examType", e.target.value)}
              placeholder="Annual, Supplementary, Midterm..."
            />
          </label>

          <label>
            Academic year
            <input
              type="number"
              value={form.year}
              onChange={e => field("year", e.target.value)}
              placeholder="2026"
            />
          </label>

          <label>
            Language
            <select
              value={form.language}
              onChange={e => field("language", e.target.value)}
            >
              {["English", "Urdu", "English & Urdu", "Other"].map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Price (PKR) *
            <input
              type="number"
              min="0"
              step="1"
              required
              value={form.price}
              onChange={e => field("price", e.target.value)}
            />
          </label>

          <label>
            Free chapter starting page *
            <input
              type="number"
              min="1"
              required
              value={form.previewStartPage}
              onChange={e => field("previewStartPage", e.target.value)}
            />
          </label>

          <label>
            Free chapter ending page *
            <input
              type="number"
              min="1"
              required
              value={form.previewEndPage}
              onChange={e => field("previewEndPage", e.target.value)}
            />
          </label>

          <label className="wide">
            Description
            <textarea
              rows="3"
              value={form.description}
              onChange={e => field("description", e.target.value)}
              placeholder="Describe the resource."
            />
          </label>

          <label className="wide">
            Tags (comma separated)
            <input
              value={form.tags}
              onChange={e => field("tags", e.target.value)}
              placeholder="matric, biology, class 10"
            />
          </label>

          <label>
            SEO meta title
            <input
              maxLength="70"
              value={form.metaTitle}
              onChange={e => field("metaTitle", e.target.value)}
            />
          </label>

          <label>
            SEO keywords
            <input
              value={form.keywords}
              onChange={e => field("keywords", e.target.value)}
            />
          </label>

          <label className="wide">
            SEO meta description
            <textarea
              rows="2"
              maxLength="170"
              value={form.metaDescription}
              onChange={e => field("metaDescription", e.target.value)}
            />
          </label>

          <label className="wide file-drop">
            <span className="file-icon">↑</span>

            <b>
              {file ? file.name : "Choose PDF resource *"}
            </b>

            <small>PDF only · Maximum file size 20 MB</small>

            <input
              type="file"
              accept="application/pdf,.pdf"
              required
              onChange={e => setFile(e.target.files[0] || null)}
            />
          </label>
        </div>

        {error && <p className="error">{error}</p>}

        <button className="btn" disabled={loading}>
          {loading
            ? "Uploading..."
            : uploadMode === "existing"
              ? "Upload New PDF Version"
              : "Upload PDF Resource"}
        </button>
      </form>
    </Panel>
  );
}

/* ADMIN ORDERS TABLE */

function OrdersTable({ orders, onReview }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Student Details</th>
            <th>Paper / Purchased Version</th>
            <th>Payment Details</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Review</th>
          </tr>
        </thead>

        <tbody>
          {orders.map(o => (
            <tr key={o._id}>
              {/* STUDENT DETAILS */}
              <td>
                <b>
                  {o.student?.name ||
                    o.studentSnapshot?.name ||
                    "Deleted Student"}
                </b>

                <small>
                  {o.student?.email ||
                    o.studentSnapshot?.email ||
                    "No email available"}
                </small>

                <small>
                  {o.student?.phone ||
                    o.studentSnapshot?.phone ||
                    "No phone available"}
                </small>
              </td>

              {/* PAPER AND PURCHASED VERSION */}
              <td>
                <b>
                  {o.paper?.title ||
                    o.paperSnapshot?.title ||
                    "Deleted paper"}
                </b>

                <small>
                  PDF: {o.paperVersion?.fileName ||
                    o.purchasedFileName ||
                    o.paperSnapshot?.fileName ||
                    "Previous PDF"}
                </small>

                <small>
                  Version: {o.paperVersion?.versionNumber
                    ? `v${o.paperVersion.versionNumber}`
                    : "Legacy version"}
                </small>
              </td>

              {/* PAYMENT DETAILS */}
              <td>
                {o.method}

                <small>
                  Transaction ID: {o.transactionReference ||
                    "Not supplied"}
                </small>

                <small>
                  Payment date: {o.paymentDate
                    ? new Date(o.paymentDate).toLocaleDateString()
                    : "Not available"}
                </small>

                {o.proofUrl ? (
                  <a
                    className="text-btn"
                    href={o.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View payment screenshot
                  </a>
                ) : (
                  <small>No screenshot</small>
                )}
              </td>

              {/* AMOUNT */}
              <td>{money(o.amount)}</td>

              {/* STATUS */}
              <td>
                <span
                  className={`pill ${
                    o.status === "paid"
                      ? "green"
                      : o.status === "rejected"
                      ? "red"
                      : "yellow"
                  }`}
                >
                  {o.status}
                </span>
              </td>

              {/* REVIEW */}
              <td>
                {o.status === "pending" ? (
                  <>
                    <button
                      className="text-btn"
                      onClick={() => onReview(o._id, "paid")}
                    >
                      Approve
                    </button>

                    <button
                      className="text-btn danger-text"
                      onClick={() => onReview(o._id, "rejected")}
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!orders.length && (
        <Empty text="No orders to show yet." />
      )}
    </div>
  );
}


/* EDIT PAPER */

async function editPaper(p, refresh, setNotice) {
  const title = prompt("Paper title", p.title);

  if (title === null) return;

  const price = prompt("Price in PKR", p.price);

  if (price === null) return;

  if (
    !title.trim() ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    setNotice("Enter a valid title and price.");
    return;
  }

  try {
    await api(`/papers/${p._id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title,
        price: Number(price)
      })
    });

    await refresh();

    setNotice("Paper updated.");
  } catch (e) {
    setNotice(e.message);
  }
}

/* PUBLISH / HIDE PAPER */

async function togglePaperVisibility(p, refresh, setNotice) {
  const nextPublished = !p.isPublished;
  const action = nextPublished ? "publish" : "hide";

  if (!confirm(`Are you sure you want to ${action} this paper?`)) return;

  try {
    await api(`/papers/${p._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isPublished: nextPublished })
    });

    await refresh();
    setNotice(nextPublished
      ? "Paper published. Students can now see it in the Papers section."
      : "Paper hidden from students.");
  } catch (e) {
    setNotice(e.message || `Could not ${action} paper.`);
  }
}



/* DELETE PAPER */

async function deletePaper(id, refresh, setNotice) {
  if (!confirm("Are you sure you want to delete this paper?")) return;

  try {
    await api(`/papers/${id}`, {
      method: "DELETE"
    });

    await refresh();

    setNotice("Paper deleted successfully.");
  } catch (e) {
    if (e.message.includes("completed purchases")) {
      setNotice(
        "This paper has completed purchases. Please use Hide instead of Delete."
      );
    } else {
      setNotice(e.message || "Unable to delete paper.");
    }
  }
}

/* PURCHASE PAPER */

function buyPaper(p, user, go, setNotice, setCheckoutPaper) {
  if (!user) {
    setNotice(
      "Please log in or create a student account to purchase."
    );

    go("login");
    return;
  }

  if (user.role === "admin") {
    setNotice("Admin accounts do not purchase papers.");
    return;
  }

  setCheckoutPaper(p);
  go("checkout");
}


/* CHECKOUT MODAL */

function CheckoutModal({ paper, onClose, onDone }) {
  const [reference, setReference] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [proof, setProof] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!paper) return null;

  // Get today's date in the user's local timezone
  const now = new Date();
  const today =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  async function submit(e) {
    e.preventDefault();

    if (!reference.trim()) {
      setError("Please enter your Easypaisa Transaction ID.");
      return;
    }

    if (!paymentDate) {
      setError("Please select your payment date.");
      return;
    }

    if (paymentDate > today) {
      setError("Payment date cannot be in the future.");
      return;
    }

    if (!proof) {
      setError("Please upload your Easypaisa payment screenshot.");
      return;
    }

    if (!/^image\/(png|jpeg|webp)$/.test(proof.type)) {
      setError("Please choose a JPG, PNG or WEBP screenshot.");
      return;
    }

    if (proof.size > 5 * 1024 * 1024) {
      setError("Screenshot must be 5 MB or smaller.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const signed = await api("/orders/proof-upload-url", {
        method: "POST",
        body: JSON.stringify({
          fileName: proof.name,
          fileSize: proof.size,
          contentType: proof.type
        })
      });

      await uploadSignedFile(
        "studyhub-pdfs",
        signed.proofPath,
        signed.token,
        proof
      );

      await api("/orders", {
        method: "POST",
        body: JSON.stringify({
          paperId: paper._id,
          method: "Easypaisa",
          proofFile: signed.proofPath,
          transactionReference: reference.trim(),
          paymentDate
        })
      });

      onDone(
        "Payment screenshot submitted. Your order is pending admin verification. Download will unlock after approval."
      );

    } catch (err) {
      setError(err.message || "Unable to submit payment proof.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <form className="checkout-modal" onSubmit={submit}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
        >
          ×
        </button>

        <span className="eyebrow">EASYPAISA PAYMENT</span>

        <h2>Complete your purchase</h2>

        <div className="checkout-item">
          <b>{paper.title}</b>
          <strong>{money(paper.price)}</strong>
        </div>

        <div className="payment-instructions">
          <b>Send payment to Easypaisa</b>

          <p>
            Transfer the exact amount shown above, then upload
            a clear screenshot of the successful payment.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              padding: "14px",
              background: "#effaf5",
              borderRadius: 12,
              marginTop: 12
            }}
          >
             
            <span>
              <small>Account number</small>
              <strong
                style={{
                  display: "block",
                  fontSize: 22,
                  letterSpacing: 1
                }}
              >
                03197090270 
              </strong>
            </span>

            <button
              type="button"
              className="btn outline small"
              onClick={() =>
                navigator.clipboard?.writeText("03197090270")
              }
            >
              Copy number
            </button>
            <span>
              <small>Name</small>
              <strong
                style={{
                  display: "block",
                  fontSize: 16,
                  letterSpacing: 1
                }}
              >
                Hira Javaid
              </strong>
            </span>
          </div>

          <small>
            Please verify the recipient details in Easypaisa
            before sending. Never share your PIN or OTP.
          </small>
        </div>

        <label>
          Payment screenshot *
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required
            onChange={e =>
              setProof(e.target.files?.[0] || null)
            }
          />
        </label>

        <small>JPG, PNG or WEBP · Maximum 5 MB</small>

        <label>
          Transaction ID *
          <input
            type="text"
            value={reference}
            onChange={e => setReference(e.target.value)}
            placeholder="Enter your Easypaisa Transaction ID"
            required
          />
        </label>

        <label>
          Payment Date *
          <input
            type="date"
            value={paymentDate}
            onChange={e => setPaymentDate(e.target.value)}
            max={today}
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn full" disabled={loading}>
          {loading
            ? "Uploading proof..."
            : `Submit payment proof · ${money(paper.price)}`}
        </button>

        <p className="fine-print">
          Your order stays pending until the administrator
          verifies the screenshot and approves the payment.
          The download button appears in My Purchases after
          approval. Do not share your Easypaisa PIN or OTP.
        </p>
      </form>
    </div>
  );
}



export default App;
