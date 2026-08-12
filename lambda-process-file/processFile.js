const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sns = new SNSClient({});
const TOPIC_ARN = "arn:aws:sns:us-east-1:856073125878:FileProcessedTopic";

exports.handler = async (event) => {
  for (const record of event.Records) {
    const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, " "));
    const size = record.s3.object.size;
    const fileId = key.split("/")[1].split("-")[0];

    await ddb.send(new PutCommand({
      TableName: "FileMetadata",
      Item: {
        fileId,
        key,
        size,
        status: "PROCESSED",
        processedAt: new Date().toISOString(),
      },
    }));

    await sns.send(new PublishCommand({
      TopicArn: TOPIC_ARN,
      Message: `File processed: ${key} (${size} bytes)`,
      Subject: "File Processing Complete",
    }));
  }
  return { statusCode: 200 };
};
