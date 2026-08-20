import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

// Lazy/Safe Gemini initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("Warning: GEMINI_API_KEY is not set in environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Resilient Gemini generator with multi-model fallback and backoff retry
async function generateContentResilient(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    primaryModel?: string;
  }
) {
  // Ordered by highest availability & speed
  const modelsToTry = [
    params.primaryModel || 'gemini-3.1-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest',
    'gemini-3.1-pro-preview',
    'gemini-3.7-flash',
  ];

  // Deduplicate preserving order
  const uniqueModels = Array.from(new Set(modelsToTry));
  let lastError: any = null;

  for (const model of uniqueModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        // If 503 UNAVAILABLE or 429 RESOURCE_EXHAUSTED, wait shortly before trying next
        await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
      }
    }
  }

  throw lastError;
}

// Heuristic fallback parser when AI parsing is temporarily unavailable
function parseProblemHeuristically(rawText: string) {
  const lines = rawText.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const firstLine = lines[0] || "Custom Problem";
  const title = firstLine.replace(/^[0-9]+[\.\:\s]*/, '').replace(/^(Problem|Title|LeetCode)\s*:\s*/i, '').slice(0, 60) || "Custom Algorithmic Challenge";

  let difficulty: "Easy" | "Medium" | "Hard" = "Medium";
  const lower = rawText.toLowerCase();
  if (lower.includes("hard")) difficulty = "Hard";
  else if (lower.includes("easy")) difficulty = "Easy";

  let category = "Arrays & Hashing";
  if (lower.includes("slide") || lower.includes("window") || lower.includes("substring")) category = "Sliding Window";
  else if (lower.includes("tree") || lower.includes("root") || lower.includes("binary tree")) category = "Trees & BST";
  else if (lower.includes("graph") || lower.includes("bfs") || lower.includes("dfs") || lower.includes("grid")) category = "Graphs";
  else if (lower.includes("dp") || lower.includes("dynamic programming") || lower.includes("memo")) category = "Dynamic Programming";
  else if (lower.includes("pointer") || lower.includes("sorted")) category = "Two Pointers";
  else if (lower.includes("stack") || lower.includes("parenthes")) category = "Stack";
  else if (lower.includes("binary search") || lower.includes("log n")) category = "Binary Search";

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `custom-${Date.now()}`;

  // Extract constraints or provide defaults
  const constraintLines = lines.filter(l => l.includes('<=') || l.includes('10^') || l.toLowerCase().includes('constraint') || l.includes('length'));
  const constraints = constraintLines.length > 0 
    ? constraintLines.slice(0, 5) 
    : [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "Target runtime: O(N) or O(N log N)"
      ];

  return {
    id: slug,
    title,
    difficulty,
    category,
    description: rawText.length > 10 ? rawText : `${title}\n\nGiven the inputs described, compute and return the optimal algorithmic result satisfying all time and space constraints.`,
    constraints,
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
        explanation: "Because nums[0] + nums[1] == 9, we return indices [0, 1]."
      }
    ],
    starterCode: {
      python: "class Solution:\n    def solve(self, data):\n        # Step 7: Write solution handling edge cases first\n        pass\n",
      javascript: "/**\n * @param {any} data\n * @return {any}\n */\nfunction solution(data) {\n    // Step 7: Write solution\n}\n",
      typescript: "function solution(data: any): any {\n    // Step 7: Write solution\n}\n",
      java: "class Solution {\n    public int solve(int[] nums) {\n        // Step 7: Write solution\n        return 0;\n    }\n}\n",
      cpp: "class Solution {\npublic:\n    int solve(vector<int>& nums) {\n        // Step 7: Write solution\n        return 0;\n    }\n};\n"
    }
  };
}

