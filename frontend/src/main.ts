import './style.css'

type SkillsResponse = {
  branch: string
  skills: string[]
}

type QuestionResponse = {
  question: string
}

type EvaluationResponse = {
  evaluation: string
}

type MentorResponse = {
  response: string
}

type RoadmapResponse = {
  roadmap: string
}

type TestQuestion = {
  question: string
  options: string[]
  answer: string
  explanation?: string
}

type TestResponse = {
  questions: TestQuestion[]
}

type TestEvaluationResponse = {
  score: number
  total: number
  percentage: number
  results: {
    question: string
    selected: string
    answer: string
    is_correct: boolean
  }[]
}

const apiBases = [
  import.meta.env.VITE_API_URL,
  '/api',
  'http://127.0.0.1:8000',
  'http://127.0.0.1:8001',
].filter(Boolean) as string[]

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  let lastError: unknown

  for (const base of apiBases) {
    try {
      const response = await fetch(`${base}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      })

      if (!response.ok) {
        throw new Error(`Request failed with ${response.status}`)
      }

      return (await response.json()) as T
    } catch (error) {
      lastError = error
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Backend is not reachable')
}

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="shell">
    <section class="panel intro">
      <div>
        <p class="eyebrow">SkillMatrix</p>
        <h1>Build a focused career roadmap with SkillMatrix.</h1>
        <p class="lede">Explore role-relevant skills for your branch, practice technical interview questions, and receive structured feedback to improve your readiness.</p>
      </div>
      <div class="status" id="api-status">Backend check ho raha hai...</div>
    </section>

    <section class="panel skill-panel">
      <div class="section-head">
        <div>
          <p class="eyebrow">Recommendations</p>
          <h2>Branch skills</h2>
        </div>
        <select id="branch">
          <option value="CSE">CSE</option>
          <option value="AIML">AIML</option>
          <option value="IT">IT</option>
        </select>
      </div>
      <div id="skills" class="skills"></div>
    </section>

    <section class="app-cards">
      <button class="app-card active" id="open-interview" type="button">
        <span class="card-kicker">Practice</span>
        <strong>Mock Interview</strong>
        <span>Generate technical questions and evaluate your answer.</span>
      </button>

      <button class="app-card" id="open-mentor" type="button">
        <span class="card-kicker">Guidance</span>
        <strong>AI Mentor</strong>
        <span>Ask questions about coding, projects, roadmap, and career prep.</span>
      </button>

      <button class="app-card" id="open-roadmap" type="button">
        <span class="card-kicker">Planning</span>
        <strong>Career Roadmap</strong>
        <span>Create a structured beginner-to-advanced plan for any role.</span>
      </button>

      <button class="app-card" id="open-test" type="button">
        <span class="card-kicker">Assessment</span>
        <strong>Mock Test</strong>
        <span>Generate MCQs, attempt them, and get an instant score.</span>
      </button>
    </section>

    <section class="workspace">
      <div class="panel tool-shell">
        <div class="tool-panel active" id="interview-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">Mock Interview</p>
              <h2>Practice round</h2>
            </div>
            <button id="generate" type="button">Generate Question</button>
          </div>

          <label for="role">Role</label>
          <input id="role" type="text" value="Python Developer" placeholder="e.g. MERN Stack Developer" />

          <div class="field-grid">
            <div>
              <label for="level">Level</label>
              <select id="level">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label for="interview-type">Interview type</label>
              <select id="interview-type">
                <option value="Technical">Technical</option>
                <option value="Communication">Communication</option>
              </select>
            </div>
          </div>

          <label for="question">Question</label>
          <textarea id="question" rows="4" placeholder="Question yahan aayega"></textarea>

          <label for="answer">Your answer</label>
          <textarea id="answer" rows="6" placeholder="Apna answer likho"></textarea>

          <button id="evaluate" type="button" class="primary">Evaluate Answer</button>
          <pre id="evaluation" class="result">Feedback yahan show hoga.</pre>
        </div>

        <div class="tool-panel" id="mentor-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">AI Mentor</p>
              <h2>Ask for guidance</h2>
            </div>
            <button id="ask-mentor" type="button">Ask Mentor</button>
          </div>

          <label for="mentor-question">Your question</label>
          <textarea id="mentor-question" rows="4" placeholder="e.g. How should I prepare for DSA interviews in 30 days?"></textarea>
          <pre id="mentor-response" class="result">Mentor response yahan show hoga.</pre>
        </div>

        <div class="tool-panel" id="roadmap-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">Career Roadmap</p>
              <h2>Generate roadmap</h2>
            </div>
            <button id="generate-roadmap" type="button">Generate Roadmap</button>
          </div>

          <label for="roadmap-role">Target role</label>
          <input id="roadmap-role" type="text" value="Full Stack Developer" placeholder="e.g. Data Scientist" />
          <pre id="roadmap-response" class="result">Roadmap yahan show hoga.</pre>
        </div>

        <div class="tool-panel" id="test-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">Mock Test</p>
              <h2>MCQ assessment</h2>
            </div>
            <button id="generate-test" type="button">Generate Test</button>
          </div>

          <label for="test-domain">Domain</label>
          <input id="test-domain" type="text" value="Python" placeholder="e.g. Java, DBMS, Machine Learning" />

          <div class="field-grid">
            <div>
              <label for="test-level">Level</label>
              <select id="test-level">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label for="test-count">Questions</label>
              <select id="test-count">
                <option value="5">5</option>
                <option value="10">10</option>
              </select>
            </div>
          </div>

          <div id="test-questions" class="test-list">
            <span class="muted">Test generate karo.</span>
          </div>
          <button id="submit-test" type="button" class="primary">Submit Test</button>
          <pre id="test-result" class="result">Score yahan show hoga.</pre>
        </div>
      </div>
    </section>
  </main>
`

const statusEl = document.querySelector<HTMLDivElement>('#api-status')!
const branchEl = document.querySelector<HTMLSelectElement>('#branch')!
const skillsEl = document.querySelector<HTMLDivElement>('#skills')!
const roleEl = document.querySelector<HTMLInputElement>('#role')!
const levelEl = document.querySelector<HTMLSelectElement>('#level')!
const interviewTypeEl = document.querySelector<HTMLSelectElement>('#interview-type')!
const questionEl = document.querySelector<HTMLTextAreaElement>('#question')!
const answerEl = document.querySelector<HTMLTextAreaElement>('#answer')!
const generateEl = document.querySelector<HTMLButtonElement>('#generate')!
const evaluateEl = document.querySelector<HTMLButtonElement>('#evaluate')!
const evaluationEl = document.querySelector<HTMLPreElement>('#evaluation')!
const mentorQuestionEl = document.querySelector<HTMLTextAreaElement>('#mentor-question')!
const askMentorEl = document.querySelector<HTMLButtonElement>('#ask-mentor')!
const mentorResponseEl = document.querySelector<HTMLPreElement>('#mentor-response')!
const openInterviewEl = document.querySelector<HTMLButtonElement>('#open-interview')!
const openMentorEl = document.querySelector<HTMLButtonElement>('#open-mentor')!
const openRoadmapEl = document.querySelector<HTMLButtonElement>('#open-roadmap')!
const openTestEl = document.querySelector<HTMLButtonElement>('#open-test')!
const interviewPanelEl = document.querySelector<HTMLDivElement>('#interview-panel')!
const mentorPanelEl = document.querySelector<HTMLDivElement>('#mentor-panel')!
const roadmapPanelEl = document.querySelector<HTMLDivElement>('#roadmap-panel')!
const testPanelEl = document.querySelector<HTMLDivElement>('#test-panel')!
const roadmapRoleEl = document.querySelector<HTMLInputElement>('#roadmap-role')!
const generateRoadmapEl = document.querySelector<HTMLButtonElement>('#generate-roadmap')!
const roadmapResponseEl = document.querySelector<HTMLPreElement>('#roadmap-response')!
const testDomainEl = document.querySelector<HTMLInputElement>('#test-domain')!
const testLevelEl = document.querySelector<HTMLSelectElement>('#test-level')!
const testCountEl = document.querySelector<HTMLSelectElement>('#test-count')!
const generateTestEl = document.querySelector<HTMLButtonElement>('#generate-test')!
const submitTestEl = document.querySelector<HTMLButtonElement>('#submit-test')!
const testQuestionsEl = document.querySelector<HTMLDivElement>('#test-questions')!
const testResultEl = document.querySelector<HTMLPreElement>('#test-result')!

let testQuestions: TestQuestion[] = []
submitTestEl.disabled = true

const setStatus = (message: string, state: 'ok' | 'error' | 'loading' = 'loading') => {
  statusEl.textContent = message
  statusEl.dataset.state = state
}

const escapeHtml = (value: string) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

const loadSkills = async () => {
  skillsEl.innerHTML = '<span class="muted">Loading...</span>'

  try {
    const data = await request<SkillsResponse>(`/skills/${branchEl.value}`)
    skillsEl.innerHTML = data.skills.map((skill) => `<span>${skill}</span>`).join('')
    setStatus('Backend connected', 'ok')
  } catch (error) {
    skillsEl.innerHTML = '<span class="muted">Skills load nahi ho paaye.</span>'
    setStatus(error instanceof Error ? error.message : 'Backend error', 'error')
  }
}

const generateQuestion = async () => {
  generateEl.disabled = true
  questionEl.value = 'Generating...'

  try {
    const data = await request<QuestionResponse>('/generate-question', {
      method: 'POST',
      body: JSON.stringify({
        role: roleEl.value,
        level: levelEl.value,
        interview_type: interviewTypeEl.value,
      }),
    })
    questionEl.value = data.question.trim()
    setStatus('Question generated', 'ok')
  } catch (error) {
    questionEl.value = ''
    setStatus(error instanceof Error ? error.message : 'Question generate nahi hua', 'error')
  } finally {
    generateEl.disabled = false
  }
}

const evaluateAnswer = async () => {
  evaluateEl.disabled = true
  evaluationEl.textContent = 'Evaluating...'

  try {
    const data = await request<EvaluationResponse>('/evaluate-answer', {
      method: 'POST',
      body: JSON.stringify({
        role: roleEl.value,
        level: levelEl.value,
        interview_type: interviewTypeEl.value,
        question: questionEl.value,
        answer: answerEl.value,
      }),
    })
    evaluationEl.textContent = data.evaluation.trim()
    setStatus('Answer evaluated', 'ok')
  } catch (error) {
    evaluationEl.textContent = 'Evaluation nahi ho paaya. Backend/API key check karo.'
    setStatus(error instanceof Error ? error.message : 'Evaluation error', 'error')
  } finally {
    evaluateEl.disabled = false
  }
}

const askMentor = async () => {
  askMentorEl.disabled = true
  mentorResponseEl.textContent = 'Thinking...'

  try {
    const data = await request<MentorResponse>('/ai-mentor', {
      method: 'POST',
      body: JSON.stringify({ question: mentorQuestionEl.value }),
    })
    mentorResponseEl.textContent = data.response.trim()
    setStatus('Mentor connected', 'ok')
  } catch (error) {
    mentorResponseEl.textContent = 'Mentor response nahi aa paaya. Backend/API key check karo.'
    setStatus(error instanceof Error ? error.message : 'Mentor error', 'error')
  } finally {
    askMentorEl.disabled = false
  }
}

const generateRoadmap = async () => {
  generateRoadmapEl.disabled = true
  roadmapResponseEl.textContent = 'Generating roadmap...'

  try {
    const data = await request<RoadmapResponse>('/career-roadmap', {
      method: 'POST',
      body: JSON.stringify({ role: roadmapRoleEl.value }),
    })
    roadmapResponseEl.textContent = data.roadmap.trim()
    setStatus('Roadmap generated', 'ok')
  } catch (error) {
    roadmapResponseEl.textContent = 'Roadmap generate nahi ho paaya. Backend/API key check karo.'
    setStatus(error instanceof Error ? error.message : 'Roadmap error', 'error')
  } finally {
    generateRoadmapEl.disabled = false
  }
}

const renderTest = () => {
  if (!testQuestions.length) {
    testQuestionsEl.innerHTML = '<span class="muted">Test generate karo.</span>'
    return
  }

  testQuestionsEl.innerHTML = testQuestions.map((item, index) => `
    <div class="test-question">
      <strong>${index + 1}. ${escapeHtml(item.question)}</strong>
      <div class="test-options">
        ${item.options.map((option) => `
          <label>
            <input type="radio" name="test-${index}" value="${escapeHtml(option)}" />
            <span>${escapeHtml(option)}</span>
          </label>
        `).join('')}
      </div>
    </div>
  `).join('')
}

const generateTest = async () => {
  generateTestEl.disabled = true
  submitTestEl.disabled = true
  testResultEl.textContent = 'Generating test...'
  testQuestionsEl.innerHTML = '<span class="muted">Loading questions...</span>'

  try {
    const data = await request<TestResponse>('/generate-test', {
      method: 'POST',
      body: JSON.stringify({
        domain: testDomainEl.value,
        level: testLevelEl.value,
        count: Number(testCountEl.value),
      }),
    })
    testQuestions = data.questions
    renderTest()
    testResultEl.textContent = 'Answers select karke submit karo.'
    submitTestEl.disabled = false
    setStatus('Mock test generated', 'ok')
  } catch (error) {
    testQuestions = []
    testQuestionsEl.innerHTML = '<span class="muted">Test generate nahi ho paaya.</span>'
    testResultEl.textContent = 'Backend/API key check karo.'
    setStatus(error instanceof Error ? error.message : 'Mock test error', 'error')
  } finally {
    generateTestEl.disabled = false
  }
}

const submitTest = async () => {
  const answers = testQuestions.map((item, index) => {
    const selected = document.querySelector<HTMLInputElement>(`input[name="test-${index}"]:checked`)

    return {
      question: item.question,
      selected: selected?.value ?? '',
      answer: item.answer,
    }
  })

  submitTestEl.disabled = true
  testResultEl.textContent = 'Checking...'

  try {
    const data = await request<TestEvaluationResponse>('/evaluate-test', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    })

    testResultEl.textContent = [
      `Score: ${data.score}/${data.total} (${data.percentage}%)`,
      '',
      ...data.results.map((item, index) => {
        const mark = item.is_correct ? 'Correct' : 'Wrong'
        return `${index + 1}. ${mark}\nYour answer: ${item.selected || 'Not answered'}\nCorrect answer: ${item.answer}`
      }),
    ].join('\n\n')
    setStatus('Mock test evaluated', 'ok')
  } catch (error) {
    testResultEl.textContent = 'Score calculate nahi ho paaya.'
    setStatus(error instanceof Error ? error.message : 'Test evaluation error', 'error')
  } finally {
    submitTestEl.disabled = false
  }
}

const openTool = (tool: 'interview' | 'mentor' | 'roadmap' | 'test') => {
  const isInterview = tool === 'interview'
  const isMentor = tool === 'mentor'
  const isRoadmap = tool === 'roadmap'
  const isTest = tool === 'test'
  openInterviewEl.classList.toggle('active', isInterview)
  openMentorEl.classList.toggle('active', isMentor)
  openRoadmapEl.classList.toggle('active', isRoadmap)
  openTestEl.classList.toggle('active', isTest)
  interviewPanelEl.classList.toggle('active', isInterview)
  mentorPanelEl.classList.toggle('active', isMentor)
  roadmapPanelEl.classList.toggle('active', isRoadmap)
  testPanelEl.classList.toggle('active', isTest)
}

branchEl.addEventListener('change', loadSkills)
generateEl.addEventListener('click', generateQuestion)
evaluateEl.addEventListener('click', evaluateAnswer)
askMentorEl.addEventListener('click', askMentor)
generateRoadmapEl.addEventListener('click', generateRoadmap)
generateTestEl.addEventListener('click', generateTest)
submitTestEl.addEventListener('click', submitTest)
openInterviewEl.addEventListener('click', () => openTool('interview'))
openMentorEl.addEventListener('click', () => openTool('mentor'))
openRoadmapEl.addEventListener('click', () => openTool('roadmap'))
openTestEl.addEventListener('click', () => openTool('test'))

void loadSkills()
