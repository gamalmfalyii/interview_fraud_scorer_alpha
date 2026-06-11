const transcriptInput = document.querySelector("#transcriptInput");
const fileInput = document.querySelector("#fileInput");
const videoInput = document.querySelector("#videoInput");
const clearButton = document.querySelector("#clearButton");
const scoreValue = document.querySelector("#scoreValue");
const topScoreValue = document.querySelector("#topScoreValue");
const topRiskLabel = document.querySelector("#topRiskLabel");
const topRiskCopy = document.querySelector("#topRiskCopy");
const scoreRing = document.querySelector("#scoreRing");
const meterFill = document.querySelector("#meterFill");
const topMeterFill = document.querySelector("#topMeterFill");
const riskLabel = document.querySelector("#riskLabel");
const riskCopy = document.querySelector("#riskCopy");
const wordCount = document.querySelector("#wordCount");
const answerCount = document.querySelector("#answerCount");
const avgAnswer = document.querySelector("#avgAnswer");
const wordCountLabel = document.querySelector("#wordCountLabel");
const answerCountLabel = document.querySelector("#answerCountLabel");
const avgAnswerLabel = document.querySelector("#avgAnswerLabel");
const videoLength = document.querySelector("#videoLength");
const participantCount = document.querySelector("#participantCount");
const videoResolution = document.querySelector("#videoResolution");
const confidenceLabel = document.querySelector("#confidenceLabel");
const signalsList = document.querySelector("#signalsList");
const sectionsList = document.querySelector("#sectionsList");
const sectionsCount = document.querySelector("#sectionsCount");
const scoreBasisText = document.querySelector("#scoreBasisText");
const videoStatusText = document.querySelector("#videoStatusText");
const transcriptionStatusText = document.querySelector("#transcriptionStatusText");
const reviewText = document.querySelector("#reviewText");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");

let uploadedVideoAnalysis = {
  evidence: [],
  duration: 0,
  fileName: "",
  hasAnalysis: false,
  points: 0,
  resolution: "",
  summary: "No video uploaded."
};

const maxTranscriptionBytes = 25 * 1024 * 1024;

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;
    tabButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    tabPanels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.panel === target));
  });
});

const sampleTranscript = `Interviewer: Can you walk me through a production issue you debugged recently?
Candidate: Certainly. First, I would like to clarify that debugging production issues requires a systematic approach. I would begin by reviewing logs, identifying anomalies, and isolating the root cause. Furthermore, I would communicate with stakeholders throughout the process.

Interviewer: What did you personally change?
Candidate: As an AI language model, I do not have personal experiences, but a strong answer would include tracing the deployment, checking metrics, and writing a remediation plan.

Interviewer: Which metric told you the fix worked?
Candidate: The key metric would likely be error rate reduction. In conclusion, this demonstrates a thoughtful and scalable approach.`;

const fillerPatterns = [
  /\bas an ai language model\b/gi,
  /\bi don't have personal (experience|experiences|opinions)\b/gi,
  /\bcertainly[,.]?\b/gi,
  /\bfurthermore\b/gi,
  /\bmoreover\b/gi,
  /\bin conclusion\b/gi,
  /\bit is important to note\b/gi,
  /\bdelve\b/gi,
  /\bholistic\b/gi,
  /\bleverage\b/gi,
  /\brobust\b/gi,
  /\bscalable\b/gi
];

const genericPatterns = [
  /\bi would\b/gi,
  /\bone should\b/gi,
  /\bbest practices\b/gi,
  /\bstakeholders\b/gi,
  /\bsystematic approach\b/gi,
  /\broot cause\b/gi,
  /\bclear communication\b/gi
];

const polishTransitionPatterns = [
  /\bfirst\b/gi,
  /\bsecond\b/gi,
  /\bfinally\b/gi,
  /\bfurthermore\b/gi,
  /\bmoreover\b/gi,
  /\btherefore\b/gi,
  /\badditionally\b/gi,
  /\bin summary\b/gi,
  /\bin conclusion\b/gi
];

const buzzwordPatterns = [
  /\bstakeholders?\b/gi,
  /\btrust\b/gi,
  /\bclarity\b/gi,
  /\balignment\b/gi,
  /\bcross[- ]functional\b/gi,
  /\bscalable\b/gi,
  /\boperational\b/gi,
  /\befficiency\b/gi,
  /\bbusiness impact\b/gi,
  /\bdata quality\b/gi,
  /\bownership\b/gi,
  /\bmodernization\b/gi,
  /\bvisibility\b/gi,
  /\bgovernance\b/gi
];

const grittyDetailPatterns = [
  /\bbug\b/gi,
  /\bfailed\b/gi,
  /\bbroke\b/gi,
  /\brollback\b/gi,
  /\btrade[- ]?off\b/gi,
  /\bedge case\b/gi,
  /\bquirk\b/gi,
  /\bconstraint\b/gi,
  /\bincident\b/gi,
  /\bmissed\b/gi,
  /\bwrong\b/gi,
  /\bdebug\b/gi,
  /\bquery plan\b/gi,
  /\bpartition\b/gi,
  /\btimeout\b/gi,
  /\bbackfill\b/gi
];

const abstractionPatterns = [
  /\bthe main thing\b/gi,
  /\bwhat matters\b/gi,
  /\bat the end of the day\b/gi,
  /\bthe goal was\b/gi,
  /\bthe key is\b/gi,
  /\bthe biggest thing\b/gi,
  /\bit's about\b/gi,
  /\bfrom a business perspective\b/gi,
  /\busers lose trust\b/gi,
  /\bmove faster\b/gi
];

const identitySpecificityPatterns = [
  /\barchitecture decision[s]?\b/gi,
  /\borg structure\b/gi,
  /\breported to\b/gi,
  /\bmanager\b/gi,
  /\bstakeholder dynamic[s]?\b/gi,
  /\bproduction incident[s]?\b/gi,
  /\bescalation path\b/gi,
  /\bdeployment process\b/gi,
  /\bnaming convention[s]?\b/gi,
  /\bslack\b/gi,
  /\bjira\b/gi,
  /\bdashboard[s]?\b/gi,
  /\bkpi owner(ship)?\b/gi
];

const timelinePatterns = [
  /\b(month|quarter|q[1-4]|year|after|before|then|next|later|transition|timeline)\b/gi,
  /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
  /\b20\d{2}\b/g
];

const questionReframePatterns = [
  /\bthat's a great question\b/gi,
  /\bthe way i think about\b/gi,
  /\bto answer that\b/gi,
  /\blet me break that down\b/gi,
  /\bwhat you're asking\b/gi,
  /\bi would frame it\b/gi
];

const overBusinessLanguagePatterns = [
  /\bcross[- ]functional alignment\b/gi,
  /\bleverag(e|ing) synergies\b/gi,
  /\bend[- ]to[- ]end ownership\b/gi,
  /\bstakeholder alignment\b/gi,
  /\bdrive impact\b/gi,
  /\bunlock value\b/gi,
  /\bstrategic partnership\b/gi,
  /\bbusiness outcomes?\b/gi
];

const latencyOrCoachingPatterns = [
  /\b(delay|delayed|pause|paused|latency|lag|waited|long silence|silence)\b/gi,
  /\b(reading|read from|script|off[- ]?script|coaching|earpiece|hidden chat|fed answers|proxy)\b/gi,
  /\binterrupt(ed|ion)?\b/gi
];

const audioVideoConcernPatterns = [
  /\bvoice tone changed\b/gi,
  /\baudio compression\b/gi,
  /\bmouth[- ]?clicks?\b/gi,
  /\bbreathing absent\b/gi,
  /\bpronunciation inconsistenc(y|ies)\b/gi,
  /\brobotic cadence\b/gi,
  /\bcamera off\b/gi,
  /\brefus(ed|es) camera\b/gi
];

