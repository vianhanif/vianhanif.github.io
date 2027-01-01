---
layout: page
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
blog_post: https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I moved payment credentials for two Kubernetes workloads into AWS Secrets Manager so they'd stop existing in Git, in Kubernetes Secrets, and in environment variables. The apps read them as mounted files instead.

Then the pods couldn't mount them — and the reason was two wrong assumptions about who authenticates to AWS when secrets are mounted.

Wrong identity. My trust policy pointed at a service account that didn't exist. The pod that mounts a secret is not always the pod that makes the AWS call — in our setup the provider pod does the calling, using the workload's own service-account identity. I caught it before rollout by checking which identity actually authenticates. Find the caller before writing the trust.

Wrong layer of authorization. The trust policy was only the first hop. Under IRSA (IAM Roles for Service Accounts), AWS authorizes the read as the workload, not the provider. Each workload role needs permission to read the secret and to decrypt it with the customer-managed key. And because our key policy lists the allowed principals explicitly instead of delegating to IAM, an allow on the secret alone wasn't enough.

Final lesson: trust and authorization are separate layers. Name the identity that makes the call, not the one that mounts; authorize the identity that reads the secret.

Net: no secret values in Git or CI, mounted in-memory files only, no secret mirroring, and secret reads stay auditable.

#AWS #Kubernetes #Security #DevOps #SecretsManagement

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser ends on the trust-policy lesson
  - Comment: "Full story → https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
