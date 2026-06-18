// Associate 公式ドメイン（合計100%）
export const ASSOCIATE_DOMAINS = [
  { id: 'platform', name: 'Databricks Intelligence Platform', weight: 6, topics: [
    'Databricksアーキテクチャとコアコンポーネント',
    'Delta Lakeの基礎',
    'Unity Catalogの概要',
    'コンピュートサービスの種類と選択（クラスター・SQLウェアハウス・サーバーレス）'
  ]},
  { id: 'ingestion', name: 'Data Ingestion and Loading', weight: 21, topics: [
    'バッチ・ストリーミング・増分ロードパターン',
    'COPY INTOコマンドによるクラウドストレージからの増分ロード',
    'Auto Loaderのスキーマ強制とスキーマ進化',
    'Lakeflow Connectの設定',
    'JDBC/ODBCによるデータ取り込み',
    'Auto Loader・Lakeflow Connect・パートナーコネクターの使い分け',
    '半構造化・非構造化データの取り込み'
  ]},
  { id: 'transformation', name: 'Data Transformation and Modeling', weight: 22, topics: [
    'PySpark/SQLによるブロンズからシルバーへのデータクリーニング',
    'DataFrameの結合操作（Inner・Left・Broadcast・Cross・Union）',
    'カラム・行・テーブル構造の操作',
    'データ重複排除と集計操作',
    'Sparkチューニングパラメータの基礎',
    'Goldレイヤーオブジェクト（マテリアライズドビュー・ストリーミングテーブル）',
    'データ品質チェックと検証'
  ]},
  { id: 'lakeflow_jobs', name: 'Working with Lakeflow Jobs', weight: 16, topics: [
    'Lakeflow Jobsを使ったコントロールフロー（リトライ・分岐・ループ）',
    'タスク設定とDAGベースの依存関係',
    'スケジュール設定とトリガータイプ',
    '時間ベース・データ駆動型トリガーの選択'
  ]},
  { id: 'cicd', name: 'Implementing CI/CD', weight: 10, topics: [
    'Databricks Git Foldersでのブランチ管理',
    'Automation Bundle（DABs）の環境別設定',
    'DABsを使ったdev/test/prod環境へのデプロイ',
    'Databricks CLIの使い方'
  ]},
  { id: 'monitoring', name: 'Troubleshooting, Monitoring, and Optimization', weight: 10, topics: [
    'Lakeflow Jobsの実行履歴とパフォーマンス分析',
    'Lakeflow Jobs UIでのパイプラインヘルス監視',
    'Spark UIでのデータスキュー・シャッフル・ディスクスピルの特定',
    'Liquid ClusteringとPredictive Optimizationの理解',
    'クラスター起動失敗・ライブラリ競合・OOMの診断'
  ]},
  { id: 'governance', name: 'Governance and Security', weight: 15, topics: [
    'Unity Catalogのマネージドテーブルと外部テーブルの違い',
    'GRANT・REVOKE・DENYによるアクセス制御',
    'カラムレベルマスキングと行レベルセキュリティ',
    'Unity Catalog ABACポリシー'
  ]}
];