const visualCameraBehaviorPatterns = [
  /\beyes? (track|tracking|flick|flicks|scan|scanning|look|looking) (left|right|off[- ]screen|to another monitor|toward one fixed region)\b/gi,
  /\bscan[- ]and[- ]return\b/gi,
  /\blooking at camera only during (intro|introduction|rehearsed)\b/gi,
  /\beye focus inconsistent\b/gi,
  /\bpupillary focus\b/gi,
  /\bmultiple screens?\b/gi,
  /\bsecondary monitor reflection\b/gi,
  /\bglasses reflection\b/gi
];

const deepfakeArtifactPatterns = [
  /\blip sync\b/gi,
  /\blip motion\b/gi,
  /\baudio timing mismatch\b/gi,
  /\bjaw movement\b/gi,
  /\bconsonants?\b/gi,
  /\bplosives?\b/gi,
  /\bteeth rendering\b/gi,
  /\bmouth blur\b/gi,
  /\bblur(ring)? around mouth\b/gi,
  /\bfacial edges? shimmer\b/gi,
  /\bbeard instability\b/gi,
  /\bhairline instability\b/gi,
  /\bhalo artifacts?\b/gi,
  /\bface lighting inconsistent\b/gi,
  /\bexposure shifts? only on face\b/gi,
  /\bbackground blur\b/gi,
  /\bwebcam noise pattern\b/gi
];

const physicalityPatterns = [
  /\bminimal (natural )?fidgeting\b/gi,
  /\bhead motion (unnaturally smooth|constrained)\b/gi,
  /\blimited blinking\b/gi,
  /\bposture frozen\b/gi,
  /\bhands rarely visible\b/gi,
  /\bdelayed facial expressions?\b/gi,
  /\basymmetric shoulder\b/gi,
  /\basymmetric head posture\b/gi,
  /\bhidden earbud\b/gi
];

const realTimeAssistancePatterns = [
  /\boff[- ]screen coaching\b/gi,
  /\bpauses? while reading\b/gi,
  /\baudio muted before answers?\b/gi,
  /\btyping sounds? during answers?\b/gi,
  /\bdramatically stronger after pauses?\b/gi,
  /\breformulates? interviewer question verbatim\b/gi,
  /\bsemantic similarity between question and answer\b/gi,
  /\bsudden precision after vague opening\b/gi,
  /\binconsistent terminology\b/gi,
  /\btiny pauses? mid[- ]sentence\b/gi,
  /\bdelayed repetition cadence\b/gi,
  /\bhearing and speaking rhythm\b/gi,
  /\bstarts answering before (processing|cognitively processing)\b/gi,
  /\bearpiece\b/gi,
  /\brelay assistance\b/gi
];

const liveCodingAbnormalityPatterns = [
  /\bmemorized syntax\b/gi,
  /\bweak debugging\b/gi,
  /\bslow typing\b/gi,
  /\bfast conceptual answers?\b/gi,
  /\bsuspiciously clean solution\b/gi,
  /\blittle iteration\b/gi,
  /\bunable to explain why code works\b/gi,
  /\bline[- ]by[- ]line\b/gi,
  /\brequirements change\b/gi,
  /\binjects? bugs?\b/gi,
  /\benvironment differs\b/gi,
  /\bperformance collapses\b/gi,
  /\bresists interactive debugging\b/gi
];

const architectureVideoPatterns = [
  /\bhigh abstraction only\b/gi,
  /\bavoid(s|ed)? constraints\b/gi,
  /\bskip(s|ped)? operational details\b/gi,
  /\bfail(s|ed)? capacity estimation\b/gi,
  /\bcannot explain production tradeoffs\b/gi,
  /\bincrementally\b/gi,
  /\bpoor collaboration rhythm\b/gi,
  /\banswers feel submitted\b/gi
];

const interviewManagementPatterns = [
  /\bpush(es|ed)? for audio[- ]only\b/gi,
  /\brefus(es|ed)? screen share\b/gi,
  /\bwants? async take[- ]homes? only\b/gi,
  /\bavoids? multiple interviewer panels?\b/gi,
  /\bpersistent webcam failures?\b/gi,
  /\bpersistent audio failures?\b/gi,
  /\bduring deep technical sections?\b/gi
];

const identityMismatchPatterns = [
  /\blinkedin\/video appearance mismatch\b/gi,
  /\bappearance mismatch\b/gi,
  /\bdifferent accent\b/gi,
  /\bdifferent register\b/gi,
  /\bintro and technical sections\b/gi,
  /\bresume seniority inconsistent\b/gi,
  /\bcommunication maturity\b/gi,
  /\bdifferent communication style\b/gi,
  /\bacross interview rounds\b/gi
];

const verificationFailurePatterns = [
  /\b(can't|cannot|couldn't|unable to) (explain|describe|walk through|simplify|whiteboard|reason)\b/gi,
  /\bnot sure\b/gi,
  /\bi don't remember\b/gi,
  /\bi was not involved\b/gi,
  /\bwould have\b/gi,
  /\bprobably\b/gi
];

const resumeOrBackgroundQuestionPatterns = [
  /\b(background|resume|experience|company|project|role|title|timeline|transition|report to|manager)\b/gi
];

const technicalProbePatterns = [
  /\b(debug|tradeoff|production|failure|incident|metric|constraint|architecture|whiteboard|simplify|walk me through|deep dive|why did|how did)\b/gi
];

const simpleQuestionPatterns = [
  /\b(tell me about yourself|walk me through your background|what do you do|why this role|what are you looking for)\b/gi
];

const chronologyDriftPatterns = [
  /\b(can't remember|do not remember|don't remember|around that time|roughly|maybe later|not sure when|timeline is fuzzy)\b/gi
];

const behavioralRedFlagPatterns = [
  /\b(refus(ed|es)? camera|camera off|asynchronous only|questions in advance|send questions beforehand|excessive concern about recording|abruptly disconnected|disconnect(ed)? during)\b/gi
];

const aiCorruptionPairs = [
  { expected: "Airflow schedules", corrupted: /\bair force schedule[s]?\b/gi },
  { expected: "business reviews", corrupted: /\bbusiness really use\b/gi },
  { expected: "incremental models", corrupted: /\bnetwork speed zones\b/gi },
  { expected: "BI tools", corrupted: /\bvery full cycle collaborative way\b/gi },
  { expected: "dbt", corrupted: /\bdelphi code\b/gi },
  { expected: "pipeline", corrupted: /\bpanelist chefs\b/gi },
  { expected: "reporting tables", corrupted: /\bpolling tables\b/gi },
  { expected: "ad hoc requests", corrupted: /\bad hoc request[s]? and team recording\b/gi }
];

