# Dice Guess App

Expo + React Native で作成した、サイコロの数字を当てる iOS / Android 対応ゲームです。

## 内容

- 1〜6 の数字を選んで予想
- サイコロを振って結果を表示
- 的中数、プレイ回数、的中率を表示
- 直近 5 回の結果履歴を表示

## セットアップ

この PC では `node` / `npm` がまだ見つからない状態でした。先に Node.js をインストールしてください。

推奨:

- Node.js 22.13.x 以上
- npm
- Expo Go アプリ（iOS / Android 実機で確認する場合）

依存関係のインストール:

```bash
npm install
```

PowerShell で `npm.ps1` の実行ポリシーエラーが出る場合:

```powershell
npm.cmd install
```

開発サーバー起動:

```bash
npx expo start
```

PowerShell で `npx.ps1` の実行ポリシーエラーが出る場合:

```powershell
npx.cmd expo start
```

Android:

```bash
npm run android
```

iOS:

```bash
npm run ios
```

## 参考

Expo Go で実機確認しやすいように、Expo SDK 54 / React Native 0.81.5 / React 19.1.0 を使用しています。
