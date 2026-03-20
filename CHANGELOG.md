# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-03-20

### Added
- Initial release of "Should I Be Trading?" market dashboard
- Bloomberg Terminal-style dark UI with monospace typography
- Live market data via Yahoo Finance (SPY, QQQ, VIX, DXY, TNX, 11 sector ETFs)
- Composite Market Quality Score (0-100) with weighted categories
- Five scoring categories: Volatility (25%), Momentum (25%), Trend (20%), Breadth (20%), Macro (10%)
- Decision engine: YES / CAUTION / NO with position sizing guidance
- Execution Window Score (breakouts, leaders, pullbacks, follow-through)
- Scrolling ticker bar with live quotes
- 5-column detail grid (Volatility, Trend, Breadth, Momentum, Macro)
- Sector performance horizontal bar chart (11 S&P sectors)
- Scoring weights breakdown with visual bars
- AI-generated Terminal Analysis with actionable summary
- FOMC / macro event alert banner
- Swing Trading / Day Trading mode toggle
- Auto-refresh every 45 seconds with 30-second server cache
- Loading skeleton states
- Git hooks (pre-commit, commit-msg) with conventional commits enforcement
- GitHub Actions CI/CD (build, lint, release)
- PR and issue templates
