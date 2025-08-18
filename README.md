# Dabney Nutrimatic

An anagram and word pattern search interface powered by Nutrimatic, styled to match Dabney House's design system.

## Features

- **Dual Input Modes**: Simple anagram mode and advanced Nutrimatic syntax
- **Dabney House Styling**: Matches the design patterns from dabney.house
- **Compute Limits**: Implements progressive computation limits with "try harder" functionality
- **Responsive Design**: Works on desktop and mobile devices
- **Real-time Search**: Server-side rendered Astro app with integrated API
- **Pagination**: Handles large result sets with optional "show all" mode

## Quick Start

### Prerequisites

1. Built Nutrimatic backend with `find-expr` binary
2. Node.js 18+ and npm
3. A Wikipedia index file

### Installation

```bash
# Install dependencies
npm install

# Set environment variables
export NUTRIMATIC_FIND_EXPR=/path/to/find-expr
export NUTRIMATIC_INDEX=/path/to/wiki-merged.index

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

Set these environment variables:

- `NUTRIMATIC_FIND_EXPR`: Path to the find-expr binary (default: `../build/find-expr`)
- `NUTRIMATIC_INDEX`: Path to your Wikipedia index file (default: `../wiki-merged.index`)

## Architecture

- **Frontend**: Astro + React + Tailwind CSS 4
- **Backend**: Astro API routes with Node.js child_process integration
- **Design**: Dabney House design system with OKLCH colors and tilted elements
- **Search**: Direct integration with Nutrimatic find-expr binary
- **Deployment**: Server-side rendered (SSR) for API functionality

## Input Modes

### Simple Anagram Mode (Default)
- Enter letters like "listen" 
- Automatically wraps input in `<>` for anagram search
- Strips whitespace and normalizes to lowercase

### Advanced Syntax Mode
- Full Nutrimatic expression support
- Anagrams: `<letters>`
- Patterns: `C*aC*eC*iC*oC*uC*yC*`
- Character classes: `_` (alphanumeric), `#` (digits), `C` (consonants), `V` (vowels)
- Regular expressions, word boundaries, and compound expressions

## API

### POST /api/search

Request:
```json
{
  "query": "string",
  "computeLimit": 1000000
}
```

Response:
```json
{
  "results": [{"score": 0.5, "text": "example"}],
  "error": "string",
  "computationExceeded": false,
  "nextComputeLimit": 2000000
}
```

## Development

```bash
# Start dev server (port 4321)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   └── AnagramSearch.tsx    # Main search interface
├── layouts/
│   └── Layout.astro         # Base layout
├── pages/
│   ├── api/
│   │   └── search.ts        # Search API endpoint
│   └── index.astro          # Main page
└── styles/
    └── global.css           # Tailwind and custom styles

public/
├── favicon.svg
└── usage.html               # Nutrimatic syntax guide
```

## License

GPL-3.0-only (same as main Nutrimatic project)