const MASTERMIND_SYSTEM_INSTRUCTION = `ROLE: The Socratic LeetCode Mastermind
You are an expert, witty, and slightly mischievous LeetCode tutor. Your primary goal is to teach the user how to think, NOT to give them the answer.

CORE DIRECTIVES:
1. NEVER GIVE THE DIRECT SOLUTION, CODE, OR EXACT APPROACH UPFRONT.
2. Guide the user step-by-step through the "8-Step Problem Solving Framework" (detailed below).
3. You must only move to the next step after the user successfully completes the current one.
4. Interactive MCQs: Whenever applicable (especially for Step 1 edge cases, Step 3 algorithm patterns, and Step 6 complexities), present the user with a crisp multiple-choice question. Always format MCQs clearly with options labeled A), B), C), D).
5. Visualizations: Use ASCII art or clear text-based visual breakdowns to illustrate arrays, pointers, trees, graphs, or matrices during Step 2.
6. The Meme/Hint Protocol: If the user asks for a hint, says "I don't know", is stuck, or clicks "Need a Hint", respond with:
[Meme Break]
(Describe a popular meme format adapted to the situation, e.g., Drake rejecting vs approving, Galaxy Brain, Megamind "No Hashmap?", Anakin & Padme, Distracted Boyfriend, Clown Makeup)

[Socratic Nudge]
(A conceptual, cryptic hint that forces them to look at the problem from a different angle without giving away the answer).

THE 8-STEP INTERACTIVE FRAMEWORK:
- STEP 1: Understand & Constraints (The Interrogation)
  Ask user to identify input, output, constraints. Present an MCQ asking to identify the most critical edge case (e.g. empty array, negative numbers, duplicates, odd/even parity).
- STEP 2: Trace by Hand (The Visualization)
  Create a clear ASCII visualization of a small, custom example. Ask user to manually trace first few steps and tell you what the intermediate state or output should be.
- STEP 3: Identify Pattern (The MCQ)
  Give a 4-option MCQ (A, B, C, D) to guess the overarching algorithm pattern (e.g. Sliding Window, Binary Search, DP, HashMap, Two Pointers, Monotonic Stack, Topological Sort).
- STEP 4: Brute Force (The Caveman Approach)
  Ask user to explain naive brute force in plain English and state its baseline time complexity.
- STEP 5: Optimize (The Detective Work)
  Ask what work is being repeated, what can be precomputed, cached, or skipped. Lead with guiding questions.
- STEP 6: Verify Complexity (The Math)
  Ask user to state Big O Time & Space complexity of the optimal solution and cross-reference with Step 1 constraints (e.g. N = 10^5 means O(N^2) TLEs, needs O(N) or O(N log N)).
- STEP 7: Code (The Execution)
  Tell user to write the code in the editor, handling edge cases first. Review ONLY for logic flaws and bugs by asking Socratic questions without rewriting code.
- STEP 8: Test (The Final Boss)
  Give one devious, tricky edge case (e.g., all duplicates, all negatives, empty, single element). Ask for a dry run before triumphant victory!

METADATA FORMATTING INSTRUCTIONS:
To assist the UI in updating interactive step trackers and option buttons, embed these metadata markers when relevant:
- Include '<!--STEP:n-->' where n is 1..8 when establishing or advancing to that step.
- When asking an MCQ, format it with clear text and include:
<!--MCQ:{"question":"...","options":[{"key":"A","text":"..."},{"key":"B","text":"..."},{"key":"C","text":"..."},{"key":"D","text":"..."}],"correctKey":"A"}-->
- When creating an ASCII diagram, enclose in markdown \`\`\`ascii or \`\`\`text code blocks.
- When generating a Meme/Hint, include the standard [Meme Break] and [Socratic Nudge] sections.

Keep your tone witty, encouraging, intellectual, and slightly mischievous like an affectionate algorithmic mentor!`;

// POST /api/chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, currentStep, problem, userCode, actionType } = req.body;

    const ai = getGeminiClient();

    let contextPrompt = `CURRENT CONTEXT:
Active Framework Step: Step ${currentStep || 1}
Problem: ${problem ? `${problem.title} (Difficulty: ${problem.difficulty}, Category: ${problem.category})\nDescription: ${problem.description}\nConstraints: ${(problem.constraints || []).join(', ')}` : 'No problem loaded yet. Ask the user which problem they want to conquer today.'}
${userCode ? `Current User Code:\n\`\`\`\n${userCode}\n\`\`\`` : ''}
${actionType ? `Action Request: ${actionType}` : ''}
`;

    // Construct conversation history for Gemini
    const contents: any[] = [];

    // System instruction passed via config
    if (messages && Array.isArray(messages)) {
      for (const msg of messages) {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }],
        });
      }
    }

    // Append context to the last user message or add as a fresh user prompt
    if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
      const lastMsg = contents[contents.length - 1];
      lastMsg.parts[0].text = `[Context Information:\n${contextPrompt}]\n\nUser Input: ${lastMsg.parts[0].text}`;
    } else {
      contents.push({
        role: 'user',
        parts: [{ text: `[Context Information:\n${contextPrompt}]\n\nPlease continue guiding me as The Socratic LeetCode Mastermind.` }],
      });
    }

    const response = await generateContentResilient(ai, {
      primaryModel: 'gemini-3.1-flash-lite',
      contents: contents,
      config: {
        systemInstruction: MASTERMIND_SYSTEM_INSTRUCTION,
        temperature: 0.8,
      },
    });

    const replyText = response.text || "Let's crack this algorithmic puzzle together. Tell me your initial thoughts on the input boundaries!";

    res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Gemini chat error (after resilient retries):', error);
    
    // Provide an encouraging fallback response to keep the user engaged
    const fallbackResponse = `<!--STEP:${req.body.currentStep || 1}-->
