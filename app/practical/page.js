'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PRACTICAL_CURRICULUM } from '@/lib/examData';
import { useAutoSync } from '@/lib/useProgress';

export default function PracticalPage() {
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [knowledge, setKnowledge] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [notebook, setNotebook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizShowResult, setQuizShowResult] = useState(false);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState(null);
  const triggerSync = useAutoSync();

  useEffect(() => {
    const completed = localStorage.getItem('practical_completed');
    if (completed) {
      setCompletedTopics(JSON.parse(completed));
    }
  }, []);

  const fetchContent = async (type, topicId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/practical?type=${type}&topic=${topicId}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else if (data.data) {
        if (type === 'knowledge') setKnowledge(data.data);
        if (type === 'quiz') setQuiz(data.data);
        if (type === 'notebook') setNotebook(data.data);
      } else {
        setError('データの取得に失敗しました');
      }
    } catch (err) {
      console.error(`Error fetching ${type}:`, err);
      setError(`エラーが発生しました: ${err.message}`);
    }
    setLoading(false);
  };

  const selectTopic = (topic) => {
    setSelectedTopic(topic);
    setCurrentStep(1);
    setKnowledge(null);
    setQuiz(null);
    setNotebook(null);
    setQuizIndex(0);
    setQuizAnswer(null);
    setQuizShowResult(false);
    setError(null);
    fetchContent('knowledge', topic.id);
  };

  const goToStep = (step) => {
    setCurrentStep(step);
    if (step === 2 && !quiz) {
      setQuizIndex(0);
      setQuizAnswer(null);
      setQuizShowResult(false);
      fetchContent('quiz', selectedTopic.id);
    }
    if (step === 3 && !notebook) {
      fetchContent('notebook', selectedTopic.id);
    }
  };

  const handleQuizAnswer = (answer) => {
    setQuizAnswer(answer);
    setQuizShowResult(true);
  };

  const nextQuizQuestion = () => {
    if (quizIndex < quiz.length - 1) {
      setQuizIndex(prev => prev + 1);
      setQuizAnswer(null);
      setQuizShowResult(false);
    }
  };

  const completeTopic = () => {
    if (!completedTopics.includes(selectedTopic.id)) {
      const newCompleted = [...completedTopics, selectedTopic.id];
      setCompletedTopics(newCompleted);
      localStorage.setItem('practical_completed', JSON.stringify(newCompleted));
      triggerSync();
    }
    setSelectedTopic(null);
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: chatMessages.slice(-20).map((m, i, arr) => {
            if (m.type === 'user') {
              const next = arr[i + 1];
              return {
                user: m.content,
                assistant: next?.type === 'assistant' ? next.data : null
              };
            }
            return null;
          }).filter(Boolean),
          context: 'practical'
        })
      });

      const data = await res.json();
      setChatMessages(prev => [...prev, { type: 'assistant', content: data.answer, data }]);
    } catch (error) {
      setChatMessages(prev => [...prev, {
        type: 'assistant',
        content: 'エラーが発生しました。もう一度お試しください。',
        data: null
      }]);
    }
    setChatLoading(false);
  };

  const renderSkeleton = () => (
    <div>
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-text" style={{ width: '100%' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '90%' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '95%' }}></div>
      <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <div className="sidebar">
        <Link href="/" className="back-link" style={{ marginBottom: '1.5rem', display: 'block' }}>
          ← トップに戻る
        </Link>
        <h2 style={{ color: '#1B6CA8', marginBottom: '1rem', fontSize: '1.2rem' }}>
          実務学習カリキュラム
        </h2>
        {PRACTICAL_CURRICULUM.map(topic => (
          <div
            key={topic.id}
            className={`sidebar-item ${selectedTopic?.id === topic.id ? 'active' : ''} ${completedTopics.includes(topic.id) ? 'completed' : ''}`}
            onClick={() => selectTopic(topic)}
          >
            <div>
              <div style={{ fontWeight: 500 }}>{topic.name}</div>
              <span className={`level-badge ${topic.level}`}>{topic.level}</span>
            </div>
            {completedTopics.includes(topic.id) && <span>✓</span>}
          </div>
        ))}
      </div>

      <div className="main-content">
        {!selectedTopic ? (
          <div className="card text-center" style={{ marginTop: '2rem' }}>
            <h2 className="mb-2">トピックを選択してください</h2>
            <p style={{ color: '#64748b' }}>
              左のサイドバーから学習したいトピックを選んでください。
              <br />
              各トピックは「知識を学ぶ」→「理解を確認する」→「ノートブックで実践する」の3ステップで進みます。
            </p>
          </div>
        ) : (
          <>
            <div className="step-indicator">
              {[1, 2, 3].map(step => (
                <div
                  key={step}
                  className={`step ${currentStep === step ? 'active' : ''} ${currentStep > step ? 'completed' : ''}`}
                  onClick={() => currentStep > step && goToStep(step)}
                  style={{ cursor: currentStep > step ? 'pointer' : 'default' }}
                >
                  <span>{step}</span>
                  <span>
                    {step === 1 && '知識を学ぶ'}
                    {step === 2 && '理解を確認する'}
                    {step === 3 && 'ノートブックで実践する'}
                  </span>
                </div>
              ))}
            </div>

            <h2 className="mb-3">{selectedTopic.name}</h2>

            {currentStep === 1 && (
              <div className="card">
                {loading ? renderSkeleton() : error ? (
                  <div className="error-message">
                    <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('knowledge', selectedTopic.id)}>
                      再試行
                    </button>
                  </div>
                ) : knowledge ? (
                  <>
                    <h3 className="mb-2">{knowledge.title}</h3>
                    <p className="mb-3">{knowledge.overview}</p>

                    <h4 className="mb-2">重要ポイント</h4>
                    <div className="mb-3">
                      {knowledge.keyPoints.map((point, i) => (
                        <div key={i} className="key-point">{point}</div>
                      ))}
                    </div>

                    <h4 className="mb-2">概念の解説</h4>
                    {knowledge.concepts.map((concept, i) => (
                      <div key={i} className="concept-card">
                        <h4>{concept.name}</h4>
                        <p className="mb-1">{concept.description}</p>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                          <strong>例：</strong>{concept.example}
                        </p>
                      </div>
                    ))}

                    <div style={{ background: '#f0f9ff', padding: '1rem', borderRadius: '8px', marginTop: '1rem' }}>
                      <strong>まとめ：</strong> {knowledge.summary}
                    </div>

                    <button className="btn btn-primary mt-3" onClick={() => goToStep(2)}>
                      次のステップへ →
                    </button>
                  </>
                ) : (
                  <div className="text-center" style={{ padding: '2rem' }}>
                    <p style={{ color: '#64748b', marginBottom: '1rem' }}>コンテンツを読み込んでいます...</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('knowledge', selectedTopic.id)}>
                      コンテンツを生成
                    </button>
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div className="card">
                {loading ? renderSkeleton() : error ? (
                  <div className="error-message">
                    <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('quiz', selectedTopic.id)}>
                      再試行
                    </button>
                  </div>
                ) : quiz && quiz.length > 0 ? (
                  <>
                    <div className="flex-between mb-2">
                      <h3>理解確認クイズ</h3>
                      <span style={{ color: '#64748b' }}>
                        {quizIndex + 1} / {quiz.length}
                      </span>
                    </div>

                    <div className="progress-bar mb-3">
                      <div
                        className="progress-fill"
                        style={{ width: `${((quizIndex + 1) / quiz.length) * 100}%` }}
                      />
                    </div>

                    <h4 className="mb-3">{quiz[quizIndex].question}</h4>

                    <div className="mb-3">
                      {Object.entries(quiz[quizIndex].choices).map(([key, value]) => {
                        let className = 'choice-btn';
                        if (quizAnswer === key) className += ' selected';
                        if (quizShowResult) {
                          if (key === quiz[quizIndex].answer) className += ' correct';
                          else if (quizAnswer === key) className += ' incorrect';
                        }

                        return (
                          <button
                            key={key}
                            className={className}
                            onClick={() => !quizShowResult && handleQuizAnswer(key)}
                            disabled={quizShowResult}
                          >
                            <strong>{key}.</strong> {value}
                          </button>
                        );
                      })}
                    </div>

                    {quizShowResult && (
                      <div className={`explanation ${quizAnswer === quiz[quizIndex].answer ? 'correct' : 'incorrect'}`}>
                        <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                          {quizAnswer === quiz[quizIndex].answer ? '正解！' : '不正解'}
                        </p>
                        <p>{quiz[quizIndex].explanation}</p>
                      </div>
                    )}

                    {quizShowResult && (
                      <div className="mt-3">
                        {quizIndex < quiz.length - 1 ? (
                          <button className="btn btn-primary" onClick={nextQuizQuestion}>
                            次の問題
                          </button>
                        ) : (
                          <button className="btn btn-primary" onClick={() => goToStep(3)}>
                            ステップ3へ進む →
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center" style={{ padding: '2rem' }}>
                    <p style={{ color: '#64748b', marginBottom: '1rem' }}>クイズを読み込んでいます...</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('quiz', selectedTopic.id)}>
                      クイズを生成
                    </button>
                  </div>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="card">
                {loading ? renderSkeleton() : error ? (
                  <div className="error-message">
                    <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('notebook', selectedTopic.id)}>
                      再試行
                    </button>
                  </div>
                ) : notebook ? (
                  <>
                    <h3 className="mb-2">{notebook.title}</h3>
                    <p className="mb-3" style={{ color: '#64748b' }}>{notebook.objective}</p>

                    <div className="mb-3">
                      <strong>前提知識：</strong>
                      <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                        {notebook.prerequisites.map((pre, i) => (
                          <li key={i}>{pre}</li>
                        ))}
                      </ul>
                    </div>

                    {notebook.steps.map((step, i) => (
                      <div key={i} className="step-card">
                        <h4 className="mb-2">
                          <span className="step-number">{step.stepNumber}</span>
                          {step.title}
                        </h4>
                        <p className="mb-2">{step.description}</p>

                        <div className="code-block mb-2">
                          <button className="copy-btn" onClick={() => copyCode(step.code)}>
                            コピー
                          </button>
                          <pre>{step.code}</pre>
                        </div>

                        <p className="mb-2" style={{ fontSize: '0.9rem' }}>{step.explanation}</p>

                        <div style={{ background: '#f0f9ff', padding: '0.75rem', borderRadius: '4px' }}>
                          <strong>期待される出力：</strong> {step.expectedOutput}
                        </div>
                      </div>
                    ))}

                    <h4 className="mb-2">確認ポイント</h4>
                    {notebook.checkpoints.map((cp, i) => (
                      <div key={i} className="checkpoint">
                        <span>☐</span>
                        <span>{cp}</span>
                      </div>
                    ))}

                    <div style={{ background: '#dcfce7', padding: '1rem', borderRadius: '8px', marginTop: '1.5rem' }}>
                      <strong>次のステップ：</strong> {notebook.nextSteps}
                    </div>

                    <button className="btn btn-success mt-3" onClick={completeTopic}>
                      このトピックを完了
                    </button>
                  </>
                ) : (
                  <div className="text-center" style={{ padding: '2rem' }}>
                    <p style={{ color: '#64748b', marginBottom: '1rem' }}>ノートブック実習を読み込んでいます...</p>
                    <button className="btn btn-primary" onClick={() => fetchContent('notebook', selectedTopic.id)}>
                      実習を生成
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className={`chat-container ${!chatOpen ? 'minimized' : ''}`}>
        <div className="chat-header" onClick={() => setChatOpen(!chatOpen)}>
          <span>AIメンター</span>
          <span>{chatOpen ? '−' : '+'}</span>
        </div>

        {chatOpen && (
          <>
            <div className="chat-messages">
              {chatMessages.length === 0 && (
                <p style={{ color: '#64748b', textAlign: 'center' }}>
                  Databricksについて質問してください
                </p>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.type}`}>
                  {msg.type === 'user' ? (
                    msg.content
                  ) : (
                    <>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                      {msg.data?.codeExample && (
                        <div className="code-block mt-1" style={{ fontSize: '0.8rem' }}>
                          <pre>{msg.data.codeExample}</pre>
                        </div>
                      )}
                      {msg.data?.examTip && (
                        <div style={{ background: '#fef9c3', padding: '0.5rem', borderRadius: '4px', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                          <strong>試験のヒント：</strong> {msg.data.examTip}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
              {chatLoading && (
                <div className="chat-message assistant">
                  <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
                  <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                </div>
              )}
            </div>

            <div className="chat-input">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="質問を入力..."
                disabled={chatLoading}
              />
              <button onClick={sendChatMessage} disabled={chatLoading}>
                送信
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
