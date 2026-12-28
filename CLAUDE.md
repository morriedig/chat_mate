# Chat Mate - AI Language Learning Companion

A conversational language learning app where users practice with AI characters. Follows "Anti-Work Learning" principles - AI acts as a friend, not a teacher.

## Tech Stack

- **Frontend**: Vue 3 (Composition API) + Vite + Tailwind CSS
- **Backend**: Node.js Express server OR Google Apps Script (Code.gs)
- **AI**: Claude (claude-haiku-5-5 for chat, claude-sonnet-5-5 for feedback) when `ANTHROPIC_API_KEY` is set; otherwise Google Gemini API (gemini-2.5-flash)
- **Storage**: localStorage (user progress), no database
- **Deployment**: GitHub Pages (frontend) + Google Apps Script (backend)
- **PWA**: VitePWA + Workbox for offline support

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│  Frontend (Vue 3 SPA)                               │
│  ┌───────────┐  ┌────────────┐  ┌───────────────┐  │
│  │   Screens  │  │ Composables │  │     Data      │  │
│  │  (Routes)  │◄─┤  (State)   │◄─┤ (Characters,  │  │
│  │            │  │            │  │  Chapters,    │  │
│  └─────┬──────┘  └─────┬──────┘  │  Articles)    │  │
│        │               │         └───────────────┘  │
│        ▼               ▼                            │
│  ┌───────────┐  ┌────────────┐                      │
│  │    Sub     │  │ localStorage│                     │
│  │ Components │  │ Persistence │                     │
│  └────────────┘  └─────────────┘                    │
└────────────────────┬────────────────────────────────┘
                     │ POST /api/chat
                     ▼
┌─────────────────────────────────────────────────────┐
│  Backend (Express / Google Apps Script)              │
│  ┌──────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │  Auth &   │  │  Prompt     │  │  API Key      │  │
│  │  CORS     │──│  Builder    │──│  Rotation     │  │
│  └──────────┘  └──────┬──────┘  └───────────────┘  │
└────────────────────────┬────────────────────────────┘
                         │
                         ▼
              ┌─────────────────┐
              │  Google Gemini  │
              │      API        │
              └─────────────────┘
