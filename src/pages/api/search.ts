import type { APIRoute } from 'astro';

export const prerender = false;

interface SearchRequest {
  query: string;
  computeLimit?: number;
}

interface SearchResult {
  score: number;
  text: string;
}

interface SearchResponse {
  results?: SearchResult[];
  error?: string;
  computationExceeded?: boolean;
  nextComputeLimit?: number;
}

const DEFAULT_MAX_COMPUTATION = 1000000;
const PER_PAGE = 100;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json() as SearchRequest;
    const { query, computeLimit = DEFAULT_MAX_COMPUTATION } = body;

    if (!query || typeof query !== 'string') {
      return new Response(JSON.stringify({ error: 'Query is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get Nutrimatic binary and index paths from environment
    const findExprBinary = process.env.NUTRIMATIC_FIND_EXPR || '../build/find-expr';
    const indexPath = process.env.NUTRIMATIC_INDEX || '../wiki-merged.index';

    // Import child_process for Node.js environment
    const { spawn } = await import('child_process');
    const { promisify } = await import('util');

    return new Promise<Response>((resolve) => {
      const results: SearchResult[] = [];
      let error: string | undefined = undefined;
      let computationExceeded = false;
      let nodeCount = 0;

      // Spawn the find-expr process
      const proc = spawn(findExprBinary, [indexPath, query], {
        stdio: ['ignore', 'pipe', 'pipe'],
        env: {
          ...process.env,
          // Set resource limits similar to CGI script
        }
      });

      let stderr = '';
      let buffer = '';

      proc.stdout?.on('data', (data) => {
        buffer += data.toString();
        
        // Process complete lines as they arrive
        let lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer
        
        for (const line of lines) {
          if (!line.trim()) continue;
          
          const spaceIndex = line.trim().indexOf(' ');
          if (spaceIndex === -1) continue;
          
          const scoreStr = line.trim().substring(0, spaceIndex);
          const text = line.trim().substring(spaceIndex + 1);
          
          // Handle computation count lines (starting with #)
          if (scoreStr === '#') {
            nodeCount = parseInt(text);
            if (nodeCount >= computeLimit) {
              computationExceeded = true;
              proc.kill('SIGTERM');
              return;
            }
            continue;
          }
          
          // Parse result lines
          const score = parseFloat(scoreStr);
          if (!isNaN(score) && text) {
            results.push({ score, text });
          }
        }
      });

      proc.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      proc.on('close', (code, signal) => {
        // Process any remaining buffer content
        if (buffer.trim()) {
          const spaceIndex = buffer.trim().indexOf(' ');
          if (spaceIndex !== -1) {
            const scoreStr = buffer.trim().substring(0, spaceIndex);
            const text = buffer.trim().substring(spaceIndex + 1);
            
            if (scoreStr !== '#') {
              const score = parseFloat(scoreStr);
              if (!isNaN(score) && text) {
                results.push({ score, text });
              }
            }
          }
        }

        // Handle errors
        if (stderr.trim()) {
          error = stderr.trim();
        } else if (code !== 0 && !computationExceeded) {
          if (signal === 'SIGTERM' || signal === 'SIGKILL') {
            // If we got results, don't show error - just treat as computation exceeded
            if (results.length > 0) {
              computationExceeded = true;
            } else {
              error = 'Search timeout - try a simpler query';
            }
          } else {
            error = `Search failed with code ${code}`;
          }
        }

        const response: SearchResponse = {
          results,
          error,
          computationExceeded,
          nextComputeLimit: computationExceeded ? computeLimit * 2 : undefined
        };

        resolve(new Response(JSON.stringify(response), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }));
      });

      proc.on('error', (err) => {
        console.error('Process error:', err);
        console.error('Binary path:', findExprBinary);
        console.error('Index path:', indexPath);
        console.error('Working directory:', process.cwd());
        resolve(new Response(JSON.stringify({ 
          error: `Failed to start search: ${err.message}. Binary: ${findExprBinary}, Index: ${indexPath}, CWD: ${process.cwd()}` 
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }));
      });

      // Set a timeout for the process
      const timeout = setTimeout(() => {
        proc.kill('SIGTERM');
        setTimeout(() => proc.kill('SIGKILL'), 1000);
      }, 30000); // 30 second timeout

      proc.on('close', () => {
        clearTimeout(timeout);
      });
    });

  } catch (error) {
    console.error('Search API error:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};