const body = document.body;
const header = document.getElementById("siteHeader");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");
const nav = document.getElementById("nav");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelectorAll(".nav a");
const form = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const glow = document.querySelector(".cursor-glow");

// Theme
const savedTheme = localStorage.getItem("site-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  body.setAttribute("data-theme", savedTheme);
}
updateThemeButton();

themeToggle.addEventListener("click", () => {
  const current = body.getAttribute("data-theme") === "light" ? "light" : "dark";
  const next = current === "dark" ? "light" : "dark";
  body.setAttribute("data-theme", next);
  localStorage.setItem("site-theme", next);
  updateThemeButton();
});

function updateThemeButton() {
  const dark = body.getAttribute("data-theme") !== "light";
  themeIcon.textContent = dark ? "☼" : "☾";
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
}

// Mobile navigation
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Header + active section
const sections = [...document.querySelectorAll("main section[id]")];
function onScroll() {
  header.classList.toggle("scrolled", window.scrollY > 12);

  let current = "";
  for (const section of sections) {
    if (window.scrollY >= section.offsetTop - 170) current = section.id;
  }
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Cursor glow on capable pointer devices
window.addEventListener("pointermove", (event) => {
  if (!glow || event.pointerType !== "mouse") return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

// Scroll reveal
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

// Contact form
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "Sending…";

  try {
    const response = await fetch(form.action, {
      method: form.method,
      body: new FormData(form),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) throw new Error("Request failed");

    form.reset();
    formStatus.textContent = "Thanks — your message was sent successfully.";
  } catch (error) {
    formStatus.textContent = "Something went wrong. Please try again later.";
  }
});


/* =========================
   AI CHAT ASSISTANT
   ========================= */
const chatLauncher = document.getElementById("chatLauncher");
const chatWidget = document.getElementById("chatWidget");
const chatClose = document.getElementById("chatClose");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatSuggestions = document.getElementById("chatSuggestions");

const chatHistory = [];

function toggleChat(open) {
  chatWidget.classList.toggle("open", open);
  chatWidget.setAttribute("aria-hidden", String(!open));
  chatLauncher.setAttribute("aria-expanded", String(open));
  if (open) setTimeout(() => chatInput.focus(), 100);
}
chatLauncher.addEventListener("click", () => toggleChat(!chatWidget.classList.contains("open")));
chatClose.addEventListener("click", () => toggleChat(false));

function addChatMessage(text, role = "bot") {
  const wrapper = document.createElement("div");
  wrapper.className = `chat-message ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble";
  bubble.textContent = text;
  wrapper.appendChild(bubble);
  chatMessages.appendChild(wrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return wrapper;
}

function addTyping() {
  const wrapper = document.createElement("div");
  wrapper.className = "chat-message bot chat-typing";
  wrapper.innerHTML = '<div class="chat-bubble"><span></span><span></span><span></span></div>';
  chatMessages.appendChild(wrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return wrapper;
}

function portfolioFallback(message) {
  const q = message.toLowerCase().trim();
  const randomResponse = (responses) => responses[Math.floor(Math.random() * responses.length)];

  if (/^(hi|hello|hey|hiya|howdy|good morning|good afternoon|good evening)/.test(q)) {
    return randomResponse([
      "Hey! 👋 I'm Deerendra's portfolio assistant. What would you like to know?",
      "Hi there! I can tell you about Deerendra's experience, projects, skills, or background.",
      "Hello! 👋 Ask me anything about Deerendra's work or technical background."
    ]);
  }

  if (q.includes("who is deerendra") || q.includes("who is he") || q.includes("tell me about deerendra") || q.includes("about deerendra") || q.includes("what does deerendra do") || q.includes("what does he do")) {
    return "Deerendra Basnet is a Software Developer with experience in full-stack development, APIs, databases, and enterprise software systems. He has worked at Nationwide and CGI and has experience with both front-end and back-end technologies.";
  }

  if (q.includes("where is he from") || q.includes("where is deerendra from") || q.includes("where does he live") || q.includes("where does deerendra live") || q.includes("hometown") || q.includes("location")) {
    return randomResponse([
      "I don't have Deerendra's hometown or location information on this portfolio.",
      "That detail isn't included in Deerendra's portfolio yet.",
      "I don't have enough information to answer that accurately. I don't want to guess."
    ]);
  }

  if (q.includes("how old is he") || q.includes("how old is deerendra") || q.includes("age") || q.includes("birthday") || q.includes("date of birth")) {
    return "I don't have Deerendra's age or date of birth information on this portfolio.";
  }

  if (q.includes("nationwide") || q.includes("current job") || q.includes("current role") || q.includes("current company")) {
    return "Deerendra currently works as a Software Developer at Nationwide. His work includes remediating hardcoded credentials across 500+ mainframe JCL jobs, building Exchange Authorization functionality, implementing transaction validations, and supporting mainframe-integrated policy maintenance.";
  }

  if (q.includes("cgi") || q.includes("previous company") || q.includes("previous job")) {
    return "At CGI, Deerendra developed software to automate manual loan processing, designed RESTful APIs using C# and .NET Core, supported third-party integrations, presented software demos, and worked in an Agile SAFe environment.";
  }

  if (q.includes("experience") || q.includes("work history") || q.includes("career") || q.includes("worked")) {
    return "Deerendra has worked as a Software Developer at Nationwide and CGI. His experience covers enterprise applications, REST APIs, automation, mainframe-integrated systems, business requirements, software testing, and Agile development.";
  }

  if (q.includes("technology") || q.includes("technologies") || q.includes("tech stack") || q.includes("tech") || q.includes("technical skills") || q.includes("programming languages") || q.includes("languages") || q.includes("what does he use") || q.includes("what technologies")) {
    return "Deerendra works with C#, .NET, Java, JavaScript, Angular, HTML, CSS, and SQL Server. He also uses Git, BitBucket, Azure DevOps, UrbanCode Deploy, MS Test, Visual Studio, and VS Code.";
  }

  if (q.includes("c#") || q.includes("c sharp") || q.includes("dotnet") || q.includes(".net")) {
    return "Yes. C# and .NET are among Deerendra's core technologies. He has used C#/.NET Core to design and optimize RESTful APIs and build enterprise software.";
  }

  if (q.includes("javascript") || q.includes("angular") || q.includes("frontend") || q.includes("front end")) {
    return "Deerendra's listed front-end technologies include HTML, CSS, JavaScript, and Angular.";
  }

  if (q.includes("database") || q.includes("sql") || q.includes("sql server") || q.includes("data")) {
    return "Deerendra has experience with SQL Server and database-related development. His portfolio also lists E/R diagrams and enterprise data workflows among his technical skills.";
  }

  if (q.includes("backend") || q.includes("back end") || q.includes("api") || q.includes("rest")) {
    return "Deerendra has back-end development experience, including designing and optimizing RESTful APIs using C# and .NET Core. He has also worked on enterprise business logic and third-party integrations.";
  }

  if (q.includes("project") || q.includes("projects") || q.includes("built") || q.includes("portfolio projects")) {
    return "Deerendra's featured projects include Brewery Finder, a brewery search and review application, and Tenmo API, a money-transfer REST API.";
  }

  if (q.includes("brewery") || q.includes("brewery finder")) return "Brewery Finder is one of Deerendra's featured projects. It focuses on brewery search and reviews.";
  if (q.includes("tenmo") || q.includes("money transfer")) return "Tenmo API is a REST API project focused on money transfers and back-end transaction workflows.";
  if (q.includes("github") || q.includes("source code")) return "You can find Deerendra's projects and code on GitHub at github.com/Deerendra2021/.";
  if (q.includes("linkedin") || q.includes("professional profile")) return "You can connect with Deerendra on LinkedIn at linkedin.com/in/deerendrabasnet/.";

  if (q.includes("contact") || q.includes("reach him") || q.includes("reach deerendra") || q.includes("hire him") || q.includes("hire deerendra") || q.includes("email") || q.includes("hire") || q.includes("job") || q.includes("opportunity") || q.includes("looking for work")) {
    return "You can reach Deerendra through the contact form on this website or connect with him through GitHub and LinkedIn.";
  }

  if (q.includes("agile") || q.includes("scrum") || q.includes("safe")) return "Deerendra has worked in an Agile SAFe environment and has participated in stand-ups, sprint planning, retrospectives, and stakeholder software demonstrations.";
  if (q.includes("mainframe") || q.includes("jcl") || q.includes("pallm")) return "Deerendra has experience working with mainframe-integrated enterprise systems. At Nationwide, his work includes JCL jobs, credential remediation, PALLM maintenance transactions, and downstream batch-cycle processing.";
  if (q.includes("how many years") || q.includes("years of experience") || q.includes("experience level")) return "Deerendra's portfolio states that he has over two years of experience as a Software Developer.";

  if (q.includes("thank you") || q.includes("thanks") || q === "ty") return randomResponse(["You're welcome! 😊", "Anytime!", "Happy to help!", "Of course! Let me know what else you'd like to know."]);
  if (q === "bye" || q.includes("goodbye") || q.includes("see you")) return "Thanks for stopping by! 👋 Feel free to come back if you have any questions.";

  return randomResponse([
    "I don't have that information about Deerendra on this portfolio, and I don't want to guess. I can tell you about his experience, projects, technologies, or professional background.",
    "That's something I don't have enough information to answer accurately. I can help with questions about Deerendra's work experience, skills, projects, or technical background.",
    "I don't have that detail available right now. Try asking me about Deerendra's Nationwide experience, CGI experience, projects, or technology stack.",
    "I'm not sure about that one, so I don't want to make something up. I can answer questions about Deerendra's career, technical skills, projects, and professional background."
  ]);
}

async function askAI(message) {
  // The production portfolio uses /api/chat. If it is not deployed, use the local portfolio fallback.
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: chatHistory.slice(-8) })
    });

    if (!response.ok) throw new Error("Chat API unavailable");
    const data = await response.json();
    if (!data.reply) throw new Error("No reply");
    return data.reply;
  } catch {
    return portfolioFallback(message);
  }
}

async function submitChatMessage(message) {
  addChatMessage(message, "user");
  chatHistory.push({ role: "user", content: message });
  chatInput.value = "";
  chatInput.disabled = true;
  chatForm.querySelector("button").disabled = true;

  const typing = addTyping();

  try {
    const reply = await askAI(message);
    typing.remove();
    addChatMessage(reply, "bot");
    chatHistory.push({ role: "assistant", content: reply });
  } finally {
    chatInput.disabled = false;
    chatForm.querySelector("button").disabled = false;
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  await submitChatMessage(message);
});

chatSuggestions.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-prompt]");
  if (!button) return;
  toggleChat(true);
  await submitChatMessage(button.dataset.prompt);
});


document.getElementById("year").textContent = new Date().getFullYear();