```

## Project Structure

```
chat_mate/
├── .github/workflows/
│   └── deploy.yml                # Auto-deploy to GitHub Pages on push to master
├── frontend/
│   ├── vite.config.js            # Vite + VitePWA config, base path for GH Pages
│   ├── editionBuild.js           # Per-edition build settings (base, publicDir, outDir, app name)
│   ├── landing-zh/               # Chinese edition landing page (landing/ is the English one)
│   ├── public-zh/                # Chinese edition icons (public/ is the English one)
│   ├── scripts/
│   │   ├── check-chapter.mjs     # YAML chapter checks
│   │   ├── check-zh.mjs          # zh content checks (Traditional only, pinyin per character)
│   │   ├── check-daily.mjs       # npm run check:daily: en daily checks (+ zh via check-zh); --new-since <ref> for new items
│   │   ├── check-build-size.mjs  # npm run check:build-size: precached files in dist/ and dist-zh/ under 1.6 MiB
│   │   ├── build-widget-data.mjs # npm run widget:data: daily en yml → ios/App/ChatMateWidget/widget-data.json
│   │   └── widget-segments.json  # Saved word segmentation of long Chinese runs in the widget data (written by widget:data)
│   ├── ios/App/
│   │   ├── ChatMateWidget/       # iOS widget extension (WidgetKit, iOS 16+): word/pattern widget, example widget (lock screen + home screen), quiz widget (home screen)
│   │   └── WidgetSnapshots/      # not in any target: Mac swiftc scripts (timeline test, PNG render + lock screen exclusion list) and simrender/ (iOS simulator renders)
│   ├── index.html                # viewport-fit=cover, apple-mobile-web-app-capable
│   ├── src/
│   │   ├── main.js               # App init: Vue 3, i18n, router
│   │   ├── edition.js            # Edition constants (IS_ZH, TARGET_LANG, LEVELS, isFeatureEnabled...)
│   │   ├── App.vue               # Router outlet, offline banner, PWA update prompt
│   │   ├── router.js             # Hash mode routes (GH Pages compatible)
│   │   ├── style.css             # Tailwind + custom utilities (safe-area, scrollbar)
│   │   │
│   │   ├── components/
│   │   │   ├── SetupScreen.vue         # Landing: mode/character/level/language selection
│   │   │   ├── ChatScreen.vue          # Main chat interface + modals
│   │   │   ├── ArticleScreen.vue       # Article selection by level
│   │   │   ├── LearningScreen.vue      # Learning hub: chapters + 4 study modes
│   │   │   ├── SettingsScreen.vue      # Theme, language, daily goal, backup/restore
│   │   │   ├── PlacementTestScreen.vue # Adaptive level placement test
│   │   │   ├── AnalyticsDashboard.vue  # User stats & progress visualization
│   │   │   ├── ScenarioSelector.vue    # Roleplay scenario picker
│   │   │   ├── ShareCardPanel.vue      # Social media share card generator
│   │   │   ├── WeeklyQuestsPanel.vue   # Weekly quest tracking
│   │   │   ├── DailyChallengeCard.vue  # Daily conversation topic
│   │   │   ├── MicroReward.vue         # Micro-animations (sparkle, confetti, check)
│   │   │   ├── PwaUpdatePrompt.vue     # Service worker update notification
│   │   │   ├── DiaryScreen.vue        # Daily diary write + history
│   │   │   │
│   │   │   ├── chat/                   # Chat subcomponents
│   │   │   │   ├── ChatHeader.vue          # Character info, rank, daily goal ring
│   │   │   │   ├── ChatInput.vue           # Text input + speech-to-text (mic)
│   │   │   │   ├── ChatMessage.vue         # Message bubble + word tap + feedback
│   │   │   │   ├── FeedbackPanel.vue       # AI grammar/expression feedback
│   │   │   │   ├── TypingIndicator.vue     # Three-dot typing animation
│   │   │   │   ├── VocabularyHints.vue     # Suggested words/phrases cards
│   │   │   │   ├── VocabularyWord.vue      # Highlighted word with hover popup
│   │   │   │   ├── WordSavePopup.vue       # Save word to vocabulary bank
│   │   │   │   ├── VocabularyBankPanel.vue # Saved words panel with SRS review
│   │   │   │   ├── ArticlePanel.vue        # Article content display in chat
│   │   │   │   ├── DailyPromptCard.vue     # Daily observation prompt by level
│   │   │   │   ├── DailyGoalRing.vue       # Circular progress ring (study time)
│   │   │   │   ├── RankBadge.vue           # XP, rank, streak, achievements button
│   │   │   │   ├── LevelUpModal.vue        # Level-up celebration
│   │   │   │   ├── StreakMilestoneModal.vue # Streak milestone celebration
│   │   │   │   ├── AchievementBadge.vue    # Individual achievement badge
│   │   │   │   ├── AchievementUnlockModal.vue # Achievement unlock animation
│   │   │   │   └── AchievementsPanel.vue   # All achievements grid view
│   │   │   │
│   │   │   ├── learning/               # Learning mode subcomponents
│   │   │   │   ├── VocabularyCard.vue       # Word card + 3 audio buttons + pronunciation
│   │   │   │   ├── FlashcardMode.vue        # Flip card with keyboard nav
│   │   │   │   ├── QuizMode.vue             # Multiple choice quiz with scoring
│   │   │   │   └── ConversationPractice.vue # Fixed dialogue with Play All
│   │   │   │
│   │   │   └── diary/                  # Diary mode subcomponents
│   │   │       ├── DiaryEditor.vue          # Textarea + word count + speech-to-text
│   │   │       ├── DiaryFeedback.vue        # AI feedback display (corrections, vocab)
│   │   │       ├── DiaryPromptBanner.vue    # Daily writing prompt
│   │   │       └── DiaryEntryCard.vue       # History entry preview card
│   │   │
│   │   ├── composables/
│   │   │   ├── useNavState.js          # Singleton: selected character/level/language/mode
│   │   │   ├── useChatApi.js           # API communication (chat + feedback)
│   │   │   ├── useChatStorage.js       # Chat history persistence (per character/level)
│   │   │   ├── useArticleParser.js     # Parse [[word]] markers in articles
│   │   │   ├── useDarkMode.js          # Theme toggle + localStorage
│   │   │   ├── useOnlineStatus.js      # Browser online/offline detection
│   │   │   ├── useMotherTongue.js      # Mother tongue selection + UI sync
│   │   │   ├── useLastSession.js       # Restore last session state
│   │   │   │
│   │   │   │  # Gamification
│   │   │   ├── useUserProgress.js      # Composes XP + streak + achievements
│   │   │   ├── useXPSystem.js          # XP rewards (+5 user msg, +2 AI, +10 streak)
│   │   │   ├── useStreakTracker.js      # Daily login tracking + freezes + milestones
│   │   │   ├── useAchievements.js      # 12 badges across 4 categories
│   │   │   ├── useDailyGoal.js         # Daily study time goal (5/10/15 min)
│   │   │   ├── useDailyChallenge.js    # Daily conversation topics
│   │   │   ├── useWeeklyQuests.js      # 10 quest types with weekly reset
│   │   │   │
│   │   │   │  # Diary
│   │   │   ├── useDiary.js             # Diary orchestrator (composes below)
│   │   │   ├── useDiaryStorage.js      # Split-key localStorage CRUD
│   │   │   ├── useDiaryFeedback.js     # API call + offline queue
│   │   │   ├── useDiaryPrompts.js      # Daily prompt rotation (33 prompts)
│   │   │   │
│   │   │   │  # Learning
│   │   │   ├── useLearningStorage.js   # Learning data persistence
│   │   │   ├── useLearningProgress.js  # Chapter completion state (quiz/conversation)
│   │   │   ├── useFlashcard.js         # Flashcard state (flip, progress)
│   │   │   ├── useQuiz.js              # Quiz logic (questions, answers, scores)
│   │   │   ├── useSRS.js              # SM-2 spaced repetition algorithm
│   │   │   ├── useVocabularyBank.js    # Saved words for personal review
│   │   │   ├── usePronunciationCheck.js # Web Speech API pronunciation scoring
│   │   │   ├── useScenarioRoleplay.js  # Roleplay scenario data & tracking
│   │   │   ├── usePlacementTest.js     # Adaptive test with level calculation
│   │   │   └── useShareCard.js         # Social media card generation (html2canvas)
│   │   │
│   │   ├── data/
│   │   │   ├── characters.js           # 7 AI characters (Emma, Marcus, Sophia, James, Yuki; Taiwan: Mei-ling, Chih-wei — ids meiling, zhiwei)
│   │   │   ├── articles.js             # Reading articles by level with [[word]] markers
│   │   │   ├── vocabulary.js           # Legacy vocabulary data
│   │   │   ├── chapterLoader.js        # YAML loader via import.meta.glob + js-yaml
│   │   │   ├── topics.yml              # Topic lists: patterns' pack, words' topics, chapters' meta.topics
│   │   │   ├── daily/                 # Daily practice patterns + vocab YAML
│   │   │   │   ├── en/                 # beginner / intermediate / advanced
│   │   │   │   └── zh/beginner/        # Taiwan Mandarin patterns + vocab (with pinyin)
│   │   │   └── chapters/              # YAML vocabulary chapters
│   │   │       ├── en/
│   │   │       │   ├── beginner/       # 10 chapters (food, family, home, weather...)
│   │   │       │   └── intermediate/   # 9 chapters (identity, stories, travel...)
│   │   │       ├── ja/
│   │   │       │   ├── beginner/       # 8 chapters (me-and-you, stating-facts...)
│   │   │       │   └── intermediate/   # 1 chapter (discussing-movies)
│   │   │       └── zh/
│   │   │           ├── foundation/     # 3 pinyin lessons (tones, initials, finals)
│   │   │           └── beginner/       # 8 Taiwan-life chapters (self-intro, ordering, MRT...)
│   │   │
│   │   ├── utils/
│   │   │   ├── tts.js                  # Web Speech API: speed modes, word-by-word
│   │   │   ├── pinyin.js               # zh edition: pinyin for AI replies (lazy-loaded)
│   │   │   ├── chineseWord.js          # Whole Chinese word at a tap offset (Intl.Segmenter)
│   │   │   └── shuffle.js             # Fisher-Yates shuffle for quiz
│   │   │
│   │   └── i18n/
│   │       ├── index.js                # Vue i18n setup (en, ja, zh)
│   │       └── locales/
│   │           ├── en.json
│   │           ├── ja.json
│   │           └── zh.json
│   │
│   └── package.json
│
├── backend/
│   ├── server.js                       # Node.js Express server
│   ├── Code.gs                         # Google Apps Script version (same logic)
│   ├── lib/rules.js                    # Shared rules (languages, error types, repeatTomorrow checks)
│   ├── test/                           # node --test (rules, Code.gs copy in sync)
│   ├── .env                            # ANTHROPIC_API_KEY, GEMINI_API_KEYS, MOCK_API, SKIP_AUTH
│   └── SETUP.md
│
└── docs/
    ├── apps.md                         # 兩個 App（Chat Mate／Chat Mate 華語）總說明
    ├── README.md                       # Gamification system overview
    ├── learning-mode.md                # Learning mode & YAML chapter docs
    ├── diary-feature-analysis.md       # Diary feature design & analysis
    ├── xp-system.md                    # XP earning mechanics
    ├── rank-system.md                  # 10-rank progression
    └── streak-system.md                # Streak tracking & milestones
