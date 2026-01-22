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

## 📄 License

MIT License - feel free to fork and customize!

---

Built with 💜 for the DeFi community by [newsie.tech](https://newsie.tech)