// Professional 公式ドメイン（合計100%）
export const PROFESSIONAL_DOMAINS = [
  { id: 'code', name: 'Developing Code for Data Processing', weight: 22, topics: [
    'DABs向けのPythonプロジェクト構造設計',
    'サードパーティライブラリの管理とトラブルシューティング',
    'Pandas/Python UDFの開発',
    'Lakeflow Spark Declarative Pipelinesを使ったETLパイプライン',
    'APPLY CHANGES APIを使ったCDC処理',
    'Spark Structured StreamingとLakeflow Spark Declarative Pipelinesの比較',
    'コントロールフロー演算子を使ったパイプラインコンポーネント',
    '単体・統合テストの実装'
  ]},
  { id: 'ingestion_pro', name: 'Data Ingestion & Acquisition', weight: 7, topics: [
    '多様なフォーマット（Delta・Parquet・ORC・AVRO・JSON・CSV・XML）の取り込み',
    'バッチとストリーミング両対応の追記専用パイプライン設計'
  ]},
  { id: 'transformation_pro', name: 'Data Transformation, Cleansing, and Quality', weight: 10, topics: [
    'ウィンドウ関数・ジョイン・集計を使った高度なデータ変換',
    'Lakeflow Spark Declarative Pipelinesを使った不良データの隔離プロセス'
  ]},
  { id: 'sharing', name: 'Data Sharing and Federation', weight: 5, topics: [
    'Databricks間のDelta Sharing（D2D・D2O）',
    'Lakehouse Federationの設定とガバナンス',
    'Delta Shareを使ったライブデータ共有'
  ]},
  { id: 'monitoring_pro', name: 'Monitoring and Alerting', weight: 10, topics: [
    'システムテーブルを使ったリソース・コスト・監査の可観測性',
    'Query ProfilerとSpark UIによる監視',
    'Databricks REST API/CLIでのジョブ・パイプライン監視',
    'SQL Alertsとジョブ通知の設定'
  ]},
  { id: 'performance', name: 'Cost & Performance Optimisation', weight: 13, topics: [
    'Unity Catalogマネージドテーブルによるオペレーション効率化',
    'Deletion VectorsとLiquid Clusteringによるデルタ最適化',
    'データスキッピング・ファイルプルーニングによるクエリ最適化',
    'Change Data Feed（CDF）の活用',
    'クエリプロファイルを使ったボトルネック分析'
  ]},
  { id: 'security', name: 'Ensuring Data Security and Compliance', weight: 10, topics: [
    'ACLを使ったワークスペースオブジェクトのセキュリティ',
    '行フィルタとカラムマスクによるデータ保護',
    'ハッシュ化・トークン化・匿名化・仮名化の適用',
    'PIIマスキングを含むコンプライアンス対応パイプライン',
    'データ保持ポリシーに準拠したデータパージ'
  ]},
  { id: 'governance_pro', name: 'Data Governance', weight: 7, topics: [
    'エンタープライズデータへのメタデータ・説明の追加',
    'Unity Catalog権限継承モデルの理解'
  ]},
  { id: 'debugging', name: 'Debugging and Deploying', weight: 10, topics: [
    'Spark UI・クラスターログ・システムテーブル・クエリプロファイルを使ったトラブルシューティング',
    'ジョブ修復とパラメータオーバーライドによる失敗ジョブの修正',
    'Databricks Asset Bundlesを使ったリソースのビルドとデプロイ',
    'Databricks Git FoldersとCI/CDワークフローの統合'
  ]},
  { id: 'modeling', name: 'Data Modelling', weight: 6, topics: [
    'Delta Lakeを使ったスケーラブルなデータモデル設計',
    'Liquid Clusteringによるデータレイアウトの最適化',
    'Liquid ClusteringとPartitioning・ZOrderの比較',
    '分析ワークロード向けのディメンショナルモデル設計'
  ]}
];

// 実務学習カリキュラム
export const PRACTICAL_CURRICULUM = [
  { id: 'basics', name: 'Databricks基礎', level: '初級', topics: [
    'ワークスペースとノートブックの操作',
    'クラスターの作成と管理',
    'Delta Lakeの基本操作',
    'Unity Catalogの基礎'
  ]},
  { id: 'ingestion_practice', name: 'データ取り込み', level: '初級', topics: [
    'CSVファイルの読み込み',
    'Auto Loaderの設定',
    'COPY INTOの使い方',
    'JSONデータの処理'
  ]},
  { id: 'transformation_practice', name: 'データ変換', level: '中級', topics: [
    'PySpark DataFrameの基本操作',
    'SQLによるデータ変換',
    'メダリオンアーキテクチャの実装',
    'データ品質チェック'
  ]},
  { id: 'pipeline', name: 'パイプライン構築', level: '中級', topics: [
    'Lakeflow Jobs の設定',
    'Lakeflow Spark Declarative Pipelinesの作成',
    'スケジューリングと監視',
    'エラーハンドリング'
  ]},
  { id: 'governance_practice', name: 'ガバナンスとセキュリティ', level: '上級', topics: [
    'Unity Catalogのアクセス制御',
    '行レベル・カラムレベルセキュリティ',
    'データリネージの確認',
    'コスト管理と最適化'
  ]}
];