```

## Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | SetupScreen | Mode/character/level selection |
| `/chat` | ChatScreen | AI conversation interface |
| `/articles` | ArticleScreen | Article selection |
| `/learning` | LearningScreen | Vocabulary learning hub |
| `/settings` | SettingsScreen | User preferences |
| `/diary` | DiaryScreen | Daily diary writing + AI feedback |
| `/daily-opinion` | DailyOpinionScreen | Daily opinion drill (Opinion → Reason → Wrap-up) |
| `/daily-practice` | DailyPracticeScreen | Today's 3 patterns + 5 words by level (SRS), with AI sentence check |
| `/retell` | RetellScreen | Say-it-three-times fluency drill (30s plan, 90/60/45s rounds) |
| `/placement-test` | PlacementTestScreen | Level placement |

Router uses **hash mode** (`/#/chat`) for GitHub Pages compatibility.

## Key Features

### 1. Conversation System
- Users chat with AI characters at different difficulty levels
- Levels: Beginner (A1-A2), Intermediate (B1-B2), Advanced (C1-C2)
- AI follows "Anti-Work Learning" principles (friend, not teacher)
- Speech-to-text input via Web Speech API
- Word tap to save vocabulary from AI messages
- AI grammar/expression feedback on user messages

### 2. Gamification
- **XP System** (`useXPSystem.js`): User message +5 XP, AI response +2 XP, daily streak +10
- **Ranks** (`useUserProgress.js`): 10 levels from Novice (0 XP) to Legend (5500 XP)
- **Streaks** (`useStreakTracker.js`): Daily login tracking, 7 milestones, streak freezes
- **Achievements** (`useAchievements.js`): 12 badges across 4 categories
- **Daily Goal** (`useDailyGoal.js`): Configurable study time goal (5/10/15 min)
- **Daily Challenge** (`useDailyChallenge.js`): Themed conversation topics
- **Weekly Quests** (`useWeeklyQuests.js`): 10 quest types with weekly reset

