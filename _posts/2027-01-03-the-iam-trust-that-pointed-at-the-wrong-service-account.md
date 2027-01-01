---
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
tags: [aws, kubernetes, security, technical, postmortem]
layout: post
image:
  path: /assets/img/iam-trust-wrong-service-account.png
  alt: "Architecture diagram: IRSA secret fetch — the provider pod authenticates with the workload ServiceAccount token, passes the role trust policy (gate 1), assumes a consumer role, then must pass Secrets Manager GetSecretValue (gate 2) and the KMS key policy kms:Decrypt (gate 3) before the secret becomes a tmpfs file in the pod"
---

I moved payment credentials for two workloads on an Amazon EKS (Elastic Kubernetes Service) cluster into AWS Secrets Manager. One workload is a payments API service. The other is a web app backend. Before this, the credentials lived in Kubernetes Secrets. Now the apps read them from mounted files. The mount uses the Secrets Store Container Storage Interface (CSI) driver. That driver uses AWS Identity and Access Management (IAM) Roles for Service Accounts (IRSA).

The keys were several payment-provider credentials. They lived in `k8s` Secrets and Helm values. One key was hardcoded in app settings. My goal was simple. No secret in Git, no Kubernetes Secret, no env var. Only tmpfs (in-memory) files under `/run/secrets/`. No `secretObjects` (Kubernetes Secret mirroring).

It worked after both fixes. Two assumptions about how the CSI driver authenticates caused the problems. Both taught a lesson that still holds.

![Architecture diagram: IRSA secret fetch — provider pod uses the workload ServiceAccount token, passes the role trust policy (gate 1), assumes a consumer role, then needs Secrets Manager GetSecretValue (gate 2) and the KMS key policy kms:Decrypt (gate 3) before the secret lands as a tmpfs file in the pod](/assets/img/iam-trust-wrong-service-account.png)

## Problem 1: I trusted the pod that mounts, not the pod that calls AWS

Before rollout, I checked which ServiceAccount the provider would authenticate as. The trust policy `sub` matched no real ServiceAccount or pod. It pointed at `system:serviceaccount:kube-system:secrets-store-csi-driver`. That ServiceAccount did not exist in `kube-system`. The driver only mounts the volume. The AWS SDK runs in the provider pod, `aws-secrets-store-csi-driver-provider`, in the driver's namespace. Under IRSA, the provider authenticates with the workload's service-account token. So provider-role trust is only a fallback. The workload role is the one that must be authorized. Problem 2 covers this.

**What I did.** I confirmed which pod sends the `GetSecretValue` call. Then I fixed the Terraform module's namespace and service-account defaults. They now name a ServiceAccount that exists.

**Finding.** A trust `sub` that names a pod which never calls AWS grants nothing. The identity that consumes the secret is not always the identity that mounts it. Find the caller before you write the trust.

## Problem 2: the fetch is authorized as the workload

The trust policy was only the first step. Under IRSA, the provider assumes the consumer role with the workload pod's service-account token. So Secrets Manager treats the call as the workload, not the provider. Before the fix, the provider logged `AccessDeniedException` on `secretsmanager:GetSecretValue`. The error named an assumed-role ARN (Amazon Resource Name) for the workload's existing role. Then it logged `Access to KMS is not allowed`. Every consumer role needs `secretsmanager:GetSecretValue` on the secret. It also needs `kms:Decrypt` on its CMK (customer-managed key). Neither of our roles had both.

**What I did.** I created a dedicated role scoped to exactly the payment secret's ARN. I attached the same policy to the web app's existing role. I added `kms:Decrypt` for both roles to the key policy.

**Finding.** Trust and authorization are separate layers. Trust the identity that assumes the role. Authorize the identity that reads the secret. A customer-managed key adds a third gate. Our key policy lists principals by name. So an IAM Allow on the secret alone does not grant decrypt.

## Final findings

- Name the identity that makes the call, not the one that mounts. A trust policy is only the first step.
- Trust and authorization are different. An IAM allow is needed, but it is not enough. A principal-listing AWS KMS (Key Management Service) key policy is a second gate.
- Skip `secretObjects`. With tmpfs, there is no Kubernetes Secret. Nothing in etcd can leak.
- Rotation ends in a restart. The mounted file updates. But a config parser that runs at boot does not read it again.

## Sources

- [AWS Secrets Store CSI driver provider](https://github.com/aws/secrets-store-csi-driver-provider-aws)
- [Secrets Store CSI driver (upstream)](https://secrets-store-csi-driver.sigs.k8s.io/)
- [EKS: IAM roles for service accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)
- [EKS: Manage secrets with the Secrets Store CSI driver](https://docs.aws.amazon.com/eks/latest/userguide/manage-secrets.html)
- [Secrets Manager: Integrating ASCP with IRSA](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_ascp_irsa.html)
- [KMS key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)
