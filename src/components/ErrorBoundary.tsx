import { Component, type ReactNode, type ErrorInfo } from 'react';
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Tuki encountered a rendering error', error.message, info.componentStack);
  }
  render() {
    return this.state.error ? (
      <main className="error-screen">
        <img src="./brand/icon.svg" alt="" width="92" />
        <h1>টুকি একটু থেমে গেছে</h1>
        <p>আবার খুলে দেখো। সংরক্ষিত শেখার অগ্রগতি মুছে যাবে না।</p>
        <button className="primary-button" onClick={() => location.reload()}>
          আবার খুলি · Reload
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
