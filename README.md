# Anagram Frontend

An anagram-focused web interface for Nutrimatic, styled to match Dabney House's design system.

## Features

- **Dual Input Modes**: Simple anagram mode and advanced Nutrimatic syntax
- **Dabney House Styling**: Matches the design patterns from dabney.house
- **Compute Limits**: Implements the same timeout and computation limits as original Nutrimatic
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Search**: Powered by the Nutrimatic backend

## Quick Start

### Prerequisites

1. Built Nutrimatic backend (see main repository README)
2. Node.js 18+ and npm/pnpm
3. A Wikipedia index file

### Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env to point to your Nutrimatic binaries and index
nano .env

# Start development server
npm run dev
```

### Building for Production

```bash
# Build the site
npm run build

# Preview the build
npm run preview
```

## Configuration

Set these environment variables in `.env`:

- `NUTRIMATIC_FIND_EXPR`: Path to the find-expr binary
- `NUTRIMATIC_INDEX`: Path to your Wikipedia index file

## Deployment

The site is designed to be deployed at `anagrams.dabney.caltech.edu`. It can be deployed as:

1. **Static site** (if using a separate API server)
2. **Node.js application** (for the integrated API)
3. **Docker container** (following Dabney House patterns)

## Architecture

- **Frontend**: Astro + React + Tailwind CSS
- **Backend**: Astro API routes calling Nutrimatic binaries
- **Design**: Matches Dabney House design system (OKLCH colors, Lexend typography)
- **Search**: Integrates with existing Nutrimatic find-expr binary

## Input Modes

### Simple Anagram Mode (Default)
- Enter letters like "listen" 
- Automatically wraps in `<>` for anagram search
- Strips whitespace and normalizes input

### Advanced Syntax Mode
- Full Nutrimatic expression support
- Anagrams: `<letters>`
- Patterns: `C*aC*eC*iC*oC*uC*yC*`
- Character classes: `_` (alphanumeric), `#` (digits), `C` (consonants), `V` (vowels)

## Development

```bash
# Start dev server
npm run dev

# Type checking
npm run astro check

# Build for production
npm run build
```

## License

Same as main Nutrimatic project.