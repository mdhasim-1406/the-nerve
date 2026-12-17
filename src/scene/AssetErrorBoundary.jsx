import { Component } from 'react';

const warnedMessages = new Set();

export function warnOnce(key, message) {
  if (warnedMessages.has(key)) return;
  warnedMessages.add(key);
  console.warn(message);
}

export class AssetErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    const label = this.props.assetName || 'scene asset';
    warnOnce(`asset-error:${label}`, `[nerve] Missing or unreadable ${label}; continuing without it. (${error?.message || 'load error'})`);
    if (this.props.onLoadFailed) {
      this.props.onLoadFailed(label);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}
