---
layout: page
title: "My Dotfiles Secret Guard Caught Only the Newest Copy of a Leaked Password"
date: 2027-01-06
linked_posts:
  - /posts/the-secret-guard-aborted-my-push/
status: draft
---

# Medium Prep

## Content to Copy

I keep my personal setup files in a public repository so I can reuse them on any machine. A small script updates them, and before each push a safety check scans the changes for anything that looks like a password. Recently it stopped me: a real password was written into a file and was about to become public. That felt reassuring.

Then I asked the question I should have asked sooner: how long had that password been exposed? The same password had been saved in the repository three weeks before the safety check went in. The check could never see a copy that already existed before it. The password had been public the whole time — the alert only pointed at the newest copy.

**The quick fix.** I replaced the password with a blank placeholder and ran the update again. That cleans what is about to be published; it does not touch what is already published.

**The part that mattered.** The current files were clean, but the older version was not — anyone could still read the password from the project's history. My first instinct was to rewrite that history, which is the usual advice. I stopped: another project relies on a fixed snapshot of this one, and rewriting the history would break that dependency. The cost would have been worse than the leak. So I changed the password at the source and treated the old one as no longer safe. The placeholder fixes the file; changing the password is the only thing that makes the leaked one useless.

## Final findings

- A check that only looks at new changes is a gate, not a memory. When it stops you, check how far back the problem really goes.
- Cleaning the latest version is not cleaning history. Only changing the leaked password makes the old copy useless.
- When a check fires, the useful question is not "what did it catch" but "why didn't it catch this sooner."
- Let the real constraints choose the fix. A dependency on a fixed snapshot can make rewriting history more dangerous than the leak it removes.

Every time a safety tool stops me, I check whether it stopped the first copy or the fourth. A tool that only looks forward is worth having — as long as I stop assuming it looks back.

→ Full story: https://vianhanif.link/posts/the-secret-guard-aborted-my-push/

## Tags for Medium
postmortem, technical, infrastructure

## Publish Timing
→ Blog series: January 6, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)

## Sources
- [GitHub docs — removing sensitive data (rotate the credential)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
