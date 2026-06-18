'use client';

import Link from 'next/link';

export default function Home() {
  const modes = [
    {
      icon: '🛠️',
      title: '実務学習',
      description: '知識インプット→理解確認→ノートブック実践の3ステップ学習',
      subDescription: '初心者から実務プロレベルまで段階的にスキルアップ',
      color: '#1B6CA8',
      link: '/practical'
    },
    {
      icon: '📝',
      title: 'Associate試験対策',
      description: 'Databricks Certified Data Engineer Associate（45問・90分）',
      subDescription: '公式Exam Guide準拠・分野別練習・模擬試験・弱点分析',
      color: '#FF3621',
      link: '/associate'
    },
    {
      icon: '🎯',
      title: 'Professional試験対策',
      description: 'Databricks Certified Data Engineer Professional（59問・120分）',
      subDescription: '公式Exam Guide準拠・上級問題・本番同形式の模擬試験',
      color: '#2E7D32',
      link: '/professional'
    }
  ];

  return (
    <div className="container">
      <header className="text-center" style={{ marginBottom: '3rem', marginTop: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#FF3621', marginBottom: '0.5rem' }}>
          Databricks Learning
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#64748b', marginBottom: '1rem' }}>
          実務スキルから資格取得まで。Databricksプロフェッショナルへの道
        </p>
        <Link
          href="/dashboard"
          className="btn btn-outline"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
        >
          学習ダッシュボード
        </Link>
      </header>

      <div className="grid-3">
        {modes.map((mode, index) => (
          <div key={index} className="card card-hover">
            <div style={{ fontSize: '3rem', marginBottom: '1rem', textAlign: 'center' }}>
              {mode.icon}
            </div>
            <h2 style={{ marginBottom: '0.75rem', textAlign: 'center' }}>
              {mode.title}
            </h2>
            <p style={{ marginBottom: '0.5rem', color: '#1e293b' }}>
              {mode.description}
            </p>
            <p style={{ marginBottom: '1.5rem', color: '#64748b', fontSize: '0.9rem' }}>
              {mode.subDescription}
            </p>
            <Link
              href={mode.link}
              className="btn"
              style={{
                display: 'block',
                backgroundColor: mode.color,
                color: 'white'
              }}
            >
              学習を始める
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
