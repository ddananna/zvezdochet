import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    const chunkFailed = /dynamically imported module|Loading chunk/i.test(this.state.error.message);
    return (
      <div className="state state--error">
        <div className="state__icon">☄</div>
        <h3>{chunkFailed ? 'Страница не загрузилась' : 'Произошёл сбой'}</h3>
        <p>{chunkFailed ? 'Похоже, пропала сеть. Проверьте подключение.' : 'Попробуйте обновить страницу.'}</p>
        <div className="state__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>Обновить</button>
        </div>
      </div>
    );
  }
}