### 3. Article Mode
- Users can practice by discussing pre-loaded articles
- Character stays in role while discussing content
- `[[word]]` markers for vocabulary highlighting

### 4. Learning Mode
- **YAML chapters**: Organized by language and level (`chapters/{lang}/{level}/*.yml`)
- **Four study modes**: Vocabulary List, Flashcard, Quiz, Conversation Practice
- **Audio**: Web Speech API with Normal / Slow / Word-by-Word speed modes
- **SRS** (`useSRS.js`): SM-2 spaced repetition for vocabulary bank review
- **Pronunciation check** (`usePronunciationCheck.js`): Speech recognition scoring
- **Progress tracking**: Quiz and conversation completion saved to localStorage

### 5. Diary Mode
- **Daily writing**: Users write diary entries in target language with AI friend feedback
- **AI feedback**: Friend-style corrections, vocabulary suggestions, encouragement (not teacher-style)
- **Level-adaptive**: Beginner (max 3 corrections), Intermediate (max 5), Advanced (max 4)
- **Daily prompts**: 33 prompts by level, deterministic rotation
- **History**: List of past entries with feedback status
- **Offline support**: Write offline, get feedback when reconnected
- **Storage**: Split-key localStorage (`chatmate_diary_entries` index + individual entries)

### 6. PWA Support
- Install prompt, offline caching via Workbox
- Auto-update check every hour with user notification
- Caching strategies: StaleWhileRevalidate (fonts), CacheFirst (audio), NetworkFirst (API)

