# HN Reader

A Hacker News client built with React. Features a magazine-style editorial layout with animated transitions, live search, and multiple view modes.

## Features

- Magazine grid layout top story featured prominently, remaining stories in an editorial feed
- Sort by time, score, or author
- Live search to filter stories in real time
- Toggle between magazine, list, and card views
- Pagination across 50 fetched stories
- Skeleton loading states while data fetches
- Animated transitions using Framer Motion
- Reading progress bar
- Responsive layout for mobile
- Jobs page sourced from the HN jobs feed

## Tech Stack

- React 19
- React Router v7
- Framer Motion
- Vite
- Hacker News Firebase API

## Getting Started

```bash
npm install
npm run dev
```

## API

Data is sourced from the [Hacker News API](https://github.com/HackerNews/API). Story IDs are fetched first, then individual story details are fetched in parallel using `Promise.all`.
