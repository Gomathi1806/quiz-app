# 🧠 Newsie DeFi Quiz - Farcaster Mini App

A Farcaster Mini App for creating and sharing DeFi safety quizzes. Built for [newsie.tech](https://newsie.tech).



## ✨ Features

- **Create Quizzes** - Multiple choice quizzes with 2-6 options
- **Quiz Modes** - Polls (no correct answer) or quizzes (with correct answer + explanation)
- **Categories** - Impermanent Loss, Yield Farming, Security, Bridges, Stablecoins
- **Difficulty Levels** - Easy ⭐, Medium ⭐⭐, Hard ⭐⭐⭐
- **Farcaster Integration** - Works as a Farcaster Frame, share directly in casts
- **Results Tracking** - Vote counts, percentages, winner display
- **User Stats** - Track quizzes created, taken, correct answers


# Clone the repo
git clone https://github.com/YOUR_USERNAME/newsie-quiz-app.git
cd newsie-quiz-app

# Install dependencies
npm install


```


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

