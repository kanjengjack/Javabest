import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'https://islam-companion-5.preview.emergentagent.com';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Prayer Times
export const getPrayerTimes = async (lat: number, lng: number, method: number = 2) => {
  const response = await api.get('/prayer-times', {
    params: { lat, lng, method },
  });
  return response.data;
};

// Daily Verse
export const getDailyVerse = async (language: string = 'id') => {
  const response = await api.get('/daily-verse', {
    params: { language },
  });
  return response.data;
};

// Ibadah Tracker
export const getTracker = async (date: string) => {
  const response = await api.get(`/tracker/${date}`);
  return response.data;
};

export const updateTracker = async (date: string, data: any) => {
  const response = await api.post(`/tracker/${date}`, data);
  return response.data;
};

export const getTrackerHistory = async (days: number = 30) => {
  const response = await api.get('/tracker-history', {
    params: { days },
  });
  return response.data;
};

// Quiz
export const getQuizQuestions = async (category: string = 'fiqh', count: number = 5, language: string = 'id') => {
  const response = await api.get('/quiz/questions', {
    params: { category, count, language },
  });
  return response.data;
};

export const submitQuizScore = async (data: {
  score: number;
  total_questions: number;
  category: string;
  time_taken: number;
}) => {
  const response = await api.post('/quiz/score', data);
  return response.data;
};

export const getQuizLeaderboard = async (category?: string, limit: number = 10) => {
  const response = await api.get('/quiz/leaderboard', {
    params: { category, limit },
  });
  return response.data;
};

// Islamic History
export const getHistoryTimeline = async (era?: string) => {
  const response = await api.get('/history-timeline', {
    params: { era },
  });
  return response.data;
};

// Calendar
export const getCalendar = async (year: number, month: number) => {
  const response = await api.get(`/calendar/${year}/${month}`);
  return response.data;
};

// Quran
export const getSurahs = async () => {
  const response = await api.get('/quran/surahs');
  return response.data;
};

export const getSurahDetail = async (surahNumber: number) => {
  const response = await api.get(`/quran/surah/${surahNumber}`);
  return response.data;
};

export const getVerseAudio = async (verseKey: string, reciter: number = 7) => {
  const response = await api.get(`/quran/verse/${verseKey}/audio`, {
    params: { reciter },
  });
  return response.data;
};

export default api;
