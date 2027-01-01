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

I moved payment credentials for two Kubernetes workloads into AWS Secrets Manager. They no longer live in Git, Kubernetes Secrets, or environment variables. The apps read them from mounted files instead.

Then the pods could not mount the files. The cause was two wrong assumptions about who authenticates to AWS.

Wrong identity. My trust policy pointed at a ServiceAccount that did not exist. The pod that mounts a secret is not always the pod that calls AWS. In our setup, the provider pod makes the call. It uses the workload's own service-account identity. I caught this before rollout by checking which identity actually authenticates. Find the caller before you write the trust.

Wrong layer of authorization. The trust policy was only the first step. Under IRSA (IAM Roles for Service Accounts), AWS treats the read as the workload, not the provider. Each workload role needs permission to read the secret. It also needs permission to decrypt it with the customer-managed key. Our key policy lists allowed principals by name. So an allow on the secret alone was not enough.

Final lesson: trust and authorization are separate layers. Name the identity that makes the call, not the one that mounts. Authorize the identity that reads the secret.

Net: no secret values in Git or CI. Files are mounted in memory only. No secret mirroring. Secret reads stay auditable.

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
