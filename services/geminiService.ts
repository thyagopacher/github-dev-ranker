
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfileData } from "./githubService";
import { AnalysisResult, SeniorityLevel } from "../types";

export const analyzeProfile = async (profile: UserProfileData): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Evaluate this developer's seniority by analyzing their GitHub profile and file structure complexity.
    
    Username: ${profile.username}
    Bio: ${profile.bio}
    Repositories Data: ${JSON.stringify(profile.repos.slice(0, 10))} 

    CRITICAL RULES FOR EVALUATION:
    1. Seniority Thresholds: 
       - Junior: 0 to 33.33 (Learner, small disorganized repos, lack of tests)
       - Pleno: 33.34 to 73 (Balanced, good organization, some tests, clear patterns)
       - Senior: 74 to 100 (Mastery of arch, tests, infra, clean separation)

    2. Complexity & Code Quality Analysis:
       - BIG FILE PENALTY: Look for files over 50,000 bytes (50KB) in the "tree" data. If a repo has "God Files" that do everything, REDUCE points significantly. Mention these files in "spaghettiWarning".
       - SEPARATION OF CONCERNS: Reward balanced folder structures (src/services, src/models, etc). Penalize if everything is in one root folder.
       - OVER-ENGINEERING: If a tiny project has 50 folders for "hello world", note it as exaggerated separation.
       - TESTING: The presence of files like ".test.", ".spec.", or folders named "tests" or "cypress" should increase the "testCoverage" score and Seniority significantly.

    3. Areas: Evaluate Languages, Databases, Infrastructure, and Architecture.
    
    Return the response in valid JSON following the schema.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.NUMBER },
          seniority: { type: Type.STRING },
          primaryExpertise: { type: Type.STRING },
          languages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          },
          databases: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          },
          infrastructure: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          },
          architecture: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          },
          complexity: {
            type: Type.OBJECT,
            properties: {
              fileSeparation: { type: Type.NUMBER },
              testCoverage: { type: Type.NUMBER },
              modularization: { type: Type.NUMBER },
              spaghettiWarning: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["fileSeparation", "testCoverage", "modularization", "spaghettiWarning"]
          },
          summary: { type: Type.STRING },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["overallScore", "seniority", "primaryExpertise", "languages", "databases", "infrastructure", "architecture", "complexity", "summary", "recommendations"]
      }
    }
  });

  const result = JSON.parse(response.text);
  
  let seniority = SeniorityLevel.JUNIOR;
  if (result.overallScore > 73) seniority = SeniorityLevel.SENIOR;
  else if (result.overallScore > 33.33) seniority = SeniorityLevel.PLENO;

  return { ...result, seniority };
};
