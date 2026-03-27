import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
app.use(express.json());

// Google API Proxy Routes
const getAuthClient = (req: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  
  const token = authHeader.split(" ")[1];
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  client.setCredentials({ access_token: token });
  return client;
};

app.get("/api/classroom/courses", async (req, res) => {
  const auth = getAuthClient(req);
  if (!auth) return res.status(401).json({ error: "Unauthorized" });
  
  try {
    const classroom = google.classroom({ version: "v1", auth });
    const response = await classroom.courses.list({ courseStates: ["ACTIVE"] });
    res.json(response.data.courses || []);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

app.get("/api/classroom/coursework", async (req, res) => {
  const auth = getAuthClient(req);
  if (!auth) return res.status(401).json({ error: "Unauthorized" });
  
  try {
    const classroom = google.classroom({ version: "v1", auth });
    const coursesResponse = await classroom.courses.list({ courseStates: ["ACTIVE"] });
    const courses = coursesResponse.data.courses || [];
    
    const allCoursework = await Promise.all(
      courses.map(async (course) => {
        const response = await classroom.courses.courseWork.list({ courseId: course.id! });
        return (response.data.courseWork || []).map(cw => ({ ...cw, courseName: course.name }));
      })
    );
    
    res.json(allCoursework.flat());
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch coursework" });
  }
});

app.get("/api/calendar/events", async (req, res) => {
  const auth = getAuthClient(req);
  if (!auth) return res.status(401).json({ error: "Unauthorized" });
  
  try {
    const calendar = google.calendar({ version: "v3", auth });
    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin: new Date().toISOString(),
      maxResults: 10,
      singleEvents: true,
      orderBy: "startTime",
    });
    res.json(response.data.items || []);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch calendar events" });
  }
});

import { getGeminiResponse, generateStudyPlan } from "./src/services/geminiService";

app.post("/api/ai/study-plan", async (req, res) => {
  const { context } = req.body;
  try {
    const plan = await generateStudyPlan(context);
    res.json({ plan });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate study plan" });
  }
});

app.post("/api/ai/chat", async (req, res) => {
  const { prompt, context } = req.body;
  try {
    const response = await getGeminiResponse(prompt, context);
    res.json({ response });
  } catch (error) {
    res.status(500).json({ error: "AI failed to respond" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
