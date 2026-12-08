#!/bin/sh
# Tests for skill-first-gate.sh. Run: sh hooks/test-skill-first-gate.sh
HOOK="$(dirname "$0")/skill-first-gate.sh"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
export TMPDIR="$T"
fail=0

loaded='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"design-hagent:design-hagent"}}]}}'
slash='{"type":"user","message":{"role":"user","content":"<command-name>/design-hagent:design-hagent</command-name>"}}'
readmd='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"file_path":"/Users/x/.agents/skills/design-hagent/SKILL.md"}}]}}'
review='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"design-hagent:review-ux"}}]}}'
reviewplain='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"review-ux"}}]}}'
reviewmd='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Read","input":{"file_path":"/Users/x/.agents/skills/review-ux/SKILL.md"}}]}}'
steponly='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"design-hagent:draw-screens"}}]}}'
other='{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"figma:figma-use"}}]}}'

# case <name> <expect deny|pass> <session> <tool_name> <tool_input json> <transcript lines...>
case_() {
  name=$1 expect=$2 sid=$3 tool=$4 tin=$5; shift 5
  f="$T/$name.jsonl"; : > "$f"
  for l in "$@"; do printf '%s\n' "$l" >> "$f"; done
  out=$(printf '{"session_id":"%s","transcript_path":"%s","hook_event_name":"PreToolUse","tool_name":"%s","tool_input":%s}' "$sid" "$f" "$tool" "$tin" | sh "$HOOK")
  code=$?
  if [ "$expect" = deny ]; then
    echo "$out" | grep -q '"permissionDecision": *"deny"' && [ $code -eq 0 ] && { echo "ok   $name"; return; }
  else
    [ -z "$out" ] && [ $code -eq 0 ] && { echo "ok   $name"; return; }
  fi
  echo "FAIL $name (exit $code): $out"; fail=1
}

case_ figma_call_not_loaded    deny s1 mcp__abc__use_figma      '{"code":"return 1"}' "$other"
case_ second_call_same_session pass s1 mcp__abc__use_figma      '{"code":"return 1"}' "$other"
case_ search_design_system     deny s2 mcp__abc__search_design_system '{"query":"button"}'
case_ figma_skill_first        deny s3 Skill '{"skill":"figma:figma-use"}'
case_ figma_skill_plain_name   deny s4 Skill '{"skill":"figma-generate-design"}'
case_ get_figma_skill_tool     deny s5 mcp__abc__get_figma_skill '{"name":"figma-use"}'
case_ loading_design_hagent    pass s6 Skill '{"skill":"design-hagent:design-hagent"}'
case_ unrelated_skill          pass s7 Skill '{"skill":"pdf"}'
case_ loaded_by_skill_tool     pass s8 mcp__abc__use_figma '{"code":"return 1"}' "$loaded"
case_ loaded_by_slash_command  pass s9 mcp__abc__use_figma '{"code":"return 1"}' "$slash"
case_ loaded_by_reading_file   pass s10 mcp__abc__use_figma '{"code":"return 1"}' "$readmd"
case_ no_transcript_still_asks deny s11 mcp__abc__get_design_context '{"nodeId":"1:2"}'
case_ figma_skill_no_dash      deny s12 Skill '{"skill":"figma:implement-design"}'
case_ generic_name_other_mcp   pass s13 mcp__playwright__get_screenshot '{}'
case_ create_session_generic   pass s14 mcp__x__create_session '{}'
case_ search_skills_tool       pass s15 SearchSkills '{"keywords":["figma"]}'
case_ fake_suffix_tool         pass s16 mcp__x__use_figma_docs '{}'

case_ review_ux_stands_alone   pass s17 mcp__abc__use_figma '{"code":"return 1"}' "$review"
case_ review_ux_plain_name     pass s18 mcp__abc__use_figma '{"code":"return 1"}' "$reviewplain"
case_ review_ux_read_as_file   pass s19 mcp__abc__use_figma '{"code":"return 1"}' "$reviewmd"
case_ step_skill_needs_core    deny s20 mcp__abc__use_figma '{"code":"return 1"}' "$steponly"
case_ step_skill_with_core     pass s21 mcp__abc__use_figma '{"code":"return 1"}' "$steponly" "$loaded"

exit $fail