## Editions

One codebase builds two apps, chosen at build time with `VITE_EDITION`:
- unset / `en`: Chat Mate, English for Mandarin speakers
- `zh`: Chat Mate 華語, Taiwan Mandarin (Traditional) for English speakers: one level (beginner), Mei-ling and Chih-wei only (ids meiling, zhiwei); features listed in `HIDDEN_IN_ZH` in edition.js are hidden

Read the edition only through `frontend/src/edition.js` (`IS_ZH`, `TARGET_LANG`, `TARGET_LANG_TAG`, `LEVELS`, `isFeatureEnabled`...); never `import.meta.env.VITE_EDITION` elsewhere. `frontend/editionBuild.js` holds the build-side settings (base path, `public-zh/`, `dist-zh/`, app name). zh UI strings override English in `src/i18n/locales/zh-edition.en.json`. Tests mock the edition with `src/__tests__/helpers/editions.js`. Plan: `docs/plans/zh-edition.md`.

## Development Commands

```bash
# Frontend (port 5173)
cd frontend && npm run dev
# Chinese edition
cd frontend && VITE_EDITION=zh npm run dev

# Backend (port 3000)
cd backend && npm start

# Lock screen widget data (after changing daily en beginner/intermediate yml; ships with the next TestFlight build).
# Then run WidgetSnapshots/render.swift on a Mac: it fails when text no longer fits or lock-screen-excluded.json is stale
cd frontend && npm run widget:data

# Daily practice content checks (en + zh); new items: node scripts/check-daily.mjs --new-since origin/master
cd frontend && npm run check:daily
```

## API Endpoints

