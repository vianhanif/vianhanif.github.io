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

I moved payment credentials to AWS Secrets Manager so they'd stop existing in Git, in Kubernetes Secrets, and in env vars. Then the pods couldn't mount the secrets — first the SecretProviderClass failed to decode, then AWS denied GetSecretValue and KMS decrypt for the workload role — and the reason was an IAM trust policy pointing at the wrong service account.

The three failures:

Wrong identity. My trust policy named kube-system:secrets-store-csi-driver — a ServiceAccount that didn't exist in kube-system — the DaemonSet that mounts the volume. In our install the pod that actually runs the AWS SDK is the provider, aws-secrets-store-csi-driver-provider in the aws-secrets-manager namespace. A trust sub naming a pod that never calls AWS grants nothing; naming the right pod is step one, authorizing it is step two.

Wrong permissions on the right pod. The trust policy was only the first hop. The provider assumes the consumer role on the workload's behalf, so the fetch is authorized as that workload — each consumer role needs its own GetSecretValue plus KMS Decrypt on its customer-managed key. Ours had neither, and our key policy enumerates principals instead of delegating to IAM, so an IAM allow alone wasn't enough.

A grant Terraform would have reverted. During migration I granted myself operator access on the KMS key policy in Terraform (MR !3). Access that lives outside the config drifts — the next terraform apply quietly reverts it, and nothing says why it existed. I deleted it in code: no operator principals, no example files, no runbook.

Final lesson: trust the identity that makes the call, not the one that mounts the volume; authorize the workload as well as the provider; and keep temporary access in the config that created it.

Net: no secret values in Git or CI, tmpfs files only, syncSecret disabled, CloudTrail audit per secret. One mount, two pods, two identities — and only one of them was ever supposed to hold the key.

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
