import OpenAI from 'openai';
import env from '../config/env.js';
import cache, { SimpleCache } from '../utils/cache.js';
import ApiError from '../utils/ApiError.js';

// OpenRouter client (OpenAI-compatible API)
const openrouter = env.OPENROUTER_API_KEY
  ? new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: env.OPENROUTER_API_KEY,
      timeout: 60000,
      defaultHeaders: {
        'HTTP-Referer': env.CLIENT_URL || 'http://localhost:5173',
        'X-Title': 'ATS Resume Analyzer',
      },
    })
  : null;

// ========== RATE LIMITER (per-user) ==========
// Tracks API calls per user to avoid burning through free tier limits
const userApiCalls = new Map(); // userId -> { count, resetAt }
const MAX_API_CALLS_PER_HOUR = 5; // 5 AI calls per user per hour

function checkUserRateLimit(userId) {
  const now = Date.now();
  const userKey = String(userId);
  const record = userApiCalls.get(userKey);

  if (!record || now > record.resetAt) {
    // Reset window
    userApiCalls.set(userKey, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true; // allowed
  }

  if (record.count >= MAX_API_CALLS_PER_HOUR) {
    return false; // rate limited — will use fallback
  }

  record.count++;
  return true; // allowed
}

// Cleanup old rate limit entries every 30 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of userApiCalls) {
    if (now > record.resetAt) userApiCalls.delete(key);
  }
}, 30 * 60 * 1000);

// ========== SYSTEM PROMPT ==========
const SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) resume analyzer with 15+ years of recruitment experience across top MNCs and startups.

