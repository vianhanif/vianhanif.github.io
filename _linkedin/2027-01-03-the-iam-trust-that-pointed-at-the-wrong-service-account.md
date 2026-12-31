---
layout: page
title: "Mounting AWS Secrets Manager Secrets in Kubernetes: Two Wrong IAM Assumptions"
date: 2027-01-03
linked_posts:
  - /posts/the-iam-trust-that-pointed-at-the-wrong-service-account/
medium_post: https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account
status: draft
---

# LinkedIn Post (Text-Only, Teaser)

I moved payment credentials for two Kubernetes workloads to AWS Secrets Manager, mounted as files through the Secrets Store Container Storage Interface (CSI) driver with AWS IAM Roles for Service Accounts. Two wrong assumptions about who authenticates to AWS got in the way — one about which pod the IAM trust names, one about which identity Secrets Manager actually authorizes.

Wrong identity. My trust policy named kube-system:secrets-store-csi-driver — a ServiceAccount that didn't exist in kube-system. I caught it before rollout by checking which ServiceAccount the provider actually authenticates as. In our install the pod that runs the AWS SDK is the provider, aws-secrets-store-csi-driver-provider in the driver's namespace. The pod that mounts is not always the pod that calls. Find the caller before writing the trust.

Wrong layer of authorization. The trust policy was only the first hop. Under IRSA the provider authenticates as the workload's service-account token and assumes the consumer role on its behalf, so the fetch is authorized as that workload — each consumer role needs its own GetSecretValue plus KMS Decrypt on its customer-managed key. And because our key policy enumerates principals instead of delegating to IAM, an IAM allow alone wasn't enough.

Final lesson: trust and authorization are separate layers. Name the identity that makes the call, not the one that mounts; authorize the identity that reads the secret.

Net: no secret values in Git or CI, tmpfs files only, no secretObjects, reads visible in CloudTrail. One mount, two identities — and only one of them was ever supposed to hold the key.

#AWS #Kubernetes #Security #DevOps #SecretsManagement

---

# Comment (First Comment)

Full story on Medium → https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account

---

## Notes

- [ ] Schedule via Fedica for D+1 (blog/Medium publish day + 1)
  - Post text-only (no links in main body)
  - CTA: teaser ends on the trust-policy lesson
  - Comment: "Full story on Medium → https://medium.com/@vianhanif/the-iam-trust-that-pointed-at-the-wrong-service-account"
  - Schedule comment to post immediately after LinkedIn post goes live
  - Wait 10-15 minutes before engaging with comments
