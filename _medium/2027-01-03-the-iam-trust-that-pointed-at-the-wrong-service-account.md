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

The plan: Midtrans, Xendit, IRIS and VNPay keys into AWS Secrets Manager, read through the Secrets Store CSI driver with IRSA, mounted as tmpfs files under `/run/secrets/payments/`. No secret value in Git, no Kubernetes Secret, no environment variable, and per-secret CloudTrail audit for free.

**Problem one: I trusted the mount, not the caller.** The mount was failing to populate and the workload logs said nothing useful. My role's trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — the driver DaemonSet whose `volumeMount` references the `SecretProviderClass`. But the driver only mounts. In our install the pod running the AWS SDK is the provider, which runs as `aws-secrets-store-csi-driver-provider` in the `aws-secrets-manager` namespace. I checked on the cluster which pod actually issues the `GetSecretValue` call, then corrected the module's namespace and service-account defaults so the trust names a pod that exists instead of one that never calls AWS. A trust `sub` naming a pod that never calls AWS grants nothing; naming the right pod is step one, authorizing it is step two.

**Problem two: the fetch is authorized as the workload.** That fixed one hop, not the chain. Under IRSA the provider assumes the consumer role on the workload's behalf, using the mounting pod's service-account token, so Secrets Manager authorizes the call as that workload identity. Every consumer role needs its own `GetSecretValue` on the secret and `kms:Decrypt` on its CMK. I created a dedicated role for the tez-api workloads scoped to exactly one secret ARN, attached the equivalent policy to the website's pre-existing `ppweb-sqs-irsa` role (an SQS-era name that now also fronts the web deployment's payment keys), and added `kms:Decrypt` for both. A customer-managed key is a second gate: our key policy enumerates principals instead of delegating to IAM, so an IAM Allow on the secret alone doesn't grant the decrypt.

**Problem three: the grant Terraform would have reverted.** To populate secrets during the migration I had granted myself an operator principal on the KMS key policy through the console. An access window that exists only in the console drifts: the next `terraform apply` would quietly revert it, and nothing on disk would say why it had existed. I removed it in code instead: no operator principals, no `TemporaryOperatorUse` statement, and the example policy and runbook deleted so nobody reintroduces the window.

What I walked away with: trust the service account that makes the AWS call rather than the one that mounts the volume; remember the fetch is authorized as the workload, so each consumer role needs `GetSecretValue` and KMS `Decrypt`; treat a principal-enumerating key policy as a second gate; restart the workload after rotation because our apps parse config at boot; and keep `syncSecret` disabled so no Kubernetes Secret ever exists.

Temporary operator access gets deleted in Terraform, not in a checklist.

→ Full story: https://vianhanif.link/posts/the-iam-trust-that-pointed-at-the-wrong-service-account/

## Tags for Medium
aws, kubernetes, security, devops, secrets-management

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
