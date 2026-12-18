# phantasm

A local agent runtime for a desktop AI companion on macOS. It runs as a background service on the loopback interface and client apps connect to it over WebSocket. Phantasm runs the agent loop and owns everything that matters, sessions, memory, tools, permissions and approvals; the clients only render what it streams and carry out the actions they declare.

## Problem

An assistant that can read files, run commands and browse on your behalf is useful exactly as far as it can be trusted. I wanted the powers and the rules in one place, on the machine itself, so that every client, a menu bar app or a browser extension, gets the same limits.

## What I did

- An agent loop with streaming: text, tool calls and approval requests reach every connected client as they happen, and a running turn can be cancelled or steered.
- Tools for files, shell, code search, web pages, GitHub and the user's Chrome, each behind an allow / ask / deny policy and a path sandbox. Clients declare what they can do, a screenshot or opening an app, and the model calls it like any other tool.
- Long-term and per-conversation memory, a journal across conversations, summaries and full-text search over past sessions.
- Background agents with optional review, scheduled tasks and reminders, and recovery of turns cut off by a crash.
- Any OpenAI-compatible model API, with presets for Google AI Studio, OpenRouter, Mistral and Ollama, or a local Claude Code CLI; skills, MCP servers and Python plugins load on demand.

## Security

- It listens on `127.0.0.1` only; every connection needs a local token and browser origins are refused.
- File tools work inside allowed folders, and `deny` rules can never be bypassed, not even by an "approve everything" mode.
- API keys live only in a git-ignored `.env`: never in the config, the database or the logs, and they are masked in tool output.

## Result

A fully asynchronous service in Python 3.12, FastAPI and SQLite, with a CLI to serve, check the installation, see token usage and run evaluation tasks. The tests never touch the network or the real data folder.
