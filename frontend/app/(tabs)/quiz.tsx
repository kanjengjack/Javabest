import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../../src/constants/colors';
import { useAppStore } from '../../src/stores/appStore';
import { getQuizQuestions, submitQuizScore } from '../../src/services/api';

const CATEGORIES = [
  { key: 'fiqh', name: 'Fiqh', nameEn: 'Islamic Jurisprudence', icon: 'book', color: Colors.info },
  { key: 'sejarah', name: 'Sejarah', nameEn: 'History', icon: 'time', color: Colors.success },
  { key: 'quran', name: 'Al-Quran', nameEn: 'Quran Knowledge', icon: 'library', color: Colors.fajr },
  { key: 'akhlak', name: 'Akhlak', nameEn: 'Ethics & Morals', icon: 'heart', color: Colors.maghrib },
  { key: 'tauhid', name: 'Tauhid', nameEn: 'Monotheism', icon: 'star', color: Colors.gold },
];

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty: string;
}

export default function QuizScreen() {
  const { language, totalQuizScore, addQuizScore } = useAppStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);

  const startQuiz = async (category: string) => {
    setLoading(true);
    setSelectedCategory(category);
    try {
      const data = await getQuizQuestions(category, 5, language);
      setQuestions(data.questions);
      setQuizStarted(true);
      setCurrentIndex(0);
      setScore(0);
      setSelectedAnswer(null);
      setShowResult(false);
      setStartTime(Date.now());
    } catch (error) {
      console.error('Error fetching questions:', error);
      Alert.alert(
        language === 'id' ? 'Error' : 'Error',
        language === 'id' ? 'Gagal memuat pertanyaan' : 'Failed to load questions'
      );
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    
    if (index === questions[currentIndex].correct_answer) {
      setScore((prev) => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setShowResult(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    
    try {
      await submitQuizScore({
        score,
        total_questions: questions.length,
        category: selectedCategory || 'general',
        time_taken: timeTaken,
      });
      addQuizScore(score);
    } catch (error) {
      console.error('Error submitting score:', error);
    }
  };

  const resetQuiz = () => {
    setQuizStarted(false);
    setSelectedCategory(null);
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.deepBlue} />
          <Text style={styles.loadingText}>
            {language === 'id' ? 'Membuat pertanyaan dengan AI...' : 'Generating questions with AI...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.resultContainer}>
          <View style={styles.resultCard}>
            <View style={[
              styles.resultIcon,
              { backgroundColor: percentage >= 60 ? Colors.success + '20' : Colors.warning + '20' }
            ]}>
              <Ionicons
                name={percentage >= 60 ? 'trophy' : 'refresh'}
                size={48}
                color={percentage >= 60 ? Colors.success : Colors.warning}
              />
            </View>
            <Text style={styles.resultTitle}>
              {percentage >= 80
                ? (language === 'id' ? 'Luar Biasa!' : 'Excellent!')
                : percentage >= 60
                ? (language === 'id' ? 'Bagus!' : 'Good Job!')
                : (language === 'id' ? 'Terus Belajar!' : 'Keep Learning!')}
            </Text>
            <Text style={styles.resultScore}>
              {score}/{questions.length}
            </Text>
            <Text style={styles.resultPercentage}>{percentage}%</Text>
            <Text style={styles.resultSubtext}>
              {language === 'id' ? 'Jawaban Benar' : 'Correct Answers'}
            </Text>
          </View>
          
          <TouchableOpacity style={styles.primaryButton} onPress={resetQuiz}>
            <Ionicons name="arrow-back" size={20} color={Colors.pureWhite} />
            <Text style={styles.primaryButtonText}>
              {language === 'id' ? 'Kembali ke Menu' : 'Back to Menu'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (quizStarted && questions.length > 0) {
    const question = questions[currentIndex];
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Progress */}
          <View style={styles.progressHeader}>
            <TouchableOpacity onPress={resetQuiz}>
              <Ionicons name="close" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.progressText}>
              {currentIndex + 1}/{questions.length}
            </Text>
            <View style={styles.scoreChip}>
              <Ionicons name="star" size={16} color={Colors.gold} />
              <Text style={styles.scoreChipText}>{score}</Text>
            </View>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentIndex + 1) / questions.length) * 100}%` },
              ]}
            />
          </View>

          {/* Question */}
          <View style={styles.questionCard}>
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>{question.difficulty}</Text>
            </View>
            <Text style={styles.questionText}>{question.question}</Text>
          </View>

          {/* Options */}
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = index === question.correct_answer;
            const showFeedback = selectedAnswer !== null;
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  showFeedback && isCorrect && styles.optionCorrect,
                  showFeedback && isSelected && !isCorrect && styles.optionWrong,
                  !showFeedback && isSelected && styles.optionSelected,
                ]}
                onPress={() => selectAnswer(index)}
                disabled={selectedAnswer !== null}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.optionLetter,
                  showFeedback && isCorrect && styles.optionLetterCorrect,
                  showFeedback && isSelected && !isCorrect && styles.optionLetterWrong,
                ]}>
                  <Text style={[
                    styles.optionLetterText,
                    (showFeedback && (isCorrect || (isSelected && !isCorrect))) && styles.optionLetterTextActive,
                  ]}>
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>
                <Text style={[
                  styles.optionText,
                  showFeedback && isCorrect && styles.optionTextCorrect,
                  showFeedback && isSelected && !isCorrect && styles.optionTextWrong,
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}

          {/* Explanation */}
          {selectedAnswer !== null && (
            <View style={styles.explanationCard}>
              <View style={styles.explanationHeader}>
                <Ionicons name="bulb" size={20} color={Colors.gold} />
                <Text style={styles.explanationTitle}>
                  {language === 'id' ? 'Penjelasan' : 'Explanation'}
                </Text>
              </View>
              <Text style={styles.explanationText}>{question.explanation}</Text>
            </View>
          )}

          {/* Next Button */}
          {selectedAnswer !== null && (
            <TouchableOpacity style={styles.nextButton} onPress={nextQuestion}>
              <Text style={styles.nextButtonText}>
                {currentIndex < questions.length - 1
                  ? (language === 'id' ? 'Selanjutnya' : 'Next')
                  : (language === 'id' ? 'Selesai' : 'Finish')}
              </Text>
              <Ionicons name="arrow-forward" size={20} color={Colors.pureWhite} />
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Category Selection
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Islamic Quiz</Text>
          <Text style={styles.subtitle}>
            {language === 'id' ? 'Uji pengetahuan agamamu' : 'Test your religious knowledge'}
          </Text>
        </View>

        {/* Total Score */}
        <View style={styles.totalScoreCard}>
          <Ionicons name="trophy" size={32} color={Colors.gold} />
          <View style={styles.totalScoreInfo}>
            <Text style={styles.totalScoreValue}>{totalQuizScore}</Text>
            <Text style={styles.totalScoreLabel}>
              {language === 'id' ? 'Total Skor' : 'Total Score'}
            </Text>
          </View>
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>
          {language === 'id' ? 'Pilih Kategori' : 'Choose Category'}
        </Text>
        
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={styles.categoryCard}
            onPress={() => startQuiz(cat.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.categoryIcon, { backgroundColor: cat.color + '20' }]}>
              <Ionicons name={cat.icon as any} size={28} color={cat.color} />
            </View>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>
                {language === 'id' ? cat.name : cat.nameEn}
              </Text>
              <Text style={styles.categoryDesc}>
                {language === 'id' ? '5 Pertanyaan AI-Generated' : '5 AI-Generated Questions'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={Colors.textLight} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.softGrey,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: Colors.textSecondary,
    fontSize: 14,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.deepBlue,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  totalScoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.deepBlue,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    ...Shadows.medium,
  },
  totalScoreInfo: {
    marginLeft: 16,
  },
  totalScoreValue: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.pureWhite,
  },
  totalScoreLabel: {
    fontSize: 14,
    color: Colors.gold,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...Shadows.small,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 16,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  categoryDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  // Quiz Question Screen
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  scoreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  scoreChipText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gold,
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.greyDark,
    borderRadius: 3,
    marginBottom: 24,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.deepBlue,
    borderRadius: 3,
  },
  questionCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    ...Shadows.small,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.gold,
    textTransform: 'capitalize',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.pureWhite,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadows.small,
  },
  optionSelected: {
    borderColor: Colors.deepBlue,
  },
  optionCorrect: {
    backgroundColor: Colors.success + '15',
    borderColor: Colors.success,
  },
  optionWrong: {
    backgroundColor: Colors.error + '15',
    borderColor: Colors.error,
  },
  optionLetter: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.greyDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterCorrect: {
    backgroundColor: Colors.success,
  },
  optionLetterWrong: {
    backgroundColor: Colors.error,
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  optionLetterTextActive: {
    color: Colors.pureWhite,
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    marginLeft: 12,
  },
  optionTextCorrect: {
    color: Colors.success,
  },
  optionTextWrong: {
    color: Colors.error,
  },
  explanationCard: {
    backgroundColor: Colors.gold + '10',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.gold,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gold,
    marginLeft: 8,
  },
  explanationText: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  nextButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.deepBlue,
    borderRadius: 16,
    padding: 16,
    ...Shadows.small,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.pureWhite,
    marginRight: 8,
  },
  // Result Screen
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  resultCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    ...Shadows.medium,
  },
  resultIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  resultScore: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.deepBlue,
  },
  resultPercentage: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.gold,
    marginTop: 4,
  },
  resultSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.deepBlue,
    borderRadius: 16,
    padding: 16,
    marginTop: 24,
    ...Shadows.small,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.pureWhite,
    marginLeft: 8,
  },
});
