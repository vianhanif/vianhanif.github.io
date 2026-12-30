---
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Title card: The IAM Trust That Pointed at the Wrong Service Account"
---

I moved payment credentials for two workloads — tez-api services and the website — out of Kubernetes Secrets into AWS Secrets Manager, mounted through the Secrets Store CSI driver with IRSA.

The keys — Midtrans, Xendit, IRIS, VNPay — had lived in `k8s` Secrets and SOPS-encrypted files in Git. Goal: no secret in Git, no Kubernetes Secret, no env var — just tmpfs files under `/run/secrets/payments/`, with `secretObjects` disabled.

It worked, eventually. Three problems got in the way, each correcting an assumption about how the CSI driver authenticates.

## Problem 1: I trusted the pod that mounts, not the pod that calls

The volume never mounted. Errors were explicit: kubelet reported `FailedMount`; the SecretProviderClass failed to decode (`error unmarshaling JSON ... cannot unmarshal object into Go value of type []*provider.SecretDescriptor`); the provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue` for `arn:aws:sts::…:assumed-role/ppweb-sqs-irsa/…`, then `Access to KMS is not allowed`. My trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — a ServiceAccount that didn't exist in `kube-system`. The driver only mounts; the AWS SDK runs in the *provider* pod, `aws-secrets-store-csi-driver-provider` in `aws-secrets-manager`.

**What I did.** Checked which pod issues the `GetSecretValue` call, then fixed our Terraform module's `csi_namespace` and `csi_service_account` defaults to name one that exists.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. Naming the right pod is step one; authorizing it is step two.

## Problem 2: the fetch is authorized as the workload

The trust policy was only the first hop. Under IRSA the provider assumes the consumer role using the mounting pod's service-account token — so Secrets Manager authorizes the call as the workload, not the provider. Every consumer role needs `secretsmanager:GetSecretValue` on the secret and `kms:Decrypt` on its CMK; neither of ours had both.

**What I did.** Created `tez-payments-irsa` for the tez-api workloads with an inline policy scoped to the `tez-api-creds` secret ARN. Attached the equivalent policy to the website's `ppweb-sqs-irsa` role (an SQS-era name that fronts its payment keys), and added `kms:Decrypt` for both to the key policy.

**Finding.** Two layers: trust the provider's identity, authorize the workload's. A customer-managed key adds a third: ours enumerates principals in IAM, so an IAM Allow on the secret alone doesn't grant decrypt.

## Problem 3: the grant Terraform would have reverted

To populate the secrets during migration, I added myself as a temporary operator principal on the KMS key policy in Terraform (MR !3), for the apply window.

**What I did.** Deleted the grant in code, not in a runbook: set `operator_kms_principal_arns = []`, dropped the `TemporaryOperatorUse` statement, and removed the stale `temp-operator-*` examples and runbook.

**Finding.** Access that lives outside the config drifts. The next `terraform apply` would quietly revert the grant, and nothing on disk would say why. If it matters, it belongs in the config that created it.

## Final findings

- Name the identity that makes the call, not the one that mounts. A trust policy is only the first hop.
- An IAM Allow is necessary but not sufficient: a principal-enumerating KMS key policy is a second gate.
- Skip `secretObjects`: tmpfs leaves no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart: the mounted file updates, but a boot-time config parser doesn't re-read it.
- Temporary operator access belongs in the config that created it — delete it in code, not a checklist.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
