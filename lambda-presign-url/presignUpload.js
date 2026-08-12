const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { randomUUID } = require("crypto");

const s3 = new S3Client({ region: "us-east-1" });
const BUCKET = "pratik-file-processing-bucket";

exports.handler = async (event) => {
  const body = JSON.parse(event.body);
  const fileId = randomUUID();
  const key = `uploads/${fileId}-${body.fileName}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: body.fileType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

  return {
    statusCode: 200,
    headers: { "Access-Control-Allow-Origin": "*" },
    body: JSON.stringify({ uploadUrl, fileId, key }),
  };
};
