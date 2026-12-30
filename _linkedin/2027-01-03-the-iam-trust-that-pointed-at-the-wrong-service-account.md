---
layout: page
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
medium_post: https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I moved payment credentials to AWS Secrets Manager so they'd stop existing in Git, in Kubernetes Secrets, and in env vars. Then the pods couldn't mount the secrets — and the reason was two wrong assumptions about who authenticates to AWS when a CSI volume is mounted.

Wrong identity. My trust policy named kube-system:secrets-store-csi-driver — a ServiceAccount that didn't exist in kube-system — the DaemonSet that mounts the volume. In our install the pod that actually runs the AWS SDK is the provider, aws-secrets-store-csi-driver-provider in the aws-secrets-manager namespace. The pod that mounts is not always the pod that calls. Find the caller before writing the trust.

Wrong layer of authorization. The trust policy was only the first hop. The provider assumes the consumer role on the workload's behalf, so the fetch is authorized as that workload — each consumer role needs its own GetSecretValue plus KMS Decrypt on its customer-managed key. And because our key policy enumerates principals instead of delegating to IAM, an IAM allow alone wasn't enough.

Final lesson: trust and authorization are separate layers. Name the identity that makes the call, not the one that mounts; authorize the workload as well as the provider.

Net: no secret values in Git or CI, tmpfs files only, syncSecret disabled, CloudTrail audit per secret. One mount, two identities — and only one of them was ever supposed to hold the key.

#AWS #Kubernetes #Security #DevOps #SecretsManagement

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends on the trust-policy lesson
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
