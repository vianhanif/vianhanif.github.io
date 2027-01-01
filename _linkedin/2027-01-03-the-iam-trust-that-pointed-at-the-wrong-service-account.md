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

We moved payment credentials for two Kubernetes workloads into AWS Secrets Manager. Then two wrong IAM assumptions stopped the secret files from mounting.

The apps read those credentials from mounted files instead of Git, Kubernetes Secrets, or environment variables. Here is what broke, and how we fixed it.

Wrong identity. Our trust policy pointed at a ServiceAccount that did not exist. The pod that mounts the secret was not the pod that calls AWS. In our setup, the provider pod makes the call with the workload's own service-account identity.

Wrong authorization layer. Under IRSA (IAM Roles for Service Accounts), AWS treats the read as the workload, not the provider. Each workload role needed two permissions: read the secret and decrypt it with the customer-managed key. Our key policy also lists allowed principals by name.

Net: no secret values in Git or CI. Files are mounted in memory only. No secret mirroring. Secret reads stay auditable.

#AWS #Kubernetes #Security #DevOps #SecretsManagement

---

# Comment (First Comment)

Full story → https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/

---

## Notes

- [ ] Auto-schedule via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT after status: ready is merged
  - Post text-only (no links in main body)
  - CTA: teaser names the two problems; full fix and lessons stay in the blog post
  - Comment: "Full story → https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
