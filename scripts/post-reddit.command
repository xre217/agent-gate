#!/bin/bash
# Double-click this file (or: bash scripts/post-reddit.command)
# Requires: System Settings → Privacy & Security → Accessibility → enable Terminal (or iTerm)
# You must already be logged into Reddit in Safari.

set -e
cd "$(dirname "$0")/.."

TITLE='Production support agents: what is your deploy gate?'
BODY='Building agents that can issue refunds / credits is easy. Trusting them in prod is not.

For those running support agents in production (n8n, Zapier, custom, vendor bots):

- Do you have automated tests before a prompt change goes live?
- Who holds the kill switch when something goes wrong at 2am?
- Do you keep an audit trail a non-engineer manager can read?

We nearly shipped a refund policy miss. Now we hard-fail deploy if golden cases fail (refunds, escalation, PII).

What does your gate look like? Happy to share our checklist in comments if useful.'

# Prefer r/AI_Agents (r/SaaS removed the promo version)
SUB="${1:-AI_Agents}"
URL="https://old.reddit.com/r/${SUB}/submit"

printf '%s' "$BODY" | pbcopy
echo "Body on clipboard."
echo "Opening $URL ..."
echo "Title: $TITLE"
echo ""
echo "If automation fails: click Text → paste title → Cmd+V body → submit."
echo ""

osascript <<APPLESCRIPT
set theTitle to "$TITLE"

tell application "Safari"
  activate
  open location "$URL"
end tell

delay 4

try
  tell application "System Events"
    tell process "Safari"
      set frontmost to true
      delay 1
      -- focus page: click content area via menu Edit is unreliable; use tab into form
      keystroke "f" using command down
      delay 0.4
      key code 53 -- escape find
      delay 0.3
      -- title field often focused first on old.reddit
      keystroke "a" using command down
      delay 0.1
      keystroke theTitle
      delay 0.4
      key code 48 -- tab to body
      delay 0.3
      keystroke "v" using command down
      delay 0.5
      display dialog "Review the post in Safari, then click Submit (or Submit & continue)." buttons {"OK"} default button 1
    end tell
  end tell
on error errMsg
  display dialog "Automation blocked: " & errMsg & return & return & "Enable Accessibility for Terminal, stay logged into Reddit in Safari, then re-run." buttons {"OK"} default button 1
end try
APPLESCRIPT

echo "Done. Click Submit in Safari if the form is filled."
open "https://agent-gate-alpha.vercel.app/dashboard"
