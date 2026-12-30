---
layout: page
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
status: draft
---

# Medium Prep

## Content to Copy

Moving payment credentials out of Kubernetes Secrets sounds like a two-hour task. It took me two days, because two things I believed about how the Secrets Store CSI driver authenticates to AWS were wrong — and both taught lessons that outlast the migration.

I did this for two workloads: the tez-api services and the website. Their keys — Midtrans, Xendit, IRIS, VNPay — moved into AWS Secrets Manager, read through the Secrets Store CSI driver with IRSA, mounted as tmpfs files under `/run/secrets/payments/`. No secret value in Git, no Kubernetes Secret, no environment variable, and per-secret CloudTrail audit for free.

**Problem one: I trusted the pod that mounts, not the pod that calls.** The volume never mounted, and the errors were explicit: kubelet `FailedMount`, a SecretProviderClass decode error (`error unmarshaling JSON ... cannot unmarshal object into Go value of type []*provider.SecretDescriptor`), `AccessDeniedException` on `secretsmanager:GetSecretValue` for `arn:aws:sts::…:assumed-role/ppweb-sqs-irsa/…`, then `Access to KMS is not allowed`. My trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — a ServiceAccount that didn't exist in `kube-system`. The driver only mounts; the AWS SDK runs in the provider pod, `aws-secrets-store-csi-driver-provider` in the `aws-secrets-manager` namespace.

**What I did.** Verified on the cluster which pod actually issues the `GetSecretValue` call, then corrected the Terraform module's namespace and service-account defaults so the trust names a pod that exists.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it — find the caller before writing the trust.

**Problem two: the fetch is authorized as the workload.** The trust policy was only the first hop. Under IRSA the provider assumes the consumer role on the workload's behalf, using the mounting pod's service-account token, so Secrets Manager authorizes the call as that workload identity — not the provider's. Every consumer role needs its own `GetSecretValue` on the secret and `kms:Decrypt` on its CMK.

**What I did.** Created a dedicated role for the tez-api workloads scoped to exactly one secret ARN, attached the equivalent policy to the website's pre-existing `ppweb-sqs-irsa` role, and added `kms:Decrypt` for both.

**Finding.** Trust and authorization are separate layers: trust the identity that assumes the role, authorize the identity that reads the secret. A customer-managed key adds a third gate — our key policy enumerates principals, so an IAM Allow on the secret alone doesn't grant the decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts the volume. A trust policy is only the first hop.
- Trust and authorization are distinct; an IAM Allow is necessary but not sufficient when a principal-enumerating KMS key policy is a second gate.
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

- [ ] Post Medium same day as blog — use canonical URL pointing to blog post
- [ ] Schedule LinkedIn via Fedica for D+1 (next day)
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
