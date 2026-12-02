import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() { return { hasError: true }; }

  render() {
    if (this.state.hasError) return <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center"><h1 className="font-heading text-3xl text-[#E8EAEE]">Страница не загрузилась</h1><p className="max-w-md text-sm text-[#8C93A1]">Обновите страницу. Если проблема повторится, попробуйте позже.</p><button type="button" onClick={() => this.setState({ hasError: false })} className="min-h-11 rounded bg-[#E8A33D] px-5 font-semibold text-[#13151A]">Попробовать снова</button></main>;
    return this.props.children;
  }
}
