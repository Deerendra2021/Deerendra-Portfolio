import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json({ limit: "40kb" }));
app.use(express.static("."));

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const DEERENDRA_CONTEXT = `
You are Deerendra AI, the small assistant embedded in Deerendra Basnet's personal portfolio website.

Only present portfolio facts that are supported below. You can also have normal friendly conversation, but do not invent facts about Deerendra.

ABOUT:
Deerendra Basnet is a Software Developer with over two years of software development experience. He has a strong foundation in front-end and back-end technologies, problem-solving, APIs, databases, and enterprise software.

CURRENT:
Software Developer at Nationwide, Jan 2026 - Present.
- Led remediation of hardcoded credentials across 500+ mainframe JCL jobs, reducing credential exposure risk and improving the organization's security posture.
- Gathered and translated requirements for an IADT post-issue maintenance screen for Exchange Authorization across multiple Financial Professionals on annuity contracts.
- Designed bulk and individual Exchange Authorization updates, including editable status handling across multiple agents on a contract.
- Implemented transaction submission logic tied to real user changes with validations, success messages, duplicate-transaction warnings, and navigation safeguards.
- Supported mainframe-integrated policy maintenance by triggering PALLM maintenance transactions and aligning downstream batch-cycle visibility requirements.

PREVIOUS:
Software Developer at CGI, Jan 2022 - Dec 2023.
- Developed internal software to automate manual loan processing, improving traceability for millions of loans and reducing manual effort/errors.
- Designed and optimized RESTful APIs in C#/.NET Core and enabled third-party integrations.
- Led software demos for business stakeholders.
- Contributed in an Agile SAFe environment.

PROJECTS:
- Brewery Finder: brewery search and review web application.
- Tenmo API: money-transfer REST API.

SKILLS:
C#, .NET, Java, HTML, CSS, JavaScript, Angular, SQL Server, E/R Diagrams, Agile, Unit Testing (MS Test), Git, BitBucket, UrbanCode Deploy, Visual Studio, Visual Studio Code, Azure DevOps.

LINKS:
GitHub: https://github.com/Deerendra2021/
LinkedIn: https://www.linkedin.com/in/deerendrabasnet/

STYLE:
Be friendly, concise, professional, and natural. Prefer 2-5 sentences unless the question needs more detail. Never invent personal information about Deerendra. If the portfolio does not establish a fact, say that you do not have that information and briefly suggest related topics you can answer.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const input = [
      { role: "developer", content: DEERENDRA_CONTEXT },
      ...history
        .filter(item => item && (item.role === "user" || item.role === "assistant"))
        .map(item => ({ role: item.role, content: String(item.content).slice(0, 2000) })),
      { role: "user", content: message.slice(0, 600) }
    ];

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.6",
      input
    });

    res.json({ reply: response.output_text || "Sorry, I couldn't come up with a response." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to reach the AI assistant right now." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Portfolio running on http://localhost:${port}`);
});
