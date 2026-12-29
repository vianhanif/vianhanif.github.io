---
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Title card: The IAM Trust That Pointed at the Wrong Service Account"
---

I moved payment credentials for two workloads — the tez-api services and the website — out of Kubernetes Secrets and into AWS Secrets Manager, mounted through the Secrets Store CSI driver with IRSA.

The keys — Midtrans, Xendit, IRIS, VNPay — had lived in `k8s` Secrets and, before that, SOPS-encrypted files in Git. The goal: no secret value in Git, no Kubernetes Secret, no environment variable. Just tmpfs files under `/run/secrets/payments/`, with `secretObjects` disabled so no Kubernetes Secret ever materializes.

It worked, eventually. Three problems got in the way, each one correcting an assumption I'd made about how the CSI driver authenticates.

## Problem 1: I trusted the pod that mounts, not the pod that calls

The mounted volume came up empty, and the workload logs said nothing useful. My trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — the driver DaemonSet whose `volumeMount` references the `SecretProviderClass`. But the driver only mounts. In our install the AWS SDK runs in the *provider* pod: `aws-secrets-store-csi-driver-provider` in `aws-secrets-manager`.

**What I did.** Checked the cluster to see which pod actually issues the `GetSecretValue` call, then fixed our Terraform module's `csi_namespace` and `csi_service_account` defaults to name a pod that exists instead of one that never calls AWS.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. Naming the right pod is step one; authorizing it is step two.

## Problem 2: the fetch is authorized as the workload

The trust policy was only the first hop. Under IRSA the provider assumes the consumer role on the workload's behalf, using the mounting pod's service-account token — so Secrets Manager authorizes the call as the workload, not the provider. Every consumer role needs `secretsmanager:GetSecretValue` on the secret and `kms:Decrypt` on its CMK; neither of ours had both.

**What I did.** Created `tez-payments-irsa` for the tez-api workloads with an inline policy scoped to exactly the `tez-api-creds` secret ARN. Attached the equivalent policy to the website's pre-existing `ppweb-sqs-irsa` role, an SQS-era name that now also fronts its payment keys. Added `kms:Decrypt` for both roles to the key policy.

**Finding.** Two layers: trust the provider's identity, authorize the workload's. A customer-managed key gate adds a third — ours enumerates principals instead of delegating to IAM, so an IAM Allow on the secret alone doesn't grant decrypt.

## Problem 3: the grant Terraform would have reverted

To populate the secrets during migration, I gave myself a temporary operator principal on the KMS key policy via the console, just for the apply window.

**What I did.** Deleted the grant in code, not in a runbook: set `operator_kms_principal_arns = []`, dropped the `TemporaryOperatorUse` statement, and removed the stale `temp-operator-*` policy/trust examples and runbook.

**Finding.** Access that exists only in the console doesn't expire — it drifts. The next `terraform apply` would quietly revert the grant, and nothing on disk would say why. If it matters, it belongs in the config that created it.

## Final findings

- Name the identity that makes the call, not the one that mounts the volume. A trust policy is only the first hop.
- An IAM Allow is necessary but not sufficient: a principal-enumerating KMS key policy is a second gate.
- Skip `secretObjects`: if the app can read files, tmpfs leaves no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart: the mounted file updates, but a process that parses config at boot doesn't re-read it.
- Temporary operator access belongs in the config that created it — delete it in code, not in a checklist.

Worth it: zero secrets in Git or CI, per-secret CloudTrail audit, one place to rotate. It only worked once I stopped assuming the pod that mounts is the pod that calls.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
