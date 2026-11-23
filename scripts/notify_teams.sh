#!/usr/bin/env bash
# Posts a rolling restart update to the team's Microsoft Teams group chat (or channel) as an Adaptive Card.
#
#   notify_teams.sh <status> <title> [message]
#
#   status   start | info | success | failure (sets the card colour)
#   title    the headline, e.g. "Stage 3 of 6 starting: restart the VM"
#   message  optional extra line under the headline
#
#   TEAMS_WEBHOOK_URL    the Teams Workflows URL ("Post to a chat when a webhook request is received",
#                        or the channel version). A secret pipeline variable; when it is not set the card
#                        is printed instead of sent.
#   TARGET_VM, TARGET_ENVIRONMENT, and the Azure DevOps build variables fill in the card's details.
#
# A failed post never fails the pipeline: it is reported as a warning and the script exits 0.

status="${1:-info}"
title="${2:-Rolling restart update}"
message="${3:-}"

json_escape() {
  local s="$1"
  s="${s//\\/\\\\}"
  s="${s//\"/\\\"}"
  s="${s//$'\n'/\\n}"
  s="${s//$'\r'/}"
  s="${s//$'\t'/ }"
  printf '%s' "$s"
}

# The icons are JSON \u escapes so the payload stays plain ASCII: sent from a Windows shell or an agent
# without a UTF-8 locale, the emoji characters themselves arrive in Teams as "??".
case "$status" in
  start)   colour="Accent";    icon='\uD83D\uDD04' ;;
  success) colour="Good";      icon='\u2705' ;;
  failure) colour="Attention"; icon='\u274C' ;;
  *)       colour="Default";   icon='\u2139\uFE0F' ;;
esac

run_url="${SYSTEM_COLLECTIONURI}${SYSTEM_TEAMPROJECT}/_build/results?buildId=${BUILD_BUILDID}"

fact() {
  printf '{"title":"%s","value":"%s"}' "$(json_escape "$1")" "$(json_escape "$2")"
}

facts="$(fact "Environment" "${TARGET_ENVIRONMENT:-unknown}"),$(fact "Virtual machine" "${TARGET_VM:-unknown}"),$(fact "Pipeline" "${BUILD_DEFINITIONNAME:-local} #${BUILD_BUILDNUMBER:-0}"),$(fact "Started by" "${BUILD_REQUESTEDFOR:-unknown}"),$(fact "Time (UTC)" "$(date -u '+%Y-%m-%d %H:%M')")"

body=""
if [ -n "$message" ]; then
  body=",{\"type\":\"TextBlock\",\"text\":\"$(json_escape "$message")\",\"wrap\":true}"
fi

payload=$(cat <<EOF
{"type":"message","attachments":[{"contentType":"application/vnd.microsoft.card.adaptive","content":{
"\$schema":"http://adaptivecards.io/schemas/adaptive-card.json","type":"AdaptiveCard","version":"1.4",
"body":[
{"type":"TextBlock","size":"Medium","weight":"Bolder","color":"${colour}","wrap":true,"text":"${icon} $(json_escape "CMS rolling restart: $title")"}${body},
{"type":"FactSet","facts":[${facts}]}],
"actions":[{"type":"Action.OpenUrl","title":"Open the pipeline run","url":"$(json_escape "$run_url")"}]}}]}
EOF
)

# An undefined pipeline variable reaches the script as the literal text "$(TEAMS_WEBHOOK_URL)".
if [ -z "${TEAMS_WEBHOOK_URL:-}" ] || [[ "$TEAMS_WEBHOOK_URL" == '$('* ]]; then
  echo "##vso[task.logissue type=warning]TEAMS_WEBHOOK_URL is not set, so the Teams update was not sent."
  echo "$payload"
  exit 0
fi

code=$(curl -sS -o /tmp/teams_response.txt -w '%{http_code}' -m 30 \
  -H 'Content-Type: application/json; charset=utf-8' --data-binary @- "$TEAMS_WEBHOOK_URL" \
  2>/tmp/teams_error.txt <<<"$payload") || code="000"

if [[ "$code" =~ ^2 ]]; then
  echo "Teams update sent: $title"
else
  echo "##vso[task.logissue type=warning]Teams update not sent (HTTP $code): $(cat /tmp/teams_error.txt /tmp/teams_response.txt 2>/dev/null | head -c 300)"
fi

exit 0
