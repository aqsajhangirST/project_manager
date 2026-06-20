"""
PM Genius – Local Development Server
=====================================
Serves the PM Genius static website on http://localhost:8080

Usage:
    python server.py
    python server.py 3000       # custom port

No external packages required — uses Python's built-in http.server.
"""

import http.server
import socketserver
import sys
import os
import webbrowser
import threading
import time


# ── Configuration ─────────────────────────────────────────────────
DEFAULT_PORT = 8080
DIRECTORY    = os.path.dirname(os.path.abspath(__file__))

# ── Custom handler (serves from script's directory) ───────────────
class PMGeniusHandler(http.server.SimpleHTTPRequestHandler):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        # Cleaner request log
        method_path = args[0].split()
        if len(method_path) >= 2:
            method = method_path[0]
            path   = method_path[1]
            status = args[1]
            color  = '\033[92m' if str(status).startswith('2') else '\033[91m'
            reset  = '\033[0m'
            print(f"  {color}{status}{reset}  {method} {path}")
        else:
            print(f"  {'  '.join(str(a) for a in args)}")

    def end_headers(self):
        # Allow local file access
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()


# ── Auto-open browser ─────────────────────────────────────────────
def open_browser(port, delay=1.0):
    time.sleep(delay)
    webbrowser.open(f'http://localhost:{port}')


# ── Entry point ───────────────────────────────────────────────────
def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT

    # Allow quick restart without "Address already in use"
    socketserver.TCPServer.allow_reuse_address = True

    with socketserver.TCPServer(('', port), PMGeniusHandler) as httpd:
        url = f'http://localhost:{port}'

        print()
        print('  ◆  PM Genius – AI Project Planner & Status Reporter')
        print('  ─────────────────────────────────────────────────────')
        print(f'  🚀  Server running at  \033[96m{url}\033[0m')
        print(f'  📁  Serving files from: {DIRECTORY}')
        print()
        print('  Opening your browser automatically…')
        print('  Press  Ctrl+C  to stop the server.')
        print()

        # Open browser in background thread
        threading.Thread(target=open_browser, args=(port,), daemon=True).start()

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print()
            print('  ✋  Server stopped. Goodbye!')
            print()


if __name__ == '__main__':
    main()
