require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const app = express();
app.use(cors());
app.use(express.json());

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.AWS_S3_BUCKET;

if (!REGION || !BUCKET) {
  console.warn('Set AWS_REGION and AWS_S3_BUCKET in .env before using presign server');
}

const client = new S3Client({ region: REGION });

app.post('/presign', async (req, res) => {
  const { key, contentType } = req.body;
  if (!key || !contentType) return res.status(400).send({ error: 'key and contentType required' });

  try {
    const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType });
    const url = await getSignedUrl(client, command, { expiresIn: 60 });
    res.send({ url });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: 'unable to create presign' });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Presign server listening on ${port}`));
