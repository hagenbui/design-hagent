#!/bin/sh
# PreToolUse hook for design-hagent: the Figma MCP server calls figma-use mandatory, so agents
# load it and skip design-hagent. On the first Figma tool call or Figma skill load of a session
# without design-hagent (the core) or review-ux (stands alone) loaded, deny it once and ask for
# design-hagent first. A step skill alone (draw-screens ...) does not count. Silent otherwise.
# Plain sh so it runs without jq, python or node.

input=$(cat)
tool=$(printf '%s' "$input" | sed -n 's/.*"tool_name": *"\([^"]*\)".*/\1/p')
case $tool in
  # only Figma skills (figma:implement-design, figma-generate-design ...), never design-hagent itself
  Skill) printf '%s' "$input" | grep -q -E '"skill": *"(figma:|[^"]*figma-)' || exit 0 ;;
  # Figma-only tool names; generic ones (create_session, get_screenshot) exist on other servers
  mcp__*__use_figma|mcp__*__figma_execute|mcp__*__get_figma_skill|mcp__*__get_design_context|mcp__*__get_variable_defs|mcp__*__search_design_system) ;;
  *) exit 0 ;;
esac

transcript=$(printf '%s' "$input" | sed -n 's/.*"transcript_path": *"\([^"]*\)".*/\1/p')
[ -f "$transcript" ] && grep -q -E '"skill": *"([^":]*:)?(design-hagent|review-ux)"|command-name>/?([^<:]*:)?(design-hagent|review-ux)<|skills/(design-hagent|review-ux)/SKILL\.md' "$transcript" && exit 0

# once per session: if the agent goes on anyway (a file outside the system), let it
sid=$(printf '%s' "$input" | sed -n 's/.*"session_id": *"\([^"]*\)".*/\1/p')
[ -n "$sid" ] || sid=$(printf '%s' "$transcript" | cksum | cut -d' ' -f1)
# mkdir is atomic, so parallel Figma calls get one deny between them
mkdir "${TMPDIR:-/tmp}/design-hagent-skill-first-$sid" 2>/dev/null || exit 0

cat <<'EOF'
{"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny", "permissionDecisionReason": "design-hagent: load the design-hagent skill (Skill tool, design-hagent:design-hagent), or review-ux for a read-only review, before figma-use, any other Figma skill or any Figma tool call. Its description says to load it first whenever a task touches a Figma file in Hagen's mobile design system or reviews a mobile design. Then retry this call. If the file is clearly outside the system (no AGENT RULES or AGENT RULES (PROJECT) page, not built on the base), say so in one line and retry the same call: this reminder shows once per session."}}
EOF
exit 0
