# Serverless File Processing System on AWS

Event-driven file processing pipeline built entirely on AWS serverless services — no servers to manage, scales automatically, pay-per-use.

## Architecture

Client → API Gateway → Lambda (pre-signed URL) → S3 (direct upload)
File lands in S3, which triggers a second Lambda automatically.
That Lambda writes metadata to DynamoDB and publishes to SNS → SQS.
CloudWatch monitors both Lambda functions.

## How it works

1. Client calls API Gateway, which invokes a Lambda to generate a pre-signed S3 URL.
2. Client uploads the file directly to S3 using that URL.
3. The S3 upload event automatically triggers a second Lambda function.
4. That Lambda writes file metadata (id, size, status, timestamp) to DynamoDB.
5. It publishes a notification to SNS, which fans out to an SQS queue.
6. CloudWatch monitors both Lambdas and alarms on errors.

## AWS Services Used

- API Gateway — public HTTP endpoint
- Lambda — pre-signed URL generation + file processing
- S3 — file storage, direct client uploads
- DynamoDB — file metadata storage
- SNS + SQS — event notification and decoupled message queuing
- CloudWatch — logging and error alarms
- IAM — execution roles

## Why pre-signed URLs?

Uploading through Lambda/API Gateway hits payload size limits (6MB sync / 10MB API Gateway) and wastes compute transferring file bytes. A pre-signed URL lets the client upload directly to S3 - scalable, cheaper, and avoids those limits entirely.

## Why SNS + SQS together?

SNS provides pub/sub fan-out (can notify multiple subscribers from one event). SQS adds durable buffering so a slow or temporarily unavailable consumer does not lose messages.

## Project Structure

serverless-file-processing/
  lambda-presign-url/presignUpload.js   - Generates pre-signed S3 upload URLs
  lambda-process-file/processFile.js    - Triggered on S3 upload; writes metadata + notifies
  README.md

## Possible Improvements

- Scope IAM policies to specific resource ARNs instead of FullAccess (used here for speed of setup)
- Add a Dead Letter Queue (DLQ) for failed processing attempts
- Add Cognito authentication on API Gateway
- Deploy via Infrastructure as Code (SAM/CDK) instead of manual AWS CLI commands
