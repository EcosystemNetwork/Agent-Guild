// Source for this code: https://hackathon-docs.akave.ai/js-docker-example-code

import axios from "axios";

// Address of your Akavelink server, e.g. http://localhost:8000
const API_BASE_URL = process.env.AKAVE_API_URL;
if (!API_BASE_URL) {
  console.error("Set AKAVE_API_URL to your Akavelink server");
  process.exit(1);
}
const BUCKET_NAME = process.env.AKAVE_BUCKET || "myBucket3";

async function apiRequest(method, endpoint, data) {
  try {
    const response = await axios({
      method,
      url: `${API_BASE_URL}${endpoint}`,
      data,
    });
    console.log(response.data);
  } catch (error) {
    console.error(error.response ? error.response.data : error.message);
    process.exitCode = 1;
  }
}

apiRequest("POST", "/buckets", { bucketName: BUCKET_NAME });
