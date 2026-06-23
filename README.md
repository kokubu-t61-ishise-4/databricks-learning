---
title: Databricks Learning
emoji: 📚
colorFrom: red
colorTo: yellow
sdk: docker
pinned: false
---

# Databricks Learning

## 概要
Databricks認定資格の取得と実務スキル習得を支援する学習プラットフォームです。Associate試験対策、Professional試験対策、実務学習の3つのモードを提供し、AIが問題を生成・解説します。学習進捗はクラウドに保存され、複数デバイス間で同期できます。

## 主な機能
- Associate試験対策: Data Engineer Associate（45問・90分・70%合格）の分野別練習・模擬試験・弱点復習
- Professional試験対策: Data Engineer Professional（59問・120分・70%合格）の分野別練習・模擬試験・弱点復習
- 実務学習: 初級〜上級の5カリキュラムを「知識を学ぶ→理解を確認する→ノートブックで実践する」の3ステップで学習
- AIメンター: Databricksに関する質問に対してコード例・試験のヒント付きで回答
- AI問題生成: 公式試験ガイドに準拠した問題をGroq API（Llama 3.3 70B）で自動生成
- 学習ダッシュボード: 各モードの正答率・解答数・分野カバー率・復習問題数を一覧表示
- クラウド同期: Supabaseを使って学習進捗を保存し、別デバイスで続きを学習可能
- 進捗リセット: 全体または分野・トピック単位で進捗をリセット可能

## 使い方
1. トップページで学習モードを選択（実務学習/Associate試験対策/Professional試験対策/ダッシュボード）
2. 試験対策モードでは「問題を生成」ボタンで問題を作成（初回のみ、2〜4分かかる）
3. 分野別練習で各ドメインの問題を解き、模擬試験で本番形式の練習
4. 間違えた問題は「弱点復習」タブで重点的に復習
5. 実務学習では左サイドバーからトピックを選び、3ステップで学習を進める
6. AIメンターに質問がある場合は右下のチャットから相談
7. 別デバイスで続きをする場合はダッシュボードの「クラウドに保存」をクリック

## 技術スタック
- **フレームワーク**: Next.js 16 (React 19)
- **言語**: JavaScript
- **AI**: Groq API (Llama 3.3 70B)
- **データベース**: Supabase
- **ホスティング**: Hugging Face Spaces

## URL
https://huggingface.co/spaces/byteflow-user/databricks-learning
