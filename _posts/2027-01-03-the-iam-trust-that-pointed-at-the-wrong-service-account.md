---
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Architecture diagram: IRSA secret fetch — the provider pod authenticates with the workload ServiceAccount token, passes the role trust policy (gate 1), assumes a consumer role, then must pass Secrets Manager GetSecretValue (gate 2) and the KMS key policy kms:Decrypt (gate 3) before the secret becomes a tmpfs file in the pod"
---

I moved payment credentials for two Kubernetes workloads on an Amazon EKS (Elastic Kubernetes Service) cluster — a payments API service and a web application backend — out of Kubernetes Secrets into AWS Secrets Manager, exposed as mounted files through the Secrets Store Container Storage Interface (CSI) driver using AWS Identity and Access Management (IAM) Roles for Service Accounts (IRSA).

The keys — several payment-provider credentials — had lived in `k8s` Secrets and Helm values (one key hardcoded in app settings). Goal: no secret in Git, no Kubernetes Secret, no env var — just tmpfs files under `/run/secrets/`, with no `secretObjects` (Kubernetes Secret mirroring).

It worked, eventually. Two assumptions about how the CSI driver authenticates got in the way, and both taught a durable lesson.

![Architecture diagram: IRSA secret fetch — provider pod uses the workload ServiceAccount token, passes the role trust policy (gate 1), assumes a consumer role, then needs Secrets Manager GetSecretValue (gate 2) and the KMS key policy kms:Decrypt (gate 3) before the secret lands as a tmpfs file in the pod](/assets/img/iam-trust-wrong-service-account.png)

## Problem 1: I trusted the pod that mounts, not the pod that calls

Before rolling out, I checked which ServiceAccount the provider would actually authenticate as — and the trust policy's `sub` matched no real ServiceAccount or pod. It pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver`, a ServiceAccount that didn't exist in `kube-system`. The driver only mounts; the AWS SDK runs in the *provider* pod, `aws-secrets-store-csi-driver-provider` in the driver's namespace. (Under IRSA the provider authenticates as the *workload's* service-account token, so provider-role trust is only a fallback — the workload role is what must be authorized; more on that in Problem 2.)

**What I did.** Confirmed which pod issues the `GetSecretValue` call, then fixed the Terraform module's namespace and service-account defaults to name one that exists.

**Finding.** A trust `sub` naming a pod that never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it. Find the caller before writing the trust.

## Problem 2: the fetch is authorized as the workload

The trust policy was only the first hop. Under IRSA the provider assumes the consumer role using the workload pod's service-account token — so Secrets Manager authorizes the call as the workload, not the provider. Before the fix, the provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue` for an assumed-role ARN (Amazon Resource Name) naming the workload's pre-existing role, then `Access to KMS is not allowed`. Every consumer role needs `secretsmanager:GetSecretValue` on the secret and `kms:Decrypt` on its CMK (customer-managed key); neither of ours had both.

**What I did.** Created a dedicated role scoped to exactly the payment secret's ARN, attached the equivalent policy to the web app's pre-existing role, and added `kms:Decrypt` for both to the key policy.

**Finding.** Trust and authorization are separate layers: trust the identity that assumes the role, authorize the identity that reads the secret. A customer-managed key adds a third gate — ours enumerates principals, so an IAM Allow on the secret alone doesn't grant decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts. A trust policy is only the first hop.
- Trust and authorization are distinct: an IAM allow is necessary but not sufficient when a principal-enumerating AWS KMS (Key Management Service) key policy is a second gate.
- Skip `secretObjects`: tmpfs leaves no Kubernetes Secret and nothing in etcd to leak.
- Rotation ends in a restart: the mounted file updates, but a boot-time config parser doesn't re-read it.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
