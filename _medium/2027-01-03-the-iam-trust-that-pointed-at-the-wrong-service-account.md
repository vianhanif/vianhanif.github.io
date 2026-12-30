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

Moving payment credentials out of Kubernetes Secrets sounds like a two-hour task. It took me two days, because two things I believed about the Secrets Store CSI driver were wrong, and one cleanup I thought was done wasn't.

I did this for two workloads: the tez-api services and the website. Their keys — Midtrans, Xendit, IRIS, VNPay — moved into AWS Secrets Manager, read through the Secrets Store CSI driver with IRSA, mounted as tmpfs files under `/run/secrets/payments/`. No secret value in Git, no Kubernetes Secret, no environment variable, and per-secret CloudTrail audit for free.

**Problem one: I trusted the pod that mounts, not the pod that calls.** The volume never mounted, and the errors were explicit. The kubelet reported `FailedMount`, the SecretProviderClass failed to decode (`error unmarshaling JSON ... cannot unmarshal object into Go value of type []*provider.SecretDescriptor`), the provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue` for `arn:aws:sts::…:assumed-role/ppweb-sqs-irsa/…`, and later `Access to KMS is not allowed`. My role's trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — a ServiceAccount that didn't exist in `kube-system` — the driver DaemonSet whose `volumeMount` references the `SecretProviderClass`. But the driver only mounts. In our install the pod running the AWS SDK is the provider, which runs as `aws-secrets-store-csi-driver-provider` in the `aws-secrets-manager` namespace.

**What I did.** I checked on the cluster which pod actually issues the `GetSecretValue` call, then corrected the Terraform module's namespace and service-account defaults so the trust names a pod that exists instead of one that never calls AWS.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing; naming the right pod is step one, authorizing it is step two.

**Problem two: the fetch is authorized as the workload.** The trust policy was only the first hop. Under IRSA the provider assumes the consumer role on the workload's behalf, using the mounting pod's service-account token, so Secrets Manager authorizes the call as that workload identity — not the provider's. Every consumer role needs its own `GetSecretValue` on the secret and `kms:Decrypt` on its CMK.

**What I did.** I created a dedicated role for the tez-api workloads scoped to exactly one secret ARN, attached the equivalent policy to the website's pre-existing `ppweb-sqs-irsa` role (an SQS-era name that now also fronts the web deployment's payment keys), and added `kms:Decrypt` for both.

**Finding.** Two layers: the provider's identity must be trusted, and the workload's identity must be authorized. A customer-managed key is a second gate — our key policy enumerates principals instead of delegating to IAM, so an IAM Allow on the secret alone doesn't grant the decrypt.

**Problem three: the grant Terraform would have reverted.** To populate secrets during the migration I had added myself as an operator principal on the KMS key policy in Terraform (MR !3), just for the apply window.

**What I did.** I removed it in code instead of a checklist: no operator principals, no `TemporaryOperatorUse` statement, and the example policy and runbook deleted so nobody reintroduces the window.

**Finding.** An access window that lives outside the config drifts: the next `terraform apply` would quietly revert it, and nothing on disk would say why it had existed. If it matters, it belongs in the config that created it.

## Final findings

- Name the identity that makes the call, not the one that mounts the volume. A trust policy is only the first hop.
- An IAM Allow is necessary but not sufficient — a KMS key policy that enumerates principals is a second gate.
- Skip `secretObjects`: tmpfs only means no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart when the app parses config at boot.
- Temporary operator access belongs in the config that created it, not in a checklist.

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