const misplacedPhraseRules = [
  {
    prompt: /\b(walk me through|tell me about|describe|what did you|when did you|why did you|how did you)\b/i,
    phrase: /\b(as an ai language model|i do not have personal experiences|i don't have personal experience)\b/i,
    label: "AI disclaimer in a personal-experience answer"
  },
  {
    prompt: /\b(what did you|which|when|where|who|how many|what metric|what tool)\b/i,
    phrase: /\b(it depends|without more context|generally speaking|in a typical scenario)\b/i,
    label: "broad caveat after a direct question"
  },
  {
    prompt: /\b(first|start|begin|initially|walk me through)\b/i,
    phrase: /\b(in conclusion|in summary|to summarize)\b/i,
    label: "closing phrase appears too early in the answer"
  },
  {
    prompt: /\b(personally|your role|you personally|your contribution|your decision)\b/i,
    phrase: /\b(a strong answer would|one should|the candidate should|best practice would be)\b/i,
    label: "template-style advice instead of personal ownership"
  }
];

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function wordsFrom(text) {
  return text.toLowerCase().match(/[a-z0-9']+/g) || [];
}

function countMatches(text, patterns) {
  return patterns.reduce((total, pattern) => total + (text.match(pattern) || []).length, 0);
}

function extractMatches(text, patterns, limit = 4) {
  const matches = [];

  patterns.forEach((pattern) => {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
    const globalPattern = new RegExp(pattern.source, flags);

    [...text.matchAll(globalPattern)].forEach((match) => {
      const value = match[0].trim();

      if (value && !matches.some((existing) => existing.toLowerCase() === value.toLowerCase())) {
        matches.push(value);
      }
    });
  });

  return matches.slice(0, limit);
}

function compactNumber(value) {
  return Number.isFinite(value) ? Math.round(value * 10) / 10 : 0;
}

function formatDuration(seconds) {
  if (!seconds) {
    return "--";
  }

  const rounded = Math.round(seconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const remainingSeconds = rounded % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function participantTotal(text) {
  const participantMatch = text.match(/\bParticipants:\s*([^]+?)(?:\s+Interviewers:|\s+Summary\b|\n|$)/i);

  if (participantMatch) {
    const names = participantMatch[1]
      .split(/,| and /i)
      .map((name) => name.trim())
      .filter(Boolean);

    if (names.length > 0) {
      return names.length;
    }
  }

  const turns = splitTurns(text);
  const speakers = new Set(turns.map((turn) => turn.speaker).filter(Boolean));
  return speakers.size;
}

function addEvidence(evidence, label, excerpt, impact, explanation) {
  if (!excerpt && impact <= 0) {
    return;
  }

  evidence.push({
    excerpt,
    explanation,
    impact,
    label
  });
}

function splitAnswers(text) {
  const turns = splitTurns(text);
  const candidateTurns = turns
    .filter((turn) => /candidate/.test(turn.role || turn.speaker))
    .map((turn) => turn.text)
    .filter(Boolean);

  if (candidateTurns.length > 0) {
    return candidateTurns;
  }

  const speakerBlocks = text
    .split(/\n(?=[A-Z][A-Za-z .'-]{1,34}:\s*)/g)
    .map((block) => block.trim())
    .filter(Boolean);

  const answerBlocks = speakerBlocks
    .filter((block) => !/^interviewer\s*:/i.test(block))
    .map((block) => block.replace(/^[A-Z][A-Za-z .'-]{1,34}:\s*/, "").trim())
    .filter(Boolean);

  if (answerBlocks.length > 0) {
    return answerBlocks;
  }

  return text
    .split(/\n{2,}/g)
    .map((block) => block.trim())
    .filter(Boolean);
}

function splitTurns(text) {
  const roleMarkers = [...text.matchAll(/\b([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){1,4})\s+\((Interviewer|Candidate)\):\s*/g)];

  if (roleMarkers.length > 0) {
    return roleMarkers.map((marker, index) => {
      const start = marker.index + marker[0].length;
      const end = index + 1 < roleMarkers.length ? roleMarkers[index + 1].index : text.length;

      return {
        role: marker[2].toLowerCase(),
        speaker: marker[1].trim().toLowerCase(),
        text: text.slice(start, end).trim()
      };
    });
  }

  return text
    .split(/\n(?=[A-Z][A-Za-z .'-]{1,34}:\s*)/g)
    .map((block) => {
      const match = block.trim().match(/^([A-Z][A-Za-z .'-]{1,34}):\s*([\s\S]*)$/);
      if (!match) {
        return null;
      }

      return {
        role: "",
        speaker: match[1].trim().toLowerCase(),
        text: match[2].trim()
      };
    })
    .filter(Boolean);
}

function questionAnswerPairs(text) {
  const turns = splitTurns(text);
  const pairs = [];

  for (let index = 0; index < turns.length - 1; index += 1) {
    const current = turns[index];
    const next = turns[index + 1];
    const currentIsInterviewer = /interviewer|recruiter|hiring manager/.test(`${current.role} ${current.speaker}`);
    const nextIsInterviewer = /interviewer|recruiter|hiring manager/.test(`${next.role} ${next.speaker}`);

    if (currentIsInterviewer && !nextIsInterviewer) {
      pairs.push({
        question: current.text,
        answer: next.text
      });
    }
  }

  return pairs;
}

function lexicalDiversity(words) {
  if (words.length === 0) {
    return 0;
  }

  return new Set(words).size / words.length;
}

function sentenceStats(text) {
  const sentences = text
    .split(/[.!?]+/)
    .map((sentence) => wordsFrom(sentence).length)
    .filter((count) => count > 3);

  if (sentences.length < 3) {
    return {
      average: 0,
      count: sentences.length,
      coefficient: 1,
      standardDeviation: 0
    };
  }

  const mean = sentences.reduce((sum, count) => sum + count, 0) / sentences.length;
  const variance = sentences.reduce((sum, count) => sum + (count - mean) ** 2, 0) / sentences.length;
  const standardDeviation = Math.sqrt(variance);

  return {
    average: mean,
    count: sentences.length,
    coefficient: standardDeviation / mean,
    standardDeviation
  };
}

function repeatedAnswerOpenings(answers) {
  const openings = answers
    .map((answer) => wordsFrom(answer).slice(0, 3).join(" "))
    .filter((opening) => opening.split(" ").length === 3);
  const uniqueOpenings = new Set(openings);

  return openings.length - uniqueOpenings.size;
}

function answerLengthConsistency(answerWordCounts) {
  if (answerWordCounts.length < 3) {
    return 1;
  }

  const mean = answerWordCounts.reduce((sum, count) => sum + count, 0) / answerWordCounts.length;
  const variance =
    answerWordCounts.reduce((sum, count) => sum + (count - mean) ** 2, 0) / answerWordCounts.length;

  return Math.sqrt(variance) / mean;
}

function starStyleMarkers(text) {
  return countMatches(text, [
    /\bat .+?,/gi,
    /\bfirst\b/gi,
    /\bthen\b/gi,
    /\bafter that\b/gi,
    /\bthe result\b/gi,
    /\bwhat i learned\b/gi,
    /\bsituation\b/gi,
    /\btask\b/gi,
    /\baction\b/gi,
    /\bresult\b/gi
  ]);
}

function overPolishedConsistency(text, words, answers, answerWordCounts) {
  const stats = sentenceStats(text);
  const diversity = lexicalDiversity(words);
  const transitionDensity = words.length === 0 ? 0 : countMatches(text, polishTransitionPatterns) / words.length;
  const repeatedOpenings = repeatedAnswerOpenings(answers);
  const answerConsistency = answerLengthConsistency(answerWordCounts);

  let points = 0;
  const reasons = [];

  if (words.length >= 120 && diversity < 0.5) {
    points += 4;
    reasons.push("controlled vocabulary");
  }

  if (stats.count >= 5 && stats.coefficient < 0.42) {
    points += 5;
    reasons.push("similar sentence lengths");
  }

  if (answerWordCounts.length >= 3 && answerConsistency < 0.38) {
    points += 4;
    reasons.push("even answer lengths");
  }

  if (transitionDensity > 0.025) {
    points += 4;
    reasons.push("dense transition wording");
  }

  if (repeatedOpenings > 0) {
    points += repeatedOpenings * 3;
    reasons.push("repeated answer openings");
  }

  const detail =
    reasons.length === 0
      ? `Natural variation detected across ${stats.count} sentence${stats.count === 1 ? "" : "s"}.`
      : `Flagged for ${reasons.join(", ")}. Sentence variation ${Math.round(
          stats.coefficient * 100
        )}%, vocabulary variation ${Math.round(diversity * 100)}%.`;

  return {
    detail,
    points: clamp(points, 0, 18)
  };
}

function transcriptArtifactEvidence(text) {
  const evidence = [];
  let points = 0;

  aiCorruptionPairs.forEach((pair) => {
    const matches = extractMatches(text, [pair.corrupted], 3);
    matches.forEach((match) => {
      points += 12;
      addEvidence(
        evidence,
        "LLM-ish audio repair",
        match,
        12,
        `Looks like semantic reconstruction of "${pair.expected}" rather than a normal typo.`
      );
    });
  });

  const malformedMirrorMatches = extractMatches(text, [
    /\b(air force schedule|business really use|network speed zones|very full cycle collaborative way|delphi code|panelist chefs|polling tables)\b/gi
  ], 12);
  const duplicateMalformedCount = malformedMirrorMatches.length;

  if (duplicateMalformedCount >= 4) {
    points += 14;
    addEvidence(
      evidence,
      "Repeated malformed repair pattern",
      `${duplicateMalformedCount} LLM-ish malformed phrases`,
      14,
      "Multiple semantic substitutions appearing together suggest cleanup/reconstruction artifacts, not ordinary speaker labeling."
    );
  }

  return {
    evidence,
    points: clamp(points, 0, 40)
  };
}

function behavioralTranscriptEvidence(text) {
  const evidence = [];
  let points = 0;
  const latencyMatches = extractMatches(text, latencyOrCoachingPatterns, 8);
  const audioVideoMatches = extractMatches(text, audioVideoConcernPatterns, 8);
  const visualMatches = extractMatches(text, visualCameraBehaviorPatterns, 10);
  const deepfakeMatches = extractMatches(text, deepfakeArtifactPatterns, 10);
  const physicalityMatches = extractMatches(text, physicalityPatterns, 10);
  const assistanceMatches = extractMatches(text, realTimeAssistancePatterns, 10);
  const liveCodingMatches = extractMatches(text, liveCodingAbnormalityPatterns, 10);
  const architectureMatches = extractMatches(text, architectureVideoPatterns, 10);
  const managementMatches = extractMatches(text, interviewManagementPatterns, 10);
  const identityMismatchMatches = extractMatches(text, identityMismatchPatterns, 10);

  latencyMatches.forEach((match) => {
    const impact = /coaching|earpiece|hidden chat|fed answers|proxy/i.test(match) ? 14 : 8;
    points += impact;
    addEvidence(
      evidence,
      "Latency/coaching note",
      match,
      impact,
      "This is only scored because the transcript or notes explicitly mention delay, coaching, interruption handling, or proxy-like behavior."
    );
  });

  audioVideoMatches.forEach((match) => {
    const impact = /camera|refus/i.test(match) ? 12 : 8;
    points += impact;
    addEvidence(
      evidence,
      "Audio/video note",
      match,
      impact,
      "Audio and video signals are not inferred from text; they count only when explicitly documented."
    );
  });

  visualMatches.forEach((match) => {
    points += 10;
    addEvidence(
      evidence,
      "Visual/camera behavior",
      match,
      10,
      "This video-interview signal is scored only because eye movement, camera focus, or multi-screen behavior was explicitly noted."
    );
  });

  deepfakeMatches.forEach((match) => {
    points += 14;
    addEvidence(
      evidence,
      "Lip-sync/deepfake artifact",
      match,
      14,
      "This is a high-sensitivity video signal and should be corroborated with other evidence before action."
    );
  });

  physicalityMatches.forEach((match) => {
    points += 8;
    addEvidence(
      evidence,
      "Motion/physicality signal",
      match,
      8,
      "Natural fidgeting, blinking, head motion, hands, and expression timing can be useful only as part of a broader cluster."
    );
  });

  assistanceMatches.forEach((match) => {
    points += 12;
    addEvidence(
      evidence,
      "Real-time assistance signal",
      match,
      12,
      "This maps to off-screen coaching, hidden AI copilot use, earpiece relay, or answer-reading behavior."
    );
  });

  liveCodingMatches.forEach((match) => {
    points += 12;
    addEvidence(
      evidence,
      "Live coding abnormality",
      match,
      12,
      "This maps to memorized syntax, weak debugging, little iteration, or collapse when requirements change."
    );
  });

  architectureMatches.forEach((match) => {
    points += 10;
    addEvidence(
      evidence,
      "Architecture/system-design concern",
      match,
      10,
      "This maps to high abstraction, skipped constraints, weak capacity reasoning, or inability to explain tradeoffs incrementally."
    );
  });

  managementMatches.forEach((match) => {
    points += 12;
    addEvidence(
      evidence,
      "Interview management manipulation",
      match,
      12,
      "This maps to audio-only pressure, screen-share refusal, async-only pressure, or claimed device failures during probing."
    );
  });

  identityMismatchMatches.forEach((match) => {
    points += 12;
    addEvidence(
      evidence,
      "Identity mismatch signal",
      match,
      12,
      "This maps to appearance, accent/register, seniority, or communication-style mismatch across interview contexts."
    );
  });

  uploadedVideoAnalysis.evidence.forEach((item) => {
    points += item.impact;
    evidence.push({
      ...item,
      label: `Video upload: ${item.label}`
    });
  });

  return {
    evidence,
    points: clamp(points, 0, 60)
  };
}

function chronologyConsistencyEvidence(text) {
  const evidence = [];
  let points = 0;
  const driftMatches = extractMatches(text, chronologyDriftPatterns, 6);

  driftMatches.forEach((match) => {
    points += 8;
    addEvidence(
      evidence,
      "Timeline uncertainty",
      match,
      8,
      "The rubric flags subtle timeline drift or inability to explain work artifacts in chronological order."
    );
  });

  return {
    evidence,
    points: clamp(points, 0, 24)
  };
}

function createVideoElement(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = URL.createObjectURL(file);
    video.addEventListener("loadedmetadata", () => resolve(video), { once: true });
    video.addEventListener("error", () => reject(new Error("Could not read video metadata.")), { once: true });
  });
}

function nextPaint() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function seekVideo(video, time) {
  return new Promise((resolve) => {
    const finish = () => resolve();
    video.addEventListener("seeked", finish, { once: true });
    video.currentTime = Math.min(Math.max(time, 0), Math.max(video.duration - 0.05, 0));
  });
}

function frameMetrics(context, width, height) {
  const data = context.getImageData(0, 0, width, height).data;
  let brightness = 0;
  const sample = [];

  for (let index = 0; index < data.length; index += 16) {
    const value = (data[index] + data[index + 1] + data[index + 2]) / 3;
    brightness += value;
    sample.push(value);
  }

  return {
    brightness: brightness / sample.length,
    sample
  };
}

function averageFrameDifference(left, right) {
  if (!left || !right || left.length !== right.length) {
    return 0;
  }

  let total = 0;
  for (let index = 0; index < left.length; index += 1) {
    total += Math.abs(left[index] - right[index]);
  }

  return total / left.length;
}

function standardDeviation(values) {
  if (values.length === 0) {
    return 0;
  }

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

async function analyzeVideoFrames(file) {
  const evidence = [];
  videoStatusText.textContent = `Reading video metadata for ${file.name}...`;
  await nextPaint();
  const video = await createVideoElement(file);
  videoStatusText.textContent = `Sampling ${Math.min(16, Math.max(6, Math.floor(video.duration / 5)))} video frames...`;
  await nextPaint();
  const canvas = document.createElement("canvas");
  const width = 160;
  const height = Math.max(90, Math.round((video.videoHeight / Math.max(video.videoWidth, 1)) * width));
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const samples = Math.min(16, Math.max(6, Math.floor(video.duration / 5)));
  const frames = [];

  for (let index = 0; index < samples; index += 1) {
    const time = video.duration * ((index + 1) / (samples + 1));
    await seekVideo(video, time);
    context.drawImage(video, 0, 0, width, height);
    frames.push(frameMetrics(context, width, height));
  }

  URL.revokeObjectURL(video.src);

  const differences = [];
  for (let index = 1; index < frames.length; index += 1) {
    differences.push(averageFrameDifference(frames[index - 1].sample, frames[index].sample));
  }

  const brightnessValues = frames.map((frame) => frame.brightness);
  const avgMotion = differences.reduce((sum, value) => sum + value, 0) / Math.max(differences.length, 1);
  const frozenPairs = differences.filter((value) => value < 1.6).length;
  const brightnessShift = standardDeviation(brightnessValues);

  if (video.duration >= 90 && avgMotion < 2.4) {
    addEvidence(
      evidence,
      "Low visible motion",
      `${compactNumber(avgMotion)} avg frame difference across ${samples} samples`,
      10,
      "Long video with very low sampled motion can support the rubric's frozen posture or constrained physicality signal."
    );
  }

  if (frozenPairs >= Math.max(3, Math.floor(samples * 0.35))) {
    addEvidence(
      evidence,
      "Repeated near-static frames",
      `${frozenPairs}/${Math.max(samples - 1, 1)} adjacent samples nearly unchanged`,
      8,
      "Repeated near-static samples can indicate limited natural fidgeting, frozen posture, or constrained head motion."
    );
  }

  if (brightnessShift > 28) {
    addEvidence(
      evidence,
      "Exposure/lighting instability",
      `${compactNumber(brightnessShift)} brightness variation`,
      8,
      "Large sampled brightness shifts can support lighting or compositing review, especially when paired with other visual concerns."
    );
  }

  return {
    duration: video.duration,
    evidence,
    frameSamples: samples,
    resolution: `${video.videoWidth}x${video.videoHeight}`
  };
}

async function analyzeVideoAudio(file) {
  const evidence = [];

  try {
    videoStatusText.textContent = "Analyzing audio energy and pauses...";
    await nextPaint();
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      return { evidence, note: "Audio analysis is not available in this browser." };
    }

    const context = new AudioContextConstructor();
    const buffer = await context.decodeAudioData(await file.arrayBuffer());
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    const windowSize = Math.max(1, Math.floor(sampleRate * 0.5));
    const rmsValues = [];

    for (let index = 0; index < data.length; index += windowSize) {
      let sum = 0;
      const end = Math.min(index + windowSize, data.length);
      for (let sample = index; sample < end; sample += 1) {
        sum += data[sample] * data[sample];
      }
      rmsValues.push(Math.sqrt(sum / Math.max(end - index, 1)));
    }

    await context.close();

    const quietWindows = rmsValues.filter((value) => value < 0.012).length;
    const quietRatio = quietWindows / Math.max(rmsValues.length, 1);
    const rmsDeviation = standardDeviation(rmsValues);

    if (quietRatio > 0.42 && buffer.duration >= 90) {
      addEvidence(
        evidence,
        "High silence/pause ratio",
        `${Math.round(quietRatio * 100)}% quiet half-second windows`,
        10,
        "Frequent quiet windows can support latency or pause-pattern review, but should be compared with interview format."
      );
    }

    if (rmsDeviation < 0.008 && buffer.duration >= 90) {
      addEvidence(
        evidence,
        "Very uniform audio energy",
        `${compactNumber(rmsDeviation)} RMS deviation`,
        6,
        "Very even audio energy can support a robotic cadence review when paired with other signals."
      );
    }

    return { duration: buffer.duration, evidence };
  } catch (error) {
    return { evidence, note: "Audio track could not be decoded locally." };
  }
}

async function analyzeVideoFile(file) {
  videoStatusText.textContent = `Analyzing ${file.name}...`;
  await nextPaint();

  const [frameResult, audioResult] = await Promise.all([analyzeVideoFrames(file), analyzeVideoAudio(file)]);
  const evidence = [...frameResult.evidence, ...audioResult.evidence];
  const points = clamp(evidence.reduce((sum, item) => sum + item.impact, 0), 0, 60);

  uploadedVideoAnalysis = {
    evidence,
    duration: frameResult.duration,
    fileName: file.name,
    hasAnalysis: true,
    points,
    resolution: frameResult.resolution,
    summary:
      evidence.length > 0
        ? `${file.name}: analyzed ${Math.round(frameResult.duration)}s at ${frameResult.resolution}; ${frameResult.frameSamples} frame samples; ${evidence.length} video signal${evidence.length === 1 ? "" : "s"} found.${audioResult.note ? ` ${audioResult.note}` : ""}`
        : `${file.name}: analysis complete. ${Math.round(frameResult.duration)}s at ${frameResult.resolution}; ${frameResult.frameSamples} frame samples; no measurable video signals crossed the threshold.${audioResult.note ? ` ${audioResult.note}` : ""}`
  };

  videoStatusText.textContent = uploadedVideoAnalysis.summary;
  updateAnalysis();
}

async function transcribeVideoFile(file) {
  if (file.size > maxTranscriptionBytes) {
    transcriptionStatusText.textContent =
      "Transcription skipped: video is over 25 MB. Upload a shorter clip or compressed audio track.";
    return;
  }

  transcriptionStatusText.textContent = `Transcribing ${file.name}...`;
  await nextPaint();

  try {
    const response = await fetch("/api/transcribe-video", {
      method: "POST",
      headers: {
        "Content-Type": file.type || "video/mp4",
        "X-Filename": encodeURIComponent(file.name)
      },
      body: file
    });
    const result = await response.json();

    if (!response.ok) {
      transcriptionStatusText.textContent = result.error || "Transcription failed.";
      return;
    }

    transcriptInput.value = result.text || "";
    transcriptionStatusText.textContent = result.text
      ? `Transcript generated from ${file.name}.`
      : `Transcription finished, but no speech text was returned for ${file.name}.`;
    updateAnalysis();
  } catch (error) {
    transcriptionStatusText.textContent =
      "Transcription request failed. Confirm the local server is running with OPENAI_API_KEY configured.";
  }
}

function videoOnlyGuidanceEvidence() {
  if (!uploadedVideoAnalysis.hasAnalysis || uploadedVideoAnalysis.evidence.length > 0) {
    return null;
  }

  return {
    answer: "Video was analyzed locally without transcript text.",
    evidence: [
      {
        excerpt: uploadedVideoAnalysis.fileName || "Uploaded video",
        explanation:
          "No threshold-level motion, exposure, silence, or audio-energy issue was detected. This does not verify identity or authenticity; it means the local technical checks did not find a strong video-only signal.",
        impact: 0,
        label: "Video-only baseline"
      }
    ],
    index: -5,
    question: "",
    score: 1,
    title: "Video-Only Analysis"
  };
}

function oddlyPlacedPhrases(text) {
  const pairs = questionAnswerPairs(text);
  const matches = [];

  pairs.forEach((pair) => {
    misplacedPhraseRules.forEach((rule) => {
      if (rule.prompt.test(pair.question) && rule.phrase.test(pair.answer)) {
        matches.push(rule.label);
      }
    });
  });

  const uniqueMatches = [...new Set(matches)];
  const genericMisplacements = countMatches(text, [
    /\b(as mentioned earlier|as previously stated)\b/gi,
    /\bi apologize\b/gi,
    /\bi hope this helps\b/gi,
    /\blet me know if you need\b/gi
  ]);

  const points = uniqueMatches.length * 7 + genericMisplacements * 4;
  const detailParts = [];

  if (uniqueMatches.length > 0) {
    detailParts.push(uniqueMatches.join(", "));
  }

  if (genericMisplacements > 0) {
    detailParts.push(`${genericMisplacements} chat-style phrase${genericMisplacements === 1 ? "" : "s"}`);
  }

  return {
    points: clamp(points, 0, 16),
    detail:
      detailParts.length > 0
        ? `Found ${detailParts.join("; ")}.`
        : "No major phrases appear out of place for the surrounding question."
  };
}

function sectionExplanation(pair, index) {
  const words = wordsFrom(pair.answer);
  const questionWords = wordsFrom(pair.question);
  const answerStats = sentenceStats(pair.answer);
  const specificity = personalSpecificity(pair.answer);
  const identityDetails = countMatches(pair.answer, identitySpecificityPatterns);
  const timelineDetails = countMatches(pair.answer, timelinePatterns);
  const grittyDetails = countMatches(pair.answer, grittyDetailPatterns);
  const reframeMatches = extractMatches(pair.answer, questionReframePatterns, 3);
  const businessLanguageMatches = extractMatches(pair.answer, overBusinessLanguagePatterns, 5);
  const verificationFailureMatches = extractMatches(pair.answer, verificationFailurePatterns, 4);
  const abstractionMatches = extractMatches(pair.answer, abstractionPatterns, 4);
  const starMarkers = starStyleMarkers(pair.answer);
  const hesitationCount = countMatches(pair.answer, [/\b(um|uh|like|you know|sort of|kind of)\b/gi]);
  const evidence = [];
  let risk = 0;

  if (countMatches(pair.question, resumeOrBackgroundQuestionPatterns) > 0 && words.length >= 55 && identityDetails <= 1) {
    risk += 18;
    addEvidence(
      evidence,
      "Identity/background inconsistency",
      `${identityDetails} artifact/ownership anchor${identityDetails === 1 ? "" : "s"} in ${words.length} words`,
      18,
      "Experience claims are higher risk when they do not anchor to architecture decisions, org structure, tooling specifics, stakeholder dynamics, or production incidents."
    );
  }

  if (countMatches(pair.question, resumeOrBackgroundQuestionPatterns) > 0 && words.length >= 55 && timelineDetails <= 1) {
    risk += 12;
    addEvidence(
      evidence,
      "Chronology weakness",
      `${timelineDetails} timeline cue${timelineDetails === 1 ? "" : "s"} in a background answer`,
      12,
      "The rubric flags inability to explain work artifacts or career transitions in chronological order."
    );
  }

  if (words.length >= 90 && starMarkers >= 3 && answerStats.coefficient < 0.55) {
    risk += 14;
    addEvidence(
      evidence,
      "Unusually polished STAR-style answer",
      `${starMarkers} structure markers, ${Math.round(answerStats.coefficient * 100)}% sentence variation`,
      14,
      "The rubric flags answers that repeatedly arrive as complete, polished setup-action-result stories."
    );
  }

  if (questionWords.length <= 14 && words.length >= 95) {
    risk += 10;
    addEvidence(
      evidence,
      "Verbose answer to simple question",
      `${words.length} words after a ${questionWords.length || "short"}-word prompt`,
      10,
      "AI-assisted responses are often unusually structured and verbose for simple questions."
    );
  }

  if (reframeMatches.length > 0) {
    const impact = Math.min(12, reframeMatches.length * 4);
    risk += impact;
    addEvidence(
      evidence,
      "Question repetition/reframe",
      reframeMatches.join(", "),
      impact,
      "The rubric flags candidates who repeat or reframe the question before answering in a consistent pattern."
    );
  }

  if (businessLanguageMatches.length >= 2) {
    risk += 12;
    addEvidence(
      evidence,
      "Generalized business language",
      businessLanguageMatches.join(", "),
      12,
      "The rubric flags overuse of generalized business language such as alignment, ownership, synergy, or business outcomes."
    );
  }

  if (words.length >= 70 && hesitationCount <= 1 && grittyDetails <= 1) {
    risk += 12;
    addEvidence(
      evidence,
      "Unusually complete, low-hesitation response",
      `${hesitationCount} hesitation marker${hesitationCount === 1 ? "" : "s"}, ${grittyDetails} gritty technical detail${grittyDetails === 1 ? "" : "s"}`,
      12,
      "Real practitioners often drift into quirks, tradeoffs, chronology slips, or messy implementation details."
    );
  }

  if (verificationFailureMatches.length > 0) {
    risk += Math.min(18, verificationFailureMatches.length * 6);
    addEvidence(
      evidence,
      "Technical deep-dive failure cue",
      verificationFailureMatches.join(", "),
      Math.min(18, verificationFailureMatches.length * 6),
      "These phrases can signal trouble when surface knowledge is pushed into ownership, constraints, or debugging detail."
    );
  }

  if (countMatches(pair.question, technicalProbePatterns) > 0 && words.length >= 55 && grittyDetails <= 1) {
    risk += 18;
    addEvidence(
      evidence,
      "Technical deep-dive lacks gritty detail",
      `${grittyDetails} debugging/tradeoff/constraint detail${grittyDetails === 1 ? "" : "s"}`,
      18,
      "Strong fraud signals appear when technical probes do not produce debugging stories, tradeoffs, production failures, metric ownership, or system constraints."
    );
  }

  if (abstractionMatches.length >= 2 && grittyDetails <= 1) {
    risk += 12;
    addEvidence(
      evidence,
      "Polished conclusion over reasoning",
      abstractionMatches.join(", "),
      12,
      "The rubric flags candidates who jump to polished conclusions or principles instead of reasoning incrementally."
    );
  }

  if (answerStats.count >= 4 && answerStats.coefficient < 0.32) {
    risk += 12;
    addEvidence(
      evidence,
      "Robotic/consistent cadence in text",
      `${answerStats.count} sentences, ${compactNumber(
        answerStats.average
      )} avg words, ${Math.round(answerStats.coefficient * 100)}% variation`,
      12,
      "The rubric treats unusually consistent pacing as one cluster signal, not proof by itself."
    );
  }

  const score = clamp(Math.round(risk), 0, 100);
  const fallbackEvidence = [
    {
      excerpt: `${words.length} words, ${specificity} concrete detail${
        specificity === 1 ? "" : "s"
      }, ${grittyDetails} gritty technical detail${grittyDetails === 1 ? "" : "s"}`,
      explanation: "No strong local risk signal crossed the threshold in this answer.",
      impact: 0,
      label: "No strong local signal"
    }
  ];

  return {
    answer: pair.answer,
    evidence: evidence.length > 0 ? evidence : fallbackEvidence,
    index,
    question: pair.question,
    score
  };
}

function transcriptSections(text, answers) {
  const pairs = questionAnswerPairs(text);

  if (pairs.length > 0) {
    return pairs.map((pair, index) => sectionExplanation(pair, index));
  }

  return answers.map((answer, index) =>
    sectionExplanation(
      {
        answer,
        question: ""
      },
      index
    )
  );
}

function explicitAiDisclaimer(text) {
  return countMatches(text, [
    /\bas an ai language model\b/gi,
    /\bi do not have personal experiences\b/gi,
    /\bi don't have personal experience\b/gi,
    /\bi cannot provide personal anecdotes\b/gi
  ]);
}

function personalSpecificity(text) {
  const firstPerson = countMatches(text, [/\bi\b/gi, /\bmy\b/gi, /\bwe\b/gi, /\bour\b/gi]);
  const concrete = countMatches(text, [
    /\b\d+(\.\d+)?%?\b/g,
    /\b(error rate|latency|dashboard|database|query|ticket|incident|deploy|deployment|customer|log|metric|alert)\b/gi,
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi
  ]);

  return firstPerson + concrete;
}

function buildSignal(name, points, maxPoints, detail) {
  return {
    name,
    points: Math.round(clamp(points, 0, maxPoints)),
    maxPoints,
    detail
  };
}

function sectionAnchoredScore(sections, globalSignalPoints) {
  const scores = sections.map((section) => section.score).sort((left, right) => right - left);
  const topScore = scores[0] || 0;
  const topThree = scores.slice(0, 3);
  const topThreeAverage =
    topThree.length === 0 ? 0 : topThree.reduce((sum, score) => sum + score, 0) / topThree.length;
  const positiveSections = sections.filter((section) => section.score > 0).length;
  const baseScore = topScore * 0.65 + topThreeAverage * 0.35;
  const multiSectionBonus = positiveSections >= 4 ? 10 : positiveSections >= 2 ? 5 : 0;
  const globalCap = topScore >= 70 ? 30 : topScore >= 45 ? 22 : positiveSections >= 2 ? 16 : topScore > 0 ? 8 : 0;
  const globalAdjustment = Math.min(globalSignalPoints, globalCap);

  return {
    baseScore,
    globalAdjustment,
    globalCap,
    positiveSections,
    score: clamp(Math.round(baseScore + multiSectionBonus + globalAdjustment), 0, 100),
    topScore,
    topThreeAverage
  };
}

function analyzeTranscript(text) {
  const words = wordsFrom(text);
  const answers = splitAnswers(text);
  const sections = transcriptSections(text, answers);
  const behavioral = behavioralTranscriptEvidence(text);
  const chronology = chronologyConsistencyEvidence(text);
  const videoOnlyBaseline = videoOnlyGuidanceEvidence();
  if (videoOnlyBaseline) {
    sections.unshift(videoOnlyBaseline);
  }
  if (behavioral.evidence.length > 0) {
    sections.unshift({
      answer: "Transcript-level behavioral notes",
      evidence: behavioral.evidence,
      index: -2,
      question: "",
      score: behavioral.points,
      title: "Behavioral Notes"
    });
  }
  if (chronology.evidence.length > 0) {
    sections.unshift({
      answer: "Transcript-level chronology notes",
      evidence: chronology.evidence,
      index: -3,
      question: "",
      score: chronology.points,
      title: "Chronology Notes"
    });
  }
  const answerWordCounts = answers.map((answer) => wordsFrom(answer).length);
  const averageAnswerLength =
    answerWordCounts.length === 0
      ? 0
      : answerWordCounts.reduce((sum, count) => sum + count, 0) / answerWordCounts.length;

  const identityDetails = countMatches(text, identitySpecificityPatterns);
  const timelineDetails = countMatches(text, timelinePatterns);
  const reframeCount = countMatches(text, questionReframePatterns);
  const businessLanguageCount = countMatches(text, overBusinessLanguagePatterns);
  const grittyDetails = countMatches(text, grittyDetailPatterns);
  const starLikeAnswers = sections.filter((section) =>
    section.evidence.some((evidence) => evidence.label === "Unusually polished STAR-style answer")
  ).length;
  const shallowIdentitySections = sections.filter((section) =>
    section.evidence.some((evidence) => evidence.label === "Identity/background inconsistency")
  ).length;
  const technicalFailureSections = sections.filter((section) =>
    section.evidence.some((evidence) =>
      ["Technical deep-dive failure cue", "Technical deep-dive lacks gritty detail", "Polished conclusion over reasoning"].includes(evidence.label)
    )
  ).length;
  const completeSections = sections.filter((section) =>
    section.evidence.some((evidence) => evidence.label === "Unusually complete, low-hesitation response")
  ).length;
  const reframeSections = sections.filter((section) =>
    section.evidence.some((evidence) => evidence.label === "Question repetition/reframe")
  ).length;
  const businessLanguageSections = sections.filter((section) =>
    section.evidence.some((evidence) => evidence.label === "Generalized business language")
  ).length;

  const stackedIndicators = [
    shallowIdentitySections >= 2,
    starLikeAnswers >= 3,
    completeSections >= 3,
    businessLanguageSections >= 2,
    reframeSections >= 2,
    technicalFailureSections >= 1,
    behavioral.points > 0,
    chronology.points > 0,
    averageAnswerLength > 75
  ].filter(Boolean).length;

  const stackedRiskPoints =
    stackedIndicators >= 6
      ? 36
      : stackedIndicators === 5
        ? 30
        : stackedIndicators === 4
          ? 24
          : stackedIndicators === 3
            ? 16
            : stackedIndicators === 2
              ? 8
              : 0;

  let signals = [
    buildSignal(
      "Identity & background inconsistencies",
      shallowIdentitySections >= 2 ? Math.min(36, shallowIdentitySections * 8 + Math.max(0, 10 - identityDetails)) : shallowIdentitySections * 8,
      36,
      shallowIdentitySections
        ? `${shallowIdentitySections} flagged answer${shallowIdentitySections === 1 ? "" : "s"} lacked enough architecture, org, tooling, stakeholder, incident, artifact, or chronology anchors. Transcript anchors: ${identityDetails}; timeline cues: ${timelineDetails}.`
        : "No repeated shallow identity/background pattern detected."
    ),
    buildSignal(
      "AI-assisted response patterns",
      Math.min(42, starLikeAnswers * 6 + completeSections * 5 + reframeSections * 5 + businessLanguageSections * 4),
      42,
      `${starLikeAnswers} polished STAR-style answer${starLikeAnswers === 1 ? "" : "s"}, ${completeSections} unusually complete low-hesitation answer${completeSections === 1 ? "" : "s"}, ${reframeSections} question-reframe section${reframeSections === 1 ? "" : "s"}, ${businessLanguageSections} generalized-business-language section${businessLanguageSections === 1 ? "" : "s"}.`
    ),
    buildSignal(
      "Technical deep-dive failures",
      Math.min(38, technicalFailureSections * 10 + Math.max(0, 8 - grittyDetails)),
      38,
      technicalFailureSections
        ? `${technicalFailureSections} answer${technicalFailureSections === 1 ? "" : "s"} struggled to produce debugging stories, tradeoffs, production failures, metric ownership, constraints, or incremental reasoning. Gritty technical detail terms: ${grittyDetails}.`
        : "No strong technical deep-dive failure pattern detected."
    ),
    buildSignal(
      "Chronology consistency",
      chronology.points,
      24,
      chronology.evidence.length
        ? `${chronology.evidence.length} chronology uncertainty cue${chronology.evidence.length === 1 ? "" : "s"} found.`
        : "No explicit date, title, timeline, or chronological drift cue was detected."
    ),
    buildSignal(
      "Audio, voice, coaching & behavioral notes",
      behavioral.points,
      60,
      behavioral.evidence.length
        ? `${behavioral.evidence.length} explicit or uploaded-video signal${behavioral.evidence.length === 1 ? "" : "s"} about visual behavior, latency, coaching/proxy, camera/screen-share behavior, live coding, identity mismatch, voice/audio, or physicality.`
        : "No visual, audio, coaching, proxy, camera, live-coding, identity-mismatch, latency, or behavioral red-flag notes were explicitly present."
    ),
    buildSignal(
      "Clustered inconsistency pattern",
      stackedRiskPoints,
      36,
      stackedRiskPoints
        ? `${stackedIndicators} rubric categories cluster across specificity, chronology, adaptability, technical depth, latency/behavior, or conversational naturalness.`
        : "No strong cluster across the uploaded fraud-risk categories."
    )
  ];

  if (words.length === 0 && !uploadedVideoAnalysis.hasAnalysis) {
    signals = signals.map((signal) => ({
      ...signal,
      detail: "Waiting for transcript text or uploaded video analysis.",
      points: 0
    }));
  }

  const globalSignalPoints = signals.reduce((sum, signal) => sum + signal.points, 0);
  const anchored = sectionAnchoredScore(sections, globalSignalPoints);
  signals.push(
    buildSignal(
      "Global context adjustment",
      anchored.globalAdjustment,
      Math.max(anchored.globalCap, 1),
      `Overall score is anchored to section evidence: top section ${anchored.topScore}/100, ${anchored.positiveSections} section${anchored.positiveSections === 1 ? "" : "s"} with local evidence. Transcript-wide signals can add at most +${anchored.globalCap}.`
    )
  );

  return {
    score: anchored.score,
    scoreBreakdown: anchored,
    hasEvidence: sections.some((section) => section.score > 0) || globalSignalPoints > 0,
    isVideoOnly: words.length === 0 && uploadedVideoAnalysis.hasAnalysis,
    participants: participantTotal(text),
    words: words.length,
    answerCount: answers.length,
    averageAnswerLength: Math.round(averageAnswerLength),
    sections,
    signals
  };
}

function riskLanguage(score, words, hasEvidence = false) {
  if (words === 0 && !hasEvidence) {
    return {
      label: "No transcript yet",
      copy: "Add interview text or upload a video to estimate possible AI assistance risk.",
      review: "Scores are best used to prioritize human review, not as proof of misconduct.",
      color: "var(--accent)",
      confidence: "Waiting"
    };
  }

  if (score >= 60) {
    return {
      label: "High review priority",
      copy: "The transcript contains several patterns consistent with possible AI-assisted answering.",
      review:
        "Use dynamic reasoning, incremental thinking, timeline compression/expansion, live screen share, spontaneous repo walkthroughs, and intentionally broken-code debugging before drawing conclusions.",
      color: "var(--danger)",
      confidence: words < 180 ? "Limited sample" : "Stronger sample"
    };
  }

  if (score >= 30) {
    return {
      label: "Moderate review priority",
      copy: "Some answers look generic or unusually polished, but the evidence is mixed.",
      review:
        "Use a second human review. Ask what would break first, the worst solution, exact debugging order, assumptions first, then change constraints and revisit earlier claims.",
      color: "var(--warn)",
      confidence: words < 180 ? "Limited sample" : "Usable sample"
    };
  }

  return {
    label: "Low review priority",
    copy: words === 0 ? "The uploaded video did not show many measurable local risk signals." : "The transcript does not show many signs associated with generated interview responses.",
    review:
      "No immediate AI-use concern from the text alone. Keep normal checks in place and remember that nervousness, accessibility tooling, ESL communication, and poor audio can mimic weak signals.",
    color: "var(--success)",
    confidence: words === 0 ? "Video-only" : words < 180 ? "Limited sample" : "Usable sample"
  };
}

function renderSignals(signals) {
  signalsList.innerHTML = "";

  signals.forEach((signal) => {
    const item = document.createElement("article");
    item.className = "signal";

    const width = Math.round((signal.points / signal.maxPoints) * 100);
    item.innerHTML = `
      <div class="signal-top">
        <span class="signal-name">${signal.name}</span>
        <span class="signal-points">+${signal.points}</span>
      </div>
      <div class="signal-bar"><span style="width: ${width}%"></span></div>
      <p>${signal.detail}</p>
    `;

    signalsList.appendChild(item);
  });
}

function renderSections(sections) {
  sectionsList.innerHTML = "";
  const riskySections = sections.filter((section) => section.score > 0);
  sectionsCount.textContent = `${riskySections.length}/${sections.length} flagged`;

  if (sections.length === 0) {
    const empty = document.createElement("article");
    empty.className = "section-card";
    const message = document.createElement("p");
    message.textContent = "Add a transcript to see section-level risk explanations.";
    empty.appendChild(message);
    sectionsList.appendChild(empty);
    return;
  }

  if (riskySections.length === 0) {
    const empty = document.createElement("article");
    empty.className = "section-card";
    const message = document.createElement("p");
    message.textContent = "No individual answer sections crossed the local risk threshold.";
    empty.appendChild(message);
    sectionsList.appendChild(empty);
    return;
  }

  riskySections.forEach((section) => {
    const item = document.createElement("article");
    item.className = "section-card";

    const top = document.createElement("div");
    top.className = "section-top";

    const title = document.createElement("span");
    title.className = "section-title";
    title.textContent = section.title || `Answer ${section.index + 1}`;

    const score = document.createElement("span");
    score.className = "section-score";
    score.textContent = `${section.score}/100`;

    top.append(title, score);

    const snippet = document.createElement("p");
    snippet.className = "section-snippet";
    snippet.textContent =
      section.answer.length > 190 ? `${section.answer.slice(0, 190).trim()}...` : section.answer;

    const evidenceList = document.createElement("div");
    evidenceList.className = "evidence-list";

    section.evidence.forEach((evidence) => {
      const row = document.createElement("div");
      row.className = "evidence-row";

      const label = document.createElement("span");
      label.className = "evidence-label";
      label.textContent = evidence.label;

      const impact = document.createElement("span");
      impact.className = "evidence-impact";
      impact.textContent = evidence.impact > 0 ? `+${evidence.impact}` : "+0";

      const excerpt = document.createElement("p");
      excerpt.className = "evidence-excerpt";
      excerpt.textContent = `"${evidence.excerpt}"`;

      const explanation = document.createElement("p");
      explanation.className = "evidence-explanation";
      explanation.textContent = evidence.explanation;

      row.append(label, impact, excerpt, explanation);
      evidenceList.appendChild(row);
    });

    item.append(top, snippet, evidenceList);
    sectionsList.appendChild(item);
  });
}

function updateAnalysis() {
  const text = transcriptInput.value.trim();
  const result = analyzeTranscript(text);
  const language = riskLanguage(result.score, result.words, result.hasEvidence);
  const ringDegrees = Math.round((result.score / 100) * 360);

  scoreValue.textContent = result.score;
  topScoreValue.textContent = result.score;
  scoreRing.style.setProperty("--score-color", language.color);
  scoreRing.style.background = `
    radial-gradient(circle at center, #fff 58%, transparent 60%),
    conic-gradient(${language.color} 0deg, ${language.color} ${ringDegrees}deg, #e5e9ec ${ringDegrees}deg)
  `;
  meterFill.style.width = `${result.score}%`;
  topMeterFill.style.width = `${result.score}%`;
  riskLabel.textContent = language.label;
  topRiskLabel.textContent = language.label;
  riskCopy.textContent = language.copy;
  topRiskCopy.textContent = language.copy;
  wordCount.textContent = result.words.toLocaleString();
  answerCount.textContent = result.isVideoOnly ? "Video" : result.answerCount.toLocaleString();
  avgAnswer.textContent = result.isVideoOnly ? "Only" : result.averageAnswerLength.toLocaleString();
  wordCountLabel.textContent = result.isVideoOnly ? "Transcript" : "Words";
  answerCountLabel.textContent = result.isVideoOnly ? "Input" : "Answers";
  avgAnswerLabel.textContent = result.isVideoOnly ? "Mode" : "Avg. words";
  videoLength.textContent = formatDuration(uploadedVideoAnalysis.duration);
  participantCount.textContent = result.participants > 0 ? result.participants.toLocaleString() : "--";
  videoResolution.textContent = uploadedVideoAnalysis.resolution || "--";
  confidenceLabel.textContent = language.confidence;
  scoreBasisText.textContent =
    result.words === 0 && !uploadedVideoAnalysis.hasAnalysis
      ? "Overall score will be anchored to section-level evidence."
      : result.isVideoOnly
        ? `Video-only score: top video signal section ${result.scoreBreakdown.topScore}/100, ${result.scoreBreakdown.positiveSections} video evidence section${result.scoreBreakdown.positiveSections === 1 ? "" : "s"}, global context +${result.scoreBreakdown.globalAdjustment} capped at +${result.scoreBreakdown.globalCap}.`
        : `Section anchor: top section ${result.scoreBreakdown.topScore}/100, ${result.scoreBreakdown.positiveSections} section${result.scoreBreakdown.positiveSections === 1 ? "" : "s"} with local evidence, global context +${result.scoreBreakdown.globalAdjustment} capped at +${result.scoreBreakdown.globalCap}.`;
  videoStatusText.textContent = uploadedVideoAnalysis.summary;
  reviewText.textContent = language.review;
  renderSections(result.sections);
  renderSignals(result.signals);
}

fileInput.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  transcriptInput.value = await file.text();
  updateAnalysis();
  fileInput.value = "";
});

videoInput.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  try {
    await analyzeVideoFile(file);
    await transcribeVideoFile(file);
  } catch (error) {
    uploadedVideoAnalysis = {
      evidence: [],
      duration: 0,
      fileName: file.name,
      hasAnalysis: false,
      points: 0,
      resolution: "",
      summary: `Could not analyze ${file.name}. Try a different video format.`
    };
    videoStatusText.textContent = uploadedVideoAnalysis.summary;
    updateAnalysis();
  } finally {
    videoInput.value = "";
  }
});

clearButton.addEventListener("click", () => {
  transcriptInput.value = "";
  uploadedVideoAnalysis = {
    evidence: [],
    duration: 0,
    fileName: "",
    hasAnalysis: false,
    points: 0,
    resolution: "",
    summary: "No video uploaded."
  };
  transcriptionStatusText.textContent = "Upload a video under 25 MB to generate transcript text automatically.";
  updateAnalysis();
  transcriptInput.focus();
});

transcriptInput.addEventListener("input", updateAnalysis);

updateAnalysis();