```
POST /api/chat
  Body: { messages, characterId, levelId, language, isGreeting, article, challengeContext }
  Returns: { reply, hints }
  With Claude, the character prompt goes in the system field; challengeContext is the practice goal for task chats
  Characters: emma, marcus, sophia, james, yuki, plus the Taiwan friends meiling (林美玲, Taipei office worker) and zhiwei (陳志偉, Tainan café owner)
  language 'zh' = Taiwan Mandarin in Traditional characters (Taiwan words, never Simplified); zh beginner has its own level rules

POST /api/diary-feedback
  Body: { diaryText, language, level, characterId, nativeLanguage, streakDays }
  Returns: { feedback: { reaction, didWell, corrections: [{ original, corrected, explanation, severity, type }], betterExpressions, newVocabulary, encouragement, score } }

POST /feedback   (GAS: action 'feedback')
  Body: { userMessage, context, level, language, nativeLanguage? }
  Returns: { feedback: { grammar: { score, corrections, correctionTypes }, vocabulary, naturalness, alternatives } }
  corrections[i] reads "<original>" → "<corrected>" — <explanation in nativeLanguage>; correctionTypes[i] is its error type

POST /sentence-check   (GAS: action 'sentence-check'; needs ANTHROPIC_API_KEY)
  Body: { sentence, pattern, meaning, task, level, nativeLanguage, language? }   (language: target language, default 'en')
  Returns: { check: { usedPattern, isNatural, corrected, comment, better, errorType } }

POST /chat-summary   (GAS: action 'chat-summary'; needs ANTHROPIC_API_KEY)
  Body: { messages: [{ role: 'user'|'assistant', content }], patterns: [{ id, pattern, match }], level, nativeLanguage, language? }   (language default 'en')
  Returns: { summary: { points: [{ original, hint, corrected, explanation, type }], usedPatternIds, encouragement,
    repeatTomorrow: { enabled, original, target, cue, hint, patternId } } }
  repeatTomorrow is one of the learner's own sentences (target = minimal fix); the server drops it if it isn't from the learner or the cue/hint gives the target away

POST /speech-rescue   (GAS: action 'speech-rescue'; needs ANTHROPIC_API_KEY; Haiku, English chats only)
  Body: { mode: 'starter'|'intent'|'frame', intent, messages (last 8, ≤4000 chars), taskContext: { title, goal }, targetPatterns (≤3), level, language, nativeLanguage }
  Returns: { rescue: { mode, pieces, frame } }: starter = 1 piece, intent = 2-3 pieces (≤5 words each, no ending punctuation), frame = text with a [slot]
  Output breaking those rules is never returned ({ success: false, isInvalidOutput: true }); the app falls back locally

Error types: article, tense, third-person-s, plural, connector, word-choice, other
  (diary corrections[].type, feedback correctionTypes[], sentence-check errorType, chat-summary points[].type)
  When the target language is 'zh': measure-word, aspect (了/過/著), word-order, de-particle (的/得/地), word-choice, other
  The lists, language validation and repeatTomorrow checks live in backend/lib/rules.js; Code.gs carries a copy (cd backend && npm test checks it)
nativeLanguage 'zh' adds Mandarin-speaker checks (articles, tense, -s, plurals, connectors) to every feedback prompt.

Daily limit: every AI endpoint counts toward a per-client and a global daily cap (Taiwan time).
  Over the cap: { success: false, isDailyLimit: true } (HTTP 429 from server.js; GAS always answers 200)

GET /token?origin=<origin>&clientId=<clientId>   (GAS: ?action=token&origin=…&clientId=…)
  Returns: Auth token (1-hour expiry)
  Rate limit: 1 token per 10 s per origin + clientId (string, 1–256 chars, the app's chatmate_clientId);
  without a valid clientId, 1 token per minute per origin (old clients); at most 300 tokens per 10 minutes overall

GET /status
  Returns: API key status and health check
```

## Environment Variables (backend/.env)

```
ANTHROPIC_API_KEY=sk-ant-...      # When set, chat/feedback use Claude instead of Gemini
GEMINI_API_KEYS=key1,key2,key3    # Comma-separated, auto-rotates on rate limit (used when no Claude key)
PORT=3000                         # Optional
DAILY_CLIENT_LIMIT=150            # Optional: AI calls per client per day
DAILY_GLOBAL_LIMIT=3000           # Optional: AI calls for the whole app per day
MOCK_API=false                    # Use mock responses for testing
SKIP_AUTH=true                    # Skip authentication
```

## Important Implementation Details

### API Key Rotation
Backend tracks exhausted API keys with 60-second cooldown. Automatically switches to next available key on rate limit (429/503).

### AI Prompt Structure (server.js / Code.gs)
- `buildSystemPrompt()` - Core behavior rules
- `getLevelInstructions()` - CEFR level-specific guidelines
- Character personality injected from request

