import { MCQData, MemeData } from '../types';

export interface ParsedResponse {
  cleanText: string;
  detectedStep?: number;
  mcq?: MCQData;
  meme?: MemeData;
  socraticNudge?: string;
  asciiDiagram?: string;
}

export function parseMastermindResponse(rawText: string): ParsedResponse {
  let cleanText = rawText;
  let detectedStep: number | undefined;
  let mcq: MCQData | undefined;
  let meme: MemeData | undefined;
  let socraticNudge: string | undefined;
  let asciiDiagram: string | undefined;

  // 1. Detect <!--STEP:n--> tag
  const stepMatch = cleanText.match(/<!--STEP:(\d)-->/i);
  if (stepMatch) {
    detectedStep = parseInt(stepMatch[1], 10);
    cleanText = cleanText.replace(/<!--STEP:\d-->/gi, '').trim();
  }

  // 2. Detect <!--MCQ:{...}--> tag
  const mcqMatch = cleanText.match(/<!--MCQ:([\s\S]*?)-->/i);
  if (mcqMatch) {
    try {
      mcq = JSON.parse(mcqMatch[1]);
      cleanText = cleanText.replace(/<!--MCQ:[\s\S]*?-->/gi, '').trim();
    } catch {
      // ignore json parse error
    }
  }

  // If no embedded MCQ json, check if text has explicit A), B), C), D) options
  if (!mcq) {
    const lines = cleanText.split('\n');
    const optionMatches = lines.filter(l => /^[A-D]\)\s+|^[A-D]:\s+/i.test(l.trim()));
    if (optionMatches.length >= 2) {
      const options = optionMatches.map(l => {
        const trimmed = l.trim();
        const key = trimmed[0].toUpperCase();
        const text = trimmed.replace(/^[A-D][\):]\s+/i, '');
        return { key, text };
      });
      
      // Question is the preceding line or first paragraph
      mcq = {
        question: "Select your answer:",
        options,
      };
    }
  }

  // 3. Detect [Meme Break] and [Socratic Nudge]
  if (cleanText.includes('[Meme Break]')) {
    const memeParts = cleanText.split('[Meme Break]');
    const afterMeme = memeParts[1] || '';
    
    if (afterMeme.includes('[Socratic Nudge]')) {
      const [memeContent, nudgeContent] = afterMeme.split('[Socratic Nudge]');
      meme = {
        template: 'Classic Mastermind Meme',
        topText: 'Your initial instinct',
        bottomText: 'The Socratic Mastermind optimal insight',
        description: memeContent.trim()
      };
      socraticNudge = nudgeContent.trim();
    } else {
      meme = {
        template: 'Algorithmic Meme',
        topText: '',
        bottomText: '',
        description: afterMeme.trim()
      };
    }
  }

  // 4. Extract ASCII diagram if present
  const asciiMatch = cleanText.match(/```(?:ascii|text)?\n([\s\S]*?[-\+\|><]{2,}[\s\S]*?)```/);
  if (asciiMatch) {
    asciiDiagram = asciiMatch[1].trim();
  }

  return {
    cleanText,
    detectedStep,
    mcq,
    meme,
    socraticNudge,
    asciiDiagram
  };
}
