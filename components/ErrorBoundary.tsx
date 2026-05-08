"use client";

import { Component, ReactNode } from "react";
import Link from "next/link";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDD0] flex flex-col items-center justify-center p-8 text-center">
          <div className="text-8xl mb-6">🪄</div>
          <h1 className="text-4xl font-black text-[#4D455D] mb-4">
            Oops! The magic fizzled out.
          </h1>
          <p className="text-xl font-bold text-[#707070] mb-8 max-w-md">
            Something went wrong, but don&apos;t worry — every wizard has a bad spell day!
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => this.setState({ hasError: false })}
              className="bg-[#FFD93D] text-[#4D455D] px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
            >
              Try Again
            </button>
            <Link
              href="/child/dashboard"
              className="bg-[#E96479] text-white px-8 py-4 rounded-3xl font-black text-xl hover:scale-105 transition-transform active:scale-95 shadow-lg"
            >
              Go Home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
