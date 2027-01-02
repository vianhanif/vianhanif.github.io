---
layout: page
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
canonical_url: https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
status: ready
---

# Medium Prep

## Content to Copy

Moving payment credentials out of Kubernetes Secrets sounds like a two-hour task. It took us two days. Two things I believed about how the Secrets Store CSI driver authenticates to AWS were wrong. Both taught lessons that last beyond the migration.

We did this for two Kubernetes workloads on an Amazon EKS (Elastic Kubernetes Service) cluster. One is a payments API service. The other is a web app backend. Their payment-provider keys moved into AWS Secrets Manager. The apps read them through the Secrets Store Container Storage Interface (CSI) driver. The driver uses AWS Identity and Access Management (IAM) Roles for Service Accounts (IRSA). The secrets are mounted as tmpfs (in-memory) files under `/run/secrets/`. No secret value in Git, no Kubernetes Secret, no environment variable. No `secretObjects` (Kubernetes Secret mirroring). Secret reads stay auditable.

**Problem one: We trusted the pod that mounts, not the pod that calls AWS.** We caught this before rollout. We checked which ServiceAccount the provider would authenticate as. Our trust policy's `sub` matched no real ServiceAccount or pod. It pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver`. That ServiceAccount did not exist in `kube-system`. The driver only mounts the volume. The AWS SDK runs in the provider pod, `aws-secrets-store-csi-driver-provider`, in a dedicated namespace. Under IRSA, the provider authenticates with the workload's service-account token. So provider-role trust is only a fallback. The workload role is the one that must be authorized.

**What we did.** We checked on the cluster which pod sends the `GetSecretValue` call. Then we fixed the Terraform module's namespace and service-account defaults. The trust now names a ServiceAccount that exists.

**Finding.** A trust `sub` that names a pod which never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it. Find the caller before you write the trust.

**Problem two: the fetch is authorized as the workload.** The trust policy was only the first step. Under IRSA, the provider assumes the consumer role with the workload pod's service-account token. So Secrets Manager treats the call as the workload, not the provider. The provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue`. The error named an assumed-role ARN (Amazon Resource Name) for the workload's existing role. Then it logged `Access to KMS is not allowed`. Every consumer role needs `secretsmanager:GetSecretValue` on the secret. It also needs `kms:Decrypt` on its CMK (customer-managed key).

**What we did.** We created a dedicated role scoped to exactly the payment secret's ARN. We attached the same policy to the web app's existing role. We added `kms:Decrypt` for both roles to the key policy.

**Finding.** Trust and authorization are separate layers. Trust the identity that assumes the role. Authorize the identity that reads the secret. A customer-managed key adds a third gate. Our key policy lists principals by name. So an IAM Allow on the secret alone does not grant decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts the volume. A trust policy is only the first step.
- Trust and authorization are different. An IAM allow is needed, but it is not enough. A principal-listing AWS KMS (Key Management Service) key policy is a second gate.
- Skip `secretObjects`. With tmpfs, there is no Kubernetes Secret. Nothing in etcd can leak.
- Rotation ends in a restart. The mounted file updates. But a config parser that runs at boot does not read it again.

→ Full story: https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/

## Tags for Medium
aws, kubernetes, security, technical, postmortem

## Publish Timing
→ Blog: January 3, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog (D-0) — set canonical URL to https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
- [ ] Schedule LinkedIn via Publora workflow (linkedin-publish.yml) for D+1 09:00 JKT
- [ ] This is original Medium content, not a cross-post
- [ ] Ensure all links use full HTTPS URLs (Medium strips relative paths)
- [ ] Consider paywall: storytelling content often performs well behind paywall

## Sources

- https://github.com/aws/secrets-store-csi-driver-provider-aws
- https://secrets-store-csi-driver.sigs.k8s.io/
- https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html
- https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html
- https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html
- https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html
