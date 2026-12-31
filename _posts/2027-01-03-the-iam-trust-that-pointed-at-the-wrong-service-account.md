---
title: "The IAM Trust That Pointed at the Wrong Service Account"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Title card: The IAM Trust That Pointed at the Wrong Service Account"
---

I moved payment credentials for two workloads — a payment API service and its web frontend — out of Kubernetes Secrets into AWS Secrets Manager, mounted through the Secrets Store CSI driver with IRSA.

The keys — several payment-provider credentials — had lived in `k8s` Secrets and SOPS-encrypted files in Git. Goal: no secret in Git, no Kubernetes Secret, no env var — just tmpfs files under `/run/secrets/`, with `secretObjects` disabled.

It worked, eventually. Two assumptions about how the CSI driver authenticates got in the way, and both kept the durable lesson.

## Problem 1: I trusted the pod that mounts, not the pod that calls

The volume never mounted. Errors were explicit: kubelet reported `FailedMount`; the SecretProviderClass failed to decode (`error unmarshaling JSON ... cannot unmarshal object into Go value of type []*provider.SecretDescriptor`); the provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue` for an assumed-role ARN ending in a legacy role name, then `Access to KMS is not allowed`. My trust policy pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver` — a ServiceAccount that didn't exist in `kube-system`. The driver only mounts; the AWS SDK runs in the *provider* pod, `aws-secrets-store-csi-driver-provider` in `aws-secrets-manager`.

**What I did.** Confirmed which pod issues the `GetSecretValue` call, then fixed our Terraform module's `csi_namespace` and `csi_service_account` defaults to name one that exists.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it. Find the caller before writing the trust.

## Problem 2: the fetch is authorized as the workload

The trust policy was only the first hop. Under IRSA the provider assumes the consumer role using the mounting pod's service-account token — so Secrets Manager authorizes the call as the workload, not the provider. Every consumer role needs `secretsmanager:GetSecretValue` on the secret and `kms:Decrypt` on its CMK; neither of ours had both.

**What I did.** Created a dedicated role scoped to exactly the payment secret's ARN, attached the equivalent policy to the frontend's pre-existing role (a name left over from an earlier queue integration), and added `kms:Decrypt` for both to the key policy.

**Finding.** Trust and authorization are separate layers: trust the identity that assumes the role, authorize the identity that reads the secret. A customer-managed key adds a third gate — ours enumerates principals, so an IAM Allow on the secret alone doesn't grant decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts. A trust policy is only the first hop.
- Trust and authorization are distinct: an IAM Allow is necessary but not sufficient when a principal-enumerating KMS key policy is a second gate.
- Skip `secretObjects`: tmpfs leaves no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart: the mounted file updates, but a boot-time config parser doesn't re-read it.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
