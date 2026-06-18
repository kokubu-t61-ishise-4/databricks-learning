'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ASSOCIATE_DOMAINS, PROFESSIONAL_DOMAINS, PRACTICAL_CURRICULUM } from '@/lib/examData';
import { useProgress } from '@/lib/useProgress';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('associate');
  const [associateStats, setAssociateStats] = useState({});
  const [professionalStats, setProfessionalStats] = useState({});
  const [practicalCompleted, setPracticalCompleted] = useState([]);
  const [associateWrong, setAssociateWrong] = useState([]);
  const [professionalWrong, setProfessionalWrong] = useState([]);
  const [associateTopicProgress, setAssociateTopicProgress] = useState({});
  const [professionalTopicProgress, setProfessionalTopicProgress] = useState({});
  const [practicalTopicProgress, setPracticalTopicProgress] = useState({});

  const { isLoaded, isSyncing, lastSynced, syncToCloud } = useProgress();

  useEffect(() => {
    if (!isLoaded) return;

    const aStats = localStorage.getItem('associate_stats');
    if (aStats) setAssociateStats(JSON.parse(aStats));

    const pStats = localStorage.getItem('professional_stats');
    if (pStats) setProfessionalStats(JSON.parse(pStats));

    const practical = localStorage.getItem('practical_completed');
    if (practical) setPracticalCompleted(JSON.parse(practical));

    const aWrong = localStorage.getItem('associate_wrong');
    if (aWrong) setAssociateWrong(JSON.parse(aWrong));

    const pWrong = localStorage.getItem('professional_wrong');
    if (pWrong) setProfessionalWrong(JSON.parse(pWrong));

    const aTopicProgress = localStorage.getItem('associate_topic_progress');
    if (aTopicProgress) setAssociateTopicProgress(JSON.parse(aTopicProgress));

    const pTopicProgress = localStorage.getItem('professional_topic_progress');
    if (pTopicProgress) setProfessionalTopicProgress(JSON.parse(pTopicProgress));

    const prTopicProgress = localStorage.getItem('practical_topic_progress');
    if (prTopicProgress) setPracticalTopicProgress(JSON.parse(prTopicProgress));
  }, [isLoaded]);

  const getAccuracyClass = (rate) => {
    if (rate >= 80) return 'high';
    if (rate >= 60) return 'medium';
    return 'low';
  };

  const calculateOverallProgress = (domains, stats) => {
    let totalCorrect = 0;
    let totalQuestions = 0;
    Object.values(stats).forEach(s => {
      totalCorrect += s.correct || 0;
      totalQuestions += s.total || 0;
    });
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const coveredDomains = Object.keys(stats).length;
    return { totalCorrect, totalQuestions, accuracy, coveredDomains, totalDomains: domains.length };
  };

  const associateProgress = calculateOverallProgress(ASSOCIATE_DOMAINS, associateStats);
  const professionalProgress = calculateOverallProgress(PROFESSIONAL_DOMAINS, professionalStats);
  const practicalProgress = {
    completed: practicalCompleted.length,
    total: PRACTICAL_CURRICULUM.length,
    percentage: Math.round((practicalCompleted.length / PRACTICAL_CURRICULUM.length) * 100)
  };

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);

  const openResetModal = (target) => {
    setResetTarget(target);
    setShowResetModal(true);
  };

  const executeReset = () => {
    if (!resetTarget) return;

    if (resetTarget === 'associate-all') {
      localStorage.removeItem('associate_stats');
      localStorage.removeItem('associate_wrong');
      localStorage.removeItem('associate_topic_progress');
      localStorage.removeItem('associate_questions');
      setAssociateStats({});
      setAssociateWrong([]);
      setAssociateTopicProgress({});
    } else if (resetTarget === 'professional-all') {
      localStorage.removeItem('professional_stats');
      localStorage.removeItem('professional_wrong');
      localStorage.removeItem('professional_topic_progress');
      localStorage.removeItem('professional_questions');
      setProfessionalStats({});
      setProfessionalWrong([]);
      setProfessionalTopicProgress({});
    } else if (resetTarget === 'practical-all') {
      localStorage.removeItem('practical_completed');
      localStorage.removeItem('practical_topic_progress');
      setPracticalCompleted([]);
      setPracticalTopicProgress({});
    } else if (resetTarget.startsWith('associate-domain-')) {
      const domainId = resetTarget.replace('associate-domain-', '');
      const newStats = { ...associateStats };
      delete newStats[domainId];
      setAssociateStats(newStats);
      localStorage.setItem('associate_stats', JSON.stringify(newStats));

      const newWrong = associateWrong.filter(id => !id.includes(domainId));
      setAssociateWrong(newWrong);
      localStorage.setItem('associate_wrong', JSON.stringify(newWrong));
    } else if (resetTarget.startsWith('professional-domain-')) {
      const domainId = resetTarget.replace('professional-domain-', '');
      const newStats = { ...professionalStats };
      delete newStats[domainId];
      setProfessionalStats(newStats);
      localStorage.setItem('professional_stats', JSON.stringify(newStats));

      const newWrong = professionalWrong.filter(id => !id.includes(domainId));
      setProfessionalWrong(newWrong);
      localStorage.setItem('professional_wrong', JSON.stringify(newWrong));
    } else if (resetTarget.startsWith('practical-topic-')) {
      const topicId = resetTarget.replace('practical-topic-', '');
      const newCompleted = practicalCompleted.filter(id => id !== topicId);
      setPracticalCompleted(newCompleted);
      localStorage.setItem('practical_completed', JSON.stringify(newCompleted));
    }

    syncToCloud();
    setShowResetModal(false);
    setResetTarget(null);
  };

  const getResetTargetName = () => {
    if (!resetTarget) return '';
    if (resetTarget === 'associate-all') return 'Associate試験対策（全体）';
    if (resetTarget === 'professional-all') return 'Professional試験対策（全体）';
    if (resetTarget === 'practical-all') return '実務学習（全体）';
    if (resetTarget.startsWith('associate-domain-')) {
      const domainId = resetTarget.replace('associate-domain-', '');
      const domain = ASSOCIATE_DOMAINS.find(d => d.id === domainId);
      return domain ? domain.name : domainId;
    }
    if (resetTarget.startsWith('professional-domain-')) {
      const domainId = resetTarget.replace('professional-domain-', '');
      const domain = PROFESSIONAL_DOMAINS.find(d => d.id === domainId);
      return domain ? domain.name : domainId;
    }
    if (resetTarget.startsWith('practical-topic-')) {
      const topicId = resetTarget.replace('practical-topic-', '');
      const topic = PRACTICAL_CURRICULUM.find(t => t.id === topicId);
      return topic ? topic.name : topicId;
    }
    return resetTarget;
  };

  const renderTopicStatus = (domain, topicProgress, wrongIds, type) => {
    const domainTopicProgress = topicProgress[domain.id] || {};
    return (
      <div className="topic-list">
        {domain.topics.map((topic, idx) => {
          const topicKey = `${domain.id}_topic_${idx}`;
          const status = domainTopicProgress[topicKey];
          const hasWrong = wrongIds.some(id => id.includes && id.includes(topicKey));

          let statusIcon = '○';
          let statusClass = 'not-started';
          if (status === 'completed') {
            statusIcon = '✓';
            statusClass = 'completed';
          } else if (status === 'in-progress') {
            statusIcon = '◐';
            statusClass = 'in-progress';
          }
          if (hasWrong) {
            statusIcon = '⚠';
            statusClass = 'needs-review';
          }

          return (
            <div key={idx} className={`topic-item ${statusClass}`}>
              <span className="topic-status">{statusIcon}</span>
              <span className="topic-name">{topic}</span>
            </div>
          );
        })}
      </div>
    );
  };

  if (!isLoaded) {
    return (
      <div className="container">
        <div className="card text-center" style={{ padding: '3rem' }}>
          <p>データを読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="flex-between mb-2">
        <Link href="/" className="back-link" style={{ marginBottom: 0 }}>← トップに戻る</Link>
        <div className="sync-status">
          <button
            className={`btn ${isSyncing ? 'btn-outline' : 'btn-secondary'}`}
            onClick={syncToCloud}
            disabled={isSyncing}
            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
          >
            {isSyncing ? '同期中...' : 'クラウドに保存'}
          </button>
          {lastSynced && (
            <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '0.5rem' }}>
              最終同期: {lastSynced.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      <h1 style={{ marginBottom: '0.5rem' }}>学習ダッシュボード</h1>
      <p style={{ color: '#64748b', marginBottom: '2rem' }}>
        学習の進捗状況と弱点を確認できます（別デバイスで続きをするには「クラウドに保存」を押してください）
      </p>

      <div className="dashboard-summary">
        <div className="summary-card associate">
          <h3>Associate試験対策</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{associateProgress.totalQuestions}</span>
              <span className="stat-label">解答数</span>
            </div>
            <div className="stat">
              <span className={`stat-value ${getAccuracyClass(associateProgress.accuracy)}`}>
                {associateProgress.accuracy}%
              </span>
              <span className="stat-label">正答率</span>
            </div>
            <div className="stat">
              <span className="stat-value">{associateProgress.coveredDomains}/{associateProgress.totalDomains}</span>
              <span className="stat-label">分野カバー</span>
            </div>
            <div className="stat">
              <span className="stat-value warning">{associateWrong.length}</span>
              <span className="stat-label">要復習</span>
            </div>
          </div>
        </div>

        <div className="summary-card professional">
          <h3>Professional試験対策</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{professionalProgress.totalQuestions}</span>
              <span className="stat-label">解答数</span>
            </div>
            <div className="stat">
              <span className={`stat-value ${getAccuracyClass(professionalProgress.accuracy)}`}>
                {professionalProgress.accuracy}%
              </span>
              <span className="stat-label">正答率</span>
            </div>
            <div className="stat">
              <span className="stat-value">{professionalProgress.coveredDomains}/{professionalProgress.totalDomains}</span>
              <span className="stat-label">分野カバー</span>
            </div>
            <div className="stat">
              <span className="stat-value warning">{professionalWrong.length}</span>
              <span className="stat-label">要復習</span>
            </div>
          </div>
        </div>

        <div className="summary-card practical">
          <h3>実務学習</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-value">{practicalProgress.completed}/{practicalProgress.total}</span>
              <span className="stat-label">完了トピック</span>
            </div>
            <div className="stat">
              <span className={`stat-value ${getAccuracyClass(practicalProgress.percentage)}`}>
                {practicalProgress.percentage}%
              </span>
              <span className="stat-label">進捗率</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginTop: '2rem' }}>
        <button
          className={`tab ${activeTab === 'associate' ? 'active' : ''}`}
          onClick={() => setActiveTab('associate')}
        >
          Associate詳細
        </button>
        <button
          className={`tab ${activeTab === 'professional' ? 'active' : ''}`}
          onClick={() => setActiveTab('professional')}
        >
          Professional詳細
        </button>
        <button
          className={`tab ${activeTab === 'practical' ? 'active' : ''}`}
          onClick={() => setActiveTab('practical')}
        >
          実務学習詳細
        </button>
      </div>

      {activeTab === 'associate' && (
        <div className="domain-detail-list">
          <div className="flex-between mb-2">
            <div className="legend">
              <span className="legend-item"><span className="status-icon completed">✓</span> 完了</span>
              <span className="legend-item"><span className="status-icon in-progress">◐</span> 学習中</span>
              <span className="legend-item"><span className="status-icon not-started">○</span> 未着手</span>
              <span className="legend-item"><span className="status-icon needs-review">⚠</span> 要復習</span>
            </div>
            <button
              className="btn btn-reset"
              onClick={() => openResetModal('associate-all')}
            >
              全体リセット
            </button>
          </div>
          {ASSOCIATE_DOMAINS.map(domain => {
            const stats = associateStats[domain.id];
            const accuracy = stats ? Math.round((stats.correct / stats.total) * 100) : null;

            return (
              <div key={domain.id} className="domain-detail-card">
                <div className="domain-header">
                  <div>
                    <h4>{domain.name}</h4>
                    <span className="domain-weight">配点: {domain.weight}%</span>
                  </div>
                  <div className="domain-stats">
                    {stats ? (
                      <>
                        <span className={`accuracy-badge ${getAccuracyClass(accuracy)}`}>
                          正答率 {accuracy}%
                        </span>
                        <span className="question-count">{stats.total}問解答</span>
                        <button
                          className="btn-reset-small"
                          onClick={() => openResetModal(`associate-domain-${domain.id}`)}
                          title="この分野をリセット"
                        >
                          リセット
                        </button>
                      </>
                    ) : (
                      <span className="not-started-badge">未着手</span>
                    )}
                  </div>
                </div>
                {renderTopicStatus(domain, associateTopicProgress, associateWrong, 'associate')}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'professional' && (
        <div className="domain-detail-list">
          <div className="flex-between mb-2">
            <div className="legend">
              <span className="legend-item"><span className="status-icon completed">✓</span> 完了</span>
              <span className="legend-item"><span className="status-icon in-progress">◐</span> 学習中</span>
              <span className="legend-item"><span className="status-icon not-started">○</span> 未着手</span>
              <span className="legend-item"><span className="status-icon needs-review">⚠</span> 要復習</span>
            </div>
            <button
              className="btn btn-reset"
              onClick={() => openResetModal('professional-all')}
            >
              全体リセット
            </button>
          </div>
          {PROFESSIONAL_DOMAINS.map(domain => {
            const stats = professionalStats[domain.id];
            const accuracy = stats ? Math.round((stats.correct / stats.total) * 100) : null;

            return (
              <div key={domain.id} className="domain-detail-card">
                <div className="domain-header">
                  <div>
                    <h4>{domain.name}</h4>
                    <span className="domain-weight">配点: {domain.weight}%</span>
                  </div>
                  <div className="domain-stats">
                    {stats ? (
                      <>
                        <span className={`accuracy-badge ${getAccuracyClass(accuracy)}`}>
                          正答率 {accuracy}%
                        </span>
                        <span className="question-count">{stats.total}問解答</span>
                        <button
                          className="btn-reset-small"
                          onClick={() => openResetModal(`professional-domain-${domain.id}`)}
                          title="この分野をリセット"
                        >
                          リセット
                        </button>
                      </>
                    ) : (
                      <span className="not-started-badge">未着手</span>
                    )}
                  </div>
                </div>
                {renderTopicStatus(domain, professionalTopicProgress, professionalWrong, 'professional')}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'practical' && (
        <div className="domain-detail-list">
          <div className="flex-between mb-2">
            <div className="legend">
              <span className="legend-item"><span className="status-icon completed">✓</span> 完了</span>
              <span className="legend-item"><span className="status-icon not-started">○</span> 未着手</span>
            </div>
            <button
              className="btn btn-reset"
              onClick={() => openResetModal('practical-all')}
            >
              全体リセット
            </button>
          </div>
          {PRACTICAL_CURRICULUM.map(topic => {
            const isCompleted = practicalCompleted.includes(topic.id);
            const topicProgress = practicalTopicProgress[topic.id] || {};

            return (
              <div key={topic.id} className="domain-detail-card">
                <div className="domain-header">
                  <div>
                    <h4>{topic.name}</h4>
                    <span className={`level-badge ${topic.level}`}>{topic.level}</span>
                  </div>
                  <div className="domain-stats">
                    {isCompleted ? (
                      <>
                        <span className="accuracy-badge high">完了</span>
                        <button
                          className="btn-reset-small"
                          onClick={() => openResetModal(`practical-topic-${topic.id}`)}
                          title="このトピックをリセット"
                        >
                          リセット
                        </button>
                      </>
                    ) : (
                      <span className="not-started-badge">未完了</span>
                    )}
                  </div>
                </div>
                <div className="topic-list">
                  {topic.topics.map((t, idx) => {
                    const stepStatus = topicProgress[`step_${idx}`];
                    return (
                      <div key={idx} className={`topic-item ${stepStatus === 'completed' ? 'completed' : 'not-started'}`}>
                        <span className="topic-status">{stepStatus === 'completed' ? '✓' : '○'}</span>
                        <span className="topic-name">{t}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(associateWrong.length > 0 || professionalWrong.length > 0) && (
        <div className="review-section" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>復習が必要な問題</h3>
          <div className="review-cards">
            {associateWrong.length > 0 && (
              <Link href="/associate" className="review-card">
                <h4>Associate</h4>
                <p>{associateWrong.length}問の復習待ち</p>
                <span className="btn btn-primary" style={{ marginTop: '0.5rem' }}>復習を開始</span>
              </Link>
            )}
            {professionalWrong.length > 0 && (
              <Link href="/professional" className="review-card">
                <h4>Professional</h4>
                <p>{professionalWrong.length}問の復習待ち</p>
                <span className="btn btn-success" style={{ marginTop: '0.5rem' }}>復習を開始</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {showResetModal && (
        <div className="modal-overlay" onClick={() => setShowResetModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '1rem' }}>リセットの確認</h3>
            <p style={{ marginBottom: '1.5rem' }}>
              <strong>{getResetTargetName()}</strong> の進捗をリセットしますか？
              <br />
              <span style={{ color: '#dc2626', fontSize: '0.9rem' }}>この操作は取り消せません。</span>
            </p>
            <div className="flex gap-1" style={{ justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => setShowResetModal(false)}
              >
                キャンセル
              </button>
              <button
                className="btn btn-danger"
                onClick={executeReset}
              >
                リセットする
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
