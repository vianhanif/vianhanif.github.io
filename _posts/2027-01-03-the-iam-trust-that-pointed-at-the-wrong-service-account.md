---
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Title card: The IAM Trust That Pointed at the Wrong Service Account"
---

I moved payment credentials out of Kubernetes Secrets and into AWS Secrets Manager, mounted through the Secrets Store CSI driver with IRSA. Midtrans, Xendit, IRIS, VNPay — keys from `k8s` Secrets and, before that, SOPS-encrypted files in Git. The goal: no secret value in Git, no Kubernetes Secret, no env var. Just tmpfs files under `/run/secrets/payments/` — no `secretObjects`, so no Kubernetes Secret ever materializes.

It worked, eventually. Three problems, each correcting an assumption I'd made about how the CSI driver authenticates.

## Problem 1: I trusted the mount, not the caller

The mount was failing to populate and the workload logs said nothing useful. My trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — the driver DaemonSet whose `volumeMount` references the `SecretProviderClass`. But the driver only mounts. In our install the pod that runs the AWS SDK is the *provider*, running as `aws-secrets-store-csi-driver-provider` in `aws-secrets-manager`.

**What I did.** Checked on the cluster which pod actually issues the `GetSecretValue` call, then corrected our module's `csi_namespace` and `csi_service_account` defaults so the trust names a pod that exists in this cluster instead of one that never calls AWS.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. Naming the right pod is step one; authorizing it is step two.

## Problem 2: the fetch is authorized as the workload

The provider's trust was one hop, not the chain. Under IRSA the provider assumes the consumer role on the workload's behalf, using the mounting pod's service-account token — so Secrets Manager authorizes the call as the workload identity. Every consumer role needs `secretsmanager:GetSecretValue` on the secret and `kms:Decrypt` on its CMK. Neither of ours had both.

**What I did.** Created `tez-payments-irsa` for the tez-api workloads with an inline policy scoped to exactly the `tez-api-creds` secret ARN. Attached the equivalent policy to the website's pre-existing `ppweb-sqs-irsa` role, an SQS-era name that now also fronts its payment keys. Added `kms:Decrypt` for both roles to the key policy.

**Finding.** Two layers: the provider's identity must be trusted, the workload's authorized. And a customer-managed key adds its own gate — ours enumerates principals instead of delegating to IAM, so an IAM Allow on the secret alone doesn't grant the decrypt.

## Problem 3: the grant Terraform would have reverted

To populate the secrets I granted myself a temporary operator principal on the KMS key policy via the console, for the length of the apply window.

**What I did.** Deleted it in code, not in a runbook: `operator_kms_principal_arns = []`, no `TemporaryOperatorUse` statement, and the stale `temp-operator-*` policy/trust examples and runbook removed.

**Finding.** An access window that exists only in the console doesn't expire — it drifts. The next `terraform apply` would quietly revert it, and nothing on disk would say why it had existed. A window that matters belongs in the config that created it.

## Final findings

- A trust `sub` naming a pod that never calls AWS grants nothing — name the pod that runs the SDK.
- Under IRSA the fetch is authorized as the mounting pod's role — consumer roles need `GetSecretValue` on the exact secret ARN and `kms:Decrypt` on the CMK.
- A key policy that enumerates principals is a second gate; IAM Allow is not enough.
- `syncSecret` disabled, no `secretObjects`: tmpfs files only, no Kubernetes Secret, no etcd copy.
- Our tez-api workloads parse config at boot — the mounted file updates, the process doesn't re-read it, so rotation needs a rollout restart.
- Temporary operator access gets deleted in Terraform, not in a checklist.

Worth it: zero secret values in Git or CI, per-secret CloudTrail audit, rotation in one place. It only worked once I stopped assuming the pod that mounts is the pod that calls.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
