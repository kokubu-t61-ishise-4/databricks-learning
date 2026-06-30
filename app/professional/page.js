'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { PROFESSIONAL_DOMAINS } from '@/lib/examData';
import { useAutoSync } from '@/lib/useProgress';

const EXAM_CONFIG = {
  type: 'professional',
  totalQuestions: 59,
  timeLimit: 120 * 60,
  targetQuestions: 80,
  passingScore: 70
};

export default function ProfessionalPage() {
  const [mode, setMode] = useState('domain');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, domain: '' });
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState({});
  const [timer, setTimer] = useState(EXAM_CONFIG.timeLimit);
  const [examStarted, setExamStarted] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [domainStats, setDomainStats] = useState({});
  const [wrongQuestions, setWrongQuestions] = useState([]);
  const triggerSync = useAutoSync();

  useEffect(() => {
    const cached = localStorage.getItem('professional_questions');
    if (cached) {
      setQuestions(JSON.parse(cached));
    }
    const stats = localStorage.getItem('professional_stats');
    if (stats) {
      setDomainStats(JSON.parse(stats));
    }
    const wrong = localStorage.getItem('professional_wrong');
    if (wrong) {
      setWrongQuestions(JSON.parse(wrong));
    }
  }, []);

  useEffect(() => {
    let interval;
    if (examStarted && !examFinished && timer > 0) {
      interval = setInterval(() => {
        setTimer(t => {
          if (t <= 1) {
            setExamFinished(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [examStarted, examFinished, timer]);

  const generateQuestions = async () => {
    setLoading(true);
    const allQuestions = [];
    const totalWeight = PROFESSIONAL_DOMAINS.reduce((sum, d) => sum + d.weight, 0);

    for (let i = 0; i < PROFESSIONAL_DOMAINS.length; i++) {
      const domain = PROFESSIONAL_DOMAINS[i];
      const count = Math.max(3, Math.round((domain.weight / totalWeight) * EXAM_CONFIG.targetQuestions));

      setProgress({
        current: i + 1,
        total: PROFESSIONAL_DOMAINS.length,
        domain: domain.name
      });

      try {
        const res = await fetch('/api/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'professional',
            domain: domain.id,
            count
          })
        });

        const data = await res.json();
        if (data.questions) {
          allQuestions.push(...data.questions);
        }
      } catch (error) {
        console.error(`Error generating questions for ${domain.name}:`, error);
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setQuestions(allQuestions);
    localStorage.setItem('professional_questions', JSON.stringify(allQuestions));
    setLoading(false);
    setProgress({ current: 0, total: 0, domain: '' });
  };

  const getFilteredQuestions = useCallback(() => {
    if (mode === 'domain' && selectedDomain) {
      return questions.filter(q => q.domain === selectedDomain).slice(0, 10);
    }
    if (mode === 'exam') {
      const shuffled = [...questions].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, EXAM_CONFIG.totalQuestions);
    }
    if (mode === 'review') {
      return questions.filter(q => wrongQuestions.includes(q.id));
    }
    return [];
  }, [mode, selectedDomain, questions, wrongQuestions]);

  const [filteredQuestions, setFilteredQuestions] = useState([]);

  const startPractice = (domainId) => {
    setSelectedDomain(domainId);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setAnswers({});
    const filtered = questions.filter(q => q.domain === domainId).slice(0, 10);
    setFilteredQuestions(filtered);
  };

  const startExam = () => {
    if (questions.length < EXAM_CONFIG.totalQuestions) {
      return;
    }
    setMode('exam');
    setExamStarted(true);
    setExamFinished(false);
    setTimer(EXAM_CONFIG.timeLimit);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setAnswers({});
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setFilteredQuestions(shuffled.slice(0, EXAM_CONFIG.totalQuestions));
  };

  const startReview = () => {
    setMode('review');
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setAnswers({});
    const filtered = questions.filter(q => wrongQuestions.includes(q.id));
    setFilteredQuestions(filtered);
  };

  const handleAnswer = (choice) => {
    if (showResult && mode !== 'exam') return;

    setSelectedAnswer(choice);
    if (mode === 'exam') {
      setAnswers(prev => ({ ...prev, [currentQuestionIndex]: choice }));
    } else {
      setShowResult(true);
      const question = filteredQuestions[currentQuestionIndex];
      const isCorrect = choice === question.answer;

      const newStats = { ...domainStats };
      if (!newStats[question.domain]) {
        newStats[question.domain] = { correct: 0, total: 0 };
      }
      newStats[question.domain].total += 1;
      if (isCorrect) {
        newStats[question.domain].correct += 1;
        if (mode === 'review' && wrongQuestions.includes(question.id)) {
          const newWrong = wrongQuestions.filter(id => id !== question.id);
          setWrongQuestions(newWrong);
          localStorage.setItem('professional_wrong', JSON.stringify(newWrong));
        }
      } else {
        if (!wrongQuestions.includes(question.id)) {
          const newWrong = [...wrongQuestions, question.id];
          setWrongQuestions(newWrong);
          localStorage.setItem('professional_wrong', JSON.stringify(newWrong));
        }
      }
      setDomainStats(newStats);
      localStorage.setItem('professional_stats', JSON.stringify(newStats));
      triggerSync();
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(mode === 'exam' ? answers[currentQuestionIndex + 1] || null : null);
      setShowResult(false);
    } else if (mode === 'exam') {
      setExamFinished(true);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setSelectedAnswer(mode === 'exam' ? answers[currentQuestionIndex - 1] || null : null);
      setShowResult(false);
    }
  };

  const finishExam = () => {
    setExamFinished(true);
  };

  const calculateResults = () => {
    let correct = 0;
    const domainResults = {};

    filteredQuestions.forEach((q, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === q.answer;
      if (isCorrect) correct++;

      if (!domainResults[q.domain]) {
        domainResults[q.domain] = { correct: 0, total: 0, name: q.domainName };
      }
      domainResults[q.domain].total += 1;
      if (isCorrect) domainResults[q.domain].correct += 1;

      if (!isCorrect && !wrongQuestions.includes(q.id)) {
        const newWrong = [...wrongQuestions, q.id];
        setWrongQuestions(newWrong);
        localStorage.setItem('professional_wrong', JSON.stringify(newWrong));
      }
    });

    return {
      score: Math.round((correct / filteredQuestions.length) * 100),
      correct,
      total: filteredQuestions.length,
      passed: (correct / filteredQuestions.length) * 100 >= EXAM_CONFIG.passingScore,
      domainResults
    };
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAccuracyClass = (rate) => {
    if (rate >= 80) return 'high';
    if (rate >= 60) return 'medium';
    return 'low';
  };

  const resetToModeSelect = () => {
    setMode('domain');
    setSelectedDomain(null);
    setExamStarted(false);
    setExamFinished(false);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFilteredQuestions([]);
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSelectedDomain(null);
    setExamStarted(false);
    setExamFinished(false);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFilteredQuestions([]);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  if (loading) {
    return (
      <div className="container">
        <Link href="/" className="back-link">← トップに戻る</Link>
        <div className="card text-center" style={{ padding: '3rem' }}>
          <h2 className="mb-2">問題を生成中...</h2>
          <div className="progress-bar mb-2" style={{ maxWidth: '400px', margin: '0 auto' }}>
            <div
              className="progress-fill"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
          <p className="mb-1">
            {progress.current} / {progress.total} ドメイン完了
          </p>
          <p style={{ color: '#64748b' }}>{progress.domain}</p>
        </div>
      </div>
    );
  }

  if (examFinished && mode === 'exam') {
    const results = calculateResults();
    return (
      <div className="container">
        <Link href="/" className="back-link">← トップに戻る</Link>
        <div className="card result-summary">
          <h1 className="mb-2">模擬試験結果</h1>
          <div className={`result-score ${results.passed ? 'pass' : 'fail'}`}>
            {results.score}%
          </div>
          <p style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
            {results.passed ? '合格ライン達成！' : '合格ライン未達'}
          </p>
          <p className="mb-3">
            {results.correct} / {results.total} 問正解（合格ライン: {EXAM_CONFIG.passingScore}%）
          </p>

          <h3 className="mb-2">ドメイン別結果</h3>
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            {Object.entries(results.domainResults).map(([id, data]) => {
              const rate = Math.round((data.correct / data.total) * 100);
              return (
                <div key={id} className="flex-between mb-1" style={{ padding: '0.5rem' }}>
                  <span>{data.name}</span>
                  <span className={`accuracy-badge ${getAccuracyClass(rate)}`}>
                    {rate}% ({data.correct}/{data.total})
                  </span>
                </div>
              );
            })}
          </div>

          <button className="btn btn-primary mt-3" onClick={resetToModeSelect}>
            モード選択に戻る
          </button>
        </div>
      </div>
    );
  }

  if ((mode === 'domain' && selectedDomain) || mode === 'exam' || mode === 'review') {
    if (filteredQuestions.length === 0) {
      return (
        <div className="container">
          <Link href="/" className="back-link">← トップに戻る</Link>
          <div className="card text-center">
            <h2 className="mb-2">
              {mode === 'review' ? '復習する問題がありません' : '問題がありません'}
            </h2>
            <p className="mb-2">
              {mode === 'review'
                ? 'まだ間違えた問題がありません。分野別練習や模擬試験を解いてみましょう。'
                : '「問題を生成」ボタンを押して問題を作成してください。'}
            </p>
            <button className="btn btn-primary" onClick={resetToModeSelect}>
              モード選択に戻る
            </button>
          </div>
        </div>
      );
    }

    const question = filteredQuestions[currentQuestionIndex];
    const isLastQuestion = currentQuestionIndex === filteredQuestions.length - 1;

    return (
      <div className="container">
        <div className="flex-between mb-2">
          <Link href="/" className="back-link" style={{ marginBottom: 0 }}>← トップに戻る</Link>
          {mode === 'exam' && (
            <div className={`timer ${timer <= 300 ? 'warning' : ''}`}>
              {formatTime(timer)}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex-between mb-2">
            <span style={{ color: '#64748b' }}>
              問題 {currentQuestionIndex + 1} / {filteredQuestions.length}
            </span>
            <span className={`accuracy-badge ${
              question.difficulty === 'easy' ? 'high' :
              question.difficulty === 'medium' ? 'medium' : 'low'
            }`}>
              {question.difficulty === 'easy' ? '易' :
               question.difficulty === 'medium' ? '中' : '難'}
            </span>
          </div>

          <div className="progress-bar mb-3">
            <div
              className="progress-fill"
              style={{ width: `${((currentQuestionIndex + 1) / filteredQuestions.length) * 100}%` }}
            />
          </div>

          <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem' }}>
            {question.domainName}
          </p>

          <h3 className="mb-3">{question.question}</h3>

          <div className="mb-3">
            {Object.entries(question.choices).map(([key, value]) => {
              let className = 'choice-btn';
              if (selectedAnswer === key) className += ' selected';
              if (showResult && mode !== 'exam') {
                if (key === question.answer) className += ' correct';
                else if (selectedAnswer === key) className += ' incorrect';
              }

              return (
                <button
                  key={key}
                  className={className}
                  onClick={() => handleAnswer(key)}
                  disabled={showResult && mode !== 'exam'}
                >
                  <strong>{key}.</strong> {value}
                </button>
              );
            })}
          </div>

          {showResult && mode !== 'exam' && (
            <div className={`explanation ${selectedAnswer === question.answer ? 'correct' : 'incorrect'}`}>
              <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {selectedAnswer === question.answer ? '正解！' : '不正解'}
              </p>
              <p className="mb-1"><strong>正解:</strong> {question.answer}</p>
              <p>{question.explanation}</p>
            </div>
          )}

          <div className="flex-between mt-3">
            <button
              className="btn btn-outline"
              onClick={prevQuestion}
              disabled={currentQuestionIndex === 0}
            >
              前の問題
            </button>

            <div className="flex gap-1">
              {mode === 'exam' && (
                <button className="btn btn-secondary" onClick={finishExam}>
                  試験を終了
                </button>
              )}
              {(mode !== 'exam' || !isLastQuestion) && (
                <button
                  className="btn btn-primary"
                  onClick={nextQuestion}
                  disabled={mode !== 'exam' && !showResult}
                >
                  {isLastQuestion ? (mode === 'exam' ? '結果を見る' : '終了') : '次の問題'}
                </button>
              )}
              {mode !== 'exam' && isLastQuestion && showResult && (
                <button className="btn btn-primary" onClick={resetToModeSelect}>
                  終了
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <Link href="/" className="back-link">← トップに戻る</Link>

      <h1 style={{ color: '#2E7D32', marginBottom: '0.5rem' }}>
        Professional試験対策
      </h1>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>
        Databricks Certified Data Engineer Professional（59問・120分・合格ライン70%）
      </p>

      <div className="tabs">
        <button
          className={`tab ${mode === 'domain' ? 'active' : ''}`}
          onClick={() => handleModeChange('domain')}
        >
          分野別練習
        </button>
        <button
          className={`tab ${mode === 'exam' ? 'active' : ''}`}
          onClick={() => handleModeChange('exam')}
        >
          模擬試験
        </button>
        <button
          className={`tab ${mode === 'review' ? 'active' : ''}`}
          onClick={() => handleModeChange('review')}
        >
          弱点復習
        </button>
      </div>

      {questions.length >= EXAM_CONFIG.totalQuestions ? (
        <div className="card mb-3" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <p style={{ margin: 0, color: '#166534' }}>
            準備完了です。各タブから学習を始められます。
          </p>
        </div>
      ) : (
        <div className="card mb-3" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <h4 style={{ marginBottom: '0.75rem', color: '#166534' }}>ご利用の流れ</h4>
          {questions.length === 0 ? (
            <ol style={{ margin: 0, paddingLeft: '1.25rem', color: '#475569', lineHeight: '1.8' }}>
              <li>まず「分野別練習」タブで「問題を生成」を押してください（全分野の問題をまとめて生成します。約3〜4分かかります）</li>
              <li>生成が完了すると「模擬試験」「弱点復習」でも同じ問題が使えるようになります</li>
              <li>「模擬試験」タブでは生成済みの問題数が{EXAM_CONFIG.totalQuestions}問以上になると「試験を開始」ボタンが表示されます</li>
            </ol>
          ) : (
            <p style={{ margin: 0, color: '#475569', lineHeight: '1.8' }}>
              現在{questions.length}問が生成済みです。模擬試験には{EXAM_CONFIG.totalQuestions}問必要なので、「問題を更新」ボタンを押して問題を生成し直してください。
            </p>
          )}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="card text-center">
          <h3 className="mb-2">問題を生成してください</h3>
          <p className="mb-3" style={{ color: '#64748b' }}>
            初回は問題の生成が必要です。約3〜4分かかります。
          </p>
          <button className="btn btn-success" onClick={generateQuestions}>
            問題を生成（{EXAM_CONFIG.targetQuestions}問）
          </button>
        </div>
      ) : (
        <>
          <div className="flex-between mb-3">
            <p>{questions.length}問の問題がキャッシュされています</p>
            <button className="btn btn-outline" onClick={generateQuestions}>
              問題を更新
            </button>
          </div>

          {mode === 'domain' && (
            <div>
              <h3 className="mb-2">分野を選択してください</h3>
              {PROFESSIONAL_DOMAINS.map(domain => {
                const stats = domainStats[domain.id];
                const accuracy = stats ? Math.round((stats.correct / stats.total) * 100) : null;

                return (
                  <div
                    key={domain.id}
                    className="domain-card"
                    onClick={() => startPractice(domain.id)}
                  >
                    <div>
                      <h4 style={{ marginBottom: '0.25rem' }}>{domain.name}</h4>
                      <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {domain.topics.slice(0, 2).join('、')}...
                      </p>
                    </div>
                    <div className="flex gap-1" style={{ alignItems: 'center' }}>
                      {accuracy !== null && (
                        <span className={`accuracy-badge ${getAccuracyClass(accuracy)}`}>
                          {accuracy}%
                        </span>
                      )}
                      <span className="domain-weight">{domain.weight}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {mode === 'exam' && !examStarted && (
            <div className="card text-center">
              <h3 className="mb-2">模擬試験を開始</h3>
              <p className="mb-1">問題数: {EXAM_CONFIG.totalQuestions}問</p>
              <p className="mb-1">制限時間: {EXAM_CONFIG.timeLimit / 60}分</p>
              <p className="mb-3">合格ライン: {EXAM_CONFIG.passingScore}%以上</p>
              {questions.length >= EXAM_CONFIG.totalQuestions ? (
                <button className="btn btn-success" onClick={startExam}>
                  試験を開始
                </button>
              ) : (
                <div>
                  <p className="mb-1" style={{ color: '#475569' }}>
                    模擬試験には{EXAM_CONFIG.totalQuestions}問の問題が必要です。
                  </p>
                  <p className="mb-2" style={{ color: '#64748b' }}>
                    現在{questions.length}問が生成済みです。下のボタンを押して問題を生成してください。
                  </p>
                  <button className="btn btn-success" onClick={generateQuestions}>
                    問題を生成
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === 'review' && (
            <div className="card text-center">
              <h3 className="mb-2">弱点復習</h3>
              {questions.length === 0 ? (
                <p className="mb-3" style={{ color: '#64748b' }}>
                  まず「分野別練習」タブで問題を生成してください。
                </p>
              ) : wrongQuestions.length > 0 ? (
                <>
                  <p className="mb-3">{wrongQuestions.length}問の間違えた問題があります</p>
                  <button className="btn btn-success" onClick={startReview}>
                    復習を開始
                  </button>
                </>
              ) : (
                <p className="mb-3" style={{ color: '#64748b' }}>
                  間違えた問題がありません。分野別練習や模擬試験を解いてみましょう。
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