Analyze the given resume thoroughly and respond with valid JSON in exactly this format:
{
  "atsScore": <number 0-100>,
  "skills": [<all extracted technical and soft skills from the resume>],
  "strengths": [<4-6 specific resume strengths with real examples from the resume>],
  "weaknesses": [<4-6 specific resume weaknesses based on what's missing or could be improved>],
  "suggestions": [<6-8 actionable, specific improvement suggestions tailored to this resume>]
}

Scoring Guidelines:
- 90-100: Exceptional — perfectly ATS-optimized, strong keywords, quantified achievements
- 75-89: Strong — well-structured with good keywords but minor improvements possible
- 60-74: Decent — has the basics but missing key ATS optimization elements
- 40-59: Below average — significant gaps in structure, keywords, or content
- 0-39: Poor — needs major restructuring and content overhaul

Evaluation: keyword optimization, quantifiable achievements, action verbs, professional summary, skills section, work experience impact, education, formatting, content relevance, completeness.

Be specific — reference actual content from the resume. Avoid generic feedback.
Return ONLY valid JSON. No markdown, no code blocks, no extra text.`;

// ========== AI SERVICE ==========
const aiService = {
  /**
   * Main entry point — analyzes resume text.
   * Strategy: Try API first → on ANY failure → use smart fallback.
   * User ALWAYS gets a result. No errors shown to the user.
   */
  async analyzeResume(resumeText, userId = null) {
    if (!resumeText || resumeText.trim().length < 50) {
      throw ApiError.badRequest('Resume text too short for analysis. Upload a complete resume.');
    }

    // Check cache first
    const cacheKey = SimpleCache.hash(resumeText);
    const cached = cache.get(cacheKey);
    if (cached) {
      console.log('✅ Returning cached AI analysis');
      return cached;
    }

    // Decide: use API or fallback?
    const canUseApi = openrouter && (!userId || checkUserRateLimit(userId));

    let result = null;

    if (canUseApi) {
      // Try API with retry (max 2 attempts)
      result = await this.tryApiWithRetry(resumeText, 2);
    }

    // If API failed or not available, use smart fallback
    if (!result) {
      console.log('🔄 Using smart local analysis (fallback)');
      result = this.generateSmartAnalysis(resumeText);
    }

    // Cache the result
    cache.set(cacheKey, result, 3600);
    return result;
  },

  /**
   * Try API call with retry logic + exponential backoff.
   * Returns null if all retries fail (caller will use fallback).
   */
  async tryApiWithRetry(resumeText, maxRetries = 2) {
    const maxChars = 8000;
    const trimmedText = resumeText.length > maxChars
      ? resumeText.substring(0, maxChars) + '\n\n[Resume truncated for analysis]'
      : resumeText;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🤖 API attempt ${attempt}/${maxRetries} — model: ${env.OPENROUTER_MODEL}`);

        const completion = await openrouter.chat.completions.create({
          model: env.OPENROUTER_MODEL,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `Analyze this resume thoroughly:\n\n${trimmedText}` },
          ],
          temperature: 0.3,
          max_tokens: 3000,
        });

        const rawResponse = completion.choices?.[0]?.message?.content;
        if (!rawResponse) throw new Error('Empty response from AI model');

        console.log('✅ AI analysis received successfully');
        const analysis = this.parseAndValidateResponse(rawResponse);
        return { ...analysis, rawAIResponse: rawResponse, _source: 'api' };

      } catch (error) {
        console.warn(`⚠️ API attempt ${attempt} failed: ${error.message}`);

        // Rate limit — wait and retry
        if (error.status === 429 || error.message?.includes('429') || error.message?.includes('rate')) {
          if (attempt < maxRetries) {
            const waitMs = attempt * 5000; // 5s, 10s
            console.log(`⏳ Rate limited. Waiting ${waitMs / 1000}s before retry...`);
            await new Promise((r) => setTimeout(r, waitMs));
            continue;
          }
        }

        // Timeout — retry once
        if (error.code === 'ETIMEDOUT' || error.message?.includes('timeout')) {
          if (attempt < maxRetries) continue;
        }

        // Other errors — don't retry, fallback immediately
        if (attempt >= maxRetries || !(error.status === 429)) {
          console.warn('❌ All API attempts failed. Will use fallback.');
          return null;
        }
      }
    }
    return null;
  },

  // ========== SMART LOCAL ANALYSIS (FALLBACK) ==========
  // This is a sophisticated local analyzer that provides genuinely useful results
  // without any API call. Users get good analysis even when API is unavailable.
  generateSmartAnalysis(resumeText) {
    const text = resumeText.toLowerCase();
    const originalText = resumeText;

    // ---- SKILL EXTRACTION ----
    const skillDatabase = {
      'Programming Languages': ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'dart', 'lua', 'shell', 'bash', 'powershell', 'objective-c', 'assembly', 'haskell', 'erlang', 'elixir', 'clojure'],
      'Frontend': ['react', 'angular', 'vue', 'vue.js', 'next.js', 'nuxt', 'svelte', 'html', 'css', 'sass', 'scss', 'less', 'tailwind', 'tailwindcss', 'bootstrap', 'material ui', 'chakra ui', 'jquery', 'webpack', 'vite', 'babel', 'redux', 'zustand', 'mobx'],
      'Backend': ['node.js', 'express', 'django', 'flask', 'fastapi', 'spring boot', 'laravel', 'ruby on rails', 'asp.net', '.net', 'nestjs', 'koa', 'fastify'],
      'Database': ['mongodb', 'mysql', 'postgresql', 'postgres', 'redis', 'firebase', 'dynamodb', 'sql', 'nosql', 'sqlite', 'cassandra', 'elasticsearch', 'neo4j', 'supabase', 'prisma', 'mongoose', 'sequelize', 'oracle', 'sql server', 'mariadb', 'couchdb'],
      'Cloud & DevOps': ['aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'jenkins', 'ci/cd', 'github actions', 'gitlab ci', 'circleci', 'linux', 'nginx', 'apache', 'heroku', 'vercel', 'netlify', 'cloudflare', 'digitalocean', 'lambda', 'ec2', 's3'],
      'Data & AI/ML': ['machine learning', 'deep learning', 'data science', 'tensorflow', 'pytorch', 'keras', 'pandas', 'numpy', 'scikit-learn', 'opencv', 'nlp', 'natural language processing', 'computer vision', 'data analysis', 'hadoop', 'spark', 'apache spark', 'airflow', 'tableau', 'power bi', 'data visualization', 'big data', 'etl'],
      'Mobile': ['react native', 'flutter', 'ios', 'android', 'swift', 'kotlin', 'xamarin', 'ionic', 'expo'],
      'Tools & Platforms': ['git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack', 'figma', 'photoshop', 'illustrator', 'sketch', 'postman', 'swagger', 'vs code', 'intellij', 'xcode'],
      'Concepts': ['agile', 'scrum', 'kanban', 'rest api', 'restful', 'graphql', 'microservices', 'websockets', 'grpc', 'oauth', 'jwt', 'api design', 'system design', 'design patterns', 'oop', 'solid', 'tdd', 'bdd', 'unit testing', 'integration testing', 'e2e testing', 'selenium', 'cypress', 'jest', 'mocha'],
      'Soft Skills': ['communication', 'leadership', 'teamwork', 'team management', 'problem solving', 'critical thinking', 'time management', 'project management', 'mentoring', 'collaboration', 'presentation', 'negotiation', 'analytical thinking', 'strategic planning', 'decision making'],
    };

    const foundSkills = [];
    const skillCategories = {};

    // Short/ambiguous skills that need word-boundary matching to avoid false positives
    const needsBoundary = new Set(['go', 'r', 'c', 'dart', 'lua', 'rust', 'ruby', 'swift', 'scala', 'perl', 'gin', 'fiber', 'less', 'sass', 'vue', 'flask', 'rails', 'spring', 'ionic', 'expo', 'shell']);

    for (const [category, skills] of Object.entries(skillDatabase)) {
      for (const skill of skills) {
        let isFound = false;

        if (needsBoundary.has(skill)) {
          // Use word boundary regex for ambiguous short words
          const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
          // Extra check: only match if it appears in a skills/tech context
          isFound = regex.test(text) && (
            /skill|tech|language|framework|tool|stack|proficien/i.test(text) || 
            text.indexOf(skill) > text.indexOf('skill') ||
            // Check if it's near other known tech terms
            new RegExp(`(?:${skill}[,;|/]|[,;|/]\\s*${skill})`, 'i').test(text)
          );
        } else {
          isFound = text.includes(skill);
        }

        if (isFound) {
          // Capitalize properly
          const displayName = skill.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
            .replace('Aws', 'AWS').replace('Css', 'CSS').replace('Html', 'HTML')
            .replace('Sql', 'SQL').replace('Nosql', 'NoSQL').replace('Gcp', 'GCP')
            .replace('Ci/cd', 'CI/CD').replace('Api', 'API').replace('Ui', 'UI')
            .replace('Ux', 'UX').replace('Jwt', 'JWT').replace('Graphql', 'GraphQL')
            .replace('Node.js', 'Node.js').replace('React', 'React')
            .replace('Mongodb', 'MongoDB').replace('Postgresql', 'PostgreSQL')
            .replace('Devops', 'DevOps').replace('Mlops', 'MLOps');
          
          if (!foundSkills.includes(displayName)) {
            foundSkills.push(displayName);
            if (!skillCategories[category]) skillCategories[category] = [];
            skillCategories[category].push(displayName);
          }
        }
      }
    }

    // ---- ATS SCORE CALCULATION ----
    let score = 35; // base score
    const scoreBreakdown = {};

    // 1. Skills (up to +20)
    const skillPoints = Math.min(20, foundSkills.length * 2);
    score += skillPoints;
    scoreBreakdown.skills = skillPoints;

    // 2. Content length / completeness (up to +10)
    let lengthPoints = 0;
    if (text.length > 500) lengthPoints += 2;
    if (text.length > 1000) lengthPoints += 2;
    if (text.length > 2000) lengthPoints += 3;
    if (text.length > 3000) lengthPoints += 3;
    score += lengthPoints;
    scoreBreakdown.contentLength = lengthPoints;

    // 3. Quantifiable achievements (up to +10)
    const quantPatterns = [
      /\d+\s*%/g, /\d+\s*percent/gi, /\$\d+/g, /\d+\s*(?:users|customers|clients|projects|team|members)/gi,
      /(?:increased|improved|reduced|decreased|grew|boosted|saved|delivered|generated|achieved)\s+.*?\d+/gi,
      /\d+x\s/gi, /\d+\+\s*(?:years|projects)/gi,
    ];
    let quantMatches = 0;
    for (const pat of quantPatterns) {
      const matches = originalText.match(pat);
      if (matches) quantMatches += matches.length;
    }
    const quantPoints = Math.min(10, quantMatches * 2);
    score += quantPoints;
    scoreBreakdown.quantifiedAchievements = quantPoints;

    // 4. Action verbs (up to +8)
    const actionVerbs = ['led', 'managed', 'developed', 'built', 'designed', 'implemented', 'created',
      'architected', 'optimized', 'delivered', 'launched', 'spearheaded', 'orchestrated',
      'engineered', 'automated', 'streamlined', 'mentored', 'collaborated', 'drove',
      'executed', 'established', 'transformed', 'initiated', 'achieved', 'resolved',
      'reduced', 'increased', 'improved', 'negotiated', 'coordinated', 'directed'];
    const foundVerbs = actionVerbs.filter(v => text.includes(v));
    const verbPoints = Math.min(8, foundVerbs.length * 1.5);
    score += verbPoints;
    scoreBreakdown.actionVerbs = verbPoints;

    // 5. Essential sections (up to +12)
    let sectionPoints = 0;
    if (/summary|objective|profile|about\s*me/i.test(text)) sectionPoints += 3;
    if (/experience|work\s*history|employment/i.test(text)) sectionPoints += 3;
    if (/education|university|degree|bachelor|master|b\.tech|m\.tech/i.test(text)) sectionPoints += 2;
    if (/skill|technical|technologies|competenc/i.test(text)) sectionPoints += 2;
    if (/project|portfolio/i.test(text)) sectionPoints += 2;
    score += sectionPoints;
    scoreBreakdown.sections = sectionPoints;

    // 6. Contact info & links (up to +5)
    let contactPoints = 0;
    if (/\S+@\S+\.\S+/.test(originalText)) contactPoints += 1;
    if (/\d{10}|\+\d/.test(originalText)) contactPoints += 1;
    if (/linkedin/i.test(text)) contactPoints += 1;
    if (/github/i.test(text)) contactPoints += 1;
    if (/portfolio|website|blog/i.test(text)) contactPoints += 1;
    score += contactPoints;
    scoreBreakdown.contactInfo = contactPoints;

    // Cap score
    score = Math.min(88, Math.max(25, Math.round(score)));

    // ---- STRENGTHS ----
    const strengths = [];
    if (foundSkills.length >= 8) {
      strengths.push(`Impressive technical breadth with ${foundSkills.length} relevant skills identified including ${foundSkills.slice(0, 4).join(', ')}.`);
    } else if (foundSkills.length >= 4) {
      strengths.push(`Good technical skill set with ${foundSkills.length} relevant skills: ${foundSkills.slice(0, 3).join(', ')}.`);
    }
    if (quantMatches >= 3) {
      strengths.push('Strong use of quantifiable achievements and metrics to demonstrate impact.');
    }
    if (foundVerbs.length >= 5) {
      strengths.push('Effective use of action verbs that convey ownership and impact.');
    }
    if (/experience|worked|intern|developer|engineer|analyst|manager|senior|lead/i.test(text)) {
      strengths.push('Relevant professional experience is clearly documented.');
    }
    if (/project|built|developed|created|launched|deployed/i.test(text)) {
      strengths.push('Practical project experience demonstrates hands-on capability.');
    }
    if (/education|university|degree|bachelor|master|certification|certified/i.test(text)) {
      strengths.push('Educational qualifications and/or certifications strengthen credibility.');
    }
    if (/leadership|team lead|managed.*team|mentored/i.test(text)) {
      strengths.push('Leadership and mentoring experience highlighted — valued by employers.');
    }
    // Ensure at least 3 strengths
    if (strengths.length < 3) strengths.push('Resume contains relevant professional content for the target field.');
    if (strengths.length < 3) strengths.push('Document structure is clear and readable by ATS systems.');
    if (strengths.length < 3) strengths.push('Career progression and experience are presented chronologically.');

    // ---- WEAKNESSES ----
    const weaknesses = [];
    if (foundSkills.length < 5) {
      weaknesses.push('Limited technical skills identified. Consider explicitly listing all relevant technologies in a dedicated Skills section.');
    }
    if (quantMatches < 2) {
      weaknesses.push('Lacks quantifiable achievements. Recruiters prefer metrics like "Improved load time by 40%" over vague descriptions.');
    }
    if (text.length < 1500) {
      weaknesses.push('Resume appears too brief. A competitive resume typically contains more detailed descriptions of experience and projects.');
    }
    if (!/summary|objective|profile/i.test(text)) {
      weaknesses.push('Missing a Professional Summary section — the first thing recruiters and ATS systems look for.');
    }
    if (!/certification|certified|course|training/i.test(text)) {
      weaknesses.push('No certifications mentioned. Industry certifications (AWS, PMP, Google, etc.) can significantly boost ATS scores.');
    }
    if (foundVerbs.length < 3) {
      weaknesses.push('Weak action verb usage. Replace passive phrases like "Responsible for" with strong verbs like "Led", "Architected", "Delivered".');
    }
    if (!/github|portfolio|linkedin|website/i.test(text)) {
      weaknesses.push('No links to GitHub, LinkedIn, or portfolio. Online presence helps recruiters verify skills.');
    }
    if (Object.keys(skillCategories).length < 3) {
      weaknesses.push('Skills appear concentrated in few areas. Consider showing breadth across frontend, backend, databases, and tools.');
    }
    // Ensure at least 3 weaknesses
    if (weaknesses.length < 3) weaknesses.push('Resume formatting may need optimization for better ATS parsing compatibility.');
    if (weaknesses.length < 3) weaknesses.push('Could benefit from more industry-specific keywords matching common job descriptions.');

    // ---- SUGGESTIONS ----
    const suggestions = [];
    suggestions.push('Add a compelling Professional Summary (2-3 lines) at the top highlighting your experience level, core expertise, and career goal.');

    if (quantMatches < 3) {
      suggestions.push('Add quantifiable metrics to each role — e.g., "Reduced API response time by 35%" or "Led a team of 8 engineers to deliver the project 2 weeks ahead of schedule".');
    }
    if (foundSkills.length < 8) {
      suggestions.push('Create a dedicated "Technical Skills" section organized by category (Languages, Frameworks, Databases, Tools, Cloud).');
    }
    if (!/certification|certified/i.test(text)) {
      suggestions.push('Add relevant certifications — even free ones from Google, AWS, or Coursera can boost your ATS score significantly.');
    }
    if (!/github/i.test(text)) {
      suggestions.push('Include your GitHub profile link with pinned repositories that showcase your best work.');
    }
    if (!/linkedin/i.test(text)) {
      suggestions.push('Add your LinkedIn profile URL — it\'s one of the first things recruiters check.');
    }
    suggestions.push('Use industry-standard keywords from job descriptions you\'re targeting. Mirror the exact terminology used in job postings.');
    suggestions.push('Ensure consistent formatting — use bullet points, clear section headers, and a standard font (Arial, Calibri, or Roboto) for maximum ATS compatibility.');

    if (foundVerbs.length < 5) {
      suggestions.push('Start each bullet point with a strong action verb: Led, Architected, Optimized, Implemented, Delivered, Automated, Streamlined.');
    }
    if (!/award|recognition|honor|rank/i.test(text)) {
      suggestions.push('If applicable, add an "Achievements & Awards" section to stand out from other candidates.');
    }

    const finalSkills = foundSkills.length > 0
      ? foundSkills.slice(0, 20)
      : ['Problem Solving', 'Communication', 'Teamwork', 'Analytical Thinking'];

    const rawAIResponse = JSON.stringify({
      atsScore: score,
      skills: finalSkills,
      strengths: strengths.slice(0, 5),
      weaknesses: weaknesses.slice(0, 5),
      suggestions: suggestions.slice(0, 7),
      _source: 'smart-fallback',
      _scoreBreakdown: scoreBreakdown,
    });

    return {
      atsScore: score,
      skills: finalSkills,
      strengths: strengths.slice(0, 5),
      weaknesses: weaknesses.slice(0, 5),
      suggestions: suggestions.slice(0, 7),
      rawAIResponse,
    };
  },

  // ========== RESPONSE PARSER ==========
  parseAndValidateResponse(rawResponse) {
    let parsed;
    try {
      let cleaned = rawResponse.trim();

      // Handle thinking tags from some models (like Qwen)
      if (cleaned.includes('<think>')) {
        const thinkEnd = cleaned.indexOf('</think>');
        if (thinkEnd !== -1) cleaned = cleaned.substring(thinkEnd + 8).trim();
      }

      // Handle markdown code blocks
      if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7);
      if (cleaned.startsWith('```')) cleaned = cleaned.slice(3);
      if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
      cleaned = cleaned.trim();

      // Extract JSON object if there's extra text
      if (!cleaned.startsWith('{')) {
        const jsonStart = cleaned.indexOf('{');
        if (jsonStart !== -1) cleaned = cleaned.substring(jsonStart);
      }
      if (!cleaned.endsWith('}')) {
        const jsonEnd = cleaned.lastIndexOf('}');
        if (jsonEnd !== -1) cleaned = cleaned.substring(0, jsonEnd + 1);
      }

      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error('Failed to parse AI response:', rawResponse.slice(0, 500));
      console.error('Parse error:', e.message);
      // Instead of throwing, return null — caller will use fallback
      return null;
    }

    return {
      atsScore: this.validateAtsScore(parsed.atsScore),
      skills: this.validateStringArray(parsed.skills, 'skills'),
      strengths: this.validateStringArray(parsed.strengths, 'strengths'),
      weaknesses: this.validateStringArray(parsed.weaknesses, 'weaknesses'),
      suggestions: this.validateStringArray(parsed.suggestions, 'suggestions'),
    };
  },

  validateAtsScore(score) {
    const num = Number(score);
    if (isNaN(num)) return 50;
    return Math.min(100, Math.max(0, Math.round(num)));
  },

  validateStringArray(arr, fieldName) {
    if (!Array.isArray(arr)) {
      console.warn(`AI response '${fieldName}' not an array, defaulting to empty`);
      return [];
    }
    return arr.filter((item) => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim());
  },
};

export default aiService;