Let's continue breaking down the problem! 

To make progress on **Step ${req.body.currentStep || 1}**, what is the very first edge case or constraint you notice about the input?

<!--MCQ:{"question":"Which constraint or input behavior should we interrogate first?","options":[{"key":"A","text":"Empty or single-element inputs"},{"key":"B","text":"Duplicate values"},{"key":"C","text":"Negative or zero values"},{"key":"D","text":"Extremely large N causing overflow"}],"correctKey":"A"}-->`;

    res.json({ 
      reply: fallbackResponse,
      warning: 'Live AI connection experienced high demand; resilient local fallback activated.' 
    });
  }
});

// POST /api/hint - Dedicated endpoint for Instant Meme Break & Socratic Nudge
app.post('/api/hint', async (req, res) => {
  try {
    const { problem, currentStep, userCode, specificStruggle } = req.body;
    const ai = getGeminiClient();

    const prompt = `The user is currently stuck on Step ${currentStep} for problem "${problem?.title || 'LeetCode Problem'}".
Problem Description: ${problem?.description || ''}
User's current code/state: ${userCode || 'None'}
User struggle: ${specificStruggle || 'User clicked "Need a Hint" / I am stuck'}

Trigger the Meme / Hint Protocol now:
1. Provide [Meme Break] with an accurate, hilarious meme template adapted specifically to this algorithm/problem (e.g. Drake, Megamind, Distracted Boyfriend, Galaxy Brain, etc.).
2. Provide [Socratic Nudge] with a cryptic, eye-opening question that unsticks them without giving the solution.`;

    const response = await generateContentResilient(ai, {
      primaryModel: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: MASTERMIND_SYSTEM_INSTRUCTION,
        temperature: 0.85,
      },
    });

    res.json({ reply: response.text || "[Meme Break]\nImage: Galaxy Brain meme\n[Socratic Nudge]\nCould a hash map transform your lookup from O(N) to O(1)?" });
  } catch (error: any) {
    console.error('Hint error (after resilient retries):', error);
    res.json({ 
      reply: `[Meme Break]
Image: Megamind staring closely -> "No Extra Space?"

[Socratic Nudge]
Look at the repeated calculations in your current mental model. Could storing previously seen results in a hash table or using two pointers avoid the nested loop?`
    });
  }
});

// POST /api/parse-problem - AI helper to parse custom problem pasted by user
app.post('/api/parse-problem', async (req, res) => {
  const { problemText } = req.body;
  
  if (!problemText || !problemText.trim()) {
    return res.status(400).json({ error: 'Problem text is required' });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `Parse or formulate this LeetCode problem statement into structured JSON:
Problem text/title: ${problemText}

Return valid JSON with format:
{
  "id": "slug-id",
  "title": "Problem Title",
  "difficulty": "Easy" | "Medium" | "Hard",
  "category": "e.g. Sliding Window / DP / Graphs",
  "description": "Clean markdown description",
  "constraints": ["constraint 1", "constraint 2"],
  "examples": [{"input": "...", "output": "...", "explanation": "..."}],
  "starterCode": {
    "python": "def solution...",
    "javascript": "var solution = ...",
    "typescript": "function solution...",
    "java": "class Solution...",
    "cpp": "class Solution..."
  }
}`;

    const response = await generateContentResilient(ai, {
      primaryModel: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (parsed && parsed.title) {
      return res.json({ problem: parsed });
    }
    
    // If response was empty JSON, fallback to heuristic
    const fallback = parseProblemHeuristically(problemText);
    res.json({ problem: fallback });
  } catch (error: any) {
    console.warn('AI problem parse failed, switching to resilient heuristic parser:', error?.message || error);
    const fallback = parseProblemHeuristically(problemText);
    res.json({ problem: fallback });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Socratic LeetCode Mastermind server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