### Progress Persistence
All user progress stored in localStorage:
- `chatmate_userProgress` - XP, streak, achievements, messages count
- `chatmate_chat_{character}_{level}_{lang}` - Chat history per session
- `chatmate_learning` - Chapter completion, quiz scores
- `chatmate_vocabBank` - Saved vocabulary words with SRS data
- `chatmate_dailyGoal` - Daily study time tracking
- `chatmate_weeklyQuests` - Weekly quest progress
- `chatmate_diary_entries` - Diary entry index (lightweight metadata)
- `chatmate_diary_entry_{id}` - Individual diary entries with feedback
- `chatmate_diary_draft` - Auto-saved diary draft
- `chatmate_diary_pending_feedback` - Offline feedback queue
- `chatmate_daily_opinion` - Daily opinion drill: per-day answer, connectors used, feedback
- `chatmate_daily_practice` - Version 2: daily practice level and per-day plans (pattern/word ids, done flags, `core` = today's 3 steps: old mistake, pattern, one sentence to say); reviews go to `chatmate_srsProgress` as `pattern:<level>:<id>` / `word:<level>:<id>`. Finishing the core marks the day (`markPracticeDay('core-practice')`, `activityLog[date].corePractice`)
- `chatmate_speaking_queue` - Sentences to say again on a later local date (chat-summary `repeatTomorrow`, or a prompt rated 「還會卡」); one pending item per `scheduledFor`
- `chatmate_mistakes` - Mistakes from chat feedback, sentence checks, diaries and chat summaries; reviewed in daily practice as `mistake:<id>` (vocab-bank words as `bank:<id>`)
- `chatmate_retell` - Say-it-three-times results (topic, per-round words and WPM)
- `chatmate_voice_pause_ms` - Silence before a spoken answer is sent (1500/2500/4000, default 2500)
- `chatmate_rescue_stats` - "I'm stuck" usage only: counts per mode and the last 30 events ({ at, mode, sessionType }); no intent text or hint content

### Composable Patterns
- **Singleton state**: `useNavState` uses module-level refs shared across components
- **Composition**: `useUserProgress` composes `useXPSystem` + `useStreakTracker` + `useAchievements`
- **SRP**: Each composable has a single responsibility (e.g., `useFlashcard` only manages flip state)

## Deployment

### GitHub Pages (Automatic)
Push to `master` triggers `.github/workflows/deploy.yml`:
1. Build frontend with `GITHUB_PAGES=true` (sets base path to `/chat_mate/app/`)
2. Build again with `VITE_EDITION=zh` into `frontend/dist-zh/` (base `/chat_mate/zh/app/`, assets from `public-zh/`)
3. Publish `frontend/landing/` at `/chat_mate/`, `frontend/dist/` at `/chat_mate/app/`, `frontend/landing-zh/` at `/chat_mate/zh/` and `frontend/dist-zh/` at `/chat_mate/zh/app/` to the `gh-pages` branch

The iOS app is the primary client (see `docs/ios.md`): it loads `/chat_mate/app/`, so web pushes reach the app without a new build. Exception: changes to the lock screen widget's code (`frontend/ios/App/ChatMateWidget/`) or its data (daily en beginner/intermediate yml → `npm run widget:data`) need a new TestFlight build. In a normal browser `/chat_mate/app/` redirects to the landing page; add `?web=1` once to use the app in a browser for testing.

### Backend
- **Production**: Google Apps Script (`Code.gs`) deployed as web app
- **Development**: `backend/server.js` on localhost:3000

## Code Sync Reminder

When modifying backend logic, remember to sync changes between:
- `backend/server.js` (Node.js)
- `backend/Code.gs` (Google Apps Script)

Both files contain the same prompt logic and should stay in sync.
Shared rules live in `backend/lib/rules.js`; Code.gs carries a word-for-word copy between the `// === SHARED RULES ...` markers. Edit rules.js first, copy it over, then run `cd backend && npm test`. The Taiwan Mandarin prompts sit between `// === TAIWAN MANDARIN PROMPTS ...` markers and must be identical in server.js and Code.gs (the same test checks it). Run the frontend tests for both editions: `npx vitest run` and `VITE_EDITION=zh npx vitest run`. After changing daily practice content (`frontend/src/data/daily/`), also run `cd frontend && npm run check:daily` (and `npm run widget:data` for en beginner/intermediate).
