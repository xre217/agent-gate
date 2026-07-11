#!/bin/bash
# Post Agent Gate validation post to Indie Hackers.
# Requires: logged into indiehackers.com in Safari
# Optional: System Settings → Privacy → Accessibility → Terminal ON

set -e
TITLE='Validating a control plane so support agents can’t silently refund people'
BODY=$(cat <<'EOF'
Reddit and Show HN both blocked my launch, so I'm validating here.

I almost shipped a support bot that would have approved refunds outside policy. Happy-path demos looked fine. Production actions didn't.

Built Agent Gate — thin control plane for agents you already run (Zapier / n8n / custom):

• Hard-eval golden tasks before deploy (pass/fail)
• Kill switch (global + per agent)
• Append-only ledger managers can read

Demo (good agent passes, broken prompt fails deploy):
https://agent-gate-alpha.vercel.app/dashboard

Taking 3 free design partners (2-week setup, blunt feedback, then $99/mo or walk):
https://agent-gate-alpha.vercel.app/#partners

Repo: https://github.com/xre217/agent-gate

How do you gate agent changes before prod today? Even "we don't" is useful data.
EOF
)

printf '%s' "$BODY" | pbcopy
echo "Body on clipboard ($(printf '%s' "$BODY" | wc -c) chars)"
echo "Title: $TITLE"
echo ""

osascript <<APPLESCRIPT
set theTitle to "$TITLE"

tell application "Safari"
  activate
  open location "https://www.indiehackers.com/post/new"
end tell

delay 5

try
  tell application "System Events"
    tell process "Safari"
      set frontmost to true
      delay 1.5
      -- Focus first field (title) — click via Cmd+L then tab into form is flaky;
      -- type title after a click-delay for user if needed
      keystroke "a" using command down
      delay 0.15
      keystroke theTitle
      delay 0.5
      key code 48 -- Tab to body
      delay 0.4
      keystroke "v" using command down
      delay 0.8
      display dialog "Indie Hackers form should be filled. Review, then click Post / Publish." & return & return & "If title/body are empty: click the title box, paste title from the Terminal output, click body, Cmd+V (body is on clipboard)." buttons {"OK"} default button 1
    end tell
  end tell
on error errMsg
  display dialog "Could not auto-fill: " & errMsg & return & return & "1) Enable Accessibility for Terminal" & return & "2) Stay logged into Indie Hackers in Safari" & return & "3) Re-run this script" & return & return & "Body is on clipboard. Title is in Terminal." buttons {"OK"} default button 1
end try
APPLESCRIPT

echo ""
echo "If auto-fill worked: click Publish on the page."
echo "Title to paste if needed:"
echo "$TITLE"
