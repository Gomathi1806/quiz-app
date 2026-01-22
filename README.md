# 🧠 Newsie DeFi Quiz - Farcaster Mini App

A Farcaster Mini App for creating and sharing DeFi safety quizzes. Built for [newsie.tech](https://newsie.tech).

![Newsie Quiz](public/og-image.png)

## ✨ Features

- **Create Quizzes** - Multiple choice quizzes with 2-6 options
- **Quiz Modes** - Polls (no correct answer) or quizzes (with correct answer + explanation)
- **Categories** - Impermanent Loss, Yield Farming, Security, Bridges, Stablecoins
- **Difficulty Levels** - Easy ⭐, Medium ⭐⭐, Hard ⭐⭐⭐
- **Farcaster Integration** - Works as a Farcaster Frame, share directly in casts
- **Results Tracking** - Vote counts, percentages, winner display
- **User Stats** - Track quizzes created, taken, correct answers

## 🚀 Quick Deploy to Vercel

### Step 1: Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/newsie-quiz-app)

Or manually:

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/newsie-quiz-app.git
cd newsie-quiz-app

# Install dependencies
npm install

# Deploy to Vercel
npx vercel
```

### Step 2: Set Up Vercel KV Database

1. Go to your Vercel project dashboard
2. Click "Storage" tab
3. Click "Create Database" → Select "KV"
4. Name it `newsie-quiz-kv`
5. The environment variables will be automatically added

### Step 3: Set App URL

Add this environment variable in Vercel:

```
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Step 4: Register as Farcaster Mini App

1. Go to [Farcaster Developer Portal](https://docs.farcaster.xyz/developers/frames/v2/getting-started)
2. Create a new Mini App
3. Set your app URL
4. Submit for review

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your Vercel KV credentials
# Get these from Vercel dashboard → Storage → KV

# Run development server
npm run dev

# Open http://localhost:3000
```

## 📁 Project Structure

```
newsie-quiz-app/
├── app/
│   ├── api/
│   │   ├── quiz/
│   │   │   ├── route.ts      # Quiz CRUD API
│   │   │   ├── image/
│   │   │   │   └── route.tsx # OG image generation
│   │   │   └── frame/
│   │   │       └── route.ts  # Frame POST handler
│   │   └── vote/
│   │       └── route.ts      # Vote submission API
│   ├── quiz/
│   │   └── [id]/
│   │       ├── page.tsx      # Quiz display page
│   │       └── QuizVoter.tsx # Voting component
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main app (create/browse)
├── lib/
│   ├── db.ts                 # Database utilities (Vercel KV)
│   ├── farcaster.ts          # Farcaster SDK utilities
│   └── types.ts              # TypeScript types
├── public/
│   └── og-image.png          # Default OG image
└── package.json
```

## 🎨 Customization

### Branding

Edit `tailwind.config.js` to change colors:

```js
colors: {
  primary: {
    // Your brand colors
    500: '#a855f7',
    600: '#9333ea',
  },
}
```

### Categories

Edit `app/page.tsx` to add/modify quiz categories:

```tsx
<option value="your-category">Your Category</option>
```

### Default Duration

Edit the `duration` state in `app/page.tsx`:

```tsx
const [duration, setDuration] = useState(24); // hours
```

## 📱 Using the Quiz App

### Creating a Quiz

1. Open the app in Farcaster (or browser)
2. Fill in your question
3. Add 2-6 options with colored indicators
4. Toggle "has correct answer" for quiz mode
5. Select category and difficulty
6. Add explanation (shown after voting)
7. Click "Create Quiz"
8. Share to Farcaster!

### Sharing Quizzes

After creating a quiz:
- Click "Share on Farcaster" to compose a cast with the quiz embedded
- Click "Copy Link" to copy the direct URL
- The quiz will render as an interactive Frame in Farcaster

### Viewing Results

- Results show after voting
- See vote percentages and counts
- Correct answer highlighted (for quiz mode)
- Explanation displayed

## 🔧 API Reference

### Create Quiz
```
POST /api/quiz
{
  "question": "What is impermanent loss?",
  "options": [
    { "text": "Option A", "color": "blue", "isCorrect": true },
    { "text": "Option B", "color": "green" }
  ],
  "duration": 24,
  "category": "impermanent-loss",
  "difficulty": "medium",
  "explanation": "Explanation text...",
  "creatorFid": 12345,
  "creatorUsername": "username"
}
```

### Get Quiz
```
GET /api/quiz?id=QUIZ_ID
```

### Submit Vote
```
POST /api/vote
{
  "quizId": "QUIZ_ID",
  "optionId": "OPTION_ID",
  "voterFid": 12345
}
```

### Get User's Quizzes
```
GET /api/quiz?fid=12345
```

### Get Recent Quizzes
```
GET /api/quiz?recent=true&limit=20
```

## 🤝 Integration with Newsie.tech

This quiz app is designed to work with [newsie.tech](https://newsie.tech) DeFi safety platform:

- Use quiz results to drive traffic to newsie.tech
- Link explanations to relevant newsie.tech tools
- Categories align with newsie.tech features:
  - Impermanent Loss → IL Calculator
  - Security → Safety Checker
  - Yield Farming → Safe Yield finder

## 📊 Analytics & Growth

### Track These Metrics

- Quizzes created per day
- Votes per quiz
- Correct answer rate
- Most popular categories
- User retention

### Growth Strategies

1. **Daily Quiz Series** - Post one quiz per day
2. **Leaderboards** - Track top scorers weekly
3. **Channel Targeting** - Post in /defi, /base, /crypto
4. **Engagement** - Reply to all quiz responses

## 🐛 Troubleshooting

### "Quiz not found" error
- Check if the quiz ID exists in your KV database
- Verify KV connection credentials

### Frame not rendering
- Ensure `NEXT_PUBLIC_APP_URL` is set correctly
- Check Frame meta tags in page source
- Validate with Farcaster Frame debugger

### Votes not saving
- Check Vercel KV connection
- Verify user FID is being passed correctly

## 📄 License

MIT License - feel free to fork and customize!

---

Built with 💜 for the DeFi community by [newsie.tech](https://newsie.tech)
