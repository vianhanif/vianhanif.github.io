---
layout: page
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
status: draft
---

# Medium Prep

## Content to Copy

Moving payment credentials out of Kubernetes Secrets sounds like a two-hour task. It took me two days, because two things I believed about how the Secrets Store CSI driver authenticates to AWS were wrong — and both taught lessons that outlast the migration.

I did this for two Kubernetes workloads on an Amazon EKS (Elastic Kubernetes Service) cluster: a payments API service and a web application backend. Their payment-provider keys moved into AWS Secrets Manager, read through the Secrets Store Container Storage Interface (CSI) driver using AWS Identity and Access Management (IAM) Roles for Service Accounts (IRSA), and mounted as tmpfs files under `/run/secrets/`. No secret value in Git, no Kubernetes Secret, no environment variable — no `secretObjects` (Kubernetes Secret mirroring), just auditable secret reads.

**Problem one: I trusted the pod that mounts, not the pod that calls.** I caught this before rollout by checking which ServiceAccount the provider would actually authenticate as: my trust policy's `sub` matched no real ServiceAccount or pod. It pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — a ServiceAccount that didn't exist in `kube-system`. The driver only mounts; the AWS SDK runs in the provider pod, `aws-secrets-store-csi-driver-provider` in a dedicated namespace. Under IRSA the provider authenticates as the workload's service-account token, so provider-role trust is only a fallback — the workload role is what must be authorized.

**What I did.** Verified on the cluster which pod actually issues the `GetSecretValue` call, then corrected the Terraform module's namespace and service-account defaults so the trust names a pod that exists.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it — find the caller before writing the trust.

**Problem two: the fetch is authorized as the workload.** The trust policy was only the first hop. Under IRSA the provider assumes the consumer role on the workload's behalf, using the workload pod's service-account token, so Secrets Manager authorizes the call as that workload identity — not the provider's. The provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue` for an assumed-role ARN naming the workload's pre-existing role, then `Access to KMS is not allowed`. Every consumer role needs its own `GetSecretValue` on the secret and `kms:Decrypt` on its CMK (customer-managed key).

**What I did.** Created a dedicated role scoped to exactly the payment secret's ARN, attached the equivalent policy to the web app's pre-existing role, and added `kms:Decrypt` for both.

**Finding.** Trust and authorization are separate layers: trust the identity that assumes the role, authorize the identity that reads the secret. A customer-managed key adds a third gate — our key policy enumerates principals, so an IAM Allow on the secret alone doesn't grant the decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts the volume. A trust policy is only the first hop.
- Trust and authorization are distinct; an IAM allow is necessary but not sufficient when a principal-enumerating AWS KMS (Key Management Service) key policy is a second gate.
- Skip `secretObjects`: tmpfs only means no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart when the app parses config at boot.

→ Full story: https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/

## Tags for Medium
aws, kubernetes, security, technical, postmortem

## Publish Timing
→ Blog: January 3, 2027
→ Medium: D-0 (same day as blog publish)
→ LinkedIn: D+1

## Notes

- [ ] Post Medium same day as blog — set canonical URL pointing to the blog post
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
